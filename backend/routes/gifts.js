const express = require("express");
const router = express.Router();
const pool = require("../database/db");
const { optionalAuth, requireAuth, isOrgOwner } = require("../middleware/auth");
const { hasBlockedWords, BLOCKED_WORDS_ERROR } = require("../utils/wordFilter");
const { addGroupBuyerNames } = require("../utils/participants");
const { isBlockedByOwner, BLOCKED_BY_OWNER_ERROR } = require("../utils/blocks");

const { requireListAccess } = require("../utils/guestAccess");

const orgOfGift = async (req) => (await pool.query("SELECT org_id FROM gifts WHERE id = ?", [req.params.giftId]))[0][0]?.org_id;
const orgOfComment = async (req) => (await pool.query(
  "SELECT g.org_id FROM gift_comments c JOIN gifts g ON c.gift_id = g.id WHERE c.id = ?", [req.params.commentId]
))[0][0]?.org_id;

const ANONYMOUS_LABEL = "🎁 Sürpriz Misafir";

// Yorumu yazan kişi düzenleyip silebilir; liste sahibi ebeveyn yalnızca silebilir
function requireCommentAccess({ allowOwner }) {
  return async (req, res, next) => {
    try {
      const [comments] = await pool.query(
        "SELECT c.user_id, g.org_id FROM gift_comments c JOIN gifts g ON c.gift_id = g.id WHERE c.id = ?",
        [req.params.commentId]
      );
      if (comments.length === 0) {
        return res.status(404).json({ success: false, error: "Yorum bulunamadı." });
      }

      const { user_id, org_id } = comments[0];
      if (user_id !== req.userId && !(allowOwner && await isOrgOwner(req.userId, org_id))) {
        return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
      }
      next();
    } catch (error) {
      console.error("Comment access check error:", error);
      res.status(500).json({ success: false, error: "Sunucu hatası." });
    }
  };
}

