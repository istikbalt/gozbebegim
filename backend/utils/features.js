// Para ve takı alma (Takı Sandığı, IBAN) altyapısı hazır olana kadar kapalıdır.
// Açmak için ortam değişkeni: MONEY_GIFTS_ENABLED=true
const moneyGiftsEnabled = process.env.MONEY_GIFTS_ENABLED === "true";

function requireMoneyGifts(req, res, next) {
  if (!moneyGiftsEnabled) {
    return res.status(403).json({ success: false, error: "Takı Sandığı ve IBAN özelliği şu anda kapalıdır." });
  }
  next();
}

// Özellik kapalıyken kayıtlı IBAN bilgisi hiçbir yanıtta gönderilmez; sayfalar da takı sekmesini buna göre gizler
function hideMoneyFields(org) {
  if (moneyGiftsEnabled) return org;
  const { iban, iban_name, ...visibleOrg } = org;
  return visibleOrg;
}

module.exports = { moneyGiftsEnabled, requireMoneyGifts, hideMoneyFields };
