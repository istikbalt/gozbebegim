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

module.exports = { withTurkishGenitive, toEnglishOrdinal };
