// Senja Duel v5 — mode permainan di luar satu duel: tingkatan Ascension,
// seed Daily Senja, putaran Endless Senja, rincian skor, dan ringkasan run
// (replay log). Semua fungsi murni dan deterministik agar duel, screenshot,
// dan test lokal bisa direproduksi persis. Skor cover v5 tetap 588 dan
// verdict menang 1073 / kalah 795 (statistik cover tidak berubah di v5).

// Empat tingkatan Ascension: makin tinggi, Penjaga makin tebal dan Sisa Senja
// makin ketat. Ascension III memangkas Sisa Senja dari 12 ke 10 giliran.
export const ASCENSIONS = [
  { level: 0, name: "Senja Tenang", hpBonus: 0, startShield: 0, intentBonus: 0, maxTurns: 12, note: "Standar campaign" },
  { level: 1, name: "Senja Panas", hpBonus: 4, startShield: 0, intentBonus: 1, maxTurns: 12, note: "Penjaga +4 nyawa, niat +1 damage" },
  { level: 2, name: "Senja Membara", hpBonus: 8, startShield: 3, intentBonus: 1, maxTurns: 12, note: "Penjaga +8 nyawa, Perisai awal 3" },
  { level: 3, name: "Senja Terakhir", hpBonus: 12, startShield: 3, intentBonus: 2, maxTurns: 10, note: "Sisa Senja hanya 10 giliran" },
];

export function ascensionFor(level) {
  return ASCENSIONS[Math.max(0, Math.min(ASCENSIONS.length - 1, level | 0))];
}

// Seed Daily Senja: tanggal (YYYY-MM-DD) dipetakan ke seed tetap, jadi semua
// pemain menghadapi duel Daily yang sama pada hari yang sama.
export function dailySeedFor(dateText) {
  const digits = String(dateText).replace(/\D/g, "");
  let seed = 2218;
  for (const ch of digits) seed = (seed * 31 + (ch.charCodeAt(0) - 48)) % 100000;
  return seed;
}

// Penjaga Daily bergilir menurut seed: hari berbeda, Penjaga berbeda.
export function dailyGuardianFor(dateText, guardianCount = 9) {
  return dailySeedFor(dateText) % guardianCount;
}

// Endless Senja: setelah Raja Senja tumbang, campaign berputar lagi dengan
// Penjaga lebih tebal tiap putaran (+6 nyawa per putaran) dan draft berlanjut.
export function endlessHpBonus(loop) {
  return Math.max(0, loop | 0) * 6;
}

export function endlessLabel(loop) {
  return loop > 0 ? `Endless Senja — Putaran ${loop + 1}` : "Campaign — Putaran 1";
}

// Rincian skor duel: tiap baris dihitung dari statistik yang sama dengan
// verdict, agar pemain (dan screenshot akhir duel) bisa membaca dari mana
// skor berasal. Skor berjalan di meja memakai fungsi yang sama.
export function scoreBreakdown(state) {
  const s = state.stats;
  const sisa = Math.max(0, (state.maxTurns ?? 12) - state.turn + 1);
  const rows = [
    { label: "Damage ke Penjaga ×10", value: s.damageDealt * 10 },
    { label: "Kombo ×25", value: s.combos * 25 },
    { label: "Rantai maks ×15", value: s.maxChain * 15 },
    { label: "Nyawa tersisa ×2", value: Math.max(0, state.player.hp) * 2 },
    { label: "Bonus Sisa Senja ×10", value: state.over === "win" ? sisa * 10 : 0 },
    { label: "Bonus menang", value: state.over === "win" ? 200 : 0 },
  ];
  return { rows, total: rows.reduce((sum, r) => sum + r.value, 0), sisa };
}

// Skor berjalan di tengah duel (tanpa bonus menang/sisa yang belum pasti).
export function liveScore(state) {
  const s = state.stats;
  return s.damageDealt * 10 + s.combos * 25 + s.maxChain * 15 + Math.max(0, state.player.hp) * 2;
}

// Ringkasan run untuk layar akhir duel: angka-angka kunci satu duel.
export function runSummary(state) {
  const s = state.stats;
  return [
    { label: "Giliran", value: state.turn },
    { label: "Sisa Senja", value: Math.max(0, (state.maxTurns ?? 12) - state.turn + 1) },
    { label: "Damage", value: s.damageDealt },
    { label: "Kombo", value: s.combos },
    { label: "Rantai maks", value: `x${Math.max(1, s.maxChain)}` },
    { label: "Kartu dimainkan", value: s.cardsPlayed },
    { label: "Roh dipanggil", value: s.rohSummoned },
    { label: "Skor", value: scoreBreakdown(state).total },
  ];
}

// Replay log: baris-baris terakhir catatan duel, bernomor, untuk dibaca ulang
// di layar akhir duel. Log penuh disimpan mesin duel (maks 40 baris). Panel
// menang dan kalah masing-masing membaca log keadaannya sendiri (v4, dipertahankan v5).
export function replayLines(state, count = 8) {
  const lines = state.log.slice(-count);
  const start = state.log.length - lines.length + 1;
  return lines.map((text, i) => ({ n: start + i, text }));
}

// Label mode satu baris untuk header meja & screenshot: mode duel yang sedang
// berjalan terbaca dalam satu pandang (Campaign/Endless/Daily + Ascension).
export function modeLabel(state) {
  const asc = ascensionFor(state.ascension ?? 0);
  const base = state.dailyDate
    ? `Daily Senja ${state.dailyDate} · seed ${state.seed}`
    : endlessLabel(state.endlessLoop ?? 0);
  return `${base} · Ascension ${asc.level} ${asc.name}`;
}
