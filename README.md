# Senja Duel — Duel Kartu Roh Senja: 36 Kartu Bernama, Rantai Mantra, Niat Penjaga Terbaca

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/CarmyLevi/makefun-best-card-game-1218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/CarmyLevi/makefun-best-card-game-1218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**36 kartu bernama · 5 keluarga (Roh Api, Roh Air, Mantra, Pusaka, Medan) · kombo Rantai Mantra · Niat Penjaga selalu terbaca · campaign 5 Penjaga Senja · Kitab Senja (codex 36 slip) · layar menang & kalah dengan verdict naratif · fase senja berganti tiap giliran**

Senja Duel adalah duel kartu original bertema roh senja nusantara. Kamu berhadapan
dengan Penjaga Senja di meja tiga slot: mainkan Roh untuk bertahan dan menyerang,
rangkai Mantra menjadi Rantai Mantra (Mantra ke-2+ dalam satu giliran menyala dan
menambah damage), pasang Pusaka untuk bonus pasif, dan ubah Medan untuk membalik
aturan meja bagi kedua pihak. Kunci duelnya terbaca di meja: **Niat Penjaga selalu
ditampilkan sebelum gilirannya** — Serang, Panggil Roh, Perisai, Sembuh, Mantra,
Serang Besar, atau Gerhana — jadi setiap giliran adalah keputusan nyata: serang
sekarang, pasang penahan, simpan Mantra Gerhana untuk roh terkuatnya, atau tahan
roh terbaikmu saat Gerhana terbaca.

## Yang ada di dalam game

- **Meja duel lengkap** — tangan pemain dan Penjaga, kartu dengan biaya Cahaya,
  Serang ⚔ dan Nyawa ♥ terbaca besar, total nyawa kedua pihak, perisai, fase senja.
- **Screenshot resmi** (`shots.json`): `1-cover` meja mid-game, `2-title` layar
  judul + campaign, `3-codex` Kitab Senja, `4-verdict` layar menang & kalah.
- **36 kartu unik bernama** dalam 5 keluarga, masing-masing dengan efek, tag sinergi,
  dan baris rasa di Kitab Senja; dek pemain 30 kartu.
- **Kombo yang bisa dirangkai lebih dari satu cara** — Rantai Mantra, Penari Bara ×
  Mantra, Arus Balik × Pusaka, Keris Senja/Cincin Embun, lima Medan pengubah aturan.
- **Campaign 5 Penjaga** bertingkat (Gerbang, Danau, Pasar Malam, Gunung, Raja
  Senja) plus Duel Cepat acak; tiap Penjaga punya gaya dan pola niat terbaca.
- **Layar menang dan kalah** dengan verdict naratif yang membaca statistik duelmu
  (giliran, damage, kombo, rantai maksimum, skor).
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

- `game/src/cards-senja.js` — katalog 36 kartu, 5 Penjaga, fase senja.
- `game/src/duel-engine.js` — mesin duel: giliran, Cahaya, kombo, niat Penjaga, verdict.
- `game/src/render-table.js` — meja, kartu, layar judul, Kitab Senja, akhir duel.
- `game/src/main.js` — pengikat layar dan input mouse/keyboard.
- `game/src/shots.js` — mode shot deterministik untuk screenshot resmi.
- `game/src/sound-synth.js` — suara WebAudio tersintesis.
- `game/src/random-senja.js` — RNG deterministik mulberry32.
- `game/styles.css` — tampilan meja senja kontras tinggi.

---

<sub>Entered on [make.fun](https://make.fun/?ref=carmylevi&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
