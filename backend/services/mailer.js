// Resend ile e-posta gönderir; anahtar yoksa veya gönderim başarısızsa false döner
async function sendEmail({ to, subject, html, replyTo }) {
  if (!process.env.RESEND_API_KEY || !to) return false;
  try {
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "Gözbebeğim <info@gozbebegim.com>",
        to: [to],
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {})
      })
    });
    if (!resp.ok) console.error("[Mail] Resend reddetti:", resp.status);
    return resp.ok;
  } catch (err) {
    console.error("[Mail] Gönderim hatası:", err.message);
    return false;
  }
}

module.exports = { sendEmail };