// POST /api/gifts - Manuel hediye ekleme (Misafir veya Ebeveyn listeye olmayan bir hediye eklediğinde)
router.post("/", optionalAuth, requireListAccess(req => req.body?.org_id), async (req, res) => {
  const { org_id, name, category, buyer_name, buyer_phone, is_anonymous, is_bought } = req.body;

  if (!org_id || !name || !category) {
    return res.status(400).json({ success: false, error: "Organizasyon, hediye adı ve kategori zorunludur." });
  }
  if (hasBlockedWords(name, buyer_name)) {
    return res.status(400).json({ success: false, error: BLOCKED_WORDS_ERROR });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO gifts (org_id, name, category, buyer_name, buyer_phone, is_bought, is_anonymous, buyer_user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        org_id,
        name,
        category,
        buyer_name || null,
        buyer_phone || null,
        is_bought !== undefined ? is_bought : (buyer_name ? 2 : 0),
        is_anonymous ? 1 : 0,
        buyer_name ? req.userId : null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Hediye başarıyla eklendi.",
      gift_id: result.insertId
    });
  } catch (error) {
    console.error("Add custom gift error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/gifts/buy/:giftId - Hediyeyi Rezerve Et / Biri Alacak Olarak İşaretle (Aşama 1)
router.post("/buy/:giftId", optionalAuth, requireListAccess(orgOfGift), async (req, res) => {
  const { giftId } = req.params;
  const { buyer_name, buyer_phone, is_anonymous } = req.body;

  if (!buyer_name) {
    return res.status(400).json({ success: false, error: "İsim doğrulaması zorunludur." });
  }
  if (hasBlockedWords(buyer_name)) {
    return res.status(400).json({ success: false, error: BLOCKED_WORDS_ERROR });
  }

  try {
    // Mevcut hediye durumunu çek
    const [gifts] = await pool.query("SELECT * FROM gifts WHERE id = ?", [giftId]);
    if (gifts.length === 0) {
      return res.status(404).json({ success: false, error: "Hediye bulunamadı." });
    }

    const gift = gifts[0];

    if (gift.is_bought === 2) {
      return res.status(409).json({ success: false, error: "Bu hediye zaten alınmış." });
    }

    if (gift.is_group) {
      // Grup hediyesi katkısı: her katılımcı kendi gizlilik seçimine göre, hesabıyla birlikte ayrı satırda tutulur.
      // Kontenjan UPDATE içinde denetlenir ki eşzamanlı katılımlar hedefi aşmasın.
      const participant = is_anonymous ? ANONYMOUS_LABEL : buyer_name;
      const conn = await pool.getConnection();
      let updated;
      try {
        await conn.beginTransaction();
        const [result] = await conn.query(
          `UPDATE gifts 
           SET is_bought = CASE WHEN group_current + 1 >= group_target THEN 2 ELSE 0 END,
               group_current = group_current + 1,
               buyer_phone = ?, buyer_user_id = ?, is_anonymous = 0
           WHERE id = ? AND is_bought <> 2 AND group_current < group_target`,
          [buyer_phone || null, req.userId, giftId]
        );
        if (result.affectedRows === 0) {
          await conn.rollback();
          return res.status(409).json({ success: false, error: "Bu grup hediyesi zaten tamamlanmış." });
        }
        await conn.query("INSERT INTO gift_participants (gift_id, user_id, name) VALUES (?, ?, ?)", [giftId, req.userId, participant]);
        const [rows] = await conn.query("SELECT id, is_group, group_current, is_bought, buyer_name FROM gifts WHERE id = ?", [giftId]);
        updated = await addGroupBuyerNames(rows, conn);
        await conn.commit();
      } catch (error) {
        await conn.rollback();
        throw error;
      } finally {
        conn.release();
      }

      res.json({
        success: true,
        message: updated[0].is_bought === 2 ? "Tebrikler, grup hediyesi tamamlandı!" : "Grup hediyesine katıldınız.",
        gift: { id: gift.id, name: gift.name, is_group: gift.is_group, group_target: gift.group_target, ...updated[0] }
      });
    } else {
      // Normal hediye için Rezerve Etme (Aşama 1 -> is_bought = 1)
      const [result] = await pool.query(
        `UPDATE gifts 
         SET is_bought = 1, buyer_name = ?, buyer_phone = ?, buyer_user_id = ?, is_anonymous = ?
         WHERE id = ? AND is_bought = 0`,
        [buyer_name, buyer_phone || null, req.userId, is_anonymous ? 1 : 0, giftId]
      );
      if (result.affectedRows === 0) {
        return res.status(409).json({ success: false, error: "Bu hediye başka bir misafir tarafından rezerve edilmiş." });
      }

      res.json({
        success: true,
        message: "Hediye başarıyla rezerve edildi.",
        gift: { id: gift.id, name: gift.name, is_bought: 1, buyer_name: is_anonymous ? ANONYMOUS_LABEL : buyer_name }
      });
    }
  } catch (error) {
    console.error("Reserve gift error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/gifts/release/:giftId - Rezervasyondan vazgeç (rezerve eden kişi veya liste sahibi)
router.post("/release/:giftId", requireAuth, async (req, res) => {
  const { giftId } = req.params;

  try {
    const [gifts] = await pool.query("SELECT org_id, buyer_user_id FROM gifts WHERE id = ?", [giftId]);
    if (gifts.length === 0) {
      return res.status(404).json({ success: false, error: "Hediye bulunamadı." });
    }

    const gift = gifts[0];
    const isOwner = await isOrgOwner(req.userId, gift.org_id);
    if (gift.buyer_user_id !== req.userId && !isOwner) {
      return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
    }

    // Koşullar UPDATE içinde de aranır ki bu sırada değişen rezervasyon silinmesin
    const [result] = await pool.query(
      `UPDATE gifts
       SET is_bought = 0, buyer_name = NULL, buyer_phone = NULL, buyer_user_id = NULL, is_anonymous = 0
       WHERE id = ? AND is_bought = 1 AND is_group = 0 AND (buyer_user_id = ? OR ? = 1)`,
      [giftId, req.userId, isOwner ? 1 : 0]
    );
    if (result.affectedRows === 0) {
      return res.status(409).json({ success: false, error: "Bu hediye şu anda rezerve değil, bu yüzden bırakılamaz." });
    }

    res.json({ success: true, message: "Rezervasyon kaldırıldı." });
  } catch (error) {
    console.error("Release gift error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/gifts/bought/:giftId - Hediyenin Alındığını/Satın Alındığını Doğrula (Aşama 3)
router.post("/bought/:giftId", requireAuth, async (req, res) => {
  const { giftId } = req.params;
  const { gift_link, gift_photo, buyer_name, is_anonymous } = req.body;

  if (hasBlockedWords(buyer_name)) {
    return res.status(400).json({ success: false, error: BLOCKED_WORDS_ERROR });
  }

  try {
    const [gifts] = await pool.query("SELECT * FROM gifts WHERE id = ?", [giftId]);
    if (gifts.length === 0) {
      return res.status(404).json({ success: false, error: "Hediye bulunamadı." });
    }

    // Yalnızca hediyeyi rezerve eden kişi veya liste sahibi ebeveyn onaylayabilir
    if (gifts[0].buyer_user_id !== req.userId && !(await isOrgOwner(req.userId, gifts[0].org_id))) {
      return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
    }

    // Grup hediyesinde durum ve isim listesi katılımlarla yönetilir; burada yalnızca link/fotoğraf eklenir
    if (gifts[0].is_group) {
      await pool.query(
        "UPDATE gifts SET gift_link = COALESCE(?, gift_link), gift_photo = COALESCE(?, gift_photo) WHERE id = ?",
        [gift_link || null, gift_photo || null, giftId]
      );
      return res.json({ success: true, message: "Grup hediyesi bilgileri güncellendi." });
    }

    // Alındı (2) durumuna çek, link/fotoğrafı kaydet, ve opsiyonel olarak ismi/anonimliği güncelle
    let query = "UPDATE gifts SET is_bought = 2, gift_link = ?, gift_photo = ?";
    const params = [gift_link || null, gift_photo || null];

    if (buyer_name) {
      query += ", buyer_name = ?";
      params.push(buyer_name);
    }
    if (typeof is_anonymous !== "undefined") {
      query += ", is_anonymous = ?";
      params.push(is_anonymous ? 1 : 0);
    }

    query += " WHERE id = ?";
    params.push(giftId);

    await pool.query(query, params);

    res.json({
      success: true,
      message: "Hediye alımı başarıyla onaylandı ve tamamlandı."
    });
  } catch (error) {
    console.error("Finalize bought gift error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/gifts/comment/:giftId - Hediyenin altına mikro yorum yaz (veya cevap yaz)
router.post("/comment/:giftId", optionalAuth, requireListAccess(orgOfGift), async (req, res) => {
  const { giftId } = req.params;
  const { user_name, comment, parent_id } = req.body;

  if (!user_name || !comment) {
    return res.status(400).json({ success: false, error: "İsim ve yorum boş bırakılamaz." });
  }
  if (hasBlockedWords(user_name, comment)) {
    return res.status(400).json({ success: false, error: BLOCKED_WORDS_ERROR });
  }

  try {
    const [[gift]] = await pool.query("SELECT org_id FROM gifts WHERE id = ?", [giftId]);
    if (gift && await isBlockedByOwner(req.userId, gift.org_id)) {
      return res.status(403).json({ success: false, error: BLOCKED_BY_OWNER_ERROR });
    }
    const [result] = await pool.query(
      "INSERT INTO gift_comments (gift_id, user_id, user_name, comment, parent_id) VALUES (?, ?, ?, ?, ?)",
      [giftId, req.userId, user_name, comment, parent_id || null]
    );

    res.status(201).json({
      success: true,
      message: "Yorum eklendi.",
      comment: {
        id: result.insertId,
        gift_id: Number(giftId),
        user_name,
        comment,
        parent_id: parent_id ? Number(parent_id) : null,
        likes: 0,
        laughs: 0,
        created_at: new Date()
      }
    });
  } catch (error) {
    console.error("Add gift comment error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/gifts/comment/:commentId/react - Hediye altı yoruma tepki ekle (like veya laugh)
router.post("/comment/:commentId/react", optionalAuth, requireListAccess(orgOfComment), async (req, res) => {
  const { commentId } = req.params;
  const { type } = req.body; // 'like' veya 'laugh'

  if (type !== "like" && type !== "laugh") {
    return res.status(400).json({ success: false, error: "Geçersiz tepki tipi." });
  }

  const column = type === "like" ? "likes" : "laughs";
  try {
    await pool.query(`UPDATE gift_comments SET ${column} = ${column} + 1 WHERE id = ?`, [commentId]);
    
    // Get updated counts to return
    const [rows] = await pool.query(`SELECT likes, laughs FROM gift_comments WHERE id = ?`, [commentId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: "Yorum bulunamadı." });
    }
    
    res.json({ 
      success: true, 
      message: "Tepki eklendi.", 
      likes: rows[0].likes, 
      laughs: rows[0].laughs 
    });
  } catch (error) {
    console.error("Add gift comment reaction error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// PUT /api/gifts/comment/:commentId - Hediye altı yorumu düzenle
router.put("/comment/:commentId", requireAuth, requireCommentAccess({ allowOwner: false }), async (req, res) => {
  const { commentId } = req.params;
  const { comment } = req.body;

  if (!comment) {
    return res.status(400).json({ success: false, error: "Yorum boş bırakılamaz." });
  }
  if (hasBlockedWords(comment)) {
    return res.status(400).json({ success: false, error: BLOCKED_WORDS_ERROR });
  }

  try {
    await pool.query("UPDATE gift_comments SET comment = ? WHERE id = ?", [comment, commentId]);
    res.json({ success: true, message: "Yorum başarıyla güncellendi." });
  } catch (error) {
    console.error("Edit gift comment error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// DELETE /api/gifts/comment/:commentId - Hediye altı yorumu sil
router.delete("/comment/:commentId", requireAuth, requireCommentAccess({ allowOwner: true }), async (req, res) => {
  const { commentId } = req.params;

  try {
    await pool.query("DELETE FROM gift_comments WHERE id = ?", [commentId]);
    res.json({ success: true, message: "Yorum başarıyla silindi." });
  } catch (error) {
    console.error("Delete gift comment error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

module.exports = router;
