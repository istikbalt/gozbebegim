const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const pool = require("./database/db");
const { SAMPLE_LISTS } = require("./utils/sampleLists");

const app = express();
const PORT = process.env.PORT || 5001;
const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(__dirname, "..", "frontend", "uploads");
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");
const PROFIL_HTML_PATH = path.join(FRONTEND_DIR, "profil.html");

function escapeHtmlAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getOccasionOgImage(type) {
  const t = String(type || "").toLowerCase();
  if (t.includes("yaş") || t.includes("yas")) return "https://gozbebegim.com/assets/occasion-yasgunu.jpg";
  if (t.includes("sünnet") || t.includes("sunnet")) return "https://gozbebegim.com/assets/occasion-sunnet.jpg";
  if (t.includes("mezuniyet")) return "https://gozbebegim.com/assets/occasion-mezuniyet.jpg";
  return "https://gozbebegim.com/assets/occasion-dogum.jpg";
}

async function renderProfileWithMeta(req, res) {
  const { parentSlug, orgSlug } = req.params;
  // Aile listelerinde sayfa başlığı ve WhatsApp önizlemesi hep geneldir: çocuğun adı, yeri ve notu yazılmaz
  if (!SAMPLE_LISTS.has(`${parentSlug}/${orgSlug}`)) {
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    return res.sendFile(PROFIL_HTML_PATH);
  }
  try {
    const html = fs.readFileSync(PROFIL_HTML_PATH, "utf8");
    const [rows] = await pool.query(
      "SELECT title, type, city, hospital, hospital_name, notes FROM organizations WHERE parent_slug = ? AND slug = ? LIMIT 1",
      [parentSlug, orgSlug]
    );
    if (!rows || rows.length === 0) {
      return res.sendFile(PROFIL_HTML_PATH);
    }

    const org = rows[0];
    const cleanTitle = `${org.title} — gözbebeğim.com`;
    const locationPart = [org.city, org.hospital_name || org.hospital].filter(Boolean).join(" · ");
    const rawDesc = org.notes
      ? `${locationPart ? locationPart + " — " : ""}${org.notes}`
      : `${org.title}${locationPart ? " (" + locationPart + ")" : ""} hediye listesini inceleyin, almak istediğiniz hediyeyi çakışmadan seçin.`;
    const cleanDesc = rawDesc.length > 180 ? rawDesc.slice(0, 177) + "..." : rawDesc;
    const canonicalUrl = `https://gozbebegim.com/${encodeURIComponent(parentSlug)}/${encodeURIComponent(orgSlug)}`;
    const ogImage = getOccasionOgImage(org.type);

    const injected = html
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(cleanTitle)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/>/i, `<meta name="description" content="${escapeHtmlAttr(cleanDesc)}" />\n  <link rel="canonical" href="${canonicalUrl}" />`)
      .replace(/<meta property="og:title" content="[^"]*"\s*\/>/i, `<meta property="og:title" content="${escapeHtmlAttr(cleanTitle)}" />\n  <meta property="og:url" content="${canonicalUrl}" />`)
      .replace(/<meta property="og:description" content="[^"]*"\s*\/>/i, `<meta property="og:description" content="${escapeHtmlAttr(cleanDesc)}" />`)
      .replace(/<meta property="og:image" content="[^"]*"\s*\/>/i, `<meta property="og:image" content="${ogImage}" />`)
      .replace(/<meta property="og:image:type" content="[^"]*"\s*\/>/i, `<meta property="og:image:type" content="image/jpeg" />`)
      .replace(/<meta name="twitter:card" content="[^"]*"\s*\/>/i, `<meta name="twitter:card" content="summary_large_image" />`)
      .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/i, `<meta name="twitter:title" content="${escapeHtmlAttr(cleanTitle)}" />`)
      .replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/i, `<meta name="twitter:description" content="${escapeHtmlAttr(cleanDesc)}" />`)
      .replace(/<meta name="twitter:image" content="[^"]*"\s*\/>/i, `<meta name="twitter:image" content="${ogImage}" />`);

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    return res.send(injected);
  } catch (err) {
    console.error("Dynamic OG render fallback:", err.message);
    return res.sendFile(PROFIL_HTML_PATH);
  }
}

// Kanonik domain 301 yönlendirmesi (www -> kök domain, sağlık uç noktaları hariç)
app.use((req, res, next) => {
  const host = (req.headers.host || "").toLowerCase().split(":")[0];
  if (host === "www.gozbebegim.com" && req.path !== "/api/health" && req.path !== "/healthz") {
    return res.redirect(301, `https://gozbebegim.com${req.originalUrl}`);
  }
  next();
});

// Middleware
app.use(cors({
  origin: function (origin, callback) {
    // Tüm origin'lere izin ver
    if (!origin) return callback(null, true);
    callback(null, true);
  },
  credentials: true
}));

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// Statik Dosyalar (assets için tarayıcı önbelleklemesi, HTML için taze içerik)
app.use(express.static(FRONTEND_DIR, {
  maxAge: "7d",
  setHeaders: (res, filePath) => {
    if (filePath.endsWith(".html")) {
      res.setHeader("Cache-Control", "no-cache");
    } else if (filePath.endsWith(".js") || filePath.endsWith(".css")) {
      res.setHeader("Cache-Control", "public, max-age=3600");
    }
  }
}));
app.use("/uploads", express.static(UPLOADS_DIR, { maxAge: "7d" }));

