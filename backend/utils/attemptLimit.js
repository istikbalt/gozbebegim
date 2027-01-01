// Kod tahminini yavaşlatır: aynı bağlantıdan (IP) saatte en fazla "max" yanlış deneme
const WINDOW_MS = 60 * 60 * 1000;

function createAttemptLimit(max) {
  let failures = [];
  const ipOf = req => req.headers["x-real-ip"] || req.socket.remoteAddress; // Railway gerçek adresi bu başlıkta verir

  return {
    isBlocked(req) {
      const now = Date.now();
      failures = failures.filter(f => now - f.at < WINDOW_MS);
      const ip = ipOf(req);
      return failures.filter(f => f.ip === ip).length >= max;
    },
    recordFailure(req) {
      failures.push({ ip: ipOf(req), at: Date.now() });
    }
  };
}

module.exports = { createAttemptLimit };
