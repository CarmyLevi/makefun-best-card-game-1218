// Senja Duel — mode shot deterministik untuk screenshot 1280x800.
// ?shot=cover | title | codex | verdict — keadaan dibangun tetap agar render identik.

import { newDuel, playCard, endTurn } from "./duel-engine.js";

function instOf(state, cardId, where = "hand") {
  return state.player[where].find((c) => c.cardId === cardId);
}

function forceHand(state, ids) {
  // Tarik kartu tertentu ke tangan dari dek (deterministik untuk shot).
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
  const state = newDuel({ guardianIndex: 2, seed: 1218 });
  // Giliran 5: meja penuh dua pihak, medan + pusaka aktif, rantai mantra menyala.
  state.turn = 5;
  state.phase = { name: "Senja Merah", note: "Api +1 Serang" };
  forceHand(state, ["naga-senja", "mantra-rantai", "mantra-bara", "dewi-danau", "medan-senja-merah", "keris-senja", "tari-bara", "penyu-senja"]);
  state.player.energy = 10;
  state.player.maxEnergy = 7;
  playCard(state, instOf(state, "keris-senja").uid);
  playCard(state, instOf(state, "medan-senja-merah").uid);
  playCard(state, instOf(state, "penyu-senja").uid);
  playCard(state, instOf(state, "tari-bara").uid);
  state.player.energy = 10;
  forceHand(state, ["lumba-senja"]);
  playCard(state, instOf(state, "lumba-senja").uid);
  playCard(state, instOf(state, "mantra-bara").uid);
  playCard(state, instOf(state, "mantra-rantai").uid);
  // Penjaga: dua roh di meja, niat Serang Besar terbaca.
  state.foe.board = [
    { uid: 9001, cardId: "buaya-muara", hpBonus: 0, atkBonus: 0, sick: false, damageTaken: 1 },
    { uid: 9002, cardId: "tari-bara", hpBonus: 0, atkBonus: 0, sick: false, damageTaken: 0 },
  ];
  state.foe.hp = 17;
  state.foe.shield = 2;
  state.foe.handCount = 4;
  state.foe.intent = "serang-besar";
  state.player.hp = 22;
  state.player.shield = 3;
  state.player.board.forEach((r) => { r.sick = false; });
  state.player.board[0].damageTaken = 2;
  forceHand(state, ["naga-senja", "dewi-danau", "mantra-gerhana", "bara-kecil", "medan-pasar"]);
  state.player.hand = state.player.hand.slice(0, 5);
  state.player.energy = 5;
  state.lastEvent = "Rantai Mantra x2 menyala! Niat Penjaga: Serang Besar — pasang penahan atau serang sekarang.";
  state.stats = { damageDealt: 13, combos: 2, maxChain: 2, cardsPlayed: 6, rohSummoned: 2 };
  return state;
}

export function buildVerdictState() {
  const state = buildCoverState();
  state.turn = 9;
  state.player.hp = 14;
  state.foe.hp = 0;
  state.stats = { damageDealt: 30, combos: 4, maxChain: 3, cardsPlayed: 14, rohSummoned: 5 };
  state.lastEvent = "Duel selesai — verdict dibacakan.";
  return state;
}

export function shotFromQuery(search) {
  const q = new URLSearchParams(search);
  const shot = q.get("shot");
  return ["cover", "title", "codex", "verdict"].includes(shot) ? shot : null;
}

export { endTurn };
