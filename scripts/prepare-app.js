// Capacitor "copy" adımından sonra çalışır ve yalnızca uygulamaya kopyalanan sayfaları düzenler:
// web reklam/analiz kodlarını çıkarır (AdSense uygulama içi web görünümünde kullanılamaz),
// yalnızca siteye ait dosyaları siler, config.js yüklemeyen sayfalara ekler.
const fs = require("fs");
const path = require("path");

const TARGETS = { ios: "ios/App/App/public", android: "android/app/src/main/assets/public" };
const SITE_ONLY = ["preview", "uploads", "yonetim.html", "google06c41aa10988c1ee.html", "robots.txt", "sitemap.xml"];

function prepareHtml(html) {
  let out = html
    .replace(/[ \t]*<!-- Google tag \(gtag\.js\) -->\r?\n?/g, "")
    .replace(/[ \t]*<script\b[^>]*(?:googletagmanager\.com|googlesyndication\.com)[^>]*>\s*<\/script>\r?\n?/g, "")
    .replace(/[ \t]*<script>(?:(?!<\/script>)[\s\S])*?function gtag\(\)(?:(?!<\/script>)[\s\S])*<\/script>\r?\n?/g, "");
  if (!out.includes("/js/config.js")) {
    out = out.replace("</head>", '  <script src="/js/config.js"></script>\n</head>');
  }
  if (/googletagmanager|googlesyndication|function gtag\(/.test(out)) {
    throw new Error("Reklam/analiz kodu tamamen çıkarılamadı.");
  }
  return out;
}

function prepareDir(dir) {
  for (const name of SITE_ONLY) fs.rmSync(path.join(dir, name), { recursive: true, force: true });
  for (const name of fs.readdirSync(dir).filter(f => f.endsWith(".html"))) {
    const file = path.join(dir, name);
    fs.writeFileSync(file, prepareHtml(fs.readFileSync(file, "utf8")));
  }
}

const target = TARGETS[process.env.CAPACITOR_PLATFORM_NAME];
if (target) prepareDir(path.join(__dirname, "..", target));
