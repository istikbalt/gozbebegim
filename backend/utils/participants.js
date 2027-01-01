const pool = require("../database/db");

// Grup hediyesinin isim listesi: gifts.buyer_name yalnızca bu tablodan önceki katılımcıları tutar,
// sonrakiler gift_participants satırlarından gelir.
async function addGroupBuyerNames(gifts, db = pool) {
  const groupIds = gifts.filter(g => g.is_group).map(g => g.id);
  if (!groupIds.length) return gifts;
  let rows = [];
  try {
    [rows] = await db.query("SELECT gift_id, name FROM gift_participants WHERE gift_id IN (?) ORDER BY id", [groupIds]);
  } catch (error) {
    console.error("Group participants lookup error:", error.message);
  }
  return gifts.map(g => {
    if (!g.is_group) return g;
    const names = [g.buyer_name, ...rows.filter(r => r.gift_id === g.id).map(r => r.name)].filter(Boolean);
    return { ...g, buyer_name: names.join(" · ") || null };
  });
}

module.exports = { addGroupBuyerNames };
