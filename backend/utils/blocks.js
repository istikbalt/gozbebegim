const pool = require("../database/db");

// Ziyaretçinin engellediği kişiler ile liste sahibinin engellediği kişilerin yazıları gösterilmez
async function getHiddenAuthorIds(viewerId, ownerId) {
  const [rows] = await pool.query(
    "SELECT DISTINCT blocked_id FROM user_blocks WHERE blocker_id IN (?) AND blocked_id <> ?",
    [[viewerId || 0, ownerId], viewerId || 0]
  );
  return new Set(rows.map(r => r.blocked_id));
}

// Liste sahibi bu kişiyi engellediyse listeye yazamaz
async function isBlockedByOwner(userId, orgId) {
  if (!userId) return false;
  const [rows] = await pool.query(
    "SELECT 1 FROM organizations o JOIN user_blocks b ON b.blocker_id = o.parent_id WHERE o.id = ? AND b.blocked_id = ?",
    [orgId, userId]
  );
  return rows.length > 0;
}

const BLOCKED_BY_OWNER_ERROR = "Bu listeye mesaj yazamazsınız.";

module.exports = { getHiddenAuthorIds, isBlockedByOwner, BLOCKED_BY_OWNER_ERROR };
