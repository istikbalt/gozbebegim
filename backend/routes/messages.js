const express = require("express");
const router = express.Router();
const pool = require("../database/db");
const { optionalAuth, requireAuth, isOrgOwner } = require("../middleware/auth");
const { escapeHtml } = require("../utils/html");
const { sendEmail } = require("../services/mailer");
const { hasBlockedWords, BLOCKED_WORDS_ERROR } = require("../utils/wordFilter");
const { canNotify } = require("../utils/notifyQuota");
const { isBlockedByOwner, BLOCKED_BY_OWNER_ERROR } = require("../utils/blocks");

const { requireListAccess } = require("../utils/guestAccess");

const orgOfMessage = async (req) => (await pool.query("SELECT org_id FROM general_messages WHERE id = ?", [req.params.messageId]))[0][0]?.org_id;

// Mesajı yalnızca organizasyon sahibi ebeveyn veya mesajı yazan kişi değiştirebilir
async function requireMessageAccess(req, res, next) {
  try {
    const [messages] = await pool.query(
      "SELECT org_id, user_id FROM general_messages WHERE id = ?",
      [req.params.messageId]
    );
    if (messages.length === 0) {
      return res.status(404).json({ success: false, error: "Mesaj bulunamadı." });
    }

    const { org_id, user_id } = messages[0];
    if (user_id !== req.userId && !(await isOrgOwner(req.userId, org_id))) {
      return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
    }
    next();
  } catch (error) {
    console.error("Message access check error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
}

// POST /api/messages - Genel pano tebrik mesajı ekleme
router.post("/", optionalAuth, requireListAccess(req => req.body?.org_id), async (req, res) => {
  const { org_id, user_name, message, parent_id, is_time_capsule, unlock_date, media_url, media_type } = req.body;

  if (!org_id || !user_name || !message) {
    return res.status(400).json({ success: false, error: "Eksik bilgi girdiniz." });
  }
  if (hasBlockedWords(user_name, message)) {
    return res.status(400).json({ success: false, error: BLOCKED_WORDS_ERROR });
  }

  try {
    if (await isBlockedByOwner(req.userId, org_id)) {
      return res.status(403).json({ success: false, error: BLOCKED_BY_OWNER_ERROR });
    }
    const [result] = await pool.query(
      `INSERT INTO general_messages 
       (org_id, user_id, user_name, message, parent_id, likes, is_time_capsule, unlock_date, media_url, media_type) 
       VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?)`,
      [
        org_id,
        req.userId,
        user_name,
        message,
        parent_id || null,
        is_time_capsule ? 1 : 0,
        unlock_date || null,
        media_url || null,
        media_type || 'Text'
      ]
    );

    res.status(201).json({
      success: true,
      message: "Mesaj başarıyla eklendi.",
      message_data: {
        id: result.insertId,
        org_id,
        user_name,
        message,
        parent_id: parent_id || null,
        likes: 0,
        is_time_capsule: is_time_capsule ? 1 : 0,
        unlock_date: unlock_date || null,
        media_url: media_url || null,
        media_type: media_type || 'Text',
        created_at: new Date()
      }
    });
  } catch (error) {
    console.error("Add general message error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/messages/like/:messageId - Mesajı beğen
router.post("/like/:messageId", optionalAuth, requireListAccess(orgOfMessage), async (req, res) => {
  const { messageId } = req.params;

  try {
    const [result] = await pool.query(
      "UPDATE general_messages SET likes = likes + 1 WHERE id = ?",
      [messageId]
    );

    // Güncel beğeni sayısını çek
    const [msgs] = await pool.query("SELECT likes FROM general_messages WHERE id = ?", [messageId]);
    if (msgs.length === 0) {
      return res.status(404).json({ success: false, error: "Mesaj bulunamadı." });
    }

    res.json({
      success: true,
      likes: msgs[0].likes
    });
  } catch (error) {
    console.error("Like message error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// PUT /api/messages/:messageId - Mesajı düzenle
router.put("/:messageId", requireAuth, requireMessageAccess, async (req, res) => {
  const { messageId } = req.params;
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ success: false, error: "Mesaj boş bırakılamaz." });
  }
  if (hasBlockedWords(message)) {
    return res.status(400).json({ success: false, error: BLOCKED_WORDS_ERROR });
  }

  try {
    await pool.query("UPDATE general_messages SET message = ? WHERE id = ?", [message, messageId]);
    res.json({ success: true, message: "Mesaj başarıyla güncellendi." });
  } catch (error) {
    console.error("Edit message error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// DELETE /api/messages/:messageId - Mesajı sil
router.delete("/:messageId", requireAuth, requireMessageAccess, async (req, res) => {
  const { messageId } = req.params;

  try {
    await pool.query("DELETE FROM general_messages WHERE id = ?", [messageId]);
    res.json({ success: true, message: "Mesaj başarıyla silindi." });
  } catch (error) {
    console.error("Delete message error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/messages/contact-form - İletişim Formu Mesajı Kaydetme ve E-posta Gönderme
router.post("/contact-form", async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: "Lütfen adınızı, e-posta adresinizi ve mesajınızı doldurun." });
  }

  try {
    // 1. Save to Database
    await pool.query(
      "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [name, email, subject || null, message]
    );

    // 2. Site sahibine haber ver (adres sunucu ayarında durur)
    const notifyEmail = process.env.CONTACT_NOTIFY_EMAIL;
    if (notifyEmail && canNotify()) {
      const sub = String(subject || "Yeni İletişim Mesajı").replace(/\s+/g, " ").slice(0, 150);
      const dateStr = new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });

      const htmlBody = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; border: 1px solid #f4c0d1; border-radius: 16px; padding: 25px; color: #333; background: #fff; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #D4537E 0%, #B83A64 100%); color: white; padding: 16px 20px; border-radius: 12px; font-weight: bold; font-size: 16px; margin-bottom: 20px; box-shadow: 0 4px 10px rgba(212, 83, 126, 0.15);">
            ✉️ Web Sitesi İletişim Formundan Yeni Mesaj!
          </div>
          
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
            <tr style="border-bottom: 1px solid #fcf2f5;">
              <td style="padding: 8px 0; font-weight: bold; color: #888; width: 120px;">Adı Soyadı:</td>
              <td style="padding: 8px 0; color: #1a1a1a;"><strong>${escapeHtml(name)}</strong></td>
            </tr>
            <tr style="border-bottom: 1px solid #fcf2f5;">
              <td style="padding: 8px 0; font-weight: bold; color: #888;">E-posta Adresi:</td>
              <td style="padding: 8px 0; color: #1a1a1a;">${escapeHtml(email)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #fcf2f5;">
              <td style="padding: 8px 0; font-weight: bold; color: #888;">Tarih:</td>
              <td style="padding: 8px 0; color: #1a1a1a;">${dateStr}</td>
            </tr>
            <tr style="border-bottom: 1px solid #fcf2f5;">
              <td style="padding: 8px 0; font-weight: bold; color: #888;">Konu:</td>
              <td style="padding: 8px 0; color: #D4537E; font-weight: bold;">${escapeHtml(sub)}</td>
            </tr>
          </table>

          <div style="background: #fafafa; border-radius: 10px; padding: 18px; line-height: 1.6; font-size: 14.5px; border: 0.5px solid #e8e0e4; white-space: pre-wrap;">
${escapeHtml(message)}
          </div>

          <div style="margin-top: 25px; padding-top: 15px; border-top: 1px dashed #f4c0d1; text-align: center; font-size: 12px; color: #888;">
            💡 <i>Bu e-posta <strong>gozbebegim.com</strong> iletişim formu üzerinden gönderilmiştir.<br>
            Kullanıcıya doğrudan cevap yazmak için bu maili <strong>Yanıtla (Reply)</strong> demeniz yeterlidir.</i>
          </div>
        </div>
      `;

      const validReply = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(String(email));
      await sendEmail({
        to: notifyEmail,
        subject: `[Web Sitesi Mesajı] ${sub}`,
        html: htmlBody,
        replyTo: validReply ? String(email) : undefined
      });
    }

    res.json({
      success: true,
      message: "Mesajınız başarıyla alınmıştır! En kısa sürede sizinle iletişime geçeceğiz. 🌸"
    });
  } catch (error) {
    console.error("Save/Send contact message error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası oluştu. Mesajınız gönderilemedi." });
  }
});

module.exports = router;
