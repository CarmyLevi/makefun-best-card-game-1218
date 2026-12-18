// Senja Duel v4 — mode shot deterministik untuk screenshot 1280x800.
// ?shot=cover | title | codex | verdict | draft — keadaan dibangun tetap agar render identik.
// Cover adalah prioritas final-heat: satu frame membuktikan game lengkap —
// meja 3 lawan 3, Rantai x4 + Gema Arsip menyala, Ascension II, skor
// berjalan, kondisi menang/kalah, Sisa Senja terbaca. Komposisi cover v4
// sama persis dengan v3 yang kuat; katalog 120 kartu tampil di judul/codex.

import { newDuel, playCard } from "./duel-engine.js";
import { draftChoicesFor } from "./cards-senja.js";

function instOf(state, cardId, where = "hand") {
  return state.player[where].find((c) => c.cardId === cardId);
}

function forceHand(state, ids) {
  const wanted = [];
  for (const id of ids) {
    const fromHand = state.player.hand.findIndex((c) => c.cardId === id);
    if (fromHand >= 0) { wanted.push(state.player.hand.splice(fromHand, 1)[0]); continue; }
    const fromDeck = state.player.deck.findIndex((c) => c.cardId === id);
    if (fromDeck >= 0) wanted.push(state.player.deck.splice(fromDeck, 1)[0]);
  }
  state.player.hand = [...wanted, ...state.player.hand].slice(0, 8);
}

export function buildCoverState() {
  // Raja Senja (IX) pada Ascension II Senja Membara (♥ 54): dua Pusaka Langka
  // draft aktif, Rantai Mantra x4 + Gema Arsip baru saja menyala, niat Gerhana
  // terbaca dengan umpan terpasang, Sisa Senja 7/12.
  const state = newDuel({ guardianIndex: 8, seed: 2218, ascension: 2, bonusPusakaIds: ["keris-purnama", "lentera-fajar"] });
  state.turn = 6; // Sisa Senja = 7 dari 12
  state.phase = { name: "Senja Merah", note: "Api +1 Serang" };
  forceHand(state, ["medan-gerhana", "mantra-bara", "pustakawan-senja", "penyu-senja", "tari-bara", "mantra-rantai", "gema-mantra"]);
  state.player.energy = 20;
  playCard(state, instOf(state, "medan-gerhana").uid);
  playCard(state, instOf(state, "mantra-bara").uid);
  playCard(state, instOf(state, "pustakawan-senja").uid); // Mantra Bara kembali dari arsip buangan
  playCard(state, instOf(state, "penyu-senja").uid);
  playCard(state, instOf(state, "tari-bara").uid);
  playCard(state, instOf(state, "mantra-bara").uid); // Rantai x2
  playCard(state, instOf(state, "mantra-rantai").uid); // Rantai x3
  playCard(state, instOf(state, "gema-mantra").uid); // Gema Arsip + Rantai x4
  // Raja Senja: tiga roh di meja (dua Agung), niat Gerhana terbaca.
  state.foe.board = [
    { uid: 9001, cardId: "naga-senja", hpBonus: 0, atkBonus: 0, sick: false, damageTaken: 2 },
    { uid: 9002, cardId: "ratu-purnama", hpBonus: 0, atkBonus: 0, sick: false, damageTaken: 0 },
    { uid: 9003, cardId: "gerhana-kecil", hpBonus: 0, atkBonus: 0, sick: false, damageTaken: 1 },
  ];
  state.foe.hp = 21;
  state.foe.shield = 2;
  state.foe.handCount = 5;
  state.foe.intent = "gerhana";
  state.player.hp = 24;
  state.player.shield = 4;
  state.player.board.forEach((r) => { r.sick = false; });
  const penyu = state.player.board.find((r) => r.cardId === "penyu-senja");
  if (penyu) penyu.damageTaken = 2;
  forceHand(state, ["naga-senja", "mantra-gerhana", "mantra-senja-akhir", "arsiparis-agung", "bara-kecil"]);
  state.player.hand = state.player.hand.slice(0, 5);
  state.player.energy = 6;
  state.player.maxEnergy = 7;
  state.log.push("Raja Senja memanggil Naga Senja dan Ratu Purnama.");
  state.log.push("Rantai Mantra x4 MENYALA! Gema Arsip berdentang 6 damage.");
  state.lastEvent = "Rantai x4 + Gema Arsip! Niat Gerhana terbaca — umpan terpasang, Mantra Gerhana siap.";
  state.stats = { damageDealt: 33, combos: 6, maxChain: 4, cardsPlayed: 11, rohSummoned: 3, echoes: 1 };
  return state;
}

export function buildVerdictState() {
  const state = buildCoverState();
  state.turn = 8;
  state.player.hp = 14;
  state.foe.hp = 0;
  state.stats = { damageDealt: 51, combos: 9, maxChain: 4, cardsPlayed: 19, rohSummoned: 7, echoes: 2 };
  state.log.push("Mantra Senja Akhir: 9 damage ke Raja Senja. Raja Senja tumbang!");
  state.log.push("MENANG — Senja Kembali. Skor 1073. Endless Senja terbuka.");
  state.lastEvent = "Duel selesai — verdict Raja Senja dibacakan, rincian skor dan replay log tampil.";
  return state;
}

export function buildDraftState() {
  const state = buildVerdictState();
  return {
    state,
    guardian: state.guardian,
    choices: draftChoicesFor(8, 2218),
    ownedIds: ["keris-purnama", "lentera-fajar"],
  };
}

export function shotFromQuery(search) {
  const q = new URLSearchParams(search);
  const shot = q.get("shot");
  return ["cover", "title", "codex", "verdict", "draft"].includes(shot) ? shot : null;
}
