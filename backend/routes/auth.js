const express = require("express");
const crypto = require("crypto");
const router = express.Router();
const pool = require("../database/db");
const { sendEmail } = require("../services/mailer");
const { createSession, requireAuth } = require("../middleware/auth");
const { escapeHtml } = require("../utils/html");
const { deleteAccount } = require("../services/accountDeletion");

const MAX_RESET_ATTEMPTS = 5;

// Strong password hashing using Node.js built-in scrypt
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== "string") return { valid: false, needsRehash: false };

  if (storedHash.startsWith("scrypt$")) {
    const parts = storedHash.split("$");
    if (parts.length !== 3) return { valid: false, needsRehash: false };
    const [, salt, hexHash] = parts;
    const derived = crypto.scryptSync(String(password), salt, 64);
    const storedBuf = Buffer.from(hexHash, "hex");
    if (derived.length !== storedBuf.length) return { valid: false, needsRehash: false };
    return { valid: crypto.timingSafeEqual(derived, storedBuf), needsRehash: false };
  }

  // Legacy plaintext compatibility (auto-upgrades to scrypt on login)
  const a = Buffer.from(String(password));
  const b = Buffer.from(storedHash);
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
  return { valid, needsRehash: valid };
}

// Optional transactional email via Resend (free 3,000 emails/mo when RESEND_API_KEY is set)
async function sendResetEmail(toEmail, firstName, resetCode) {
  return sendEmail({
    to: toEmail,
    subject: "Gözbebeğim Şifre Sıfırlama Kodunuz",
    html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #f4c0d1; border-radius: 14px; padding: 24px; background: #fff;">
            <h2 style="color: #D4537E; margin-top: 0;">gözbebeğim.com</h2>
            <p>Merhaba <strong>${escapeHtml(firstName)}</strong>,</p>
            <p>Şifrenizi sıfırlamak için 6 haneli güvenlik kodunuz (15 dakika geçerlidir):</p>
            <div style="font-size: 28px; font-weight: 700; letter-spacing: 6px; text-align: center; padding: 14px; background: #FBEAF0; color: #993556; border-radius: 10px; margin: 18px 0;">
              ${resetCode}
            </div>
            <p style="font-size: 13px; color: #666;">Bu talebi siz oluşturmadıysanız bu e-postayı güvenle yoksayabilirsiniz.</p>
          </div>
        `
  });
}

// POST /api/auth/signup - Ebeveyn & Üye Kayıt
router.post("/signup", async (req, res) => {
  const { phone_number, email, password, first_name, last_name } = req.body;

  if (!password || !first_name || !last_name) {
    return res.status(400).json({ success: false, error: "Şifre, ad ve soyad alanları zorunludur." });
  }

  if (String(password).length < 6) {
    return res.status(400).json({ success: false, error: "Şifreniz en az 6 karakter olmalıdır." });
  }

  if (!phone_number && !email) {
    return res.status(400).json({ success: false, error: "Kayıt için en azından Telefon veya E-posta girilmelidir." });
  }

  try {
    // Telefon numarası kayıtlı mı kontrolü
    if (phone_number) {
      const [existingPhone] = await pool.query("SELECT id FROM users WHERE phone_number = ?", [phone_number]);
      if (existingPhone.length > 0) {
        return res.status(400).json({ success: false, error: "Bu telefon numarası zaten kayıtlı." });
      }
    }

    // E-posta kayıtlı mı kontrolü
    if (email) {
      const [existingEmail] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
      if (existingEmail.length > 0) {
        return res.status(400).json({ success: false, error: "Bu e-posta adresi zaten kayıtlı." });
      }
    }

    const passwordHash = hashPassword(password);
    const [result] = await pool.query(
      "INSERT INTO users (phone_number, email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?, ?)",
      [phone_number || null, email || null, passwordHash, first_name, last_name]
    );

    res.status(201).json({
      success: true,
      message: "Kayıt başarıyla tamamlandı.",
      user: {
        id: result.insertId,
        token: await createSession(result.insertId),
        phone_number: phone_number || null,
        email: email || null,
        first_name,
        last_name
      }
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası oluştu." });
  }
});

// POST /api/auth/login - Ebeveyn & Üye Giriş
router.post("/login", async (req, res) => {
  const { phone_number, email, password } = req.body;

  // phone_number alanı 'email_or_phone' olarak da kullanılabilir
  const identifier = phone_number || email;

  if (!identifier || !password) {
    return res.status(400).json({ success: false, error: "Giriş bilgileri ve şifre zorunludur." });
  }

  try {
    const [users] = await pool.query(
      "SELECT id, phone_number, email, password_hash, first_name, last_name FROM users WHERE phone_number = ? OR email = ?",
      [identifier, identifier]
    );

    if (users.length === 0) {
      return res.status(401).json({ success: false, error: "Hatalı giriş bilgileri veya şifre." });
    }

    const user = users[0];
    const check = verifyPassword(password, user.password_hash);
    if (!check.valid) {
      return res.status(401).json({ success: false, error: "Hatalı giriş bilgileri veya şifre." });
    }

    // Legacy plaintext password auto-upgrade
    if (check.needsRehash) {
      try {
        await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [hashPassword(password), user.id]);
      } catch (rehashErr) {
        console.error("Password rehash warning:", rehashErr.message);
      }
    }

    res.json({
      success: true,
      message: "Giriş başarılı.",
      user: {
        id: user.id,
        token: await createSession(user.id),
        phone_number: user.phone_number,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası oluştu." });
  }
});

// POST /api/auth/guest-signup - güvenli misafir kayıt (mevcut hesaba şifresiz girişi engeller)
router.post("/guest-signup", async (req, res) => {
  const { first_name, last_name, phone_number, email } = req.body;

  if (!first_name || !last_name) {
    return res.status(400).json({ success: false, error: "Ad ve soyad alanları zorunludur." });
  }

  if (!phone_number && !email) {
    return res.status(400).json({ success: false, error: "Kayıt için en azından Telefon veya E-posta girilmelidir." });
  }

  try {
    // Mevcut kullanıcı kontrolü: şifre olmadan başka bir hesaba girişe izin verme
    if (phone_number) {
      const [users] = await pool.query("SELECT id FROM users WHERE phone_number = ?", [phone_number]);
      if (users.length > 0) {
        return res.status(409).json({
          success: false,
          error: "Bu telefon numarası ile kayıtlı bir hesabınız var. Güvenliğiniz için lütfen giriş yapın."
        });
      }
    }

    if (email) {
      const [users] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
      if (users.length > 0) {
        return res.status(409).json({
          success: false,
          error: "Bu e-posta adresi ile kayıtlı bir hesabınız var. Güvenliğiniz için lütfen giriş yapın."
        });
      }
    }

    // Yeni misafir kullanıcı için güvenli rastgele şifre hash'i oluştur
    const tempPassword = crypto.randomBytes(12).toString("hex");
    const passwordHash = hashPassword(tempPassword);
    const [result] = await pool.query(
      "INSERT INTO users (phone_number, email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?, ?)",
      [phone_number || null, email || null, passwordHash, first_name, last_name]
    );

    res.status(201).json({
      success: true,
      message: "Misafir hesabınız başarıyla oluşturuldu ve oturum açıldı.",
      user: {
        id: result.insertId,
        token: await createSession(result.insertId),
        phone_number: phone_number || null,
        email: email || null,
        first_name,
        last_name
      }
    });
  } catch (error) {
    console.error("Guest signup error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası oluştu." });
  }
});

// GET /api/auth/children/:parentId - Ebeveynin tüm çocuklarını listele
router.get("/children/:parentId", requireAuth, async (req, res) => {
  if (String(req.userId) !== req.params.parentId) {
    return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
  }
  try {
    const [children] = await pool.query(
      "SELECT * FROM children WHERE parent_id = ? ORDER BY name ASC",
      [req.params.parentId]
    );
    res.json({ success: true, children });
  } catch (error) {
    console.error("Fetch children error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/auth/forgot-password - Güvenli Şifre Sıfırlama Kodu Talebi
router.post("/forgot-password", async (req, res) => {
  const { emailOrPhone } = req.body;

  if (!emailOrPhone) {
    return res.status(400).json({ success: false, error: "Lütfen kayıtlı e-posta veya telefon numaranızı girin." });
  }

  try {
    const [users] = await pool.query(
      "SELECT id, email, phone_number, first_name FROM users WHERE email = ? OR phone_number = ?",
      [emailOrPhone, emailOrPhone]
    );

    if (users.length > 0) {
      const user = users[0];
      const resetCode = String(crypto.randomInt(100000, 1000000));
      const resetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 dakika geçerli

      await pool.query(
        "UPDATE users SET reset_code = ?, reset_expires = ?, reset_attempts = 0 WHERE id = ?",
        [resetCode, resetExpires, user.id]
      );

      if (user.email) {
        await sendResetEmail(user.email, user.first_name, resetCode);
      }
    }

    // Hesap varlığını dışarı sızdırmadan ve kodu asla HTTP yanıtında dönmeden yanıt ver
    res.json({
      success: true,
      message: "Kayıtlı bir hesap bulunduysa şifre sıfırlama kodu e-posta adresinize gönderildi."
    });
  } catch (error) {
    console.error("Forgot password request error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası oluştu." });
  }
});

// POST /api/auth/reset-password - Şifre Yenileme
router.post("/reset-password", async (req, res) => {
  const { emailOrPhone, resetCode, newPassword } = req.body;

  if (!emailOrPhone || !resetCode || !newPassword) {
    return res.status(400).json({ success: false, error: "Lütfen tüm alanları doldurun." });
  }

  if (String(newPassword).length < 6) {
    return res.status(400).json({ success: false, error: "Yeni şifreniz en az 6 karakter olmalıdır." });
  }

  try {
    const [users] = await pool.query(
      "SELECT id, reset_code, reset_expires FROM users WHERE email = ? OR phone_number = ?",
      [emailOrPhone, emailOrPhone]
    );

    if (users.length === 0) {
      return res.status(400).json({ success: false, error: "Sıfırlama kodu geçersiz veya süresi dolmuş." });
    }

    const user = users[0];

    if (!user.reset_code) {
      return res.status(400).json({ success: false, error: "Sıfırlama kodu geçersiz veya süresi dolmuş." });
    }

    // Deneme hakkı kod karşılaştırılmadan önce atomik olarak düşülür; paralel istekler sınırı aşamaz
    const [attempt] = await pool.query(
      "UPDATE users SET reset_attempts = reset_attempts + 1 WHERE id = ? AND reset_code = ? AND reset_attempts < ?",
      [user.id, user.reset_code, MAX_RESET_ATTEMPTS]
    );
    if (attempt.affectedRows === 0) {
      return res.status(429).json({ success: false, error: "Çok fazla hatalı deneme yapıldı. Lütfen yeni bir kod talep edin." });
    }

    if (user.reset_code !== String(resetCode)) {
      return res.status(400).json({ success: false, error: "Girdiğiniz sıfırlama kodu geçersiz." });
    }

    if (new Date(user.reset_expires) < new Date()) {
      return res.status(400).json({ success: false, error: "Sıfırlama kodunun süresi dolmuş. Lütfen tekrar kod talep edin." });
    }

    const newPasswordHash = hashPassword(newPassword);
    await pool.query(
      "UPDATE users SET password_hash = ?, reset_code = NULL, reset_expires = NULL, reset_attempts = 0 WHERE id = ?",
      [newPasswordHash, user.id]
    );
    // Şifre değişince açık tüm oturumları kapat
    await pool.query("DELETE FROM user_sessions WHERE user_id = ?", [user.id]);

    res.json({
      success: true,
      message: "Şifreniz başarıyla değiştirildi! Yeni şifrenizle giriş yapabilirsiniz. 🔐"
    });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası oluştu." });
  }
});

// DELETE /api/auth/account - Üyenin kendi hesabını kalıcı olarak silmesi
// Misafir hesaplarının bilinen bir şifresi olmadığı için geçerli oturum ve açık onay yeterlidir
router.delete("/account", requireAuth, async (req, res) => {
  if (req.body?.confirm !== true) {
    return res.status(400).json({ success: false, error: "Hesabı silmek için onay gerekiyor." });
  }
  try {
    await deleteAccount(req.userId);
    res.json({ success: true, message: "Hesabınız ve bilgileriniz silindi." });
  } catch (error) {
    console.error("Delete account error:", error);
    res.status(500).json({ success: false, error: "Hesap silinemedi. Lütfen biraz sonra tekrar deneyin." });
  }
});

module.exports = router;
