const crypto = require("crypto");
const express = require("express");
const router = express.Router();
const pool = require("../database/db");
const { optionalAuth, requireAuth, isOrgOwner } = require("../middleware/auth");
const { addGroupBuyerNames } = require("../utils/participants");
const { getHiddenAuthorIds } = require("../utils/blocks");
const { moneyGiftsEnabled, requireMoneyGifts, hideMoneyFields } = require("../utils/features");
const { buildListTitle } = require("../utils/naming");
const { randomKey, randomListSlug, checkListAccess, BLOCKED_ERROR } = require("../utils/guestAccess");
const { SAMPLE_LISTS } = require("../utils/sampleLists");

const MAX_SLUG_ATTEMPTS = 100;
const SLUG_LOCK_TIMEOUT_SECONDS = 10;

const templateTranslations = {
  de: {
    "Kıyafet": "Kleidung",
    "Uyku": "Schlafen",
    "Oyuncak": "Spielzeug",
    "Banyo": "Baden",
    "Ulaşım": "Kinderwagen & Sitze",
    "Beslenme": "Füttern",
    "Güvenlik": "Sicherheit",
    "Takı & Altın": "Geldgeschenke",
    "Diğer": "Andere",
    "Teknoloji": "Technologie",
    "Eğitim/Kitap": "Bücher & Lernen",
    "Spor/Aktivite": "Aktivität & Sport",
    "Kız bebek giysi seti (Pembe/Ekru)": "Mädchen-Bekleidungsset (Rosa/Ecru)",
    "Pembe organik bebek battaniyesi": "Rosa Bio-Babydecke",
    "Kız bebek saç bandı ve patiği seti": "Mädchen-Haarband und Babyschuhe Set",
    "Peluş tavşan uyku arkadaşı": "Plüschhase Kuscheltier",
    "Kız bebek şampuan & bakım seti": "Baby-Shampoo & Pflegeset (Mädchen)",
    "Bebek arabası (Travel sistem)": "Kinderwagen (Kombi-Reisesystem)",
    "Mama sandalyesi": "Hochstuhl",
    "Bebek telsizi & monitörü": "Babyphone & Kamera-Monitor",
    "Altın takısı (Çeyrek Altın)": "Geldgeschenk (SEPA IBAN)",
    "Erkek bebek giysi seti (Mavi/Ekru)": "Jungen-Bekleidungsset (Blau/Ecru)",
    "Mavi organik bebek battaniyesi": "Blaue Bio-Babydecke",
    "Erkek bebek papyonlu tulum ve patiği seti": "Jungen-Strampler mit Fliege und Babyschuhe Set",
    "Peluş ayı uyku arkadaşı": "Plüschbär Kuscheltier",
    "Erkek bebek şampuan & bakım seti": "Baby-Shampoo & Pflegeset (Jungen)",
    "Unisex pamuklu bebek giysi seti": "Unisex Baumwoll-Babybekleidungsset",
    "Unisex soft organik bebek battaniyesi": "Weiche Unisex Bio-Babydecke",
    "Eğitici oyun halısı (Baby play gym)": "Lernspielmatte (Baby Play Gym)",
    "Bebek bakım sırt çantası": "Wickelrucksack",
    "Sünnet kıyafeti ve şapkası seti": "Beschnittene festliche Kleidung & Hut Set",
    "Uzaktan kumandalı drifter araba": "Ferngesteuertes Drifter-Auto",
    "Lego Duplo büyük set": "Großes Lego Duplo Set",
    "Çocuk Akıllı Saat (Mavi)": "Kinder-Smartwatch (Blau)",
    "Nakit takı havuzu (EFT)": "Geldgeschenk Topf (SEPA)",
    "Sünnet kıyafeti ve pelerini seti": "Beschnittene festliche Kleidung & Umhang Set",
    "Bisiklet (20 Jant - Dağ Tipi)": "Kinderfahrrad (20 Zoll - Mountainbike)",
    "Lego Ninjago büyük set": "Großes Lego Ninjago Set",
    "PlayStation 5 (Grup Hediyesi)": "PlayStation 5 (Gruppengeschenk)",
    "Sevimli mezuniyet elbisesi (Kız)": "Süßes Abschlusskleid (Mädchen)",
    "Instax Mini anlık kamera (Pembe)": "Instax Mini Sofortbildkamera (Rosa)",
    "Çocuk Akıllı Saat (Pembe)": "Kinder-Smartwatch (Rosa)",
    "Eğitici kutu oyunları (Monopoly/Tabu)": "Lernbrettspiele (Monopoly/Tabu)",
    "Genç kitap serisi (10 Kitap)": "Jugendbuchreihe (10 Bücher)",
    "Şık mezuniyet takımı (Erkek)": "Schicker Abschlussanzug (Jungen)",
    "Mikroskop seti (Eğitici/Işıklı)": "Mikroskop-Set (Lernspielzeug)",
    "Lego Creator 3'ü 1 arada set": "Lego Creator 3-in-1 Set",
    "Macera kitapları serisi (10 Kitap)": "Abenteuerbuchreihe (10 Bücher)",
    "Kablosuz bluetooth kulak üstü kulaklık": "Kabellose Over-Ear-Kopfhörer",
    "Akıllı bileklik / spor takip saati": "Fitness-Tracker / Sport-Smartwatch",
    "Ergonomik okul sırt çantası": "Ergonomischer Schulrucksack",
    "Dünya Klasikleri serisi (15 Kitap)": "Weltklassiker-Buchreihe (15 Bücher)",
    "Teleskop başlangıç seti": "Teleskop-Einsteiger-Set",
    "Kablosuz gürültü engelleyici kulaklık": "Kabellose Kopfhörer mit aktiver Geräuschunterdrückung",
    "E-kitap okuyucu (Kindle Touch)": "E-Book-Reader (Kindle Touch)",
    "Üniversite hazırlık kitapları seti": "Vorbereitungsbücher-Set für die Uni",
    "Taşınabilir bluetooth hoparlör": "Tragbarer Bluetooth-Lautsprecher",
    "Şık mezuniyet deri sırt çantası": "Schicker Abschluss-Lederrucksack",
    "İlk adım pembe ayakkabısı": "Rosa Lauflernschuhe",
    "Konuşan peluş pembe tavşan": "Sprechender Plüschhase (Rosa)",
    "Bebek aktivite masası (Pembe)": "Baby-Aktivitätstisch (Rosa)",
    "Kız bebek pamuklu doğum günü elbisesi": "Baumwoll-Geburtstagskleid für Baby-Mädchen",
    "İlk adım mavi ayakkabısı": "Blaue Lauflernschuhe",
    "Konuşan eğitici köpekçik": "Sprechender Lernhund",
    "Bebek aktivite masası (Mavi)": "Baby-Aktivitätstisch (Blau)",
    "Erkek bebek papyonlu doğum günü tulumu": "Geburtstagsstrampler mit Fliege für Baby-Jungs",
    "İlk adım unisex bebek patiği": "Unisex Lauflern-Babyschuhe",
    "Eğitici aktivite masası": "Lern-Aktivitätstisch",
    "Montessori ahşap oyuncak seti": "Montessori Holzspielzeug-Set",
    "Sallanan ahşap at": "Schaukelpferd aus Holz",
    "İlk yaşım anı albümü": "Mein erstes Jahr - Erinnerungsalbum",
    "Barbie rüya evi seti": "Barbie Traumhaus Set",
    "Lego Duplo aile evi pembe set": "Lego Duplo Familienhaus (Rosa)",
    "3 Tekerlekli pembe scooter": "3-Rad-Roller (Rosa)",
    "Resimli kız çocuk masal kitapları": "Bebilderte Märchenbücher für Mädchen",
    "Disney prenses kostümü (Elsa/Pamuk Prenses)": "Disney Prinzessin Kostüm (Elsa/Schneewittchen)",
    "Hot Wheels çılgın viraj pist seti": "Hot Wheels Trackset",
    "Lego Duplo şantiye araçları seti": "Lego Duplo Baustellenfahrzeuge Set",
    "3 Tekerlekli mavi scooter": "3-Rad-Roller (Blau)",
    "Oyuncak ahşap tamir tezgahı seti": "Werkbank-Spielset aus Holz",
    "Süper kahraman kostümü (Örümcek Adam/Batman)": "Superhelden-Kostüm (Spider-Man/Batman)",
    "Lego Duplo büyük yaratıcı kutu": "Lego Duplo Große Steinebox",
    "Oyun çadırı (Kızılderili temalı unisex)": "Spielzelt (Tipi-Design)",
    "Akülü araba (Unisex)": "Elektro-Kinderauto (Unisex)",
    "Çocuk oyun kili & oyun hamuru dev seti": "Knete-Riesenset",
    "Eğitici sesli çocuk hikaye kitapları": "Lernhörbücher für Kinder",
    "Pembe 20 Jant sepetli bisiklet": "Rosa 20-Zoll-Fahrrad mit Korb",
    "Lego Friends büyük otel seti": "Großes Lego Friends Hotel Set",
    "Akıllı çocuk saati (Pembe)": "Kinder-Smartwatch (Rosa)",
    "Kız çocuk boncuklu takı tasarım seti": "Schmuckset zum Basteln für Mädchen",
    "Barbie meslekler bebekleri seti": "Barbie Karrierepuppen Set",
    "Mavi 20 Jant dağ bisikleti": "Blaues 20-Zoll-Mountainbike",
    "Lego City polis merkezi seti": "Lego City Polizeistation Set",
    "Akıllı çocuk saati (Mavi)": "Kinder-Smartwatch (Blau)",
    "Nerf Elite dart tabancası": "Nerf Elite Spielzeugblaster",
    "Uzaktan kumandalı arazi cipi (RC Jeep)": "Ferngesteuertes Geländefahrzeug (RC Jeep)",
    "Bisiklet (20 Jant unisex)": "Kinderfahrrad (20 Zoll unisex)",
    "Akıllı çocuk saati (Siyah/Nötr)": "Kinder-Smartwatch (Schwarz/Neutral)",
    "Eğitici kutu oyunları seti (Monopoly/Scrabble)": "Brettspiele-Set (Monopoly/Scrabble)",
    "Çocuk teleskobu başlangıç seti": "Kinder-Teleskop Einsteiger-Set",
    "Instax Mini anlık fotoğraf makinesi": "Instax Mini Sofortbildkamera",
    "Bluetooth kulaküstü kulaklık (Pembe/Gold)": "Bluetooth Over-Ear-Kopfhörer (Rosa/Gold)",
    "Dijital çizim tableti ve kalemi": "Digitales Zeichentablett mit Stift",
    "Genç kız sürükleyici roman seti (10 Kitap)": "Jugendromane-Set für Mädchen (10 Bücher)",
    "Kişisel bakım ve makyaj çantası seti": "Körperpflege- und Kosmetiktaschenset",
    "Profesyonel oyuncu kulaklığı & mouse seti": "Professionelles Gaming-Headset & Maus Set",
    "Bluetooth kulaküstü kulaklık (Siyah/Mat)": "Bluetooth Over-Ear-Kopfhörer (Mattschwarz)",
    "Lego Technic spor araba seti": "Lego Technic Sportwagen Set",
    "Tuttuğu takımın lisanslı orijinal forması": "Lizenziertes Trikot des Lieblingsvereins",
    "Akıllı bileklik / spor takip saati": "Fitness-Tracker / Sportuhr",
    "Kablosuz bluetooth kulaküstü kulaklık": "Kabellose Bluetooth-Kopfhörer",
    "Dünya Klasikleri kitap seti (20 Kitap)": "Weltklassiker-Bücherregal (20 Bücher)",
    "Taşınabilir kablosuz bluetooth hoparlör": "Tragbarer kabelloser Bluetooth-Lautsprecher",
    "Ergonomik genç sırt çantası": "Ergonomischer Jugendrucksack",
    "Akıllı saat / spor izleme bilekliği": "Smartwatch / Fitness-Armband"
  },
  en: {
    "Kıyafet": "Clothing",
    "Uyku": "Sleeping",
    "Oyuncak": "Toys",
    "Banyo": "Bath",
    "Ulaşım": "Strollers & Car Seats",
    "Beslenme": "Feeding",
    "Güvenlik": "Safety",
    "Takı & Altın": "Cash Gift",
    "Diğer": "Other",
    "Teknoloji": "Technology",
    "Eğitim/Kitap": "Books & Education",
    "Spor/Aktivite": "Activity & Sports",
    "Kız bebek giysi seti (Pembe/Ekru)": "Baby girl clothing set (Pink/Cream)",
    "Pembe organik bebek battaniyesi": "Pink organic baby blanket",
    "Kız bebek saç bandı ve patiği seti": "Baby girl headband & booties set",
    "Peluş tavşan uyku arkadaşı": "Plush bunny sleep companion",
    "Kız bebek şampuan & bakım seti": "Baby shampoo & care set (Girl)",
    "Bebek arabası (Travel sistem)": "Baby stroller (Travel system)",
    "Mama sandalyesi": "High chair",
    "Bebek telsizi & monitörü": "Baby monitor & camera",
    "Altın takısı (Çeyrek Altın)": "Cash Gift Contribution",
    "Erkek bebek giysi seti (Mavi/Ekru)": "Baby boy clothing set (Blue/Cream)",
    "Mavi organik bebek battaniyesi": "Blue organic baby blanket",
    "Erkek bebek papyonlu tulum ve patiği seti": "Baby boy bowtie romper & booties set",
    "Peluş ayı uyku arkadaşı": "Plush bear sleep companion",
    "Erkek bebek şampuan & bakım seti": "Baby shampoo & care set (Boy)",
    "Unisex pamuklu bebek giysi seti": "Unisex cotton baby clothing set",
    "Unisex soft organik bebek battaniyesi": "Soft unisex organic baby blanket",
    "Eğitici oyun halısı (Baby play gym)": "Educational play mat (Baby play gym)",
    "Bebek bakım sırt çantası": "Baby diaper backpack",
    "Sünnet kıyafeti ve şapkası seti": "Festive circumcision clothing & hat set",
    "Uzaktan kumandalı drifter araba": "Remote control drift car",
    "Lego Duplo büyük set": "Lego Duplo large set",
    "Çocuk Akıllı Saat (Mavi)": "Kids Smartwatch (Blue)",
    "Nakit takı havuzu (EFT)": "Cash Gift Contribution",
    "Sünnet kıyafeti ve pelerini seti": "Festive circumcision clothing & cape set",
    "Bisiklet (20 Jant - Dağ Tipi)": "Kids bike (20 inch - Mountain bike)",
    "Lego Ninjago büyük set": "Lego Ninjago large set",
    "PlayStation 5 (Grup Hediyesi)": "PlayStation 5 (Group Gift)",
    "Sevimli mezuniyet elbisesi (Kız)": "Cute graduation dress (Girl)",
    "Instax Mini anlık kamera (Pembe)": "Instax Mini instant camera (Pink)",
    "Çocuk Akıllı Saat (Pembe)": "Kids Smartwatch (Pink)",
    "Eğitici kutu oyunları (Monopoly/Tabu)": "Educational board games (Monopoly/Taboo)",
    "Genç kitap serisi (10 Kitap)": "Young readers book set (10 books)",
    "Şık mezuniyet takımı (Erkek)": "Stylish graduation suit (Boy)",
    "Mikroskop seti (Eğitici/Işıklı)": "Microscope set (Educational/Lighted)",
    "Lego Creator 3'ü 1 arada set": "Lego Creator 3-in-1 set",
    "Macera kitapları serisi (10 Kitap)": "Adventure books series (10 books)",
    "Kablosuz bluetooth kulak üstü kulaklık": "Wireless bluetooth over-ear headphones",
    "Akıllı bileklik / spor takip saati": "Fitness tracker / sports smartwatch",
    "Ergonomik okul sırt çantası": "Ergonomic school backpack",
    "Dünya Klasikleri serisi (15 Kitap)": "World Classics set (15 books)",
    "Teleskop başlangıç seti": "Telescope starter set",
    "Kablosuz gürültü engelleyici kulaklık": "Wireless active noise-cancelling headphones",
    "E-kitap okuyucu (Kindle Touch)": "E-book reader (Kindle Touch)",
    "Üniversite hazırlık kitapları seti": "University prep book set",
    "Taşınabilir bluetooth hoparlör": "Portable bluetooth speaker",
    "Şık mezuniyet deri sırt çantası": "Stylish graduation leather backpack",
    "İlk adım pembe ayakkabısı": "Pink first-step shoes",
    "Konuşan peluş pembe tavşan": "Talking plush bunny (Pink)",
    "Bebek aktivite masası (Pembe)": "Baby activity table (Pink)",
    "Kız bebek pamuklu doğum günü elbisesi": "Cotton birthday dress for baby girl",
    "İlk adım mavi ayakkabısı": "Blue first-step shoes",
    "Konuşan eğitici köpekçik": "Talking educational puppy",
    "Bebek aktivite masası (Mavi)": "Baby activity table (Blue)",
    "Erkek bebek papyonlu doğum günü tulumu": "Birthday romper with bowtie for baby boy",
    "İlk adım unisex bebek patiği": "First-step unisex booties",
    "Eğitici aktivite masası": "Educational activity table",
    "Montessori ahşap oyuncak seti": "Montessori wooden toy set",
    "Sallanan ahşap at": "Wooden rocking horse",
    "İlk yaşım anı albümü": "My first year memory album",
    "Barbie rüya evi seti": "Barbie dreamhouse set",
    "Lego Duplo aile evi pembe set": "Lego Duplo family house pink set",
    "3 Tekerlekli pembe scooter": "3-Wheel scooter (Pink)",
    "Resimli kız çocuk masal kitapları": "Illustrated story books for girls",
    "Disney prenses kostümü (Elsa/Pamuk Prenses)": "Disney princess costume (Elsa/Snow White)",
    "Hot Wheels çılgın viraj pist seti": "Hot Wheels loop track set",
    "Lego Duplo şantiye araçları seti": "Lego Duplo construction vehicles set",
    "3 Tekerlekli mavi scooter": "3-Wheel scooter (Blue)",
    "Oyuncak ahşap tamir tezgahı seti": "Wooden toy tool bench set",
    "Süper kahraman kostümü (Örümcek Adam/Batman)": "Superhero costume (Spider-Man/Batman)",
    "Lego Duplo büyük yaratıcı kutu": "Lego Duplo large creative box",
    "Oyun çadırı (Kızılderili temalı unisex)": "Play tent (Tipi unisex)",
    "Akülü araba (Unisex)": "Kids ride-on electric car (Unisex)",
    "Çocuk oyun kili & oyun hamuru dev seti": "Mega playdough & clay set",
    "Eğitici sesli çocuk hikaye kitapları": "Educational audio story books for kids",
    "Pembe 20 Jant sepetli bisiklet": "Pink 20-inch bike with basket",
    "Lego Friends büyük otel seti": "Lego Friends grand hotel set",
    "Akıllı çocuk saati (Pembe)": "Kids smartwatch (Pink)",
    "Kız çocuk boncuklu takı tasarım seti": "Girls bead jewelry making set",
    "Barbie meslekler bebekleri seti": "Barbie careers dolls set",
    "Mavi 20 Jant dağ bisikleti": "Blue 20-inch mountain bike",
    "Lego City polis merkezi seti": "Lego City police station set",
    "Akıllı çocuk saati (Mavi)": "Kids smartwatch (Blue)",
    "Nerf Elite dart tabancası": "Nerf Elite toy blaster",
    "Uzaktan kumandalı arazi cipi (RC Jeep)": "Remote control off-road jeep (RC Jeep)",
    "Bisiklet (20 Jant unisex)": "Kids bike (20-inch unisex)",
    "Akıllı çocuk saati (Siyah/Nötr)": "Kids smartwatch (Black/Neutral)",
    "Eğitici kutu oyunları seti (Monopoly/Scrabble)": "Educational board games set (Monopoly/Scrabble)",
    "Çocuk teleskobu başlangıç seti": "Kids telescope starter set",
    "Instax Mini anlık fotoğraf makinesi": "Instax Mini instant camera",
    "Bluetooth kulaküstü kulaklık (Pembe/Gold)": "Bluetooth over-ear headphones (Pink/Gold)",
    "Dijital çizim tableti ve kalemi": "Digital drawing tablet & pen",
    "Genç kız sürükleyici roman seti (10 Kitap)": "Captivating novels set for teen girls (10 books)",
    "Kişisel bakım ve makyaj çantası seti": "Personal care & makeup bag set",
    "Profesyonel oyuncu kulaklığı & mouse seti": "Professional gaming headset & mouse set",
    "Bluetooth kulaküstü kulaklık (Siyah/Mat)": "Bluetooth over-ear headphones (Matte Black)",
    "Lego Technic spor araba seti": "Lego Technic sports car set",
    "Tuttuğu takımın lisanslı orijinal forması": "Licensed favorite team jersey",
    "Akıllı bileklik / spor takip saati": "Fitness tracker / sports band",
    "Kablosuz bluetooth kulaküstü kulaklık": "Wireless bluetooth over-ear headphones",
    "Dünya Klasikleri kitap seti (20 Kitap)": "World Classics book set (20 books)",
    "Taşınabilir kablosuz bluetooth hoparlör": "Portable wireless bluetooth speaker",
    "Ergonomik genç sırt çantası": "Ergonomic teen backpack",
    "Akıllı saat / spor izleme bilekliği": "Smartwatch / fitness band"
  }
};

