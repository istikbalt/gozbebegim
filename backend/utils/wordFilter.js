// Mesaj, yorum ve isimlerde ağır küfür ve hakaretleri yakalar.
// Yanlış yakalamamak önce gelir: "sık", "sıktı", "şık", "götür" gibi kelimeler ve Türkçe harfsiz
// yazımları ("cok sik", "SIKI SIKI") takılmamalı. Kaçanlar için şikâyet düğmesi var.
const TURKISH = {
  exact: new Set([
    "amk", "aq", "amq", "amını", "amcık", "amcik", "amcığı", "sikim", "sikimi",
    "göt", "götü", "götün", "götüne", "götünü", "piç", "piçi", "piçler", "piçin", "ibne", "ibneler", "oç", "pezevenk", "pezevengi",
    "puşt", "puştlar", "gavat", "kahpe", "kahpenin", "yarrak", "yarak", "yarrağı", "yarağı", "taşşak"
  ]),
  // Bu köklerle başlayan her kelime engellenir
  stems: ["orospu", "siktir", "sikey", "sikiş", "sikeri", "sikecem", "siktiğ", "yavşak", "yavsak", "kaltak"],
  // "Amina" bir isim olduğu için tek başına engellenmez
  phrase: /(?<!\p{L})am[ıi]na\s*(?:ko[yd]|sok|ça[kl]|cak)/u
};
const FOREIGN = {
  exact: new Set([
    "shit", "cunt", "cunts", "pussy", "whore", "slut", "nigger", "niggers", "nigga", "faggot", "fag", "rape", "porn", "porno",
    "fotze", "hure", "nutte", "wichser", "schlampe", "scheiße", "scheisse", "missgeburt", "ficken", "fickt"
  ]),
  stems: ["fuck", "motherfuck", "bitch", "asshole", "arschloch", "hurensohn"],
  // "Fick" bir soyadı olduğu için tek başına engellenmez
  phrase: /(?<!\p{L})fick\s+dich/u
};
const LEET = { 0: "o", 1: "ı", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s" };

function isBlockedWord(word, list) {
  // "1" hem ı hem i yerine yazılabilir
  const leet = word.replace(/[013457@$]/g, ch => LEET[ch]);
  const dotted = word.replace(/1/g, "i").replace(/[03457@$]/g, ch => LEET[ch]);
  return [word, leet, dotted]
    .flatMap(w => [w, w.replace(/(.)\1{2,}/gu, "$1")])
    .some(w => list.exact.has(w) || list.stems.some(stem => w.startsWith(stem)));
}

function isBlockedText(lower, list) {
  if (list.phrase.test(lower)) return true;
  if ((lower.match(/[\p{L}\p{N}@$]+/gu) || []).some(word => isBlockedWord(word, list))) return true;
  // "s i k t i r" veya "f.u.c.k" gibi harf harf yazımlar
  const spelled = lower.match(/(?<![\p{L}\p{N}])\p{L}(?:[\s.\-_*]+\p{L}(?![\p{L}\p{N}])){3,}/gu) || [];
  return spelled.some(s => isBlockedWord(s.replace(/[^\p{L}]/gu, ""), list));
}

// Büyük I harfi Türkçede ı, diğer dillerde i olur; her liste kendi dilinin kuralıyla aranır
function hasBlockedWords(...texts) {
  return texts.some(text => {
    const value = String(text ?? "").normalize("NFC");
    return isBlockedText(value.toLocaleLowerCase("tr-TR"), TURKISH) || isBlockedText(value.toLowerCase().normalize("NFC"), FOREIGN);
  });
}

const BLOCKED_WORDS_ERROR = "Yazınızda uygunsuz bir ifade var. Lütfen düzeltip tekrar deneyin.";

module.exports = { hasBlockedWords, BLOCKED_WORDS_ERROR };
