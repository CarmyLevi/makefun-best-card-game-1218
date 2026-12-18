// Senja Duel v5 — katalog kartu "Kitab Senja".
// 120 kartu unik dalam 10 keluarga x 12: Roh Api, Roh Air, Roh Bulan, Mantra,
// Pusaka, Pusaka Langka, Medan, Roh Arsip (gema mantra, mantra dari buangan
// kembali ke tangan), dan dua keluarga baru v4: Roh Angin (Terbang — tanpa
// serangan balik, Hembusan melemahkan/menahan roh lawan, Angin Pulang) dan
// Roh Tanah (Akar — roh Tanah membalas penyerangnya, benteng Perisai yang
// membesar bersama roh Tanah lain). Setiap kartu punya nama deskriptif,
// biaya Cahaya, Serang/Nyawa atau efek terbaca, tag sinergi, rating kekuatan,
// dan baris rasa. Mode Campaign/Endless/Daily/Ascension ada di modes-senja.js.
// v5: katalog dipertahankan 120 kartu; tiap keluarga kini punya kata kunci
// mekanik pendek (keyword) untuk Galeri 10 Keluarga di Kitab Senja, dan
// Roh Angin + Roh Tanah tampil di meja cover (lihat shots.js).

export const FAMILIES = {
  api:    { name: "Roh Api",       icon: "◆", color: "#ff7a3c", note: "Serang besar, nyawa tipis", keyword: "Serang besar", shape: "api" },
  air:    { name: "Roh Air",       icon: "●", color: "#39c2d7", note: "Tahan lama, menyembuhkan", keyword: "Sembuh & tahan", shape: "air" },
  bulan:  { name: "Roh Bulan",     icon: "☾", color: "#b8c7ff", note: "Kutuk, cermin, serangan balik", keyword: "Kutuk & cermin", shape: "bulan" },
  mantra: { name: "Mantra",        icon: "✦", color: "#c792ff", note: "Efek seketika, rantai kombo", keyword: "Rantai kombo", shape: "mantra" },
  pusaka: { name: "Pusaka",        icon: "▲", color: "#ffd166", note: "Bonus pasif sepanjang duel", keyword: "Pasif duel", shape: "pusaka" },
  langka: { name: "Pusaka Langka", icon: "★", color: "#ff9de2", note: "Pasif langka hasil draft antar-duel", keyword: "Draft ★ langka", shape: "langka" },
  medan:  { name: "Medan",         icon: "■", color: "#7ee08a", note: "Mengubah aturan meja", keyword: "Ubah aturan meja", shape: "medan" },
  arsip:  { name: "Roh Arsip",     icon: "❖", color: "#f2e3a1", note: "Gema mantra, arsip buangan hidup lagi", keyword: "Gema arsip", shape: "arsip" },
  angin:  { name: "Roh Angin",     icon: "༄", color: "#a8e6ff", note: "Terbang, hembusan, pulang sesudah menyerang", keyword: "Terbang & hembusan", shape: "angin" },
  tanah:  { name: "Roh Tanah",     icon: "⛰", color: "#c98a4b", note: "Akar membalas penyerang, benteng bernyawa tebal", keyword: "Akar & benteng", shape: "tanah" },
};

