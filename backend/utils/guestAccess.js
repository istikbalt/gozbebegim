const crypto = require("crypto");
const pool = require("../database/db");
const { createAttemptLimit } = require("./attemptLimit");

// Birbirine karışan karakterler (0/o, 1/l/i) yok
const KEY_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";
const KEY_LENGTH = 8;

const randomKey = () =>
  Array.from({ length: KEY_LENGTH }, () => KEY_CHARS[crypto.randomInt(KEY_CHARS.length)]).join("");

const TYPE_SLUGS = { "Doğum": "dogum", "Sünnet": "sunnet", "Yaş Günü": "yasgunu" };

// Linkte çocuğun adı ve yılı yer almaz: dogum-x7k2m9pq
const randomListSlug = (type) => `${TYPE_SLUGS[type] || "mezuniyet"}-${randomKey()}`;

const wrongCodes = createAttemptLimit(30);

// Davetli kodu davet linkinin # işaretinden sonraki kısmında taşınır. Tarayıcılar bu kısmı sunucuya,
// link önizlemelerine ve diğer sitelere göndermez; sayfa kodu X-Guest-Code başlığıyla iletir.
// Dönen değer: "ok", "locked" (kod yok veya yanlış) ya da "blocked" (çok fazla yanlış deneme)
function checkListAccess(req, org) {
  if (!org.guest_code || (req.userId && org.parent_id === req.userId)) return "ok";

  const given = String(req.headers["x-guest-code"] || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!given) return "locked";
  if (wrongCodes.isBlocked(req)) return "blocked";

  const expected = Buffer.from(org.guest_code);
  const actual = Buffer.from(given);
  if (actual.length === expected.length && crypto.timingSafeEqual(actual, expected)) return "ok";

  wrongCodes.recordFailure(req);
  return "locked";
}

const LOCKED_ERROR = "Bu liste yalnızca davetlilere açık. Lütfen ailenin gönderdiği davet linkini kullanın.";
const BLOCKED_ERROR = "Çok fazla yanlış kod denendi. Lütfen bir saat sonra tekrar deneyin.";

// Korumalı listeye kodsuz yazmayı da engeller. getOrgId, istekteki kaydın hangi listeye ait olduğunu bulur;
// kayıt yoksa karar asıl uç noktaya bırakılır. optionalAuth'tan sonra kullanılır.
function requireListAccess(getOrgId) {
  return async (req, res, next) => {
    try {
      const orgId = await getOrgId(req);
      const [[org]] = orgId ? await pool.query("SELECT parent_id, guest_code FROM organizations WHERE id = ?", [orgId]) : [[]];
      const access = org ? checkListAccess(req, org) : "ok";
      if (access === "ok") return next();
      res.status(access === "blocked" ? 429 : 403).json({ success: false, locked: true, error: access === "blocked" ? BLOCKED_ERROR : LOCKED_ERROR });
    } catch (error) {
      console.error("List access check error:", error);
      res.status(500).json({ success: false, error: "Sunucu hatası." });
    }
  };
}

module.exports = { randomKey, randomListSlug, checkListAccess, requireListAccess, BLOCKED_ERROR };
