// İletişim formu ve şikâyet bildirimleri aynı günlük sınırı paylaşır; şifre e-postalarının hakkı tükenmesin
const DAILY_NOTIFY_LIMIT = 30;
let notifyDay = "";
let notifyCount = 0;

function canNotify() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== notifyDay) {
    notifyDay = today;
    notifyCount = 0;
  }
  return ++notifyCount <= DAILY_NOTIFY_LIMIT;
}

module.exports = { canNotify };
