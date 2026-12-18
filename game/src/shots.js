// Senja Duel v2 — mode shot deterministik untuk screenshot 1280x800.
// ?shot=cover | title | codex | verdict | draft — keadaan dibangun tetap agar render identik.
// Cover adalah prioritas final-heat: meja mid-game lengkap + Sisa Senja terbaca.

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
  // Penjaga Gerhana (VIII): niat Rantai Mantra terbaca, pusaka draft langka aktif.
  const state = newDuel({ guardianIndex: 7, seed: 2218, bonusPusakaIds: ["keris-purnama"] });
  state.turn = 5; // Sisa Senja = 8 dari 12
  state.phase = { name: "Senja Merah", note: "Api +1 Serang" };
  forceHand(state, ["medan-senja-merah", "penyu-senja", "tari-bara", "lumba-senja", "mantra-bara", "mantra-rantai"]);
  state.player.energy = 14;
  playCard(state, instOf(state, "medan-senja-merah").uid);
  playCard(state, instOf(state, "penyu-senja").uid);
  playCard(state, instOf(state, "tari-bara").uid);
  playCard(state, instOf(state, "lumba-senja").uid);
  playCard(state, instOf(state, "mantra-bara").uid);
  playCard(state, instOf(state, "mantra-rantai").uid);
  // Penjaga: tiga roh di meja (termasuk Agung), niat Rantai Mantra terbaca.
  state.foe.board = [
    { uid: 9001, cardId: "gerhana-kecil", hpBonus: 0, atkBonus: 0, sick: false, damageTaken: 1 },
    { uid: 9002, cardId: "ratu-purnama", hpBonus: 0, atkBonus: 0, sick: false, damageTaken: 0 },
    { uid: 9003, cardId: "kelelawar-senja", hpBonus: 0, atkBonus: 0, sick: false, damageTaken: 0 },
  ];
  state.foe.hp = 19;
  state.foe.shield = 2;
  state.foe.handCount = 4;
  state.foe.intent = "mantra-rantai";
  state.player.hp = 23;
  state.player.shield = 3;
  state.player.board.forEach((r) => { r.sick = false; });
  state.player.board[0].damageTaken = 2;
  forceHand(state, ["naga-senja", "ratu-purnama", "mantra-gerhana", "mantra-senja-akhir", "bara-kecil"]);
  state.player.hand = state.player.hand.slice(0, 5);
  state.player.energy = 6;
  state.player.maxEnergy = 7;
  state.lastEvent = "Rantai Mantra x2 MENYALA! Niat: Rantai Mantra 5 dmg — Perisai atau habisi sekarang! Sisa Senja 8/12.";
  state.stats = { damageDealt: 16, combos: 3, maxChain: 2, cardsPlayed: 7, rohSummoned: 3 };
  return state;
}

export function buildVerdictState() {
  const state = buildCoverState();
  state.turn = 8;
  state.player.hp = 14;
  state.foe.hp = 0;
  state.stats = { damageDealt: 42, combos: 5, maxChain: 3, cardsPlayed: 15, rohSummoned: 6 };
  state.lastEvent = "Duel selesai — verdict Penjaga Gerhana dibacakan.";
  return state;
}

export function buildDraftState() {
  const state = buildVerdictState();
  return {
    state,
    guardian: state.guardian,
    choices: draftChoicesFor(7, 2218),
    ownedIds: ["keris-purnama", "lentera-roh"],
  };
}

export function shotFromQuery(search) {
  const q = new URLSearchParams(search);
  const shot = q.get("shot");
  return ["cover", "title", "codex", "verdict", "draft"].includes(shot) ? shot : null;
}
