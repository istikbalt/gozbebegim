const crypto = require("crypto");
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const { createR2Client } = require("../services/storage");
const { requireAuth } = require("../middleware/auth");
const { detectMedia } = require("../utils/media");

// Yerel / Volume yüklemeleri için klasör kontrolü (server.js ile aynı yol)
const localUploadsDir =
  process.env.UPLOADS_DIR || path.join(__dirname, "..", "..", "frontend", "uploads");
if (!fs.existsSync(localUploadsDir)) {
  fs.mkdirSync(localUploadsDir, { recursive: true });
}

// Multer Bellek Depolaması
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 Megabayt Sınırı
    files: 1
  }
});

// Depolama alanı doldurulmasın: üye, bağlantı (IP) ve site geneli saatlik yükleme sınırı
const WINDOW_MS = 60 * 60 * 1000;
const USER_LIMIT = 20;
const IP_LIMIT = 100; // törende aynı Wi-Fi'ı kullanan misafirler engellenmesin
const SITE_LIMIT = 300;
let recentUploads = [];

function limitUploads(req, res, next) {
  const now = Date.now();
  recentUploads = recentUploads.filter(u => now - u.at < WINDOW_MS);
  const ip = req.headers["x-real-ip"] || req.socket.remoteAddress; // Railway gerçek adresi bu başlıkta verir
  const ownCount = recentUploads.filter(u => u.userId === req.userId).length;
  const ipCount = recentUploads.filter(u => u.ip === ip).length;
  if (ownCount >= USER_LIMIT || ipCount >= IP_LIMIT || recentUploads.length >= SITE_LIMIT) {
    if (recentUploads.length >= SITE_LIMIT) console.error("[Upload] Site geneli saatlik sınır doldu.");
    return res.status(429).json({ success: false, error: "Kısa sürede çok fazla dosya yüklendi. Lütfen biraz sonra tekrar deneyin." });
  }
  recentUploads.push({ userId: req.userId, ip, at: now });
  next();
}

// Bulut Depolama İstemcisi (Cloudflare R2 öncelikli, yoksa AWS S3)
let cloudClient = null;
let cloudBucket = null;
let cloudPublicUrlBase = null;
let cloudProvider = null;

if (process.env.R2_ENDPOINT && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY) {
  cloudProvider = "Cloudflare R2";
  cloudBucket = process.env.R2_BUCKET_NAME || "gozbebegim-media";
  cloudPublicUrlBase = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");
  cloudClient = createR2Client();
} else if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  const region = process.env.AWS_REGION || "us-east-1";
  cloudProvider = "AWS S3";
  cloudBucket = process.env.AWS_S3_BUCKET || "gozbebegim-media";
  cloudPublicUrlBase = `https://${cloudBucket}.s3.${region}.amazonaws.com`;
  cloudClient = new S3Client({
    region,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
  });
}

// POST /api/upload - Medya Dosyası Yükleme (Cloudflare R2 / S3 ve Yerel Fallback Destekli)
router.post("/", requireAuth, limitUploads, (req, res) => {
  upload.single("file")(req, res, async (err) => {
    if (err) {
      const tooLarge = err.code === "LIMIT_FILE_SIZE";
      return res.status(tooLarge ? 413 : 400).json({
        success: false,
        error: tooLarge ? "Dosya çok büyük. En fazla 15 MB yükleyebilirsiniz." : "Dosya yüklenemedi. Lütfen tekrar deneyin."
      });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: "Lütfen bir dosya seçin." });
    }

    // Tür, dosya adına veya tarayıcının beyanına göre değil içeriğe göre belirlenir
    const media = detectMedia(req.file.buffer, req.file.mimetype);
    if (!media) {
      return res.status(400).json({
        success: false,
        error: "Bu dosya türü desteklenmiyor. Fotoğraf (JPEG, PNG, GIF, WEBP), video (MP4, MOV, WEBM) veya ses dosyası seçin."
      });
    }
    const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${media.ext}`;
    const fileMime = media.mime;
    const mediaType = media.type;

    // 1. Cloudflare R2 veya AWS S3'e yüklemeyi dene
    if (cloudClient && cloudBucket && cloudPublicUrlBase) {
      try {
        console.log(`[Upload] ${cloudProvider}'ye dosya yükleniyor: ${fileName} (${req.file.size} bytes)`);
        const command = new PutObjectCommand({
          Bucket: cloudBucket,
          Key: fileName,
          Body: req.file.buffer,
          ContentType: fileMime
        });

        await cloudClient.send(command);

        return res.json({
          success: true,
          message: `Dosya ${cloudProvider}'ye başarıyla yüklendi. 🎉`,
          url: `${cloudPublicUrlBase}/${fileName}`,
          media_type: mediaType
        });
      } catch (cloudError) {
        // Sunucu diski her yayında silindiği için oraya kaydetmek dosyayı kaybettirir
        console.error(`[Upload] ${cloudProvider} yükleme hatası:`, cloudError.message);
        return res.status(502).json({ success: false, error: "Dosya şu an yüklenemedi. Lütfen biraz sonra tekrar deneyin." });
      }
    }

    // 2. Bulut depolama tanımlı değilse yerel/volume klasöre kaydet
    try {
      const localFilePath = path.join(localUploadsDir, fileName);
      console.log(`[Upload] Yerel depolamaya dosya kaydediliyor: ${localFilePath}`);

      fs.writeFileSync(localFilePath, req.file.buffer);

      const localUrl = `/uploads/${fileName}`;
      return res.json({
        success: true,
        message: "Dosya sunucuya başarıyla kaydedildi.",
        url: localUrl,
        media_type: mediaType
      });
    } catch (localError) {
      console.error("[Upload] Yerel depolama hatası:", localError);
      return res.status(500).json({ success: false, error: "Dosya kaydedilirken sunucu hatası oluştu." });
    }
  });
});

module.exports = router;