// Yaş, Cinsiyet ve Kategoriye Göre Akıllı Dinamik Şablon Seçim Fonksiyonu
function getTemplatesForEvent(type, age, ageMilestone, gender) {
  const eventAge = Number(ageMilestone || age || 0);
  const childGender = String(gender || "Bilinmiyor").trim();

  // 1. DOĞUM (Yenidoğan İhtiyaçları)
  if (type === "Doğum") {
    if (childGender === "Kız") {
      return [
        { name: "Kız bebek giysi seti (Pembe/Ekru)", category: "Kıyafet", is_group: 0 },
        { name: "Pembe organik bebek battaniyesi", category: "Uyku", is_group: 0 },
        { name: "Kız bebek saç bandı ve patiği seti", category: "Kıyafet", is_group: 0 },
        { name: "Peluş tavşan uyku arkadaşı", category: "Oyuncak", is_group: 0 },
        { name: "Kız bebek şampuan & bakım seti", category: "Banyo", is_group: 0 },
        { name: "Bebek arabası (Travel sistem)", category: "Ulaşım", is_group: 1, group_target: 3 },
        { name: "Mama sandalyesi", category: "Beslenme", is_group: 1, group_target: 2 },
        { name: "Bebek telsizi & monitörü", category: "Güvenlik", is_group: 0 },
        { name: "Altın takısı (Çeyrek Altın)", category: "Takı & Altın", is_group: 0 }
      ];
    } else if (childGender === "Erkek") {
      return [
        { name: "Erkek bebek giysi seti (Mavi/Ekru)", category: "Kıyafet", is_group: 0 },
        { name: "Mavi organik bebek battaniyesi", category: "Uyku", is_group: 0 },
        { name: "Erkek bebek papyonlu tulum ve patiği seti", category: "Kıyafet", is_group: 0 },
        { name: "Peluş ayı uyku arkadaşı", category: "Oyuncak", is_group: 0 },
        { name: "Erkek bebek şampuan & bakım seti", category: "Banyo", is_group: 0 },
        { name: "Bebek arabası (Travel sistem)", category: "Ulaşım", is_group: 1, group_target: 3 },
        { name: "Mama sandalyesi", category: "Beslenme", is_group: 1, group_target: 2 },
        { name: "Bebek telsizi & monitörü", category: "Güvenlik", is_group: 0 },
        { name: "Altın takısı (Çeyrek Altın)", category: "Takı & Altın", is_group: 0 }
      ];
    } else {
      return [
        { name: "Unisex pamuklu bebek giysi seti", category: "Kıyafet", is_group: 0 },
        { name: "Unisex soft organik bebek battaniyesi", category: "Uyku", is_group: 0 },
        { name: "Eğitici oyun halısı (Baby play gym)", category: "Oyuncak", is_group: 0 },
        { name: "Bebek bakım sırt çantası", category: "Diğer", is_group: 0 },
        { name: "Bebek arabası (Travel sistem)", category: "Ulaşım", is_group: 1, group_target: 3 },
        { name: "Mama sandalyesi", category: "Beslenme", is_group: 1, group_target: 2 },
        { name: "Bebek telsizi & monitörü", category: "Güvenlik", is_group: 0 },
        { name: "Altın takısı (Çeyrek Altın)", category: "Takı & Altın", is_group: 0 }
      ];
    }
  }

  // 2. SÜNNET (Geleneksel ve Yaşa Uygun Hediyeler)
  if (type === "Sünnet") {
    if (eventAge < 5) {
      return [
        { name: "Sünnet kıyafeti ve şapkası seti", category: "Kıyafet", is_group: 0 },
        { name: "Uzaktan kumandalı drifter araba", category: "Oyuncak", is_group: 0 },
        { name: "Lego Duplo büyük set", category: "Oyuncak", is_group: 0 },
        { name: "Çocuk Akıllı Saat (Mavi)", category: "Teknoloji", is_group: 1, group_target: 2 },
        { name: "Altın takısı (Çeyrek Altın)", category: "Takı & Altın", is_group: 0 },
        { name: "Nakit takı havuzu (EFT)", category: "Takı & Altın", is_group: 0 }
      ];
    } else {
      return [
        { name: "Sünnet kıyafeti ve pelerini seti", category: "Kıyafet", is_group: 0 },
        { name: "Bisiklet (20 Jant - Dağ Tipi)", category: "Spor/Aktivite", is_group: 1, group_target: 3 },
        { name: "Lego Ninjago büyük set", category: "Oyuncak", is_group: 0 },
        { name: "Çocuk Akıllı Saat (Mavi)", category: "Teknoloji", is_group: 1, group_target: 2 },
        { name: "PlayStation 5 (Grup Hediyesi)", category: "Teknoloji", is_group: 1, group_target: 5 },
        { name: "Altın takısı (Çeyrek Altın)", category: "Takı & Altın", is_group: 0 }
      ];
    }
  }

  // 3. MEZUNİYET (Yaşa Göre Eğitim ve Başarı Hediyeleri)
  if (type === "Mezuniyet") {
    if (eventAge <= 10) { // İlkokul mezuniyeti
      if (childGender === "Kız") {
        return [
          { name: "Sevimli mezuniyet elbisesi (Kız)", category: "Kıyafet", is_group: 0 },
          { name: "Instax Mini anlık kamera (Pembe)", category: "Teknoloji", is_group: 1, group_target: 2 },
          { name: "Çocuk Akıllı Saat (Pembe)", category: "Teknoloji", is_group: 1, group_target: 2 },
          { name: "Eğitici kutu oyunları (Monopoly/Tabu)", category: "Eğitim/Kitap", is_group: 0 },
          { name: "Genç kitap serisi (10 Kitap)", category: "Eğitim/Kitap", is_group: 0 }
        ];
      } else {
        return [
          { name: "Şık mezuniyet takımı (Erkek)", category: "Kıyafet", is_group: 0 },
          { name: "Mikroskop seti (Eğitici/Işıklı)", category: "Eğitim/Kitap", is_group: 0 },
          { name: "Çocuk Akıllı Saat (Mavi)", category: "Teknoloji", is_group: 1, group_target: 2 },
          { name: "Lego Creator 3'ü 1 arada set", category: "Oyuncak", is_group: 0 },
          { name: "Macera kitapları serisi (10 Kitap)", category: "Eğitim/Kitap", is_group: 0 }
        ];
      }
    } else if (eventAge > 10 && eventAge <= 14) { // Ortaokul mezuniyeti
      return [
        { name: "Kablosuz bluetooth kulak üstü kulaklık", category: "Teknoloji", is_group: 0 },
        { name: "Akıllı bileklik / spor takip saati", category: "Teknoloji", is_group: 0 },
        { name: "Ergonomik okul sırt çantası", category: "Eğitim/Kitap", is_group: 0 },
        { name: "Dünya Klasikleri serisi (15 Kitap)", category: "Eğitim/Kitap", is_group: 0 },
        { name: "Teleskop başlangıç seti", category: "Eğitim/Kitap", is_group: 1, group_target: 2 }
      ];
    } else { // Lise ve üzeri mezuniyet
      return [
        { name: "Kablosuz gürültü engelleyici kulaklık", category: "Teknoloji", is_group: 1, group_target: 2 },
        { name: "E-kitap okuyucu (Kindle Touch)", category: "Teknoloji", is_group: 1, group_target: 3 },
        { name: "Üniversite hazırlık kitapları seti", category: "Eğitim/Kitap", is_group: 0 },
        { name: "Taşınabilir bluetooth hoparlör", category: "Teknoloji", is_group: 0 },
        { name: "Şık mezuniyet deri sırt çantası", category: "Kıyafet", is_group: 0 }
      ];
    }
  }

  // 4. YAŞ GÜNÜ (En Detaylı Bölüm: Cinsiyet ve Yaş Dilimleri)
  if (type === "Yaş Günü") {
    // 4a. BEBEK (0-2 yaş)
    if (eventAge <= 2) {
      if (childGender === "Kız") {
        return [
          { name: "İlk adım pembe ayakkabısı", category: "Kıyafet", is_group: 0 },
          { name: "Konuşan peluş pembe tavşan", category: "Oyuncak", is_group: 0 },
          { name: "Bebek aktivite masası (Pembe)", category: "Eğitim/Kitap", is_group: 0 },
          { name: "Mama sandalyesi", category: "Beslenme", is_group: 1, group_target: 2 },
          { name: "Kız bebek pamuklu doğum günü elbisesi", category: "Kıyafet", is_group: 0 }
        ];
      } else if (childGender === "Erkek") {
        return [
          { name: "İlk adım mavi ayakkabısı", category: "Kıyafet", is_group: 0 },
          { name: "Konuşan eğitici köpekçik", category: "Oyuncak", is_group: 0 },
          { name: "Bebek aktivite masası (Mavi)", category: "Eğitim/Kitap", is_group: 0 },
          { name: "Mama sandalyesi", category: "Beslenme", is_group: 1, group_target: 2 },
          { name: "Erkek bebek papyonlu doğum günü tulumu", category: "Kıyafet", is_group: 0 }
        ];
      } else {
        return [
          { name: "İlk adım unisex bebek patiği", category: "Kıyafet", is_group: 0 },
          { name: "Eğitici aktivite masası", category: "Eğitim/Kitap", is_group: 0 },
          { name: "Montessori ahşap oyuncak seti", category: "Oyuncak", is_group: 0 },
          { name: "Sallanan ahşap at", category: "Oyuncak", is_group: 0 },
          { name: "İlk yaşım anı albümü", category: "Diğer", is_group: 0 }
        ];
      }
    }
    // 4b. OKUL ÖNCESİ (3-5 yaş)
    else if (eventAge >= 3 && eventAge <= 5) {
      if (childGender === "Kız") {
        return [
          { name: "Barbie rüya evi seti", category: "Oyuncak", is_group: 1, group_target: 3 },
          { name: "Lego Duplo aile evi pembe set", category: "Oyuncak", is_group: 0 },
          { name: "3 Tekerlekli pembe scooter", category: "Spor/Aktivite", is_group: 0 },
          { name: "Resimli kız çocuk masal kitapları", category: "Eğitim/Kitap", is_group: 0 },
          { name: "Disney prenses kostümü (Elsa/Pamuk Prenses)", category: "Kıyafet", is_group: 0 }
        ];
      } else if (childGender === "Erkek") {
        return [
          { name: "Hot Wheels çılgın viraj pist seti", category: "Oyuncak", is_group: 0 },
          { name: "Lego Duplo şantiye araçları seti", category: "Oyuncak", is_group: 0 },
          { name: "3 Tekerlekli mavi scooter", category: "Spor/Aktivite", is_group: 0 },
          { name: "Oyuncak ahşap tamir tezgahı seti", category: "Eğitim/Kitap", is_group: 0 },
          { name: "Süper kahraman kostümü (Örümcek Adam/Batman)", category: "Kıyafet", is_group: 0 }
        ];
      } else {
        return [
          { name: "Lego Duplo büyük yaratıcı kutu", category: "Oyuncak", is_group: 0 },
          { name: "Oyun çadırı (Kızılderili temalı unisex)", category: "Oyuncak", is_group: 0 },
          { name: "Akülü araba (Unisex)", category: "Oyuncak", is_group: 1, group_target: 4 },
          { name: "Çocuk oyun kili & oyun hamuru dev seti", category: "Oyuncak", is_group: 0 },
          { name: "Eğitici sesli çocuk hikaye kitapları", category: "Eğitim/Kitap", is_group: 0 }
        ];
      }
    }
    // 4c. ÇOCUK (6-10 yaş)
    else if (eventAge >= 6 && eventAge <= 10) {
      if (childGender === "Kız") {
        return [
          { name: "Pembe 20 Jant sepetli bisiklet", category: "Spor/Aktivite", is_group: 1, group_target: 3 },
          { name: "Lego Friends büyük otel seti", category: "Oyuncak", is_group: 0 },
          { name: "Akıllı çocuk saati (Pembe)", category: "Teknoloji", is_group: 1, group_target: 2 },
          { name: "Kız çocuk boncuklu takı tasarım seti", category: "Eğitim/Kitap", is_group: 0 },
          { name: "Barbie meslekler bebekleri seti", category: "Oyuncak", is_group: 0 }
        ];
      } else if (childGender === "Erkek") {
        return [
          { name: "Mavi 20 Jant dağ bisikleti", category: "Spor/Aktivite", is_group: 1, group_target: 3 },
          { name: "Lego City polis merkezi seti", category: "Oyuncak", is_group: 0 },
          { name: "Akıllı çocuk saati (Mavi)", category: "Teknoloji", is_group: 1, group_target: 2 },
          { name: "Nerf Elite dart tabancası", category: "Oyuncak", is_group: 0 },
          { name: "Uzaktan kumandalı arazi cipi (RC Jeep)", category: "Oyuncak", is_group: 0 }
        ];
      } else {
        return [
          { name: "Bisiklet (20 Jant unisex)", category: "Spor/Aktivite", is_group: 1, group_target: 3 },
          { name: "Lego Creator 3'ü 1 arada set", category: "Oyuncak", is_group: 0 },
          { name: "Akıllı çocuk saati (Siyah/Nötr)", category: "Teknoloji", is_group: 1, group_target: 2 },
          { name: "Eğitici kutu oyunları seti (Monopoly/Scrabble)", category: "Oyuncak", is_group: 0 },
          { name: "Çocuk teleskobu başlangıç seti", category: "Eğitim/Kitap", is_group: 1, group_target: 2 }
        ];
      }
    }
    // 4d. GENÇ (11-18 yaş)
    else {
      if (childGender === "Kız") {
        return [
          { name: "Instax Mini anlık fotoğraf makinesi", category: "Teknoloji", is_group: 1, group_target: 2 },
          { name: "Bluetooth kulaküstü kulaklık (Pembe/Gold)", category: "Teknoloji", is_group: 0 },
          { name: "Dijital çizim tableti ve kalemi", category: "Teknoloji", is_group: 1, group_target: 2 },
          { name: "Genç kız sürükleyici roman seti (10 Kitap)", category: "Eğitim/Kitap", is_group: 0 },
          { name: "Kişisel bakım ve makyaj çantası seti", category: "Diğer", is_group: 0 }
        ];
      } else if (childGender === "Erkek") {
        return [
          { name: "Profesyonel oyuncu kulaklığı & mouse seti", category: "Teknoloji", is_group: 0 },
          { name: "Bluetooth kulaküstü kulaklık (Siyah/Mat)", category: "Teknoloji", is_group: 0 },
          { name: "Lego Technic spor araba seti", category: "Oyuncak", is_group: 0 },
          { name: "Tuttuğu takımın lisanslı orijinal forması", category: "Kıyafet", is_group: 0 },
          { name: "Akıllı bileklik / spor takip saati", category: "Teknoloji", is_group: 0 }
        ];
      } else {
        return [
          { name: "Kablosuz bluetooth kulaküstü kulaklık", category: "Teknoloji", is_group: 0 },
          { name: "Dünya Klasikleri kitap seti (20 Kitap)", category: "Eğitim/Kitap", is_group: 0 },
          { name: "Taşınabilir kablosuz bluetooth hoparlör", category: "Teknoloji", is_group: 0 },
          { name: "Ergonomik genç sırt çantası", category: "Kıyafet", is_group: 0 },
          { name: "Akıllı saat / spor izleme bilekliği", category: "Teknoloji", is_group: 1, group_target: 2 }
        ];
      }
    }
  }

  return [];
}

