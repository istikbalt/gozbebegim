const express = require("express");
const router = express.Router();
const pool = require("../database/db");
const { requireAuth, isOrgOwner } = require("../middleware/auth");
const { requireMoneyGifts } = require("../utils/features");

router.use(requireMoneyGifts);

const MAX_AMOUNT = 99999999.99; // DECIMAL(10,2) üst sınırı

// Arayüzden gelen etiketi (Çeyrek Altın, 100 TL, 20 €, Custom...) veritabanı ENUM değerine çevirir.
// "100 TL" gibi hazır tutarlarda tutarı da döndürür; tanınmayan tür için null döner.
function normalizeGiftType(rawType) {
  const type = String(rawType)
    .trim()
    .toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i");

  if (type === "ceyrek altin") return { giftType: "Ceyrek Altin", presetAmount: null };
  if (type === "gram altin") return { giftType: "Gram Altin", presetAmount: null };
  if (["nakit para", "diger nakit", "custom"].includes(type)) {
    return { giftType: "Nakit Para", presetAmount: null };
  }

  const preset = /^(\d+(?:[.,]\d+)?)\s*(?:tl|₺|€|eur|usd|\$)$/.exec(type);
  if (preset) return { giftType: "Nakit Para", presetAmount: Number(preset[1].replace(",", ".")) };

  return null;
}

// Takı kaydını, yalnızca oturum sahibi organizasyonun ebeveyniyse işleme açar
async function requireGiftOwner(req, res, next) {
  try {
    const [gifts] = await pool.query("SELECT org_id FROM gold_and_cash_gifts WHERE id = ?", [req.params.giftId]);
    if (gifts.length === 0) {
      return res.status(404).json({ success: false, error: "Takı bildirimi bulunamadı." });
    }
    if (!(await isOrgOwner(req.userId, gifts[0].org_id))) {
      return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
    }
    next();
  } catch (error) {
    console.error("Gold/cash gift owner check error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
}

// POST /api/gifting - Misafir Altın/Para (Takı) EFT bildiriminde bulunur
router.post("/", async (req, res) => {
  const { org_id, gift_type, amount, is_anonymous } = req.body;
  const buyer_name = String(req.body.buyer_name || "").trim();
  const buyer_phone = String(req.body.buyer_phone || "").trim();

  if (!org_id || !buyer_name || !buyer_phone || !gift_type) {
    return res.status(400).json({ success: false, error: "Eksik bilgi girdiniz." });
  }

  if (buyer_name.length > 255 || buyer_phone.length > 100) {
    return res.status(400).json({ success: false, error: "Geçersiz bilgi: ad veya iletişim bilgisi çok uzun." });
  }

  const normalized = normalizeGiftType(gift_type);
  if (!normalized) {
    return res.status(400).json({ success: false, error: "Geçersiz takı türü." });
  }

  const hasAmount = amount !== undefined && amount !== null && amount !== "";
  const parsedAmount = hasAmount ? Number(amount) : normalized.presetAmount;
  const isAmountValid = parsedAmount > 0 && parsedAmount <= MAX_AMOUNT;
  if ((parsedAmount !== null || normalized.giftType === "Nakit Para") && !isAmountValid) {
    return res.status(400).json({ success: false, error: "Geçersiz tutar. Lütfen geçerli bir tutar girin." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO gold_and_cash_gifts (org_id, buyer_name, buyer_phone, gift_type, amount, is_anonymous, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        org_id,
        buyer_name,
        buyer_phone,
        normalized.giftType,
        parsedAmount,
        is_anonymous ? 1 : 0
      ]
    );

    res.status(201).json({
      success: true,
      message: "EFT bildiriminiz başarıyla iletildi. Ebeveyn kontrolünden sonra takı sandığına eklenecektir. Teşekkür ederiz! 🪙",
      gift_id: result.insertId
    });
  } catch (error) {
    console.error("Submit gold/cash gift error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// GET /api/gifting/org/:orgId - Organizasyona ait tüm takıları listele (yalnızca organizasyon sahibi ebeveyn)
router.get("/org/:orgId", requireAuth, async (req, res) => {
  try {
    if (!(await isOrgOwner(req.userId, req.params.orgId))) {
      return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
    }

    const [gifts] = await pool.query(
      "SELECT * FROM gold_and_cash_gifts WHERE org_id = ? ORDER BY created_at DESC",
      [req.params.orgId]
    );
    // Anonim kalmak isteyen misafirin kimliğini ebeveyne de göndermiyoruz
    const visibleGifts = gifts.map(g => (g.is_anonymous ? { ...g, buyer_name: null, buyer_phone: null } : g));
    res.json({ success: true, gifts: visibleGifts });
  } catch (error) {
    console.error("Fetch gold/cash gifts error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/gifting/confirm/:giftId - Ebeveyn gelen takıyı/EFT'yi onaylar
router.post("/confirm/:giftId", requireAuth, requireGiftOwner, async (req, res) => {
  try {
    await pool.query(
      "UPDATE gold_and_cash_gifts SET status = 'Confirmed' WHERE id = ?",
      [req.params.giftId]
    );
    res.json({ success: true, message: "Takı başarıyla onaylandı ve sandığa eklendi! 💎" });
  } catch (error) {
    console.error("Confirm gold/cash gift error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// DELETE /api/gifting/:giftId - Ebeveyn gelen takıyı reddeder/siler
router.delete("/:giftId", requireAuth, requireGiftOwner, async (req, res) => {
  try {
    await pool.query("DELETE FROM gold_and_cash_gifts WHERE id = ?", [req.params.giftId]);
    res.json({ success: true, message: "Takı bildirimi silindi." });
  } catch (error) {
    console.error("Delete gold/cash gift error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

module.exports = router;
