// Kalın ünlüyle bitse de ince "l" nedeniyle ince ek alan yaygın isimler (Kemal'in, Bilal'in)
const SOFT_L_NAMES = new Set(["kemal", "cemal", "celal", "bilal", "hilal", "nihal", "zuhal", "iclal", "meral", "visal"]);

const GENITIVE_VOWEL = {
  a: "ı", ı: "ı", e: "i", i: "i",
  o: "u", u: "u", ö: "ü", ü: "ü"
};

// Türkçe iyelik eki: Kaan'ın, Efe'nin, Umut'un, Gül'ün
function withTurkishGenitive(name) {
  const cleanName = String(name || "").trim();
  const normalized = cleanName
    .toLocaleLowerCase("tr-TR")
    .replace(/â/g, "a")
    .replace(/î/g, "i")
    .replace(/û/g, "u");

  const vowels = normalized.match(/[aıeioöuü]/g);
  const lastWord = normalized.split(/\s+/).pop();
  const suffixVowel = !vowels || SOFT_L_NAMES.has(lastWord)
    ? "i"
    : GENITIVE_VOWEL[vowels[vowels.length - 1]];
  const buffer = /[aıeioöuü]$/.test(normalized) ? "n" : "";

  return `${cleanName}'${buffer}${suffixVowel}n`;
}

// İngilizce sıra sayısı: 1st, 2nd, 3rd, 4th, 11th, 21st
function toEnglishOrdinal(value) {
  const n = Number(value);
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  return `${n}${{ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th"}`;
}

// Listenin başlığı, listenin dilinde
function buildListTitle({ childName, type, ageMilestone, lang }) {
  const age = type === "Yaş Günü" && ageMilestone ? ageMilestone : null;
  if (lang === "de") {
    if (type === "Doğum") return `Baby-Wunschliste von ${childName}`;
    if (type === "Yaş Günü") return `${age ? `${age}. ` : ""}Geburtstagsfeier von ${childName}`;
    if (type === "Sünnet") return `Beschneidungsfeier von ${childName}`;
    if (type === "Mezuniyet") return `Abschlussfeier von ${childName}`;
  }
  if (lang === "en") {
    if (type === "Doğum") return `${childName}'s Baby Shower & Registry`;
    if (type === "Yaş Günü") return `${childName}'s ${age ? `${toEnglishOrdinal(age)} ` : ""}Birthday Party`;
    if (type === "Sünnet") return `${childName}'s Circumcision Celebration`;
    if (type === "Mezuniyet") return `${childName}'s Graduation Party`;
  }
  return age
    ? `${withTurkishGenitive(childName)} ${age}. Yaş Günü Kutlaması`
    : `${withTurkishGenitive(childName)} ${type} Organizasyonu`;
}

module.exports = { withTurkishGenitive, toEnglishOrdinal, buildListTitle };