// API Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/organizations", require("./routes/organizations"));
app.use("/api/gifts", require("./routes/gifts"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/gifting", require("./routes/gifting"));
app.use("/api/ai", require("./routes/ai"));
app.use("/api/circles", require("./routes/circles"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/moderation", require("./routes/moderation"));

// --- CLEAN HTML ROUTES (Ugly .html uzantılarını gizlemek için - Çoklu Dil Destekli) ---
const cleanRoutes = [
  "/login", "/tr/login", "/en/login", "/de/login",
  "/signup", "/tr/signup", "/en/signup", "/de/signup",
  "/forgot-password", "/tr/forgot-password", "/en/forgot-password", "/de/forgot-password",
  "/dashboard", "/tr/dashboard", "/en/dashboard", "/de/dashboard",
  "/create-organization", "/tr/create-organization", "/en/create-organization", "/de/create-organization",
  "/hakkimizda", "/tr/hakkimizda", "/en/hakkimizda", "/de/hakkimizda",
  "/iletisim", "/tr/iletisim", "/en/iletisim", "/de/iletisim",
  "/impressum", "/tr/impressum", "/en/impressum", "/de/impressum",
  "/datenschutz", "/tr/datenschutz", "/en/datenschutz", "/de/datenschutz",
  "/privacy-policy", "/tr/privacy-policy", "/en/privacy-policy", "/de/privacy-policy",
  "/terms-of-service", "/tr/terms-of-service", "/en/terms-of-service", "/de/terms-of-service",
  "/gizlilik-politikasi", "/tr/gizlilik-politikasi", "/en/gizlilik-politikasi", "/de/gizlilik-politikasi",
  "/kullanim-kosullari", "/tr/kullanim-kosullari", "/en/kullanim-kosullari", "/de/kullanim-kosullari"
];

// Site sahibinin sayfası: veriler yalnızca yetkili oturuma döner
app.get("/yonetim", (req, res) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.sendFile(path.join(FRONTEND_DIR, "yonetim.html"));
});

app.get(cleanRoutes, (req, res) => {
  const cleanPath = req.path.replace(/\/(tr|en|de)/, "");
  let fileName = "index.html";
  if (cleanPath.startsWith("/login")) fileName = "login.html";
  else if (cleanPath.startsWith("/signup")) fileName = "signup.html";
  else if (cleanPath.startsWith("/forgot-password")) fileName = "forgot-password.html";
  else if (cleanPath.startsWith("/dashboard")) fileName = "dashboard.html";
  else if (cleanPath.startsWith("/create-organization")) fileName = "create-organization.html";
  else if (cleanPath.startsWith("/hakkimizda")) fileName = "hakkimizda.html";
  else if (cleanPath.startsWith("/iletisim")) fileName = "iletisim.html";
  else if (cleanPath.startsWith("/impressum")) fileName = "impressum.html";
  else if (cleanPath.startsWith("/datenschutz")) fileName = "datenschutz.html";
  else if (cleanPath.startsWith("/privacy-policy")) fileName = "privacy-policy.html";
  else if (cleanPath.startsWith("/terms-of-service")) fileName = "terms-of-service.html";
  else if (cleanPath.startsWith("/gizlilik-politikasi")) fileName = "gizlilik-politikasi.html";
  else if (cleanPath.startsWith("/kullanim-kosullari")) fileName = "kullanim-kosullari.html";
  
  res.sendFile(path.join(__dirname, "..", "frontend", fileName));
});

// --- PRETTY URL ROUTE FOR SPECIFIC ORGANIZATIONS (Çoklu Dil Yönlendirmeli + Dinamik OG) ---
// Örn: gozbebegim.com/de/ayse-demir/zeynep-dogum-2027
app.get("/:lang/:parentSlug/:orgSlug", (req, res, next) => {
  const { lang, parentSlug } = req.params;
  if (lang !== "tr" && lang !== "en" && lang !== "de") {
    return next();
  }
  if (parentSlug === "api" || parentSlug === "assets") {
    return next();
  }
  return renderProfileWithMeta(req, res);
});

// Örn: gozbebegim.com/ayse-demir/zeynep-dogum-2027
app.get("/:parentSlug/:orgSlug", (req, res, next) => {
  if (req.params.parentSlug === "api" || req.params.parentSlug === "assets" || req.params.parentSlug === "tr" || req.params.parentSlug === "en" || req.params.parentSlug === "de") {
    return next();
  }
  return renderProfileWithMeta(req, res);
});

// Ana Sayfa (Landing / Coming soon - Çoklu Dil Destekli)
app.get(["/", "/tr", "/en", "/de"], (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

// Lightweight liveness check for container platforms (Railway/Render)
app.get("/healthz", (req, res) => {
  res.status(200).json({ ok: true });
});

// Health check API (includes DB check)
app.get("/api/health", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS ok");
    res.json({ success: true, db: rows[0].ok === 1 });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Özel 404 Yakalayıcı
app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ success: false, error: "Endpoint bulunamadı." });
  }
  return res.status(404).sendFile(path.join(FRONTEND_DIR, "404.html"));
});

const { startEmailForwarder } = require("./services/emailForwarder");
const { startBackups } = require("./services/backup");

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Gözbebeğim server running on port ${PORT}`);
  // Start the background email forwarding S3-to-Gmail routing service (only if enabled)
  startEmailForwarder();
  startBackups();
});
