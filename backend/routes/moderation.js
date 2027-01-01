const crypto = require("crypto");
const express = require("express");
const router = express.Router();
const pool = require("../database/db");
const { optionalAuth, requireAuth } = require("../middleware/auth");
const { escapeHtml } = require("../utils/html");
const { sendEmail } = require("../services/mailer");
const { canNotify } = require("../utils/notifyQuota");
const { deleteUnusedMedia } = require("../services/mediaCleanup");

const SITE_URL = "https://gozbebegim.com";
const REASONS = { offensive: "Hakaret veya küfür", inappropriate: "Uygunsuz görsel veya içerik", spam: "Reklam veya spam", other: "Diğer" };
const REPORT_LIMIT = 20; // aynı bağlantıdan saatte
const SITE_LIMIT = 200;
let recentReports = [];

const CONTENT = {
  message: {
    remove: "DELETE FROM general_messages WHERE id = ?",
    select: `SELECT m.user_id, m.user_name, m.message AS text, m.media_url, o.id AS org_id, m.is_time_capsule AND m.unlock_date > NOW() AS locked, o.title, o.parent_slug, o.slug
             FROM general_messages m JOIN organizations o ON o.id = m.org_id WHERE m.id = ?`
  },
  comment: {
    remove: "DELETE FROM gift_comments WHERE id = ?",
    select: `SELECT c.user_id, c.user_name, c.comment AS text, NULL AS media_url, o.id AS org_id, 0 AS locked, o.title, o.parent_slug, o.slug
             FROM gift_comments c JOIN gifts g ON g.id = c.gift_id JOIN organizations o ON o.id = g.org_id WHERE c.id = ?`
  },
  // Hediyeye eklenen fotoğraf: kaldırılınca hediye listede kalır, fotoğrafı ve bağlantısı silinir
  gift: {
    remove: "UPDATE gifts SET gift_photo = NULL, gift_link = NULL WHERE id = ?",
    select: `SELECT g.buyer_user_id AS user_id, CASE WHEN g.is_anonymous THEN 'Sürpriz misafir' ELSE COALESCE(g.buyer_name, 'Bilinmiyor') END AS user_name,
                    CONCAT('Hediye fotoğrafı: ', g.name) AS text, g.gift_photo AS media_url, o.id AS org_id, 0 AS locked, o.title, o.parent_slug, o.slug
             FROM gifts g JOIN organizations o ON o.id = g.org_id WHERE g.id = ? AND g.gift_photo IS NOT NULL`
  }
};

// İçerik yalnızca listesinin adresiyle birlikte istenebilir; numara tahmin ederek başka listelere ulaşılamaz
async function loadContent(req, res) {
  const { content_type, content_id, parent_slug, slug } = req.body || {};
  const kind = Object.hasOwn(CONTENT, content_type) ? CONTENT[content_type] : null;
  const id = Number(content_id);
  if (!kind || !Number.isInteger(id) || id <= 0) {
    res.status(400).json({ success: false, error: "Geçersiz içerik." });
    return null;
  }
  const [[content]] = await pool.query(kind.select, [id]);
  if (!content || content.parent_slug !== parent_slug || content.slug !== slug) {
    res.status(404).json({ success: false, error: "İçerik bulunamadı." });
    return null;
  }
  return { ...content, id, type: content_type };
}

const hashToken = token => crypto.createHash("sha256").update(token).digest("hex");

