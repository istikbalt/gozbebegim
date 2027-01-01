const express = require("express");
const router = express.Router();
const pool = require("../database/db");
const { requireAuth } = require("../middleware/auth");
const { SAMPLE_LISTS } = require("../utils/sampleLists");

// Yönetici hesapları yalnızca ADMIN_USER_IDS değişkeniyle belirlenir (virgülle ayrılmış üye numaraları).
// E-posta ve telefon doğrulanmadığı için yetki bunlara bağlanmaz. Değişken boşsa sayfa herkese kapalıdır.
function isAdmin(userId) {
  return (process.env.ADMIN_USER_IDS || "").split(",").map(s => s.trim()).filter(Boolean).includes(String(userId));
}

function requireAdmin(req, res, next) {
  if (!isAdmin(req.userId)) {
    return res.status(403).json({ success: false, error: "Bu sayfa yalnızca site sahibine açıktır." });
  }
  next();
}

// GET /api/admin/summary - Üye ve liste sayıları. Çocuk, hastane, iletişim ve mesaj içeriği bilerek dönmez.
router.get("/summary", requireAuth, requireAdmin, async (req, res) => {
  try {
    const [users] = await pool.query("SELECT id, first_name, last_name, created_at FROM users ORDER BY created_at DESC, id DESC");
    const [lists] = await pool.query(
      `SELECT o.parent_id, o.type, o.created_at, CONCAT(o.parent_slug, '/', o.slug) AS path,
              (SELECT COUNT(*) FROM gifts g WHERE g.org_id = o.id AND (g.is_bought > 0 OR g.group_current > 0)) AS reserved
         FROM organizations o ORDER BY o.created_at DESC, o.id DESC`
    );

    const sampleOwners = new Set(lists.filter(l => SAMPLE_LISTS.has(l.path)).map(l => l.parent_id));
    const names = new Map(users.map(u => [u.id, `${u.first_name} ${u.last_name}`.trim()]));
    const realLists = lists.filter(l => !sampleOwners.has(l.parent_id));
    const listCounts = new Map();
    for (const l of realLists) listCounts.set(l.parent_id, (listCounts.get(l.parent_id) || 0) + 1);

    res.setHeader("Cache-Control", "no-store");
    res.json({
      success: true,
      sample_lists: lists.length - realLists.length,
      reserved_gifts: realLists.reduce((sum, l) => sum + Number(l.reserved), 0),
      members: users.filter(u => !sampleOwners.has(u.id)).map(u => ({
        name: names.get(u.id),
        joined_at: u.created_at,
        lists: listCounts.get(u.id) || 0,
        is_you: u.id === req.userId
      })),
      lists: realLists.map(l => ({
        owner: names.get(l.parent_id) || "",
        type: l.type,
        created_at: l.created_at,
        reserved: Number(l.reserved)
      }))
    });
  } catch (error) {
    console.error("Admin summary error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

module.exports = router;
