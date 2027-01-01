const path = require("path");
const fs = require("fs");
const { DeleteObjectCommand } = require("@aws-sdk/client-s3");
const pool = require("../database/db");
const { createR2Client } = require("./storage");

const LOCAL_DIR = process.env.UPLOADS_DIR || path.join(__dirname, "..", "..", "frontend", "uploads");
// Yalnızca yükleme servisinin verdiği adlar silinir (bkz. routes/upload.js)
const FILE_NAME = /^\d+-[a-f0-9]{12}\.[a-z0-9]+$/;

function storedFileName(url) {
  const value = String(url || "");
  const base = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");
  const prefix = value.startsWith("/uploads/") ? "/uploads/" : base && value.startsWith(`${base}/`) ? `${base}/` : null;
  const name = prefix && value.slice(prefix.length);
  return name && FILE_NAME.test(name) ? name : null;
}

// Kaydı silinmiş dosyaları depodan kaldırır. Adresi başka bir kayıt hâlâ kullanıyorsa dosyaya dokunmaz.
async function deleteUnusedMedia(urls) {
  for (const url of new Set(urls)) {
    const name = storedFileName(url);
    if (!name) continue;
    try {
      const [[{ used }]] = await pool.query(
        `SELECT EXISTS(SELECT 1 FROM general_messages WHERE media_url = ?)
              + EXISTS(SELECT 1 FROM gifts WHERE gift_photo = ?) AS used`,
        [url, url]
      );
      if (used) continue;
      if (url.startsWith("/uploads/")) {
        await fs.promises.rm(path.join(LOCAL_DIR, name), { force: true });
      } else {
        const client = createR2Client();
        if (!client) throw new Error("R2 anahtarları tanımlı değil");
        await client.send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET_NAME || "gozbebegim-media", Key: name }));
      }
    } catch (err) {
      console.error(`[Media] ${name} silinemedi:`, err.message);
    }
  }
}

module.exports = { deleteUnusedMedia };
