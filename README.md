# Senja Duel — Duel Kartu Roh Senja: 84 Kartu Bernama, 9 Penjaga, Draft Pusaka, Countdown Sisa Senja

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/CarmyLevi/makefun-best-card-game-1218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/CarmyLevi/makefun-best-card-game-1218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**84 kartu bernama · 7 keluarga × 12 (Roh Api, Roh Air, Roh Bulan, Mantra, Pusaka, Pusaka Langka, Medan) · kombo Rantai Mantra · 10 jenis Niat Penjaga selalu terbaca · countdown Sisa Senja 12 giliran · campaign 9 Penjaga Senja + draft Pusaka antar-duel (pilih 1 dari 3) · Kitab Senja (codex 84 slip + 12 sinergi berating + deck viewer) · layar menang & kalah dengan verdict khas tiap Penjaga · fase senja berganti tiap giliran**

Senja Duel adalah duel kartu original bertema roh senja nusantara. Kamu berhadapan
dengan Penjaga Senja di meja tiga slot: mainkan Roh (Api, Air, Bulan) untuk bertahan
dan menyerang, rangkai Mantra menjadi Rantai Mantra (Mantra ke-2+ dalam satu giliran
menyala dan menambah damage), pasang Pusaka untuk bonus pasif, dan ubah Medan untuk
membalik aturan meja bagi kedua pihak. Dua tekanan terbaca di meja: **Niat Penjaga
selalu ditampilkan sebelum gilirannya** — Serang, Serang Besar, Panggil Roh, Panggil
Agung, Perisai, Sembuh, Mantra, Rantai Mantra, Gerhana, atau Kutuk Bulan — dan
**countdown Sisa Senja**: duel harus selesai dalam 12 giliran, bila senja habis nyawa
terendah kalah. Menang campaign membuka **Draft Pusaka**: pilih 1 dari 3 pusaka bernama
(24 di kolam, termasuk 12 Pusaka Langka ★) yang aktif sejak giliran 1 duel berikutnya.

## Yang ada di dalam game

- **Meja duel lengkap** — tangan pemain dan Penjaga, kartu dengan biaya Cahaya,
  Serang ⚔ dan Nyawa ♥ terbaca besar, total nyawa kedua pihak, perisai, fase senja,
  dan **countdown Sisa Senja** (angka besar + bar menurun 12 → 0).
- **Screenshot resmi** (`shots.json`): `1-cover` meja mid-game (Rantai Mantra menyala,
  niat Rantai Mantra terbaca, Sisa Senja 8/12, Medan + Pusaka Langka aktif), `2-title`
  layar judul + campaign 9 Penjaga, `3-codex` Kitab Senja, `4-verdict` layar menang & kalah.
- **84 kartu unik bernama** dalam 7 keluarga × 12, masing-masing dengan efek, tag
  sinergi, rating kekuatan, dan baris rasa di Kitab Senja; dek pemain 30 kartu
  (lihat deck viewer di Kitab Senja).
- **Kombo yang bisa dirangkai lebih dari satu cara** — 12 sinergi bernama berating
  (Rantai Api Emas, Tarian Bara, Tahta Agung, Tinta Berantai, Draft Raja, …).
- **Campaign 9 Penjaga** bertingkat (Gerbang, Danau, Pasar Malam, Bulan, Gunung,
  Kawah, Samudra, Gerhana, Raja Senja) plus Duel Cepat acak; tiap Penjaga punya gaya,
  pola niat terbaca, dan kalimat verdict khas saat menang/kalah.
- **Draft Pusaka antar-duel** — menang campaign, pilih 1 dari 3 pusaka; pusaka pilihan
  aktif sejak giliran 1 duel berikutnya (bangun mesin rantai / agung / bentengmu).
- **Layar menang dan kalah** dengan verdict naratif per Penjaga yang membaca statistik
  duelmu (giliran, Sisa Senja, damage, kombo, rantai maksimum, skor).
- **Animasi deal dan suara WebAudio** (deal, mantra, serangan, menang/kalah),
  keyboard 1–8 untuk memainkan kartu, Enter untuk mengakhiri giliran, C untuk kitab.
- Murni file statis offline: buka `game/index.html` di Chrome desktop, tanpa network.

## Run it

```sh
node serve.ts
# lalu buka http://localhost:8080
```

Serahkan entry (menulis `game/`, `screenshots/`, dan `dossier.json` ke output):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Struktur source

- `game/src/cards-senja.js` — katalog 84 kartu (7×12), 9 Penjaga, 12 sinergi, kolam draft, fase senja.
- `game/src/duel-engine.js` — mesin duel: giliran, Cahaya, kombo, 10 niat Penjaga, countdown Sisa Senja, verdict per rival.
- `game/src/render-table.js` — meja + countdown, kartu, layar judul 9 Penjaga, draft Pusaka, Kitab Senja + deck viewer, akhir duel.
- `game/src/main.js` — pengikat layar (termasuk draft antar-duel) dan input mouse/keyboard.
- `game/src/shots.js` — mode shot deterministik untuk screenshot resmi (cover/title/codex/verdict/draft).
- `game/src/sound-synth.js` — suara WebAudio tersintesis.
- `game/src/random-senja.js` — RNG deterministik mulberry32.
- `game/styles.css` — tampilan meja senja kontras tinggi.

---

<sub>Entered on [make.fun](https://make.fun/?ref=carmylevi&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
