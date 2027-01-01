const pool = require("../database/db");
const { deleteUnusedMedia } = require("./mediaCleanup");

const DELETED_NAME = "Ayrılan üye";

// Üyenin hesabını, listelerini ve yazdıklarını siler. Başkalarının listelerinde seçtiği hediyeler
// (aynı hediye iki kez alınmasın diye) alınmış kalır, ama adı ve iletişim bilgisi kaldırılır.
async function deleteAccount(userId) {
  const conn = await pool.getConnection();
  let media = [];
  try {
    await conn.beginTransaction();
    const [[user]] = await conn.query("SELECT id FROM users WHERE id = ? FOR UPDATE", [userId]);
    if (!user) {
      await conn.rollback();
      return false;
    }

    const [rows] = await conn.query(
      `SELECT media_url AS url FROM general_messages
         WHERE media_url IS NOT NULL AND (user_id = ? OR org_id IN (SELECT id FROM organizations WHERE parent_id = ?))
       UNION SELECT gift_photo FROM gifts
         WHERE gift_photo LIKE '%/%' AND gift_photo NOT LIKE 'data:%'
           AND (buyer_user_id = ? OR org_id IN (SELECT id FROM organizations WHERE parent_id = ?))`,
      [userId, userId, userId, userId]
    );
    media = rows.map(r => r.url);

    await conn.query("DELETE FROM content_reports WHERE author_id = ?", [userId]);
    await conn.query("DELETE FROM gift_comments WHERE user_id = ?", [userId]);
    await conn.query("DELETE FROM general_messages WHERE user_id = ?", [userId]);

    // Yalnızca hesaba bağlı kayıtlar değişir. Telefon ve e-posta doğrulanmadığı için onlarla eşleştirilmez:
    // yoksa biri başkasının numarasıyla kaydolup onun kayıtlarını silebilir.
    await conn.query(
      `UPDATE gifts
         SET buyer_name = CASE WHEN is_group OR buyer_name IS NULL THEN buyer_name ELSE ? END,
             gift_photo = NULL, buyer_phone = NULL, buyer_user_id = NULL
       WHERE buyer_user_id = ?`,
      [DELETED_NAME, userId]
    );
    await conn.query("UPDATE gift_participants SET name = ?, user_id = NULL WHERE user_id = ?", [DELETED_NAME, userId]);

    // Kurduğu aile çemberi, başka üye varsa en eski üyeye geçer
    const [circles] = await conn.query("SELECT id FROM family_circles WHERE creator_id = ?", [userId]);
    for (const circle of circles) {
      const [[heir]] = await conn.query(
        "SELECT user_id FROM circle_members WHERE circle_id = ? AND user_id <> ? ORDER BY joined_at, user_id LIMIT 1",
        [circle.id, userId]
      );
      if (!heir) continue;
      await conn.query("UPDATE family_circles SET creator_id = ? WHERE id = ?", [heir.user_id, circle.id]);
      await conn.query("UPDATE circle_members SET role = 'Admin' WHERE circle_id = ? AND user_id = ?", [circle.id, heir.user_id]);
    }

    // Listeler, çocuk bilgileri, oturumlar, engeller ve üyelikler bu satıra bağlı olarak silinir
    await conn.query("DELETE FROM users WHERE id = ?", [userId]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  await deleteUnusedMedia(media);
  return true;
}

module.exports = { deleteAccount };