// kind: "roh" | "mantra" | "pusaka" | "medan". power: rating 1-5 untuk Kitab Senja.
export const CARDS = [
  // ---- Roh Api (12) ----
  { id: "bara-kecil", name: "Bara Kecil", family: "api", kind: "roh", cost: 1, atk: 2, hp: 1, power: 2, tags: ["api"], text: "Roh api mungil. Cepat menyerang.", flavor: "Percik pertama selalu yang paling berani." },
  { id: "kuda-api", name: "Kuda Api", family: "api", kind: "roh", cost: 2, atk: 3, hp: 2, power: 3, tags: ["api"], text: "Saat dimainkan: 1 damage ke Penjaga.", flavor: "Derak kudanya terdengar sebelum senja tiba.", onPlay: { damageFoe: 1 } },
  { id: "naga-senja", name: "Naga Senja", family: "api", kind: "roh", cost: 5, atk: 6, hp: 5, power: 5, tags: ["api", "agung"], text: "Roh agung api. Serang 6.", flavor: "Sisiknya menyimpan matahari yang tenggelam." },
  { id: "tari-bara", name: "Penari Bara", family: "api", kind: "roh", cost: 3, atk: 4, hp: 3, power: 4, tags: ["api", "rantai"], text: "Kombo: +2 Serang bila Mantra dimainkan giliran ini.", flavor: "Ia menari mengikuti mantra yang diucapkan.", combo: { ifMantraThisTurn: { atk: 2 } } },
  { id: "burung-lahar", name: "Burung Lahar", family: "api", kind: "roh", cost: 4, atk: 5, hp: 3, power: 4, tags: ["api"], text: "Saat dimainkan: 2 damage ke roh lawan terlemah.", flavor: "Sayapnya meneteskan bara ke danau.", onPlay: { damageWeakestFoeRoh: 2 } },
  { id: "raksasa-abu", name: "Raksasa Abu", family: "api", kind: "roh", cost: 6, atk: 7, hp: 7, power: 5, tags: ["api", "agung"], text: "Raksasa abu. Lambat, menghancurkan.", flavor: "Langkahnya membuat abu beterbangan." },
  { id: "salamander", name: "Salamander Jingga", family: "api", kind: "roh", cost: 2, atk: 2, hp: 3, power: 3, tags: ["api", "air"], text: "Dwi-keluarga: dihitung Api dan Air.", flavor: "Hidup di bara, berenang di embun." },
  { id: "phoenix-kecil", name: "Phoenix Kecil", family: "api", kind: "roh", cost: 4, atk: 4, hp: 4, power: 4, tags: ["api"], text: "Saat kalah: kembali ke tangan (sekali).", flavor: "Abu hari ini, sayap esok pagi.", reborn: true },
  { id: "macan-bara", name: "Macan Bara", family: "api", kind: "roh", cost: 3, atk: 5, hp: 2, power: 3, tags: ["api"], text: "Gesit: boleh menyerang di giliran dimainkan.", flavor: "Belangnya menyala saat berlari.", swift: true },
  { id: "jembatan-api", name: "Penjaga Bara Api", family: "api", kind: "roh", cost: 2, atk: 2, hp: 4, power: 3, tags: ["api"], text: "Saat dimainkan: Perisai +2 untukmu.", flavor: "Ia berdiri di antara api dan rumah.", onPlay: { shieldSelf: 2 } },
  { id: "kawah-muda", name: "Kawah Muda", family: "api", kind: "roh", cost: 5, atk: 5, hp: 6, power: 4, tags: ["api"], text: "Saat dimainkan: 1 damage ke semua roh lawan.", flavor: "Kawah muda tidak sabar meletus.", onPlay: { damageAllFoeRoh: 1 } },
  { id: "surya-tenggelam", name: "Surya Tenggelam", family: "api", kind: "roh", cost: 7, atk: 8, hp: 6, power: 5, tags: ["api", "agung"], text: "Surya tenggelam. Serang 8.", flavor: "Ia turun, tapi tidak pernah padam.", onPlay: { damageFoe: 2 } },

  // ---- Roh Air (12) ----
  { id: "tetes-embun", name: "Tetes Embun", family: "air", kind: "roh", cost: 1, atk: 1, hp: 3, power: 2, tags: ["air"], text: "Perisai mungil bernyawa 3.", flavor: "Setetes saja cukup untuk menahan malam." },
  { id: "penyu-senja", name: "Penyu Senja", family: "air", kind: "roh", cost: 3, atk: 2, hp: 6, power: 3, tags: ["air"], text: "Penjaga meja. Nyawa 6.", flavor: "Tempurungnya peta pantai yang hilang." },
  { id: "dewi-danau", name: "Dewi Danau", family: "air", kind: "roh", cost: 5, atk: 4, hp: 6, power: 5, tags: ["air", "agung"], text: "Saat dimainkan: sembuhkan dirimu 4.", flavor: "Danau tenang memantulkan wajahnya.", onPlay: { healSelf: 4 } },
  { id: "arus-balik", name: "Arus Balik", family: "air", kind: "roh", cost: 2, atk: 2, hp: 2, power: 3, tags: ["air", "rantai"], text: "Kombo: tarik 1 kartu bila Pusaka aktif.", flavor: "Arus yang pulang membawa kabar.", combo: { ifPusakaActive: { draw: 1 } } },
  { id: "buaya-muara", name: "Buaya Muara", family: "air", kind: "roh", cost: 4, atk: 5, hp: 5, power: 4, tags: ["air"], text: "Roh air buas. Serang 5, Nyawa 5.", flavor: "Muara adalah mulut yang sabar." },
  { id: "hujan-pertama", name: "Hujan Pertama", family: "air", kind: "roh", cost: 3, atk: 3, hp: 4, power: 3, tags: ["air"], text: "Saat dimainkan: semua rohmu +1 Nyawa.", flavor: "Hujan pertama selalu berbau tanah.", onPlay: { buffOwnRohHp: 1 } },
  { id: "lumba-senja", name: "Lumba Senja", family: "air", kind: "roh", cost: 2, atk: 3, hp: 2, power: 3, tags: ["air"], text: "Gesit: boleh menyerang di giliran dimainkan.", flavor: "Lompatannya memotong garis senja.", swift: true },
  { id: "raja-ombak", name: "Raja Ombak", family: "air", kind: "roh", cost: 6, atk: 6, hp: 8, power: 5, tags: ["air", "agung"], text: "Raja ombak. Nyawa 8.", flavor: "Ombak terakhir selalu yang terbesar." },
  { id: "karang-hidup", name: "Karang Hidup", family: "air", kind: "roh", cost: 4, atk: 2, hp: 8, power: 3, tags: ["air"], text: "Dinding karang. Nyawa 8.", flavor: "Karang tumbuh dari kesabaran." },
  { id: "sungai-dua-arah", name: "Sungai Dua Arah", family: "air", kind: "roh", cost: 3, atk: 3, hp: 3, power: 3, tags: ["air", "rantai"], text: "Saat dimainkan: tarik 1 kartu.", flavor: "Sungai ini mengalir ke dua laut.", onPlay: { draw: 1 } },
  { id: "putri-ombak", name: "Putri Ombak", family: "air", kind: "roh", cost: 4, atk: 4, hp: 5, power: 4, tags: ["air"], text: "Saat dimainkan: sembuhkan dirimu 2, Perisai +2.", flavor: "Ia datang bersama buih putih.", onPlay: { healSelf: 2, shieldSelf: 2 } },
  { id: "samudra-senja", name: "Samudra Senja", family: "air", kind: "roh", cost: 7, atk: 7, hp: 9, power: 5, tags: ["air", "agung"], text: "Samudra senja. Nyawa 9.", flavor: "Seluruh laut menahan napas.", onPlay: { buffOwnRohHp: 1 } },

  // ---- Roh Bulan (12) ----
  { id: "kunang-bulan", name: "Kunang Bulan", family: "bulan", kind: "roh", cost: 1, atk: 1, hp: 2, power: 2, tags: ["bulan"], text: "Cahaya kecil penunjuk jalan malam.", flavor: "Kunang-kunang adalah bintang yang turun." },
  { id: "kelelawar-senja", name: "Kelelawar Senja", family: "bulan", kind: "roh", cost: 2, atk: 3, hp: 2, power: 3, tags: ["bulan"], text: "Gesit: boleh menyerang di giliran dimainkan.", flavor: "Sayapnya membelah langit ungu.", swift: true },
  { id: "penenun-mimpi", name: "Penenun Mimpi", family: "bulan", kind: "roh", cost: 3, atk: 3, hp: 4, power: 3, tags: ["bulan", "rantai"], text: "Saat dimainkan: tarik 1 kartu.", flavor: "Ia menenun mimpi dari benang bulan.", onPlay: { draw: 1 } },
  { id: "cermin-bulan", name: "Cermin Bulan", family: "bulan", kind: "roh", cost: 3, atk: 2, hp: 5, power: 4, tags: ["bulan"], text: "Saat dimainkan: rohmu terlemah +2 Serang.", flavor: "Bulan di cermin selalu lebih berani.", onPlay: { buffWeakestOwnAtk: 2 } },
  { id: "serigala-purnama", name: "Serigala Purnama", family: "bulan", kind: "roh", cost: 4, atk: 5, hp: 4, power: 4, tags: ["bulan"], text: "Serigala purnama. Serang 5.", flavor: "Lolongnya menghitung bintang." },
  { id: "dukun-gerhana", name: "Dukun Gerhana", family: "bulan", kind: "roh", cost: 4, atk: 4, hp: 4, power: 4, tags: ["bulan"], text: "Saat dimainkan: 2 damage ke roh lawan terkuat.", flavor: "Ia membaca gerhana seperti kitab.", onPlay: { damageStrongestFoeRoh: 2 } },
  { id: "bayang-penjaga", name: "Bayang Penjaga", family: "bulan", kind: "roh", cost: 2, atk: 2, hp: 3, power: 3, tags: ["bulan"], text: "Saat dimainkan: Perisai +3 untukmu.", flavor: "Bayangmu pun ikut berjaga.", onPlay: { shieldSelf: 3 } },
  { id: "ratu-purnama", name: "Ratu Purnama", family: "bulan", kind: "roh", cost: 6, atk: 6, hp: 7, power: 5, tags: ["bulan", "agung"], text: "Ratu purnama. Serang 6, Nyawa 7.", flavor: "Mahkotanya terbuat dari cahaya dingin.", onPlay: { draw: 1 } },
  { id: "bintang-jatuh", name: "Bintang Jatuh", family: "bulan", kind: "roh", cost: 3, atk: 4, hp: 2, power: 3, tags: ["bulan"], text: "Saat dimainkan: 2 damage ke Penjaga.", flavor: "Permohonan terakhir selalu terbakar.", onPlay: { damageFoe: 2 } },
  { id: "penjaga-mimpi", name: "Penjaga Mimpi", family: "bulan", kind: "roh", cost: 5, atk: 3, hp: 7, power: 4, tags: ["bulan"], text: "Saat dimainkan: sembuhkan dirimu 3.", flavor: "Ia menjaga tidur seluruh desa.", onPlay: { healSelf: 3 } },
  { id: "gerhana-kecil", name: "Gerhana Kecil", family: "bulan", kind: "roh", cost: 5, atk: 5, hp: 5, power: 4, tags: ["bulan", "agung"], text: "Saat dimainkan: 3 damage ke roh lawan terkuat.", flavor: "Gerhana kecil pun menakutkan raja.", onPlay: { damageStrongestFoeRoh: 3 } },
  { id: "bulan-dua-wajah", name: "Bulan Dua Wajah", family: "bulan", kind: "roh", cost: 4, atk: 3, hp: 5, power: 4, tags: ["bulan", "rantai"], text: "Kombo: +2 Serang bila Mantra dimainkan giliran ini.", flavor: "Satu wajah tersenyum, satu mengancam.", combo: { ifMantraThisTurn: { atk: 2 } } },

  // ---- Mantra (12) ----
  { id: "mantra-bara", name: "Mantra Bara", family: "mantra", kind: "mantra", cost: 1, power: 2, tags: ["rantai"], text: "2 damage ke Penjaga.", flavor: "Satu kata, satu percik.", spell: { damageFoe: 2 } },
  { id: "mantra-badai", name: "Mantra Badai", family: "mantra", kind: "mantra", cost: 3, power: 4, tags: ["rantai"], text: "3 damage ke semua roh lawan.", flavor: "Langit senja bisa marah juga.", spell: { damageAllFoeRoh: 3 } },
  { id: "mantra-sembuh", name: "Mantra Sembuh", family: "mantra", kind: "mantra", cost: 2, power: 3, tags: [], text: "Sembuhkan dirimu 6.", flavor: "Luka menutup seperti kelopak.", spell: { healSelf: 6 } },
  { id: "mantra-rantai", name: "Mantra Rantai", family: "mantra", kind: "mantra", cost: 2, power: 4, tags: ["rantai"], text: "3 damage. Rantai: +2 bila Mantra ke-2 giliran ini.", flavor: "Mantra kedua selalu lebih keras.", spell: { damageFoe: 3, chainBonus: 2 } },
  { id: "mantra-cermin", name: "Mantra Cermin", family: "mantra", kind: "mantra", cost: 2, power: 4, tags: ["bulan"], text: "Salin Serang roh lawan terkuat ke rohmu terlemah.", flavor: "Cermin senja tidak pernah berbohong.", spell: { mirrorAtk: true } },
  { id: "mantra-tarik", name: "Mantra Tarik", family: "mantra", kind: "mantra", cost: 1, power: 3, tags: ["rantai"], text: "Tarik 2 kartu.", flavor: "Tangan gaib membalik halaman kitab.", spell: { draw: 2 } },
  { id: "mantra-perisai", name: "Mantra Perisai", family: "mantra", kind: "mantra", cost: 2, power: 3, tags: [], text: "Perisai +5 untukmu.", flavor: "Cahaya membeku menjadi dinding.", spell: { shieldSelf: 5 } },
  { id: "mantra-gerhana", name: "Mantra Gerhana", family: "mantra", kind: "mantra", cost: 4, power: 5, tags: ["agung"], text: "Hancurkan roh lawan terkuat.", flavor: "Saat matahari ditelan, raja pun jatuh.", spell: { destroyStrongestFoeRoh: true } },
  { id: "mantra-fajar", name: "Mantra Fajar", family: "mantra", kind: "mantra", cost: 3, power: 4, tags: [], text: "Semua rohmu +2 Serang giliran ini.", flavor: "Fajar datang lebih awal bagi yang berani.", spell: { buffOwnRohAtkThisTurn: 2 } },
  { id: "mantra-purnama", name: "Mantra Purnama", family: "mantra", kind: "mantra", cost: 2, power: 3, tags: ["bulan", "rantai"], text: "2 damage ke roh lawan terkuat. Tarik 1 kartu.", flavor: "Purnama membaca kelemahan musuh.", spell: { damageStrongestFoeRoh: 2, draw: 1 } },
  { id: "mantra-senja-akhir", name: "Mantra Senja Akhir", family: "mantra", kind: "mantra", cost: 5, power: 5, tags: ["rantai", "agung"], text: "6 damage ke Penjaga. Rantai: +3.", flavor: "Kata terakhir sebelum malam menang.", spell: { damageFoe: 6, chainBonus: 3 } },
  { id: "mantra-embun", name: "Mantra Embun", family: "mantra", kind: "mantra", cost: 1, power: 2, tags: [], text: "Sembuhkan dirimu 3. Perisai +2.", flavor: "Embun pagi menutup luka semalam.", spell: { healSelf: 3, shieldSelf: 2 } },

  // ---- Pusaka (12) ----
  { id: "keris-senja", name: "Keris Senja", family: "pusaka", kind: "pusaka", cost: 2, power: 4, tags: [], text: "Pasif: roh Api-mu +1 Serang.", flavor: "Bilahnya berukir garis horizon.", passive: { apiAtk: 1 } },
  { id: "cincin-embun", name: "Cincin Embun", family: "pusaka", kind: "pusaka", cost: 2, power: 3, tags: [], text: "Pasif: roh Air-mu +1 Nyawa.", flavor: "Embun pagi membeku di jarimu.", passive: { airHp: 1 } },
  { id: "lentera-roh", name: "Lentera Roh", family: "pusaka", kind: "pusaka", cost: 3, power: 4, tags: ["rantai"], text: "Pasif: Mantra pertamamu tiap giliran -1 biaya.", flavor: "Lenteranya menyala tanpa minyak.", passive: { firstMantraDiscount: 1 } },
  { id: "mahkota-jingga", name: "Mahkota Jingga", family: "pusaka", kind: "pusaka", cost: 4, power: 5, tags: ["agung"], text: "Pasif: +1 Cahaya maksimum.", flavor: "Mahkota dari langit yang membara.", passive: { maxEnergy: 1 } },
  { id: "gendang-perang", name: "Gendang Perang", family: "pusaka", kind: "pusaka", cost: 3, power: 3, tags: [], text: "Pasif: rohmu yang baru dimainkan +1 Serang.", flavor: "Dentumnya membangunkan yang tidur.", passive: { freshRohAtk: 1 } },
  { id: "kendi-abadi", name: "Kendi Abadi", family: "pusaka", kind: "pusaka", cost: 2, power: 3, tags: [], text: "Pasif: sembuh 1 di awal giliranmu.", flavor: "Airnya tak pernah habis.", passive: { healPerTurn: 1 } },
  { id: "kalung-bulan", name: "Kalung Bulan", family: "pusaka", kind: "pusaka", cost: 2, power: 4, tags: ["bulan"], text: "Pasif: roh Bulan-mu +1 Serang.", flavor: "Liontinnya berdenyut mengikuti bulan.", passive: { bulanAtk: 1 } },
  { id: "tinta-mantra", name: "Tinta Mantra", family: "pusaka", kind: "pusaka", cost: 3, power: 4, tags: ["rantai"], text: "Pasif: Mantra-mu +1 damage.", flavor: "Tinta ini menulis sendiri mantranya.", passive: { mantraDamage: 1 } },
  { id: "sutra-senja", name: "Sutra Senja", family: "pusaka", kind: "pusaka", cost: 2, power: 3, tags: [], text: "Pasif: Perisai +2 di awal giliranmu.", flavor: "Sutra ini lebih kuat dari baja.", passive: { shieldPerTurn: 2 } },
  { id: "kompas-roh", name: "Kompas Roh", family: "pusaka", kind: "pusaka", cost: 3, power: 4, tags: [], text: "Pasif: tarik +1 kartu tiap giliranmu.", flavor: "Jarumnya menunjuk ke kartu terbaik.", passive: { drawPerTurn: 1 } },
  { id: "payung-daun", name: "Payung Daun Agung", family: "pusaka", kind: "pusaka", cost: 2, power: 3, tags: [], text: "Pasif: roh Air-mu +1 Nyawa, sembuh 1/giliran.", flavor: "Daunnya menahan hujan dan mantra.", passive: { airHp: 1, healPerTurn: 1 } },
  { id: "sabuk-rantai", name: "Sabuk Rantai Mantra", family: "pusaka", kind: "pusaka", cost: 3, power: 4, tags: ["rantai"], text: "Pasif: bonus Rantai Mantra +1 damage.", flavor: "Sabuk ini mengikat mantra jadi satu.", passive: { chainDamage: 1 } },

  // ---- Pusaka Langka (12) — kolam draft antar-duel campaign ----
  { id: "keris-purnama", name: "Keris Purnama", family: "langka", kind: "pusaka", cost: 3, power: 5, tags: ["bulan"], text: "Langka: roh Bulan-mu +2 Serang.", flavor: "Bilahnya hanya terlihat saat purnama.", passive: { bulanAtk: 2 } },
  { id: "mahkota-gerhana", name: "Mahkota Gerhana", family: "langka", kind: "pusaka", cost: 4, power: 5, tags: ["agung"], text: "Langka: +1 Cahaya maks, Mantra +1 damage.", flavor: "Mahkota raja yang menelan matahari.", passive: { maxEnergy: 1, mantraDamage: 1 } },
  { id: "lentera-fajar", name: "Lentera Fajar", family: "langka", kind: "pusaka", cost: 3, power: 5, tags: ["rantai"], text: "Langka: Mantra pertama -1 biaya, rantai +1.", flavor: "Cahayanya mendahului matahari.", passive: { firstMantraDiscount: 1, chainDamage: 1 } },
  { id: "kendi-samudra", name: "Kendi Samudra", family: "langka", kind: "pusaka", cost: 3, power: 5, tags: [], text: "Langka: sembuh 2/giliran, roh Air +1 Nyawa.", flavor: "Isinya seluas samudra.", passive: { healPerTurn: 2, airHp: 1 } },
  { id: "gendang-surya", name: "Gendang Surya", family: "langka", kind: "pusaka", cost: 3, power: 5, tags: [], text: "Langka: roh baru +2 Serang.", flavor: "Satu dentum, seluruh pasukan bangkit.", passive: { freshRohAtk: 2 } },
  { id: "cincin-surya", name: "Cincin Surya", family: "langka", kind: "pusaka", cost: 3, power: 5, tags: [], text: "Langka: roh Api-mu +2 Serang.", flavor: "Jarimu terasa hangat sepanjang duel.", passive: { apiAtk: 2 } },
  { id: "perisai-langit", name: "Perisai Langit", family: "langka", kind: "pusaka", cost: 3, power: 5, tags: [], text: "Langka: Perisai +4 di awal giliranmu.", flavor: "Langit sendiri yang menahan serangan.", passive: { shieldPerTurn: 4 } },
  { id: "kitab-kecil", name: "Kitab Kecil Senja", family: "langka", kind: "pusaka", cost: 3, power: 5, tags: [], text: "Langka: tarik +1 kartu/giliran, Mantra pertama -1.", flavor: "Kitab saku berisi semua jawaban.", passive: { drawPerTurn: 1, firstMantraDiscount: 1 } },
  { id: "sabuk-surya-bulan", name: "Sabuk Surya-Bulan", family: "langka", kind: "pusaka", cost: 4, power: 5, tags: [], text: "Langka: roh Api +1, roh Bulan +1 Serang.", flavor: "Siang dan malam sepakat di pinggangmu.", passive: { apiAtk: 1, bulanAtk: 1 } },
  { id: "mahkota-ombak", name: "Mahkota Ombak", family: "langka", kind: "pusaka", cost: 4, power: 5, tags: ["agung"], text: "Langka: roh Air +2 Nyawa, +1 Cahaya maks.", flavor: "Ombak menobatkan rajanya sendiri.", passive: { airHp: 2, maxEnergy: 1 } },
  { id: "tinta-gerhana", name: "Tinta Gerhana", family: "langka", kind: "pusaka", cost: 3, power: 5, tags: ["rantai"], text: "Langka: Mantra +2 damage.", flavor: "Tulisan hitam yang membakar kertas.", passive: { mantraDamage: 2 } },
  { id: "lentera-dua-wajah", name: "Lentera Dua Wajah", family: "langka", kind: "pusaka", cost: 4, power: 5, tags: [], text: "Langka: sembuh 1 + Perisai +2 tiap giliran.", flavor: "Satu sisi menyembuhkan, satu menjaga.", passive: { healPerTurn: 1, shieldPerTurn: 2 } },

  // ---- Medan (12) ----
  { id: "medan-senja-merah", name: "Senja Merah", family: "medan", kind: "medan", cost: 2, power: 3, tags: [], text: "Medan: roh Api kedua pihak +1 Serang.", flavor: "Langit merah, darah berdesir.", field: { apiAtkAll: 1 } },
  { id: "medan-danau", name: "Danau Tenang", family: "medan", kind: "medan", cost: 2, power: 3, tags: [], text: "Medan: roh Air kedua pihak +2 Nyawa.", flavor: "Air tenang menyimpan kekuatan.", field: { airHpAll: 2 } },
  { id: "medan-pasar", name: "Pasar Malam", family: "medan", kind: "medan", cost: 3, power: 4, tags: ["rantai"], text: "Medan: tiap Mantra menarik 1 kartu.", flavor: "Di pasar malam, semua bisa ditukar.", field: { mantraDraw: 1 } },
  { id: "medan-gunung", name: "Puncak Gunung", family: "medan", kind: "medan", cost: 3, power: 4, tags: [], text: "Medan: roh Agung +2 Serang.", flavor: "Di puncak, yang agung terlihat jelas.", field: { agungAtkAll: 2 } },
  { id: "medan-fajar", name: "Ambang Fajar", family: "medan", kind: "medan", cost: 2, power: 3, tags: [], text: "Medan: kedua pihak sembuh 1 tiap giliran.", flavor: "Ambang fajar memaafkan semua.", field: { healAllPerTurn: 1 } },
  { id: "medan-purnama", name: "Langit Purnama", family: "medan", kind: "medan", cost: 2, power: 4, tags: ["bulan"], text: "Medan: roh Bulan kedua pihak +1 Serang.", flavor: "Purnama membuat semua bayang berani.", field: { bulanAtkAll: 1 } },
  { id: "medan-kawah", name: "Kawah Membara", family: "medan", kind: "medan", cost: 3, power: 4, tags: [], text: "Medan: roh Api kedua pihak +2 Serang.", flavor: "Tanah pun ikut menyerang.", field: { apiAtkAll: 2 } },
  { id: "medan-samudra", name: "Muara Samudra", family: "medan", kind: "medan", cost: 3, power: 4, tags: [], text: "Medan: roh Air kedua pihak +3 Nyawa.", flavor: "Muara menerima semua sungai.", field: { airHpAll: 3 } },
  { id: "medan-gerhana", name: "Langit Gerhana", family: "medan", kind: "medan", cost: 3, power: 5, tags: ["bulan"], text: "Medan: bonus Rantai Mantra +1 untukmu.", flavor: "Di bawah gerhana, mantra berlipat.", field: { chainBonusAll: 1 } },
  { id: "medan-perpustakaan", name: "Perpustakaan Senja", family: "medan", kind: "medan", cost: 3, power: 4, tags: ["rantai"], text: "Medan: tiap Mantra menarik 1 kartu.", flavor: "Buku-bukunya terbuka sendiri.", field: { mantraDraw: 1 } },
  { id: "medan-benteng", name: "Benteng Senja", family: "medan", kind: "medan", cost: 2, power: 3, tags: [], text: "Medan: kedua pihak sembuh 1 tiap giliran.", flavor: "Benteng terakhir sebelum malam.", field: { healAllPerTurn: 1 } },
  { id: "medan-tahta", name: "Tahta Senja", family: "medan", kind: "medan", cost: 4, power: 5, tags: ["agung"], text: "Medan: roh Agung +3 Serang.", flavor: "Tahta ini menunggu raja terakhir.", field: { agungAtkAll: 3 } },

  // ---- Roh Arsip (12) — keluarga baru v3: gema & arsip buangan ----
  { id: "pustakawan-senja", name: "Pustakawan Senja", family: "arsip", kind: "roh", cost: 2, atk: 2, hp: 4, power: 4, tags: ["arsip"], text: "Saat dimainkan: Mantra buangan kembali ke tangan.", flavor: "Ia hafal letak semua halaman yang hilang.", onPlay: { returnMantra: 1 } },
  { id: "penjaga-arsip", name: "Penjaga Arsip", family: "arsip", kind: "roh", cost: 3, atk: 3, hp: 5, power: 3, tags: ["arsip"], text: "Saat dimainkan: Perisai +3. Arsip menjaga yang menjaga.", flavor: "Rak-raknya lebih tebal dari benteng.", onPlay: { shieldSelf: 3 } },
  { id: "gema-mantra", name: "Gema Mantra", family: "arsip", kind: "mantra", cost: 2, power: 4, tags: ["arsip", "rantai"], text: "Gema: ulangi damage Mantra terakhirmu (maks 6).", flavor: "Mantra yang baik selalu bergema dua kali.", spell: { echoLast: 6 } },
  { id: "katalog-hidup", name: "Katalog Hidup", family: "arsip", kind: "roh", cost: 3, atk: 3, hp: 4, power: 4, tags: ["arsip", "rantai"], text: "Saat dimainkan: tarik 1 kartu. Bila buangan ≥3: tarik 1 lagi.", flavor: "Katalog ini menulis dirinya sendiri.", onPlay: { draw: 1, drawIfDiscard: { min: 3, draw: 1 } } },
  { id: "salinan-senja", name: "Salinan Senja", family: "arsip", kind: "mantra", cost: 1, power: 3, tags: ["arsip"], text: "Mantra terakhir di buangan kembali ke tangan. Tarik 1 kartu.", flavor: "Salinan yang setia tidak pernah pudar.", spell: { returnMantraToHand: 1, draw: 1 } },
  { id: "arsiparis-agung", name: "Arsiparis Agung", family: "arsip", kind: "roh", cost: 5, atk: 5, hp: 6, power: 5, tags: ["arsip", "agung"], text: "Roh Agung arsip. Gema Mantra terakhirmu.", flavor: "Ia menyimpan senja yang sudah lewat.", onPlay: { echoLast: 6 } },
  { id: "rak-berbisik", name: "Rak Berbisik", family: "arsip", kind: "roh", cost: 2, atk: 2, hp: 3, power: 3, tags: ["arsip"], text: "Kombo: +2 Serang bila Mantra dimainkan giliran ini.", flavor: "Rak ini membisikkan mantra yang tepat.", combo: { ifMantraThisTurn: { atk: 2 } } },
  { id: "indeks-purnama", name: "Indeks Purnama", family: "arsip", kind: "pusaka", cost: 3, power: 4, tags: ["arsip"], text: "Pasif: roh Arsip-mu +1 Serang, gema +1 damage.", flavor: "Indeksnya menunjuk ke kemenangan.", passive: { arsipAtk: 1, echoDamage: 1 } },
  { id: "cap-arsip-raja", name: "Cap Arsip Raja", family: "arsip", kind: "pusaka", cost: 4, power: 5, tags: ["arsip", "agung"], text: "Pasif: roh Arsip +2 Serang. Mantra pertama -1 biaya.", flavor: "Cap raja membuka arsip terlarang.", passive: { arsipAtk: 2, firstMantraDiscount: 1 } },
  { id: "medan-perpustakaan-agung", name: "Perpustakaan Agung", family: "arsip", kind: "medan", cost: 3, power: 5, tags: ["arsip"], text: "Medan: roh Arsip kedua pihak +1 Serang, gema +1.", flavor: "Perpustakaan ini sebesar kota senja.", field: { arsipAtkAll: 1, echoAll: 1 } },
  { id: "naskah-hilang", name: "Naskah Hilang", family: "arsip", kind: "mantra", cost: 3, power: 4, tags: ["arsip", "rantai"], text: "Tarik 2 kartu. Gema: +2 damage bila buangan ≥3.", flavor: "Naskah hilang selalu ditemukan saat dibutuhkan.", spell: { draw: 2, echoIfDiscard: { min: 3, damage: 2 } } },
  { id: "penulis-senja", name: "Penulis Senja", family: "arsip", kind: "roh", cost: 4, atk: 4, hp: 5, power: 4, tags: ["arsip"], text: "Saat dimainkan: sembuhkan 3, Mantra buangan kembali ke tangan.", flavor: "Ia menulis ulang akhir yang buruk.", onPlay: { healSelf: 3, returnMantra: 1 } },

  // ---- Roh Angin (12) — keluarga baru v4: Terbang, Hembusan, Angin Pulang ----
  // Terbang: roh Angin tidak menerima serangan balik saat menyerang roh lawan,
  // dan roh lawan menyerang roh non-Angin dulu. Hembusan: melemahkan atau
  // menahan roh lawan terkuat. Angin Pulang: kembali ke tangan sesudah menyerang.
  { id: "layang-senja", name: "Burung Layang Senja", family: "angin", kind: "roh", cost: 2, atk: 3, hp: 2, power: 3, tags: ["angin"], text: "Terbang + Gesit: menyerang di giliran dimainkan, tanpa serangan balik.", flavor: "Layang-layang senja tidak pernah mendarat di tempat yang sama.", swift: true, flying: true },
  { id: "rusa-angin", name: "Rusa Angin", family: "angin", kind: "roh", cost: 3, atk: 4, hp: 3, power: 3, tags: ["angin"], text: "Terbang: menyerang roh lawan tanpa menerima serangan balik.", flavor: "Jejak kakinya tertinggal di awan.", flying: true },
  { id: "pusaran-daun", name: "Pusaran Daun", family: "angin", kind: "roh", cost: 2, atk: 2, hp: 3, power: 3, tags: ["angin"], text: "Saat dimainkan: Hembusan — roh lawan terkuat -1 Serang.", flavor: "Daun kering pun bisa membelokkan pedang.", onPlay: { debuffStrongestFoeAtk: 1 } },
  { id: "elang-senja", name: "Elang Senja", family: "angin", kind: "roh", cost: 4, atk: 5, hp: 3, power: 4, tags: ["angin"], text: "Terbang + Angin Pulang: kembali ke tangan sesudah menyerang.", flavor: "Elang menyerang sekali, lalu langit menelannya lagi.", flying: true, returnAfterAttack: true },
  { id: "kuda-angin", name: "Kuda Angin", family: "angin", kind: "roh", cost: 3, atk: 3, hp: 4, power: 4, tags: ["angin", "rantai"], text: "Terbang. Kombo: +2 Serang bila Mantra dimainkan giliran ini.", flavor: "Surainya berkibar mengikuti mantra yang diucapkan.", flying: true, combo: { ifMantraThisTurn: { atk: 2 } } },
  { id: "naga-angin", name: "Naga Angin", family: "angin", kind: "roh", cost: 6, atk: 6, hp: 6, power: 5, tags: ["angin", "agung"], text: "Roh Agung Terbang. Saat dimainkan: roh lawan terkuat tertahan 1 giliran.", flavor: "Napasnya adalah badai yang sopan — datang, menahan, pergi.", flying: true, onPlay: { stunStrongestFoeRoh: true } },
  { id: "mantra-hembusan", name: "Mantra Hembusan", family: "angin", kind: "mantra", cost: 2, power: 4, tags: ["angin"], text: "Hembusan: roh lawan terkuat -2 Serang. Tarik 1 kartu.", flavor: "Satu hembusan cukup untuk memadamkan obor raja.", spell: { debuffStrongestFoeAtk: 2, draw: 1 } },
  { id: "mantra-pusaran", name: "Mantra Pusaran", family: "angin", kind: "mantra", cost: 3, power: 4, tags: ["angin", "rantai"], text: "Roh lawan terkuat tertahan 1 giliran. 2 damage ke Penjaga.", flavor: "Pusaran senja memutar langkah musuh jadi lingkaran.", spell: { stunStrongestFoeRoh: true, damageFoe: 2 } },
  { id: "mantra-angin-pulang", name: "Mantra Angin Pulang", family: "angin", kind: "mantra", cost: 1, power: 3, tags: ["angin"], text: "Rohmu terlemah kembali ke tangan (mainkan lagi efeknya). Tarik 1 kartu.", flavor: "Angin pulang membawa rohmu pulang — untuk turun lagi.", spell: { returnWeakestOwnRohToHand: true, draw: 1 } },
  { id: "sayap-layang", name: "Sayap Layang", family: "angin", kind: "pusaka", cost: 2, power: 4, tags: ["angin"], text: "Pasif: roh Angin-mu +1 Serang.", flavor: "Sayap ini tidak pernah lelah mengepak.", passive: { anginAtk: 1 } },
  { id: "lonceng-angin", name: "Lonceng Angin", family: "angin", kind: "pusaka", cost: 3, power: 5, tags: ["angin", "rantai"], text: "Pasif: roh Angin +1 Serang. Mantra pertama -1 biaya.", flavor: "Dentingnya terdengar sebelum angin tiba.", passive: { anginAtk: 1, firstMantraDiscount: 1 } },
  { id: "medan-puncak-berangin", name: "Puncak Berangin", family: "angin", kind: "medan", cost: 3, power: 4, tags: ["angin"], text: "Medan: roh Angin kedua pihak +1 Serang.", flavor: "Di puncak berangin, yang terbang yang berkuasa.", field: { anginAtkAll: 1 } },

  // ---- Roh Tanah (12) — keluarga baru v4: Akar & benteng ----
  // Akar: roh Tanah membalas penyerangnya (damage Akar) setiap kali diserang
  // roh lawan. Benteng: Perisai dan Nyawa membesar bersama roh Tanah lain.
  { id: "kura-tanah", name: "Kura Tanah", family: "tanah", kind: "roh", cost: 2, atk: 1, hp: 5, power: 3, tags: ["tanah"], text: "Akar 1: penyerangmu menerima 1 damage. Nyawa 5.", flavor: "Kura tanah tidak lari — tanah yang berlari untuknya.", thorns: 1 },
  { id: "banteng-tanah", name: "Banteng Tanah", family: "tanah", kind: "roh", cost: 4, atk: 4, hp: 6, power: 4, tags: ["tanah"], text: "Akar 1: penyerangmu menerima 1 damage.", flavor: "Tanduknya berakar lebih dalam dari pohon.", thorns: 1 },
  { id: "pohon-senja", name: "Pohon Senja", family: "tanah", kind: "roh", cost: 3, atk: 2, hp: 6, power: 4, tags: ["tanah"], text: "Akar 1. Saat dimainkan: Perisai +2 untuk tiap roh Tanah di mejamu.", flavor: "Akarnya memeluk seluruh meja duel.", thorns: 1, onPlay: { shieldPerTanah: 2 } },
  { id: "ular-akar", name: "Ular Akar", family: "tanah", kind: "roh", cost: 3, atk: 3, hp: 4, power: 3, tags: ["tanah"], text: "Akar 1. Saat dimainkan: semua roh Tanahmu +1 Nyawa.", flavor: "Ular ini adalah akar yang belajar bergerak.", thorns: 1, onPlay: { buffTanahHp: 1 } },
  { id: "penjaga-akar", name: "Penjaga Akar", family: "tanah", kind: "roh", cost: 4, atk: 3, hp: 7, power: 4, tags: ["tanah"], text: "Akar 1. Saat dimainkan: sembuhkan dirimu 2.", flavor: "Ia menjaga akar senja agar tidak dicabut malam.", thorns: 1, onPlay: { healSelf: 2 } },
  { id: "gajah-tanah", name: "Gajah Tanah", family: "tanah", kind: "roh", cost: 6, atk: 6, hp: 8, power: 5, tags: ["tanah", "agung"], text: "Roh Agung Tanah. Akar 2: penyerangmu menerima 2 damage.", flavor: "Langkah gajah tanah terdengar di perut bumi.", thorns: 2 },
  { id: "mantra-gempa", name: "Mantra Gempa", family: "tanah", kind: "mantra", cost: 3, power: 4, tags: ["tanah"], text: "2 damage ke semua roh lawan. Roh Tanahmu +1 Nyawa.", flavor: "Bumi senja bergeser, meja lawan ikut bergeser.", spell: { damageAllFoeRoh: 2, buffOwnTanahHp: 1 } },
  { id: "mantra-akar", name: "Mantra Akar", family: "tanah", kind: "mantra", cost: 2, power: 3, tags: ["tanah"], text: "Roh Tanahmu +2 Nyawa. Perisai +2 untukmu.", flavor: "Akar yang dalam tidak takut badai.", spell: { buffOwnTanahHp: 2, shieldSelf: 2 } },
  { id: "mantra-tanah-subur", name: "Mantra Tanah Subur", family: "tanah", kind: "mantra", cost: 2, power: 3, tags: ["tanah"], text: "Sembuhkan dirimu 3. Roh Tanahmu +1 Nyawa. Tarik 1 kartu.", flavor: "Tanah subur menumbuhkan nyawa dan kartu sekaligus.", spell: { healSelf: 3, buffOwnTanahHp: 1, draw: 1 } },
  { id: "akar-agung", name: "Akar Agung", family: "tanah", kind: "pusaka", cost: 3, power: 5, tags: ["tanah"], text: "Pasif: roh Tanah +1 Nyawa, Akar +1 damage.", flavor: "Akar agung menembus sampai ke jantung senja.", passive: { tanahHp: 1, thornsBonus: 1 } },
  { id: "batu-senja", name: "Batu Senja", family: "tanah", kind: "pusaka", cost: 3, power: 5, tags: ["tanah"], text: "Pasif: roh Tanah +1 Serang dan +1 Nyawa.", flavor: "Batu ini hangat oleh matahari yang tenggelam.", passive: { tanahAtk: 1, tanahHp: 1 } },
  { id: "medan-hutan-senja", name: "Hutan Senja", family: "tanah", kind: "medan", cost: 3, power: 5, tags: ["tanah"], text: "Medan: roh Tanah kedua pihak +2 Nyawa, Akar +1.", flavor: "Di hutan senja, setiap akar ikut berperang.", field: { tanahHpAll: 2, thornsAll: 1 } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// Dek pemain: 30 kartu tetap (salinan terpilih dari katalog 120, termasuk
// Arsip, Angin, dan Tanah).
export const PLAYER_DECK_IDS = [
  "bara-kecil", "bara-kecil", "kuda-api", "tari-bara", "burung-lahar", "naga-senja",
  "penyu-senja", "lumba-senja", "dewi-danau",
  "kelelawar-senja", "serigala-purnama", "ratu-purnama",
  "pustakawan-senja", "rak-berbisik", "arsiparis-agung",
  "layang-senja", "elang-senja", "kura-tanah", "pohon-senja", "banteng-tanah",
  "mantra-bara", "mantra-rantai", "gema-mantra", "mantra-badai", "mantra-sembuh", "mantra-tarik",
  "mantra-gerhana", "mantra-fajar", "mantra-senja-akhir", "medan-gerhana",
];

// Kolam draft Pusaka antar-duel campaign: pilih 1 dari 3 (30 pusaka bernama:
// 12 Pusaka + 12 Pusaka Langka + 2 Pusaka Arsip + 2 Pusaka Angin + 2 Pusaka Tanah).
export const DRAFT_POOL_IDS = CARDS.filter((c) => c.kind === "pusaka").map((c) => c.id);

// Tiga pilihan draft deterministik untuk kemenangan atas Penjaga ke-i:
// digeser oleh seed campaign agar tiap run campaign terasa berbeda tapi adil.
export function draftChoicesFor(guardianIndex, campaignSeed = 1218) {
  const pool = DRAFT_POOL_IDS;
  const start = (campaignSeed + guardianIndex * 7) % pool.length;
  return [pool[start], pool[(start + 8) % pool.length], pool[(start + 16) % pool.length]];
}

// Sembilan Penjaga Senja (campaign bertingkat). intentPattern terbaca pemain;
// verdictWin/verdictLoss adalah kalimat khas tiap rival saat duel berakhir.
export const GUARDIANS = [
  { id: "penjaga-gerbang", name: "Penjaga Gerbang", title: "Penjaga I — Gerbang Senja", hp: 24, style: "Menyerang lurus, mudah dibaca.", deck: ["bara-kecil", "kuda-api", "mantra-bara", "tetes-embun", "penyu-senja", "mantra-perisai"], intents: ["serang", "panggil", "serang", "perisai"], verdictWin: "Gerbang terbuka. Penjaga Gerbang membungkuk: “Senja pertama memang untuk yang berani masuk.”", verdictLoss: "Gerbang tertutup lagi. “Kembali besok, Penduel — senja selalu datang lagi.”" },
  { id: "penjaga-danau", name: "Penjaga Danau", title: "Penjaga II — Danau Tenang", hp: 28, style: "Bertahan dan menyembuhkan.", deck: ["penyu-senja", "dewi-danau", "mantra-sembuh", "tetes-embun", "buaya-muara", "mantra-perisai"], intents: ["perisai", "panggil", "sembuh", "serang"], verdictWin: "Danau kembali tenang. Penjaga Danau tersenyum: “Air yang sabar akhirnya menang.”", verdictLoss: "Riak danau menelan langkahmu. “Jangan lawan arus sebelum kau membacanya.”" },
  { id: "penjaga-pasar", name: "Penjaga Pasar Malam", title: "Penjaga III — Pasar Malam", hp: 30, style: "Rantai mantra, kartu murah, menyimpan tenaga.", deck: ["mantra-bara", "mantra-rantai", "mantra-tarik", "tari-bara", "bara-kecil", "lentera-roh"], intents: ["mantra", "simpan", "mantra-rantai", "serang"], verdictWin: "Pasar malam bubar. Penjaga Pasar tertawa: “Kau menawar lebih keras dari mantraku.”", verdictLoss: "Lentera pasar padam satu-satu. “Di pasar ini, yang kehabisan kartu pulang duluan.”" },
  { id: "penjaga-bulan", name: "Penjaga Bulan", title: "Penjaga IV — Menara Bulan", hp: 32, style: "Kutuk dan cermin: menyerang balik.", deck: ["serigala-purnama", "ratu-purnama", "cermin-bulan", "mantra-cermin", "kelelawar-senja", "medan-purnama"], intents: ["kutuk", "panggil", "mantra", "gerhana"], verdictWin: "Bulan kembali utuh. Penjaga Bulan berbisik: “Cerminmu lebih jujur dari cerminku.”", verdictLoss: "Bulan tertutup awan. “Kau melawan bayangmu sendiri — dan kalah.”" },
  { id: "penjaga-gunung", name: "Penjaga Gunung", title: "Penjaga V — Puncak Gunung", hp: 34, style: "Roh agung besar berakar, serangan berat.", deck: ["raksasa-abu", "raja-ombak", "naga-senja", "gajah-tanah", "mantra-gerhana", "medan-gunung"], intents: ["panggil-besar", "serang-besar", "perisai", "serang-besar"], verdictWin: "Puncak takluk. Penjaga Gunung mengangguk: “Yang agung pun harus tunduk pada yang tepat.”", verdictLoss: "Angin puncak mendorongmu turun. “Bawa roh yang lebih besar — atau mantra yang lebih tepat.”" },
  { id: "penjaga-kawah", name: "Penjaga Kawah", title: "Penjaga VI — Kawah Membara", hp: 36, style: "Api tanpa henti, damage langsung.", deck: ["surya-tenggelam", "kawah-muda", "macan-bara", "mantra-senja-akhir", "burung-lahar", "medan-kawah"], intents: ["mantra-rantai", "serang", "panggil", "serang-besar"], verdictWin: "Kawah mendingin. Penjaga Kawah mengakui: “Apimu lebih sabar dari apiku.”", verdictLoss: "Lahar menutup jalan pulang. “Di kawah, bertahan saja tidak cukup.”" },
  { id: "penjaga-samudra", name: "Penjaga Samudra", title: "Penjaga VII — Muara Samudra", hp: 38, style: "Nyawa tebal, sembuh, perisai berlapis.", deck: ["samudra-senja", "raja-ombak", "karang-hidup", "mantra-sembuh", "putri-ombak", "medan-samudra"], intents: ["perisai", "sembuh", "panggil-besar", "serang"], verdictWin: "Samudra surut. Penjaga Samudra berkata: “Ombak terakhir akhirnya milikmu.”", verdictLoss: "Kau tenggelam di muara. “Sisa Senja habis sebelum ombakku habis — serang lebih cepat.”" },
  { id: "penjaga-gerhana", name: "Penjaga Gerhana", title: "Penjaga VIII — Langit Gerhana", hp: 42, style: "Gerhana, kutuk, dan elang terbang: memburu roh terkuatmu.", deck: ["gerhana-kecil", "elang-senja", "ratu-purnama", "mantra-gerhana", "mantra-purnama", "medan-gerhana"], intents: ["gerhana", "kutuk", "mantra-rantai", "panggil-besar"], verdictWin: "Gerhana berlalu. Penjaga Gerhana menunduk: “Kau menyembunyikan rajumu dengan sempurna.”", verdictLoss: "Matahari ditelan. “Roh terkuatmu adalah target pertamaku — selalu.”" },
  { id: "raja-senja", name: "Raja Senja", title: "Penjaga IX — Raja Senja", hp: 46, style: "Semua gaya: rantai, agung, gerhana, kutuk, simpan tenaga.", deck: ["naga-senja", "raja-ombak", "ratu-purnama", "mantra-rantai", "mantra-gerhana", "mahkota-gerhana", "mantra-badai", "surya-tenggelam"], intents: ["mantra", "panggil-besar", "simpan", "gerhana", "kutuk", "mantra-rantai"], verdictWin: "Tahta senja berganti. Raja Senja menyerahkan mahkotanya: “Senja ini, dan semua senja berikutnya, milikmu. Mode Endless Senja terbuka.”", verdictLoss: "Raja Senja tetap bertahta. “Sembilan penjaga, sembilan pelajaran. Ulangi dari gerbang — dengan pusaka yang lebih baik.”" },
];

export const PHASES = [
  { name: "Senja Awal", note: "Api +0 · Air +0 · Bulan +0" },
  { name: "Senja Merah", note: "Api +1 Serang" },
  { name: "Senja Emas", note: "Mantra rantai +1" },
  { name: "Ambang Malam", note: "Air +1 Nyawa" },
];

export function phaseForTurn(turn) {
  return PHASES[(turn - 1) % PHASES.length];
}

// Dua puluh sinergi bernama dengan rating kekuatan (1-5) untuk Kitab Senja.
export const SYNERGIES = [
  { name: "Rantai Api Emas", pair: "Mantra Rantai + mantra lain", rule: "Mantra ke-2+ satu giliran: +2 damage (fase Senja Emas +1 lagi).", rating: 5 },
  { name: "Tarian Bara", pair: "Penari Bara + Mantra apa pun", rule: "Penari Bara +2 Serang bila ada Mantra dimainkan giliran ini.", rating: 4 },
  { name: "Arus Pusaka", pair: "Arus Balik + Pusaka aktif", rule: "Arus Balik menarik 1 kartu bila ada Pusaka di meja.", rating: 3 },
  { name: "Keris Merah", pair: "Keris Senja + Roh Api", rule: "Semua roh Api-mu +1 Serang selama Keris Senja aktif.", rating: 4 },
  { name: "Embun Abadi", pair: "Cincin Embun + Roh Air", rule: "Semua roh Air-mu +1 Nyawa selama Cincin Embun aktif.", rating: 3 },
  { name: "Lentera Pertama", pair: "Lentera Roh + Mantra pertama", rule: "Mantra pertamamu tiap giliran berbiaya 1 lebih murah.", rating: 4 },
  { name: "Pasar Mantra", pair: "Pasar Malam + Mantra", rule: "Di Medan Pasar Malam, tiap Mantra menarik 1 kartu.", rating: 4 },
  { name: "Dwi Senja", pair: "Salamander Jingga", rule: "Dwi-keluarga: menerima bonus Api dan Air sekaligus.", rating: 3 },
  { name: "Purnama Dua Wajah", pair: "Bulan Dua Wajah + Mantra", rule: "Bulan Dua Wajah +2 Serang bila Mantra dimainkan giliran ini.", rating: 4 },
  { name: "Tahta Agung", pair: "Medan Tahta Senja + roh Agung", rule: "Roh Agung (Naga, Raja, Ratu, Surya) +3 Serang di Tahta Senja.", rating: 5 },
  { name: "Tinta Berantai", pair: "Tinta Mantra + Sabuk Rantai", rule: "Mantra +1 damage dan bonus rantai +1 — rantai x3 jadi ledakan.", rating: 5 },
  { name: "Draft Raja", pair: "Pusaka Langka hasil draft", rule: "Pusaka langka pilihan draft aktif sejak giliran 1 duel berikutnya.", rating: 5 },
  { name: "Gema Senja Akhir", pair: "Mantra Senja Akhir + Gema Mantra", rule: "Gema mengulangi damage mantra terakhirmu — Senja Akhir 6 jadi 12 dalam dua giliran.", rating: 5 },
  { name: "Arsip Hidup", pair: "Pustakawan Senja + buangan mantra", rule: "Mantra terakhir di buangan kembali ke tangan — rantai tidak pernah benar-benar habis.", rating: 4 },
  { name: "Rak Rantai", pair: "Rak Berbisik + Mantra apa pun", rule: "Rak Berbisik +2 Serang bila ada Mantra dimainkan giliran ini.", rating: 3 },
  { name: "Indeks Berantai", pair: "Indeks Purnama + Gema Mantra", rule: "Roh Arsip +1 Serang dan gema +1 damage — arsip yang menyerang balik.", rating: 4 },
  { name: "Sayap Badai", pair: "Roh Angin Terbang + Mantra Hembusan", rule: "Hembusan melemahkan roh lawan terkuat, lalu roh Terbangmu menghantamnya tanpa serangan balik.", rating: 4 },
  { name: "Akar Benteng", pair: "Pohon Senja + Akar Agung", rule: "Perisai membesar tiap roh Tanah turun, dan Akar membalas penyerang lebih keras.", rating: 4 },
  { name: "Badai di Atas Akar", pair: "Elang Senja + Gajah Tanah", rule: "Angin menyerang dari langit tanpa dibalas; Tanah menahan di darat dan membalas penyerangnya.", rating: 5 },
  { name: "Hembusan Arsip", pair: "Mantra Angin Pulang + Pustakawan Senja", rule: "Roh terlemahmu pulang ke tangan, lalu turun lagi dan menghidupkan mantra buangan sekali lagi.", rating: 4 },
];
