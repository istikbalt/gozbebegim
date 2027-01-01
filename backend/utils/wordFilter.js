// Mesaj, yorum ve isimlerde ağır küfür ve hakaretleri yakalar.
// Türkçe harfler korunur: "sık", "şık", "götür" gibi günlük kelimeler takılmamalı.
const EXACT = new Set([
  "amk", "aq", "amq", "amına", "amını", "amcık", "amcik", "amcığı", "sik", "siki", "sikim", "sikin", "sikini", "sikimi",
  "göt", "götü", "götün", "götüne", "götünü", "piç", "piçi", "piçler", "piçin", "ibne", "ibneler", "oç", "pezevenk", "pezevengi",
  "puşt", "puştlar", "gavat", "kahpe", "kahpenin", "yarrak", "yarak", "yarrağı", "yarağı", "taşşak",
  "shit", "cunt", "cunts", "pussy", "whore", "slut", "nigger", "niggers", "nigga", "faggot", "fag", "rape", "porn", "porno",
  "fotze", "hure", "nutte", "wichser", "schlampe", "scheiße", "scheisse", "missgeburt"
]);
// Bu köklerle başlayan her kelime engellenir; yalnızca başka kelimeyle karışmayan kökler burada
const STEMS = [
  "orospu", "siktir", "sikey", "sikiş", "sikis", "sikti", "sikeri", "sikecem", "siktiğ", "yavşak", "yavsak", "kaltak", "fuck", "motherfuck",
  "bitch", "asshole", "arschloch", "hurensohn", "ficken", "fick"
];
const LEET = { 0: "o", 1: "ı", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s" };

function matches(word) {
  return EXACT.has(word) || STEMS.some(stem => word.startsWith(stem));
}

function isBlockedWord(word) {
  // "1" hem ı hem i yerine yazılabilir
  const leet = word.replace(/[013457@$]/g, ch => LEET[ch]);
  const dotted = word.replace(/1/g, "i").replace(/[03457@$]/g, ch => LEET[ch]);
  return [word, leet, dotted].some(w => matches(w) || matches(w.replace(/(.)\1{2,}/gu, "$1")));
}

function hasBlockedWords(...texts) {
  return texts.some(text => {
    // İngilizce/Almanca kelimelerde büyük I harfi "i" olur; iki küçültme de denenir
    const value = String(text ?? "").normalize("NFC");
    return [value.toLocaleLowerCase("tr-TR"), value.toLowerCase().normalize("NFC")].some(lower => {
      const words = lower.match(/[\p{L}\p{N}@$]+/gu) || [];
      if (words.some(isBlockedWord)) return true;
      // "s i k t i r" veya "f.u.c.k" gibi harf harf yazımlar
      const spelled = lower.match(/(?<![\p{L}\p{N}])\p{L}(?:[\s.\-_*]+\p{L}(?![\p{L}\p{N}])){3,}/gu) || [];
      return spelled.some(s => isBlockedWord(s.replace(/[^\p{L}]/gu, "")));
    });
  });
}

const BLOCKED_WORDS_ERROR = "Yazınızda uygunsuz bir ifade var. Lütfen düzeltip tekrar deneyin.";

module.exports = { hasBlockedWords, BLOCKED_WORDS_ERROR };
