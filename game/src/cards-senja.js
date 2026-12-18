// Senja Duel — katalog kartu "Kitab Senja".
// 36 kartu unik dalam 5 keluarga: Roh Api, Roh Air, Mantra, Pusaka, Medan.
// Setiap kartu punya nama, biaya Cahaya, nilai serang/nyawa atau efek, tag sinergi,
// dan satu baris rasa (flavor) yang tampil di Codex.

export const FAMILIES = {
  api:    { name: "Roh Api",  icon: "◆", color: "#ff7a3c", note: "Serang besar, nyawa tipis" },
  air:    { name: "Roh Air",  icon: "●", color: "#39c2d7", note: "Tahan lama, menyembuhkan" },
  mantra: { name: "Mantra",   icon: "✦", color: "#c792ff", note: "Efek seketika, rantai kombo" },
  pusaka: { name: "Pusaka",   icon: "▲", color: "#ffd166", note: "Bonus pasif sepanjang duel" },
  medan:  { name: "Medan",    icon: "■", color: "#7ee08a", note: "Mengubah aturan meja" },
};

// kind: "roh" (bertahan di meja), "mantra" (seketika), "pusaka" (pasif), "medan" (aturan meja)
export const CARDS = [
  // ---- Roh Api (8) ----
  { id: "bara-kecil",    name: "Bara Kecil",      family: "api", kind: "roh", cost: 1, atk: 2, hp: 1, tags: ["api"], text: "Roh api mungil. Cepat menyerang.", flavor: "Percik pertama selalu yang paling berani." },
  { id: "kuda-api",      name: "Kuda Api",        family: "api", kind: "roh", cost: 2, atk: 3, hp: 2, tags: ["api"], text: "Saat dimainkan: 1 damage ke Penjaga.", flavor: "Derak kudanya terdengar sebelum senja tiba.", onPlay: { damageFoe: 1 } },
  { id: "naga-senja",    name: "Naga Senja",      family: "api", kind: "roh", cost: 5, atk: 6, hp: 5, tags: ["api", "agung"], text: "Roh agung api. Serang 6.", flavor: "Sisiknya menyimpan matahari yang tenggelam." },
  { id: "tari-bara",     name: "Penari Bara",     family: "api", kind: "roh", cost: 3, atk: 4, hp: 3, tags: ["api", "rantai"], text: "Kombo: +2 Serang bila Mantra dimainkan giliran ini.", flavor: "Ia menari mengikuti mantra yang diucapkan.", combo: { ifMantraThisTurn: { atk: 2 } } },
  { id: "burung-lahar",  name: "Burung Lahar",    family: "api", kind: "roh", cost: 4, atk: 5, hp: 3, tags: ["api"], text: "Saat dimainkan: 2 damage ke roh lawan terlemah.", flavor: "Sayapnya meneteskan bara ke danau.", onPlay: { damageWeakestFoeRoh: 2 } },
  { id: "raksasa-abu",   name: "Raksasa Abu",     family: "api", kind: "roh", cost: 6, atk: 7, hp: 7, tags: ["api", "agung"], text: "Raksasa abu. Lambat, menghancurkan.", flavor: "Langkahnya membuat abu beterbangan." },
  { id: "salamander",    name: "Salamander Jingga", family: "api", kind: "roh", cost: 2, atk: 2, hp: 3, tags: ["api", "air"], text: "Dwi-keluarga: dihitung Api dan Air.", flavor: "Hidup di bara, berenang di embun." },
  { id: "phoenix-kecil", name: "Phoenix Kecil",   family: "api", kind: "roh", cost: 4, atk: 4, hp: 4, tags: ["api"], text: "Saat kalah: kembali ke tangan (sekali).", flavor: "Abu hari ini, sayap esok pagi.", reborn: true },

  // ---- Roh Air (8) ----
  { id: "tetes-embun",   name: "Tetes Embun",     family: "air", kind: "roh", cost: 1, atk: 1, hp: 3, tags: ["air"], text: "Perisai mungil bernyawa 3.", flavor: "Setetes saja cukup untuk menahan malam." },
  { id: "penyu-senja",   name: "Penyu Senja",     family: "air", kind: "roh", cost: 3, atk: 2, hp: 6, tags: ["air"], text: "Penjaga meja. Nyawa 6.", flavor: "Tempurungnya peta pantai yang hilang." },
  { id: "dewi-danau",    name: "Dewi Danau",      family: "air", kind: "roh", cost: 5, atk: 4, hp: 6, tags: ["air", "agung"], text: "Saat dimainkan: sembuhkan dirimu 4.", flavor: "Danau tenang memantulkan wajahnya.", onPlay: { healSelf: 4 } },
  { id: "arus-balik",    name: "Arus Balik",      family: "air", kind: "roh", cost: 2, atk: 2, hp: 2, tags: ["air", "rantai"], text: "Kombo: tarik 1 kartu bila Pusaka aktif.", flavor: "Arus yang pulang membawa kabar.", combo: { ifPusakaActive: { draw: 1 } } },
  { id: "buaya-muara",   name: "Buaya Muara",     family: "air", kind: "roh", cost: 4, atk: 5, hp: 5, tags: ["air"], text: "Roh air buas. Serang 5, Nyawa 5.", flavor: "Muara adalah mulut yang sabar." },
  { id: "hujan-pertama", name: "Hujan Pertama",   family: "air", kind: "roh", cost: 3, atk: 3, hp: 4, tags: ["air"], text: "Saat dimainkan: semua rohmu +1 Nyawa.", flavor: "Hujan pertama selalu berbau tanah.", onPlay: { buffOwnRohHp: 1 } },
  { id: "lumba-senja",   name: "Lumba Senja",     family: "air", kind: "roh", cost: 2, atk: 3, hp: 2, tags: ["air"], text: "Gesit: boleh menyerang di giliran dimainkan.", flavor: "Lompatannya memotong garis senja.", swift: true },
  { id: "raja-ombak",    name: "Raja Ombak",      family: "air", kind: "roh", cost: 6, atk: 6, hp: 8, tags: ["air", "agung"], text: "Raja ombak. Nyawa 8.", flavor: "Ombak terakhir selalu yang terbesar." },

  // ---- Mantra (9) ----
  { id: "mantra-bara",   name: "Mantra Bara",     family: "mantra", kind: "mantra", cost: 1, tags: ["rantai"], text: "2 damage ke Penjaga.", flavor: "Satu kata, satu percik.", spell: { damageFoe: 2 } },
  { id: "mantra-badai",  name: "Mantra Badai",    family: "mantra", kind: "mantra", cost: 3, tags: ["rantai"], text: "3 damage ke semua roh lawan.", flavor: "Langit senja bisa marah juga.", spell: { damageAllFoeRoh: 3 } },
  { id: "mantra-sembuh", name: "Mantra Sembuh",   family: "mantra", kind: "mantra", cost: 2, tags: [], text: "Sembuhkan dirimu 6.", flavor: "Luka menutup seperti kelopak.", spell: { healSelf: 6 } },
  { id: "mantra-rantai", name: "Mantra Rantai",   family: "mantra", kind: "mantra", cost: 2, tags: ["rantai"], text: "3 damage. Rantai: +2 bila Mantra ke-2 giliran ini.", flavor: "Mantra kedua selalu lebih keras.", spell: { damageFoe: 3, chainBonus: 2 } },
  { id: "mantra-cermin", name: "Mantra Cermin",   family: "mantra", kind: "mantra", cost: 2, tags: [], text: "Salin Serang roh lawan terkuat ke rohmu terlemah.", flavor: "Cermin senja tidak pernah berbohong.", spell: { mirrorAtk: true } },
  { id: "mantra-tarik",  name: "Mantra Tarik",    family: "mantra", kind: "mantra", cost: 1, tags: ["rantai"], text: "Tarik 2 kartu.", flavor: "Tangan gaib membalik halaman kitab.", spell: { draw: 2 } },
  { id: "mantra-perisai", name: "Mantra Perisai", family: "mantra", kind: "mantra", cost: 2, tags: [], text: "Perisai +5 untukmu.", flavor: "Cahaya membeku menjadi dinding.", spell: { shieldSelf: 5 } },
  { id: "mantra-gerhana", name: "Mantra Gerhana", family: "mantra", kind: "mantra", cost: 4, tags: ["agung"], text: "Hancurkan roh lawan terkuat.", flavor: "Saat matahari ditelan, raja pun jatuh.", spell: { destroyStrongestFoeRoh: true } },
  { id: "mantra-fajar",  name: "Mantra Fajar",    family: "mantra", kind: "mantra", cost: 3, tags: [], text: "Semua rohmu +2 Serang giliran ini.", flavor: "Fajar datang lebih awal bagi yang berani.", spell: { buffOwnRohAtkThisTurn: 2 } },

  // ---- Pusaka (6) ----
  { id: "keris-senja",   name: "Keris Senja",     family: "pusaka", kind: "pusaka", cost: 2, tags: [], text: "Pasif: roh Api-mu +1 Serang.", flavor: "Bilahnya berukir garis horizon.", passive: { apiAtk: 1 } },
  { id: "cincin-embun",  name: "Cincin Embun",    family: "pusaka", kind: "pusaka", cost: 2, tags: [], text: "Pasif: roh Air-mu +1 Nyawa.", flavor: "Embun pagi membeku di jarimu.", passive: { airHp: 1 } },
  { id: "lentera-roh",   name: "Lentera Roh",     family: "pusaka", kind: "pusaka", cost: 3, tags: ["rantai"], text: "Pasif: Mantra pertamamu tiap giliran -1 biaya.", flavor: "Lenteranya menyala tanpa minyak.", passive: { firstMantraDiscount: 1 } },
  { id: "mahkota-jingga", name: "Mahkota Jingga", family: "pusaka", kind: "pusaka", cost: 4, tags: ["agung"], text: "Pasif: +1 Cahaya maksimum.", flavor: "Mahkota dari langit yang membara.", passive: { maxEnergy: 1 } },
  { id: "gendang-perang", name: "Gendang Perang", family: "pusaka", kind: "pusaka", cost: 3, tags: [], text: "Pasif: rohmu yang baru dimainkan +1 Serang.", flavor: "Dentumnya membangunkan yang tidur.", passive: { freshRohAtk: 1 } },
  { id: "kendi-abadi",   name: "Kendi Abadi",     family: "pusaka", kind: "pusaka", cost: 2, tags: [], text: "Pasif: sembuh 1 di awal giliranmu.", flavor: "Airnya tak pernah habis.", passive: { healPerTurn: 1 } },

  // ---- Medan (5) ----
  { id: "medan-senja-merah", name: "Senja Merah", family: "medan", kind: "medan", cost: 2, tags: [], text: "Medan: roh Api kedua pihak +1 Serang.", flavor: "Langit merah, darah berdesir.", field: { apiAtkAll: 1 } },
  { id: "medan-danau",   name: "Danau Tenang",    family: "medan", kind: "medan", cost: 2, tags: [], text: "Medan: roh Air kedua pihak +2 Nyawa.", flavor: "Air tenang menyimpan kekuatan.", field: { airHpAll: 2 } },
  { id: "medan-pasar",   name: "Pasar Malam",     family: "medan", kind: "medan", cost: 3, tags: ["rantai"], text: "Medan: tiap Mantra menarik 1 kartu.", flavor: "Di pasar malam, semua bisa ditukar.", field: { mantraDraw: 1 } },
  { id: "medan-gunung",  name: "Puncak Gunung",   family: "medan", kind: "medan", cost: 3, tags: [], text: "Medan: roh Agung +2 Serang.", flavor: "Di puncak, yang agung terlihat jelas.", field: { agungAtkAll: 2 } },
  { id: "medan-fajar",   name: "Ambang Fajar",    family: "medan", kind: "medan", cost: 2, tags: [], text: "Medan: kedua pihak sembuh 1 tiap giliran.", flavor: "Ambang fajar memaafkan semua.", field: { healAllPerTurn: 1 } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// Dek pemain: 30 kartu (salinan terpilih dari katalog 36).
export const PLAYER_DECK_IDS = [
  "bara-kecil", "bara-kecil", "kuda-api", "tari-bara", "burung-lahar", "naga-senja",
  "tetes-embun", "tetes-embun", "penyu-senja", "lumba-senja", "dewi-danau", "buaya-muara",
  "mantra-bara", "mantra-bara", "mantra-rantai", "mantra-badai", "mantra-sembuh", "mantra-tarik",
  "mantra-perisai", "mantra-fajar", "keris-senja", "lentera-roh", "kendi-abadi",
  "medan-senja-merah", "medan-pasar", "salamander", "phoenix-kecil", "hujan-pertama",
  "mantra-gerhana", "raja-ombak",
];

// Lima Penjaga Senja (campaign bertingkat). intentPattern terbaca pemain.
export const GUARDIANS = [
  { id: "penjaga-gerbang", name: "Penjaga Gerbang", title: "Penjaga I — Gerbang Senja", hp: 24, style: "Menyerang lurus, mudah dibaca.", deck: ["bara-kecil", "kuda-api", "mantra-bara", "tetes-embun", "penyu-senja", "mantra-perisai"], intents: ["serang", "panggil", "serang", "perisai"] },
  { id: "penjaga-danau", name: "Penjaga Danau", title: "Penjaga II — Danau Tenang", hp: 28, style: "Bertahan dan menyembuhkan.", deck: ["penyu-senja", "dewi-danau", "mantra-sembuh", "tetes-embun", "buaya-muara", "mantra-perisai"], intents: ["perisai", "panggil", "sembuh", "serang"] },
  { id: "penjaga-pasar", name: "Penjaga Pasar Malam", title: "Penjaga III — Pasar Malam", hp: 30, style: "Rantai mantra dan kartu murah.", deck: ["mantra-bara", "mantra-rantai", "mantra-tarik", "tari-bara", "bara-kecil", "lentera-roh"], intents: ["mantra", "panggil", "mantra", "serang"] },
  { id: "penjaga-gunung", name: "Penjaga Gunung", title: "Penjaga IV — Puncak Gunung", hp: 34, style: "Roh agung besar, serangan berat.", deck: ["raksasa-abu", "raja-ombak", "naga-senja", "penyu-senja", "mantra-gerhana", "medan-gunung"], intents: ["panggil", "serang-besar", "perisai", "serang-besar"] },
  { id: "raja-senja", name: "Raja Senja", title: "Penjaga V — Raja Senja", hp: 40, style: "Semua gaya: rantai, agung, gerhana.", deck: ["naga-senja", "raja-ombak", "mantra-rantai", "mantra-gerhana", "dewi-danau", "mahkota-jingga", "mantra-badai"], intents: ["mantra", "panggil", "serang-besar", "gerhana", "serang"] },
];

export const PHASES = [
  { name: "Senja Awal", note: "Api +0 · Air +0" },
  { name: "Senja Merah", note: "Api +1 Serang" },
  { name: "Senja Emas", note: "Mantra rantai +1" },
  { name: "Ambang Malam", note: "Air +1 Nyawa" },
];

export function phaseForTurn(turn) {
  return PHASES[(turn - 1) % PHASES.length];
}

// Indeks sinergi terbaca untuk Kitab Senja & petunjuk kombo di meja:
// pasangan kartu yang saling menguatkan, diturunkan dari tag/efek katalog.
export const SYNERGIES = [
  { pair: "Mantra Rantai + mantra lain", rule: "Mantra ke-2+ satu giliran: +2 damage (fase Senja Emas +1 lagi)." },
  { pair: "Penari Bara + Mantra apa pun", rule: "Penari Bara +2 Serang bila ada Mantra dimainkan giliran ini." },
  { pair: "Arus Balik + Pusaka aktif", rule: "Arus Balik menarik 1 kartu bila ada Pusaka di meja." },
  { pair: "Keris Senja + Roh Api", rule: "Semua roh Api-mu +1 Serang selama Keris Senja aktif." },
  { pair: "Cincin Embun + Roh Air", rule: "Semua roh Air-mu +1 Nyawa selama Cincin Embun aktif." },
  { pair: "Lentera Roh + Mantra pertama", rule: "Mantra pertamamu tiap giliran berbiaya 1 lebih murah." },
  { pair: "Pasar Malam + Mantra", rule: "Di Medan Pasar Malam, tiap Mantra menarik 1 kartu." },
  { pair: "Salamander Jingga", rule: "Dwi-keluarga: menerima bonus Api dan Air sekaligus." },
];
