const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const pool = require("./database/db");

const app = express();
const PORT = process.env.PORT || 5001;
const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(__dirname, "..", "frontend", "uploads");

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

// Statik Dosyalar (assets vb. için)
app.use(express.static(path.join(__dirname, "..", "frontend")));
app.use("/uploads", express.static(UPLOADS_DIR));

// API Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/organizations", require("./routes/organizations"));
app.use("/api/gifts", require("./routes/gifts"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/gifting", require("./routes/gifting"));
app.use("/api/ai", require("./routes/ai"));
app.use("/api/circles", require("./routes/circles"));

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

// --- PRETTY URL ROUTE FOR SPECIFIC ORGANIZATIONS (Çoklu Dil Yönlendirmeli) ---
// Örn: gozbebegim.com/de/ayse-demir/zeynep-dogum-2025
app.get("/:lang/:parentSlug/:orgSlug", (req, res, next) => {
  const { lang, parentSlug } = req.params;
  if (lang !== "tr" && lang !== "en" && lang !== "de") {
    return next();
  }
  if (parentSlug === "api" || parentSlug === "assets") {
    return next();
  }
  res.sendFile(path.join(__dirname, "..", "frontend", "profil.html"));
});

// Örn: gozbebegim.com/ayse-demir/zeynep-dogum-2025
app.get("/:parentSlug/:orgSlug", (req, res, next) => {
  if (req.params.parentSlug === "api" || req.params.parentSlug === "assets" || req.params.parentSlug === "tr" || req.params.parentSlug === "en" || req.params.parentSlug === "de") {
    return next();
  }
  res.sendFile(path.join(__dirname, "..", "frontend", "profil.html"));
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

const { startEmailForwarder } = require("./services/emailForwarder");

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Gözbebeğim server running on port ${PORT}`);
  // Start the background email forwarding S3-to-Gmail routing service (only if enabled)
  startEmailForwarder();
});
