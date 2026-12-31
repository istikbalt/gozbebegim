const crypto = require("crypto");
const pool = require("../database/db");

const SESSION_DAYS = 180;

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// Yeni oturum anahtarı üretir. Veritabanında yalnızca özeti (hash) saklanır.
async function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await pool.query(
    "INSERT INTO user_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
    [hashToken(token), userId, expiresAt]
  );
  return token;
}

// Authorization: Bearer <token> başlığından kullanıcı kimliğini çözer, geçersizse null döner
async function resolveUserId(req) {
  const match = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || "");
  if (!match) return null;

  const [sessions] = await pool.query(
    "SELECT user_id, expires_at FROM user_sessions WHERE token_hash = ?",
    [hashToken(match[1])]
  );
  if (sessions.length === 0 || new Date(sessions[0].expires_at) < new Date()) return null;
  return sessions[0].user_id;
}

// Oturum varsa req.userId'yi doldurur, yoksa null bırakıp devam eder
async function optionalAuth(req, res, next) {
  try {
    req.userId = await resolveUserId(req);
    next();
  } catch (error) {
    console.error("Session lookup error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
}

// Geçerli oturum zorunludur
function requireAuth(req, res, next) {
  return optionalAuth(req, res, () => {
    if (!req.userId) {
      return res.status(401).json({ success: false, error: "Oturumunuz geçersiz. Lütfen tekrar giriş yapın." });
    }
    next();
  });
}

async function isOrgOwner(userId, orgId) {
  const [orgs] = await pool.query("SELECT parent_id FROM organizations WHERE id = ?", [orgId]);
  return orgs.length > 0 && orgs[0].parent_id === userId;
}

module.exports = { createSession, optionalAuth, requireAuth, isOrgOwner };