// GET /api/organizations/search - Veli adı, çocuk adı veya organizasyon başlığı ile ara
// Listeler aranamaz: bir liste yalnızca ailenin paylaştığı linkle bulunur.
// Uç nokta, eski sürüm sayfalar ve uygulamalar hata vermesin diye boş sonuç döner.
router.get("/search", (req, res) => {
  res.json({ success: true, organizations: [] });
});

// GET /api/organizations/parent/:parentId - Annenin tüm organizasyonlarını listele
router.get("/parent/:parentId", requireAuth, async (req, res) => {
  // Listelerin linkleri burada göründüğü için yalnızca sahibi görebilir
  if (String(req.userId) !== req.params.parentId) {
    return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
  }

  try {
    const [orgs] = await pool.query(
      `SELECT o.*, c.name AS child_name, c.gender AS child_gender, c.age AS child_age 
       FROM organizations o 
       JOIN children c ON o.child_id = c.id 
       WHERE o.parent_id = ? 
       ORDER BY o.date DESC`,
      [req.params.parentId]
    );
    res.json({ success: true, organizations: orgs.map(hideMoneyFields) });
  } catch (error) {
    console.error("Fetch parent orgs error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// GET /api/organizations/slug/:parentSlug/:orgSlug - Tek bir organizasyonun detaylarını slug ile getir (Misafir Sayfası)
router.get("/slug/:parentSlug/:orgSlug", optionalAuth, async (req, res) => {
  const { parentSlug, orgSlug } = req.params;

  try {
    const [orgs] = await pool.query(
      `SELECT o.*, c.name AS child_name, c.gender AS child_gender, c.age AS child_age,
              u.first_name AS parent_first_name, u.last_name AS parent_last_name
       FROM organizations o 
       JOIN children c ON o.child_id = c.id
       JOIN users u ON o.parent_id = u.id
       WHERE o.parent_slug = ? AND o.slug = ?`,
      [parentSlug, orgSlug]
    );

    if (orgs.length === 0) {
      return res.status(404).json({ success: false, error: "Organizasyon bulunamadı." });
    }

    res.setHeader("Cache-Control", "no-store");
    const { guest_code, ...org } = orgs[0];
    const isOwner = Boolean(req.userId) && org.parent_id === req.userId;

    const access = checkListAccess(req, orgs[0]);
    if (access !== "ok") {
      // Listeye ait hiçbir bilgi dönmez. Yer tutucu alanlar, "locked" alanını tanımayan eski uygulama içindir.
      return res.json({
        success: true,
        locked: true,
        error: access === "blocked" ? BLOCKED_ERROR : null,
        organization: {
          id: 0, type: "", title: "Bu liste yalnızca davetlilere açık", date: new Date(), city: "",
          child_name: "—", parent_first_name: "", parent_last_name: "", status: "Active",
          notes: "Ailenin gönderdiği davet linkini telefonunuzun tarayıcısında açın."
        },
        gifts: [],
        messages: []
      });
    }

    const hiddenAuthors = await getHiddenAuthorIds(req.userId, org.parent_id);

    // İlgili hediyeleri getir
    const [giftRows] = await pool.query(
      "SELECT * FROM gifts WHERE org_id = ? ORDER BY is_bought ASC, created_at DESC",
      [org.id]
    );
    const gifts = await addGroupBuyerNames(giftRows);

    // Hediye yorumlarını getir
    const giftIds = gifts.map(g => g.id);
    let comments = [];
    if (giftIds.length > 0) {
      const [gc] = await pool.query(
        "SELECT * FROM gift_comments WHERE gift_id IN (?) ORDER BY created_at ASC",
        [giftIds]
      );
      comments = gc.filter(c => !hiddenAuthors.has(c.user_id));
    }

    // Hediyeleri yorumlarıyla birleştir (Misafir anonim/sürpriz seçtiyse ismi sürpriz olarak göster)
    const giftsWithComments = gifts.map(g => {
      // Telefon/e-posta herkese açık sayfada hiçbir zaman gönderilmez
      const { buyer_phone, ...maskedGift } = g;
      // Kimin aldığı kimlik numarasından anlaşılmasın: yalnızca alan kişi kendi kaydını tanıyabilir
      if (!req.userId || maskedGift.buyer_user_id !== req.userId) maskedGift.buyer_user_id = null;
      // Grup hediyesinde gizlilik kişi bazlıdır: anonim katılımcılar isim listesinde zaten gizli yazılıdır
      const hasPerPersonPrivacy = g.is_group && /Anonim|Sürpriz Misafir/.test(g.buyer_name || "");
      if (hasPerPersonPrivacy) {
        maskedGift.is_anonymous = 0;
      } else if (g.is_bought && g.is_anonymous) {
        maskedGift.buyer_name = "🎁 Sürpriz Misafir";
      }

      // Yazanın kimlik numarası gönderilmez; yalnızca bu ziyaretçinin ne yapabileceği bildirilir
      const filteredComments = comments
        .filter(c => c.gift_id === g.id)
        .map(({ user_id, ...c }) => {
          const isAuthor = Boolean(req.userId) && user_id === req.userId;
          return { ...c, can_edit: isAuthor, can_delete: isAuthor || (Boolean(req.userId) && org.parent_id === req.userId), can_report: !isAuthor, can_block: Boolean(user_id) && !isAuthor };
        });

      return {
        ...maskedGift,
        can_report_photo: Boolean(g.gift_photo) && !(req.userId && g.buyer_user_id === req.userId),
        can_release: g.is_bought === 1 && !g.is_group && Boolean(req.userId) &&
          (g.buyer_user_id === req.userId || org.parent_id === req.userId),
        comments: filteredComments
      };
    });

    // Pano genel tebrik mesajlarını getir (Zaman kapsülü kilitliyse içeriği maskele)
    const [messages] = await pool.query(
      "SELECT * FROM general_messages WHERE org_id = ? ORDER BY created_at DESC",
      [org.id]
    );

    const maskedMessages = messages.filter(m => !hiddenAuthors.has(m.user_id)).map(({ user_id, ...row }) => {
      const isAuthor = Boolean(req.userId) && user_id === req.userId;
      const m = {
        ...row,
        can_edit: isAuthor,
        can_delete: isAuthor || (Boolean(req.userId) && org.parent_id === req.userId),
        can_report: !isAuthor,
        can_block: Boolean(user_id) && !isAuthor
      };
      const isLocked = m.is_time_capsule && m.unlock_date && (new Date(m.unlock_date) > new Date());
      if (isLocked) {
        return {
          id: m.id,
          org_id: m.org_id,
          user_name: m.user_name,
          parent_id: m.parent_id,
          likes: m.likes,
          is_time_capsule: m.is_time_capsule,
          unlock_date: m.unlock_date,
          media_type: m.media_type,
          created_at: m.created_at,
          can_edit: false, // kilitli mesajın metni gönderilmediği için düzenlenemez
          can_delete: m.can_delete,
          can_report: m.can_report,
          can_block: m.can_block,
          message: "⏳ Bu tebrik mesajı bir Zaman Kapsülü'dür! Geleceğe gönderildi ve kilitlendi. 🤫",
          media_url: null
        };
      }
      return m;
    });

    res.json({
      success: true,
      organization: {
        ...hideMoneyFields(org),
        is_owner: isOwner,
        is_protected: Boolean(guest_code),
        guest_code: isOwner ? guest_code : undefined // davetli, aldığı kodu kendi cihazında tutar
      },
      gifts: giftsWithComments,
      messages: maskedMessages
    });
  } catch (error) {
    console.error("Fetch org by slug error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

// POST /api/organizations - Yeni Organizasyon Başlat (Çocuk Seç/Ekle ve Şablon Listeyi Doldur)
router.post("/", requireAuth, async (req, res) => {
  // Liste her zaman oturumu açık üyenin adına açılır; istekteki parent_id dikkate alınmaz
  const parent_id = req.userId;
  const {
    child_id,          // Mevcut çocuk ID'si (varsa)
    new_child_name,    // VEYA Yeni çocuk bilgileri
    new_child_gender,
    new_child_age,     // Doğum tarihi yerine YAŞ (Güven endişesini çözer)
    type,              // Doğum, Sünnet vb.
    date,              // Tören tarihi
    city,
    hospital,
    notes,
    age_milestone,     // Tören anındaki yaş dönemi (Yaş günü/Sünnet için kaç yaşında olduğu)
    surprise_mode,     // Sürpriz modu (açılış tarihine kadar isimleri gizler)
    hospital_name,     // Hastane Modu detayları
    hospital_room,
    visit_hours,
    maps_link,
    flower_link,
    lang,              // Organizasyon tercih dili (tr, en, de)
    guest_link         // Sayfa kodlu davet linkini destekliyor mu? Eski uygulama göndermez, listesi kodsuz açılır
  } = req.body;

  if (!type || !date || !city) {
    return res.status(400).json({ success: false, error: "Eksik bilgi girdiniz." });
  }

  const connection = await pool.getConnection();
  let slugLock = null;

  try {
    await connection.beginTransaction();

    let finalChildId = child_id;

    // 1. Eğer yeni çocuk ekleniyorsa ekle
    if (!finalChildId && new_child_name) {
      const [childResult] = await connection.query(
        "INSERT INTO children (parent_id, name, gender, age) VALUES (?, ?, ?, ?)",
        [parent_id, new_child_name, new_child_gender || 'Bilinmiyor', new_child_age || null]
      );
      finalChildId = childResult.insertId;
    }

    if (!finalChildId) {
      throw new Error("Lütfen bir çocuk seçin veya yeni çocuk ekleyin.");
    }

    // Çocuk bilgilerini çek
    const [children] = await connection.query("SELECT name, age, gender FROM children WHERE id = ? AND parent_id = ?", [finalChildId, parent_id]);
    const child = children[0];
    if (!child) {
      throw new Error("Seçilen çocuk bulunamadı. Lütfen sayfayı yenileyip tekrar deneyin.");
    }
    const childName = child.name;
    const childAge = child.age;
    const childGender = child.gender || 'Bilinmiyor';

    // Ebeveyn isimlerini al (Slug oluşturmak için)
    const [parents] = await connection.query("SELECT first_name, last_name FROM users WHERE id = ?", [parent_id]);
    const parent = parents[0];

    // Türkçe karakter destekli temiz slug oluşturucu (Ayşe Demir -> ayse-demir)
    const toCleanSlug = (str) =>
      String(str || "")
        .replace(/ğ/g, "g").replace(/Ğ/g, "g")
        .replace(/ü/g, "u").replace(/Ü/g, "u")
        .replace(/ş/g, "s").replace(/Ş/g, "s")
        .replace(/ı/g, "i").replace(/İ/g, "i").replace(/I/g, "i")
        .replace(/ö/g, "o").replace(/Ö/g, "o")
        .replace(/ç/g, "c").replace(/Ç/g, "c")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    const parentSlug = toCleanSlug(`${parent.first_name}-${parent.last_name}`);

    // Dili kontrol et ve varsayılan yap
    const activeLang = (lang === "en" || lang === "de") ? lang : "tr";

    const title = buildListTitle({ childName, type, ageMilestone: age_milestone, lang: activeLang });
    const guestCode = guest_link ? randomKey() : null;

    // Aynı aile adresine eşzamanlı eklemeler InnoDB'de kilitlenmeye (deadlock) yol açar; sıraya sok
    const lockName = `org-slug-${crypto.createHash("sha1").update(parentSlug).digest("hex")}`;
    const [lockRows] = await connection.query("SELECT GET_LOCK(?, ?) AS acquired", [lockName, SLUG_LOCK_TIMEOUT_SECONDS]);
    if (lockRows[0].acquired !== 1) {
      throw new Error("Sunucu şu anda yoğun. Lütfen tekrar deneyin.");
    }
    slugLock = lockName;

    // 2. Organizasyonu ekle. Rastgele ek çakışırsa yenisiyle tekrar dene
    const insertOrganization = (slug) => connection.query(
      `INSERT INTO organizations (parent_id, child_id, type, slug, parent_slug, title, date, city, hospital, notes, age_milestone, surprise_mode, hospital_name, hospital_room, visit_hours, maps_link, flower_link, lang, guest_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [parent_id, finalChildId, type, slug, parentSlug, title, date, city, hospital || null, notes || null, age_milestone || null, surprise_mode ? 1 : 0, hospital_name || null, hospital_room || null, visit_hours || null, maps_link || null, flower_link || null, activeLang, guestCode]
    );

    let slug;
    let orgId = null;
    for (let attempt = 1; orgId === null; attempt++) {
      slug = randomListSlug(type);
      try {
        const [orgResult] = await insertOrganization(slug);
        orgId = orgResult.insertId;
      } catch (error) {
        if (error.code !== "ER_DUP_ENTRY" || attempt >= MAX_SLUG_ATTEMPTS) throw error;
      }
    }

    // 3. Yaşa göre dinamik şablon listeyi belirle ve ekle
    const selectedAge = age_milestone || childAge || 0;
    const templateGifts = getTemplatesForEvent(type, childAge, selectedAge, childGender)
      .filter(gift => moneyGiftsEnabled || gift.category !== "Takı & Altın");

    for (const gift of templateGifts) {
      let finalName = gift.name;
      let finalCategory = gift.category;

      // Şablon çeviri eşleşmesi yap (templateTranslations objesi tanımlı varsayılır)
      if (activeLang !== "tr" && typeof templateTranslations !== "undefined" && templateTranslations[activeLang]) {
        if (templateTranslations[activeLang][gift.name]) {
          finalName = templateTranslations[activeLang][gift.name];
        }
        if (templateTranslations[activeLang][gift.category]) {
          finalCategory = templateTranslations[activeLang][gift.category];
        }
      }

      await connection.query(
        `INSERT INTO gifts (org_id, name, category, is_group, group_target)
         VALUES (?, ?, ?, ?, ?)`,
        [orgId, finalName, finalCategory, gift.is_group, gift.is_group ? gift.group_target : 1]
      );
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: "Organizasyon ve hediye listesi başarıyla oluşturuldu.",
      url: `/${parentSlug}/${slug}`,
      guest_code: guestCode,
      org_id: orgId
    });
  } catch (error) {
    await connection.rollback();
    console.error("Create org error:", error.message);
    res.status(500).json({ success: false, error: error.message || "Sunucu hatası oluştu." });
  } finally {
    // Kilit bağlantıya aittir: havuza dönmeden bırakılamıyorsa bağlantıyı kapat
    try {
      if (slugLock) await connection.query("SELECT RELEASE_LOCK(?)", [slugLock]);
      connection.release();
    } catch (releaseError) {
      console.error("Slug lock release error:", releaseError.message);
      connection.destroy();
    }
  }
});

// POST /api/organizations/:orgId/renew-link - Davet linkini yenile: eski link ve kod hemen geçersiz olur.
// Kodsuz eski listeler de bu işlemle korumalı hale gelir.
router.post("/:orgId/renew-link", requireAuth, async (req, res) => {
  try {
    const [[org]] = await pool.query("SELECT parent_id, parent_slug, slug, type FROM organizations WHERE id = ?", [req.params.orgId]);
    if (!org || org.parent_id !== req.userId) {
      return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
    }
    if (SAMPLE_LISTS.has(`${org.parent_slug}/${org.slug}`)) {
      return res.status(400).json({ success: false, error: "Ana sayfadaki örnek listenin linki değiştirilemez." });
    }

    const slug = randomListSlug(org.type);
    const guestCode = randomKey();
    await pool.query("UPDATE organizations SET slug = ?, guest_code = ? WHERE id = ?", [slug, guestCode, req.params.orgId]);
    res.json({ success: true, parent_slug: org.parent_slug, slug, guest_code: guestCode });
  } catch (error) {
    console.error("Renew list link error:", error);
    res.status(500).json({ success: false, error: "Link yenilenemedi. Lütfen tekrar deneyin." });
  }
});

// PUT /api/organizations/:orgId/child-name - Çocuğun listelerde görünen adını değiştir (takma ad olabilir)
router.put("/:orgId/child-name", requireAuth, async (req, res) => {
  const name = String(req.body?.name || "").trim();
  if (!name || name.length > 100) {
    return res.status(400).json({ success: false, error: "Lütfen en fazla 100 karakterlik bir ad yazın." });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[org]] = await connection.query("SELECT parent_id, child_id FROM organizations WHERE id = ?", [req.params.orgId]);
    if (!org || org.parent_id !== req.userId) {
      await connection.rollback();
      return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
    }

    await connection.query("UPDATE children SET name = ? WHERE id = ?", [name, org.child_id]);
    // Ad, çocuğun bütün listelerinin başlığında geçer
    const [lists] = await connection.query("SELECT id, type, age_milestone, lang FROM organizations WHERE child_id = ?", [org.child_id]);
    for (const list of lists) {
      await connection.query("UPDATE organizations SET title = ? WHERE id = ?", [
        buildListTitle({ childName: name, type: list.type, ageMilestone: list.age_milestone, lang: list.lang }), list.id
      ]);
    }
    await connection.commit();
    res.json({ success: true, child_id: org.child_id, name });
  } catch (error) {
    await connection.rollback();
    console.error("Rename child error:", error);
    res.status(500).json({ success: false, error: "Ad değiştirilemedi. Lütfen tekrar deneyin." });
  } finally {
    connection.release();
  }
});

// PUT /api/organizations/iban/:orgId - IBAN bilgilerini güncelle (yalnızca organizasyon sahibi ebeveyn)
router.put("/iban/:orgId", requireMoneyGifts, requireAuth, async (req, res) => {
  const { iban, iban_name } = req.body;
  try {
    if (!(await isOrgOwner(req.userId, req.params.orgId))) {
      return res.status(403).json({ success: false, error: "Bu işlem için yetkiniz yok." });
    }

    await pool.query(
      "UPDATE organizations SET iban = ?, iban_name = ? WHERE id = ?",
      [iban || null, iban_name || null, req.params.orgId]
    );
    res.json({ success: true, message: "IBAN bilgileri başarıyla güncellendi. 🎉" });
  } catch (error) {
    console.error("Update IBAN error:", error);
    res.status(500).json({ success: false, error: "Sunucu hatası." });
  }
});

module.exports = router;