// POST /api/moderation/report - Mesaj veya yorum şikâyeti (giriş gerekmez)
router.post("/report", optionalAuth, async (req, res) => {
  const reason = Object.hasOwn(REASONS, req.body?.reason) ? req.body.reason : null;
  if (!reason) return res.status(400).json({ success: false, error: "Lütfen bir neden seçin." });

  const now = Date.now();
  const ip = req.headers["x-real-ip"] || req.socket.remoteAddress;
  recentReports = recentReports.filter(r => now - r.at < 60 * 60 * 1000);
  if (recentReports.length >= SITE_LIMIT || recentReports.filter(r => r.ip === ip).length >= REPORT_LIMIT) {
    return res.status(429).json({ success: false, error: "Kısa sürede çok fazla şikâyet gönderildi. Lütfen biraz sonra tekrar deneyin." });
  }

  try {
    const content = await loadContent(req, res);
    if (!content) return;
    recentReports.push({ ip, at: now });

    const [[open]] = await pool.query(
      "SELECT id FROM content_reports WHERE content_type = ? AND content_id = ? AND status = 'Open' AND notified = 1 LIMIT 1",
      [content.type, content.id]
    );
    const token = crypto.randomBytes(32).toString("hex");
    const [saved] = await pool.query(
      `INSERT INTO content_reports (content_type, content_id, org_id, author_id, reporter_id, reason, review_token_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [content.type, content.id, content.org_id, content.user_id, req.userId, reason, hashToken(token)]
    );

    // Aynı içerik için haber verilmişse yeniden e-posta gönderilmez. Günlük sınır dolduysa şikâyet yalnızca kaydedilir.
    if (!open && !canNotify()) {
      console.error(`[Moderation] Günlük e-posta sınırı doldu, şikâyet yalnızca kaydedildi (${content.type} ${content.id}).`);
    } else if (!open) {
      const sent = await sendEmail({
        to: process.env.CONTACT_NOTIFY_EMAIL,
        subject: "Gözbebeğim: bir içerik şikâyet edildi",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #333;">
            <h2 style="color: #B83A64;">Bir içerik şikâyet edildi</h2>
            <p><strong>Neden:</strong> ${escapeHtml(REASONS[reason])}<br />
               <strong>Yazan:</strong> ${escapeHtml(content.user_name)}<br />
               <strong>Liste:</strong> <a href="${SITE_URL}/${encodeURIComponent(content.parent_slug)}/${encodeURIComponent(content.slug)}">${escapeHtml(content.title)}</a></p>
            <p style="background: #fafafa; border-radius: 10px; padding: 14px; white-space: pre-wrap;">${content.locked ? "Kilitli zaman kapsülü, metni burada gösterilmiyor." : escapeHtml(content.text)}</p>
            ${content.media_url ? "<p>Bu içerikte bir fotoğraf, video veya ses kaydı da var.</p>" : ""}
            <p><a href="${SITE_URL}/api/moderation/review/${token}" style="color: #B83A64; font-weight: 700;">İncele ve karar ver</a></p>
          </div>`
      });
      if (sent) await pool.query("UPDATE content_reports SET notified = 1 WHERE id = ?", [saved.insertId]);
      else console.error(`[Moderation] Şikâyet kaydedildi ama e-posta gönderilemedi (${content.type} ${content.id}).`);
    }
    res.status(201).json({ success: true, message: "Şikâyetiniz bize ulaştı. En kısa sürede inceleyeceğiz." });
  } catch (error) {
    console.error("Report error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/moderation/block - Mesajın veya yorumun yazarını engelle
router.post("/block", requireAuth, async (req, res) => {
  try {
    const content = await loadContent(req, res);
    if (!content) return;
    if (content.type === "gift") return res.status(400).json({ success: false, error: "Geçersiz içerik." });
    if (!content.user_id) {
      return res.status(400).json({ success: false, error: "Bu mesaj bir hesaba bağlı değil, yazan kişi engellenemiyor. Mesajı şikâyet edebilirsiniz." });
    }
    if (content.user_id === req.userId) {
      return res.status(400).json({ success: false, error: "Kendinizi engelleyemezsiniz." });
    }
    await pool.query(
      "INSERT IGNORE INTO user_blocks (blocker_id, blocked_id, blocked_name) VALUES (?, ?, ?)",
      [req.userId, content.user_id, content.user_name]
    );
    res.json({ success: true, message: "Kişi engellendi." });
  } catch (error) {
    console.error("Block error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// GET /api/moderation/blocks - Engellediğim kişiler
router.get("/blocks", requireAuth, async (req, res) => {
  try {
    const [blocks] = await pool.query(
      "SELECT id, blocked_name AS name FROM user_blocks WHERE blocker_id = ? ORDER BY created_at DESC, id DESC",
      [req.userId]
    );
    res.json({ success: true, blocks });
  } catch (error) {
    console.error("List blocks error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// DELETE /api/moderation/blocks/:id - Engeli kaldır
router.delete("/blocks/:id", requireAuth, async (req, res) => {
  try {
    await pool.query("DELETE FROM user_blocks WHERE id = ? AND blocker_id = ?", [req.params.id, req.userId]);
    res.json({ success: true });
  } catch (error) {
    console.error("Unblock error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// Şikâyet e-postasındaki inceleme sayfası. Bağlantıyı açmak tek başına hiçbir şeyi silmez.
function page(body) {
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" /><title>Şikâyet inceleme</title>
<style>body{font:17px/1.5 system-ui,sans-serif;max-width:560px;margin:40px auto;padding:0 20px;color:#211a1d}
blockquote{margin:16px 0;padding:14px;background:#f8f5f6;border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere}
button{font:inherit;font-weight:600;min-height:48px;padding:0 20px;margin:0 8px 8px 0;border-radius:10px;border:1px solid #cbbfc4;background:#fff}
button.remove{background:#b83a64;border-color:#b83a64;color:#fff}</style></head><body>${body}</body></html>`;
}

router.use("/review", (req, res, next) => {
  res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" });
  next();
});

async function findOpenReport(token) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const [[report]] = await pool.query(
    "SELECT * FROM content_reports WHERE review_token_hash = ? AND status = 'Open'",
    [hashToken(token)]
  );
  return report || null;
}

const CLOSED_PAGE = page("<h1>Bu şikâyet kapanmış</h1><p>İçerik silinmiş ya da karar daha önce verilmiş.</p>");

router.get("/review/:token", async (req, res) => {
  try {
    const report = await findOpenReport(req.params.token);
    const content = report && (await pool.query(CONTENT[report.content_type].select, [report.content_id]))[0][0];
    if (!content) return res.status(404).send(CLOSED_PAGE);
    const url = content.media_url || "";
    const media = /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(url)
      ? `<p><img src="${url}" alt="" style="max-width:100%;border-radius:10px" /></p>`
      : /^(https?:\/\/|\/uploads\/)/.test(url)
      ? `<p><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Ekli dosyayı aç</a></p>` : "";
    const body = `<blockquote>${escapeHtml(content.text)}</blockquote>${media}`;
    res.send(page(`<h1>Şikâyet inceleme</h1>
      <p><strong>Neden:</strong> ${escapeHtml(REASONS[report.reason])}<br /><strong>Yazan:</strong> ${escapeHtml(content.user_name)}<br /><strong>Liste:</strong> ${escapeHtml(content.title)}</p>
      ${content.locked ? `<details><summary>Kilitli zaman kapsülü: içeriği göster</summary>${body}</details>` : body}
      <form method="post"><button class="remove" name="action" value="remove">İçeriği sil</button><button name="action" value="keep">Kalsın</button></form>`));
  } catch (error) {
    console.error("Review page error:", error);
    res.status(500).send(page("<h1>Sunucu hatası</h1>"));
  }
});

router.post("/review/:token", async (req, res) => {
  try {
    const report = await findOpenReport(req.params.token);
    if (!report) return res.status(404).send(CLOSED_PAGE);
    const action = req.body?.action;
    if (action !== "remove" && action !== "keep") return res.status(400).send(page("<h1>Geçersiz seçim</h1>"));

    if (action === "remove") {
      const kind = CONTENT[report.content_type];
      const [[content]] = await pool.query(kind.select, [report.content_id]);
      await pool.query(kind.remove, [report.content_id]);
      if (content?.media_url) await deleteUnusedMedia([content.media_url]);
    }
    await pool.query(
      "UPDATE content_reports SET status = ? WHERE content_type = ? AND content_id = ? AND status = 'Open'",
      [action === "remove" ? "Removed" : "Kept", report.content_type, report.content_id]
    );
    res.send(page(action === "remove" ? "<h1>İçerik silindi</h1>" : "<h1>İçerik yerinde kaldı</h1>"));
  } catch (error) {
    console.error("Review action error:", error);
    res.status(500).send(page("<h1>Sunucu hatası</h1>"));
  }
});

module.exports = router;
