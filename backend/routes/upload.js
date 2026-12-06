const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");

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
    fileSize: 15 * 1024 * 1024 // 15 Megabayt Sınırı
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|mp4|mov|quicktime|webm|mp3|wav|mpeg/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error("Yalnızca görsel (JPEG, PNG, GIF, WEBP), video (MP4, MOV, WEBM) veya ses yükleyebilirsiniz!"));
  }
});

// Bulut Depolama İstemcisi (Cloudflare R2 öncelikli, yoksa AWS S3)
let cloudClient = null;
let cloudBucket = null;
let cloudPublicUrlBase = null;
let cloudProvider = null;

if (process.env.R2_ENDPOINT && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY) {
  cloudProvider = "Cloudflare R2";
  cloudBucket = process.env.R2_BUCKET_NAME || "gozbebegim-media";
  cloudPublicUrlBase = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");
  cloudClient = new S3Client({
    region: process.env.R2_REGION || "auto",
    endpoint: process.env.R2_ENDPOINT,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
    }
  });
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
router.post("/", (req, res) => {
  upload.single("file")(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: "Lütfen bir dosya seçin." });
    }

    const fileExt = path.extname(req.file.originalname).toLowerCase();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${fileExt}`;
    const fileMime = req.file.mimetype;

    let mediaType = "Text";
    if (fileMime.startsWith("video")) mediaType = "Video";
    else if (fileMime.startsWith("image")) mediaType = "Image";
    else if (fileMime.startsWith("audio")) mediaType = "Audio";

    // 1. Cloudflare R2 veya AWS S3'e yüklemeyi dene
    if (cloudClient && cloudBucket) {
      try {
        console.log(`[Upload] ${cloudProvider}'ye dosya yükleniyor: ${fileName} (${req.file.size} bytes)`);
        const command = new PutObjectCommand({
          Bucket: cloudBucket,
          Key: fileName,
          Body: req.file.buffer,
          ContentType: fileMime
        });

        await cloudClient.send(command);

        if (cloudPublicUrlBase) {
          return res.json({
            success: true,
            message: `Dosya ${cloudProvider}'ye başarıyla yüklendi. 🎉`,
            url: `${cloudPublicUrlBase}/${fileName}`,
            media_type: mediaType
          });
        }
      } catch (cloudError) {
        console.error(`[Upload] ${cloudProvider} yükleme hatası, yerel depolamaya yönlendiriliyor:`, cloudError.message);
      }
    }

    // 2. Bulut depolama yoksa veya hata verdiyse yerel/volume klasöre kaydet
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
