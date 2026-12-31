const zlib = require("zlib");
const { promisify } = require("util");
const mysql = require("mysql2");
const { HeadObjectCommand, PutObjectCommand } = require("@aws-sdk/client-s3");
const pool = require("../database/db");
const { createR2Client } = require("./storage");

const gzip = promisify(zlib.gzip);
const HOUR = 60 * 60 * 1000;
const ROWS_PER_INSERT = 200;
// Açık oturumlar yedeklenmez; geri yüklemeden sonra herkes yeniden giriş yapar
const SKIP_DATA = new Set(["user_sessions"]);

// Tarih ve JSON alanlarını saat dilimi kaymadan, veritabanındaki haliyle al
function typeCast(field, next) {
  return ["DATE", "DATETIME", "TIMESTAMP", "NEWDATE", "JSON"].includes(field.type) ? field.string("utf8") : next();
}

async function dumpDatabase() {
  const conn = await pool.getConnection();
  try {
    await conn.query("SET SESSION time_zone = '+00:00'");
    await conn.query("SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ");
    await conn.query("START TRANSACTION WITH CONSISTENT SNAPSHOT");
    const out = [
      `-- gozbebegim yedek ${new Date().toISOString()}`,
      "SET NAMES utf8mb4;",
      "SET time_zone = '+00:00';",
      "SET FOREIGN_KEY_CHECKS = 0;"
    ];
    const [tables] = await conn.query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");
    for (const row of tables) {
      const table = Object.values(row)[0];
      const [[create]] = await conn.query("SHOW CREATE TABLE ??", [table]);
      out.push(`DROP TABLE IF EXISTS ${mysql.escapeId(table)};`, `${create["Create Table"]};`);
      if (SKIP_DATA.has(table)) continue;

      const [rows] = await conn.query({ sql: "SELECT * FROM ??", values: [table], typeCast });
      for (let i = 0; i < rows.length; i += ROWS_PER_INSERT) {
        const chunk = rows.slice(i, i + ROWS_PER_INSERT);
        const columns = Object.keys(chunk[0]);
        out.push(mysql.format("INSERT INTO ?? (??) VALUES ?;", [table, columns, chunk.map(r => columns.map(c => r[c]))]));
      }
    }
    out.push("SET FOREIGN_KEY_CHECKS = 1;", "-- yedek tamamlandı", "");
    await conn.query("COMMIT");
    return out.join("\n");
  } finally {
    // Oturum ayarları havuzdaki diğer sorgulara taşınmasın
    conn.destroy();
  }
}

async function backupIfMissing(client, bucket) {
  const key = `db/${new Date().toISOString().slice(0, 10)}.sql.gz`;
  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return false;
  } catch (err) {
    if (err.$metadata?.httpStatusCode !== 404) throw err;
  }
  const body = await gzip(await dumpDatabase());
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: "application/gzip" }));
  console.log(`[Backup] ${key} kaydedildi (${body.length} bayt).`);
  return true;
}

// Her saat bakar, o günün (UTC) yedeği yoksa alır
function startBackups() {
  const client = createR2Client();
  const bucket = process.env.R2_BACKUP_BUCKET;
  if (!client || !bucket) {
    console.log("[Backup] Kapalı (R2 anahtarları veya R2_BACKUP_BUCKET tanımlı değil).");
    return;
  }
  const run = () => backupIfMissing(client, bucket).catch(err => console.error("[Backup] Yedek alınamadı:", err.name, err.message));
  setTimeout(run, 60 * 1000);
  setInterval(run, HOUR);
}

module.exports = { startBackups, backupIfMissing, dumpDatabase };
