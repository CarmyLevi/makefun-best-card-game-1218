// Senja Duel v5 — mesin duel: giliran, Cahaya, kombo rantai, gema Arsip,
// Terbang & Hembusan Angin, Akar Tanah, niat Penjaga yang terbaca (11 jenis),
// countdown Sisa Senja, pusaka draft campaign, Ascension & Endless
// (modes-senja.js). Semua aturan murni di sini; render-table.js hanya
// menggambar keadaan. Aturan tidak berubah di v5 — cover v5 hanya memainkan
// kartu Angin/Tanah yang sudah terimplementasi sejak v4 lewat mesin ini.

import { CARD_BY_ID, PLAYER_DECK_IDS, GUARDIANS, phaseForTurn } from "./cards-senja.js";
import { mulberry32, shuffleWith } from "./random-senja.js";
import { ascensionFor, endlessHpBonus, scoreBreakdown } from "./modes-senja.js";

export const BOARD_SLOTS = 3; // meja 3 lawan 3 — cover v5: Arsip + Angin + Tanah di sisi pemain
export const PLAYER_MAX_HP = 30;
export const MAX_TURNS = 12; // Sisa Senja: duel harus selesai dalam 12 giliran.

let uidCounter = 1;
function makeInstance(cardId) {
  return { uid: uidCounter++, cardId, hpBonus: 0, atkBonus: 0, sick: true, rebornUsed: false };
}

export function cardOf(inst) {
  return CARD_BY_ID[inst.cardId];
}

// Sisa Senja: berapa giliran tersisa sebelum senja habis (countdown, bukan
// count-up). Batasnya state.maxTurns: 12, atau 10 pada Ascension III.
export function sisaSenja(state) {
  return Math.max(0, (state.maxTurns ?? MAX_TURNS) - state.turn + 1);
}

// Fraksi countdown untuk bar Sisa Senja (1 = senja penuh, 0 = malam tiba).
export function sisaSenjaFraction(state) {
  return sisaSenja(state) / (state.maxTurns ?? MAX_TURNS);
}

export function newDuel({ guardianIndex = 0, seed = 1, quick = false, bonusPusakaIds = [], ascension = 0, endlessLoop = 0, dailyDate = null } = {}) {
  const rng = mulberry32(seed);
  const guardian = GUARDIANS[guardianIndex % GUARDIANS.length];
  const asc = ascensionFor(ascension);
  const foeMaxHp = guardian.hp + asc.hpBonus + endlessHpBonus(endlessLoop);
  const state = {
    rng,
    seed,
    quick,
    guardianIndex,
    guardian,
    ascension: asc.level,
    endlessLoop,
    dailyDate,
    maxTurns: asc.maxTurns,
    turn: 1,
    phase: phaseForTurn(1),
    bonusPusakaIds: [...bonusPusakaIds],
    player: {
      hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP, shield: 0,
      energy: 3, maxEnergy: 3,
      deck: shuffleWith(PLAYER_DECK_IDS.map(makeInstance), rng),
      hand: [], board: [], pusaka: [], discard: [],
    },
    foe: {
      hp: foeMaxHp, maxHp: foeMaxHp, shield: asc.startShield,
      handCount: 4, board: [], intentIndex: 0, intent: null, charge: 0,
    },
    field: null,
    mantraThisTurn: 0,
    lastMantraDamage: 0, // untuk Gema Arsip: damage mantra terakhir ke Penjaga
    stats: { damageDealt: 0, combos: 0, maxChain: 0, cardsPlayed: 0, rohSummoned: 0, echoes: 0 },
    log: [],
    over: null, // "win" | "loss"
    lastEvent: `Duel dimulai. Penjaga menunjukkan niatnya. Sisa Senja: ${asc.maxTurns} giliran.`,
  };
  // Pusaka hasil draft campaign aktif sejak giliran 1.
  for (const id of bonusPusakaIds) {
    if (CARD_BY_ID[id]?.kind === "pusaka") state.player.pusaka.push(makeInstance(id));
  }
  if (state.player.pusaka.length) logLine(state, `Pusaka draft aktif: ${state.player.pusaka.map((p) => cardOf(p).name).join(", ")}.`);
  state.player.maxEnergy = 3 + passiveSum(state, "maxEnergy");
  state.player.energy = state.player.maxEnergy;
  drawCards(state, 4);
  state.foe.intent = nextIntent(state);
  logLine(state, `Duel melawan ${guardian.name} dimulai. Sisa Senja ${state.maxTurns} giliran. Ascension ${asc.level} ${asc.name}${endlessLoop ? `, Endless putaran ${endlessLoop + 1}` : ""}.`);
  return state;
}

function logLine(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (state.player.deck.length === 0) break;
    if (state.player.hand.length >= 8) break;
    state.player.hand.push(state.player.deck.pop());
  }
}

function hasPassive(state, key) {
  return state.player.pusaka.some((p) => cardOf(p).passive && cardOf(p).passive[key]);
}

function passiveSum(state, key) {
  return state.player.pusaka.reduce((sum, p) => sum + (cardOf(p).passive?.[key] ?? 0), 0);
}

function fieldFx(state, key) {
  if (!state.field) return 0;
  return cardOf(state.field).field?.[key] ?? 0;
}

export function effectiveCost(state, inst) {
  const card = cardOf(inst);
  let cost = card.cost;
  if (card.kind === "mantra" && state.mantraThisTurn === 0) cost -= passiveSum(state, "firstMantraDiscount");
  return Math.max(0, cost);
}

export function effectiveAtk(state, inst, side) {
  const card = cardOf(inst);
  let atk = (card.atk ?? 0) + inst.atkBonus;
  if (card.family === "api" || card.tags.includes("api")) {
    if (side === "player") atk += passiveSum(state, "apiAtk");
    atk += fieldFx(state, "apiAtkAll");
    if (state.phase.name === "Senja Merah") atk += 1;
  }
  if (card.family === "bulan" || card.tags.includes("bulan")) {
    if (side === "player") atk += passiveSum(state, "bulanAtk");
    atk += fieldFx(state, "bulanAtkAll");
  }
  if (card.family === "arsip" || card.tags.includes("arsip")) {
    if (side === "player") atk += passiveSum(state, "arsipAtk");
    atk += fieldFx(state, "arsipAtkAll");
  }
  if (card.family === "angin" || card.tags.includes("angin")) {
    if (side === "player") atk += passiveSum(state, "anginAtk");
    atk += fieldFx(state, "anginAtkAll");
  }
  if (card.family === "tanah" || card.tags.includes("tanah")) {
    if (side === "player") atk += passiveSum(state, "tanahAtk");
    atk += fieldFx(state, "tanahAtkAll");
  }
  if (card.tags.includes("agung")) atk += fieldFx(state, "agungAtkAll");
  if (side === "player" && card.combo?.ifMantraThisTurn && state.mantraThisTurn > 0) atk += card.combo.ifMantraThisTurn.atk;
  return Math.max(0, atk);
}

export function effectiveMaxHp(state, inst, side) {
  const card = cardOf(inst);
  let hp = (card.hp ?? 0) + inst.hpBonus;
  if (card.family === "air" || card.tags.includes("air")) {
    if (side === "player") hp += passiveSum(state, "airHp");
    hp += fieldFx(state, "airHpAll");
    if (state.phase.name === "Ambang Malam") hp += 1;
  }
  if (card.family === "tanah" || card.tags.includes("tanah")) {
    if (side === "player") hp += passiveSum(state, "tanahHp");
    hp += fieldFx(state, "tanahHpAll");
  }
  return hp;
}

// Terbang (Roh Angin): tidak menerima serangan balik saat menyerang roh
// lawan, dan roh lawan menyerang roh non-Terbang dulu.
export function isFlying(inst) {
  return Boolean(cardOf(inst).flying);
}

// Akar (Roh Tanah): damage balasan ke penyerang setiap kali roh ini diserang
// roh lawan; ditambah bonus Akar dari Pusaka/Medan Tanah yang aktif.
export function thornsOf(state, inst, side) {
  const card = cardOf(inst);
  let thorns = card.thorns ?? 0;
  if (thorns > 0) {
    if (side === "player") thorns += passiveSum(state, "thornsBonus");
    thorns += fieldFx(state, "thornsAll");
  }
  return thorns;
}

export function currentHp(state, inst, side) {
  return effectiveMaxHp(state, inst, side) - (inst.damageTaken ?? 0);
}

function damageFoe(state, amount, why) {
  const blocked = Math.min(state.foe.shield, amount);
  state.foe.shield -= blocked;
  const dealt = amount - blocked;
  state.foe.hp -= dealt;
  state.stats.damageDealt += dealt;
  logLine(state, `${why}: ${dealt} damage ke Penjaga${blocked ? ` (${blocked} ditahan perisai)` : ""}.`);
  if (state.foe.hp <= 0) state.over = "win";
  return dealt;
}

function damagePlayer(state, amount, why) {
  const blocked = Math.min(state.player.shield, amount);
  state.player.shield -= blocked;
  const dealt = amount - blocked;
  state.player.hp -= dealt;
  logLine(state, `${why}: kamu menerima ${dealt} damage${blocked ? ` (${blocked} ditahan perisai)` : ""}.`);
  if (state.player.hp <= 0) state.over = "loss";
  return dealt;
}

function damageRoh(state, board, inst, amount, side) {
  inst.damageTaken = (inst.damageTaken ?? 0) + amount;
  if (currentHp(state, inst, side) <= 0) {
    const idx = board.indexOf(inst);
    if (idx >= 0) board.splice(idx, 1);
    logLine(state, `${cardOf(inst).name} tumbang.`);
    if (side === "player" && cardOf(inst).reborn && !inst.rebornUsed) {
      inst.rebornUsed = true;
      inst.damageTaken = 0;
      state.player.hand.push(inst);
      logLine(state, `${cardOf(inst).name} bangkit kembali ke tanganmu!`);
    }
    return true;
  }
  return false;
}

function weakest(board, state, side) {
  return [...board].sort((a, b) => currentHp(state, a, side) - currentHp(state, b, side))[0] ?? null;
}
function strongest(board, state, side) {
  return [...board].sort((a, b) => effectiveAtk(state, b, side) - effectiveAtk(state, a, side))[0] ?? null;
}

export function canPlay(state, inst) {
  if (state.over) return { ok: false, why: "Duel selesai" };
  const card = cardOf(inst);
  if (effectiveCost(state, inst) > state.player.energy) return { ok: false, why: "Cahaya kurang" };
  if (card.kind === "roh" && state.player.board.length >= BOARD_SLOTS) return { ok: false, why: "Meja penuh (3 roh)" };
  return { ok: true };
}

export function playCard(state, uid) {
  const idx = state.player.hand.findIndex((c) => c.uid === uid);
  if (idx < 0) return { ok: false, why: "Kartu tidak ada di tangan" };
  const inst = state.player.hand[idx];
  const check = canPlay(state, inst);
  if (!check.ok) return check;
  const card = cardOf(inst);
  state.player.energy -= effectiveCost(state, inst);
  state.player.hand.splice(idx, 1);
  state.stats.cardsPlayed++;
  state.lastEvent = `Kamu memainkan ${card.name}.`;

  if (card.kind === "roh") {
    inst.sick = !card.swift;
    inst.damageTaken = 0;
    if (hasPassive(state, "freshRohAtk")) inst.atkBonus += passiveSum(state, "freshRohAtk");
    state.player.board.push(inst);
    state.stats.rohSummoned++;
    logLine(state, `${card.name} turun ke meja (Serang ${effectiveAtk(state, inst, "player")}).`);
    applyOnPlay(state, card);
    if (card.combo?.ifPusakaActive && state.player.pusaka.length > 0) {
      drawCards(state, card.combo.ifPusakaActive.draw);
      state.stats.combos++;
      logLine(state, `Kombo ${card.name}: tarik kartu karena Pusaka aktif.`);
    }
  } else if (card.kind === "mantra") {
    const chain = state.mantraThisTurn; // 0 = mantra pertama
    state.mantraThisTurn++;
    if (chain > 0) {
      state.stats.combos++;
      state.stats.maxChain = Math.max(state.stats.maxChain, state.mantraThisTurn);
      logLine(state, `Rantai Mantra x${state.mantraThisTurn}! Kombo menyala.`);
    }
    applySpell(state, card, chain);
    if (fieldFx(state, "mantraDraw")) {
      drawCards(state, fieldFx(state, "mantraDraw"));
      logLine(state, `${cardOf(state.field).name}: Mantra menarik 1 kartu.`);
    }
    state.player.discard.push(inst);
  } else if (card.kind === "pusaka") {
    state.player.pusaka.push(inst);
    logLine(state, `Pusaka ${card.name} aktif: ${card.text}`);
    if (card.passive?.maxEnergy) {
      state.player.maxEnergy += card.passive.maxEnergy;
      state.player.energy += card.passive.maxEnergy;
    }
  } else if (card.kind === "medan") {
    state.field = inst;
    logLine(state, `Medan berubah: ${card.name}. ${card.text}`);
  }
  return { ok: true };
}

// Arsip hidup: mantra terakhir di tumpukan buangan kembali ke tangan.
function returnLastMantra(state, why) {
  for (let i = state.player.discard.length - 1; i >= 0; i--) {
    if (cardOf(state.player.discard[i]).kind === "mantra") {
      const [inst] = state.player.discard.splice(i, 1);
      if (state.player.hand.length < 8) state.player.hand.push(inst);
      logLine(state, `${why}: ${cardOf(inst).name} kembali dari arsip buangan ke tanganmu.`);
      return true;
    }
  }
  logLine(state, `${why}: arsip buangan belum berisi mantra.`);
  return false;
}

// Gema Arsip: ulangi damage mantra terakhir ke Penjaga (dibatasi cap),
// ditambah bonus gema dari Pusaka/Medan Arsip yang aktif.
function echoLastMantra(state, cap, why) {
  const bonus = passiveSum(state, "echoDamage") + fieldFx(state, "echoAll");
  const amount = Math.min(cap, state.lastMantraDamage) + bonus;
  if (amount <= 0) { logLine(state, `${why}: belum ada mantra untuk digemakan.`); return; }
  state.stats.echoes++;
  state.stats.combos++;
  damageFoe(state, amount, `${why} (gema mantra terakhir)`);
}

function applyOnPlay(state, card) {
  const fx = card.onPlay;
  if (!fx) return;
  if (fx.returnMantra) returnLastMantra(state, card.name);
  if (fx.echoLast) echoLastMantra(state, fx.echoLast, card.name);
  if (fx.drawIfDiscard && state.player.discard.length >= fx.drawIfDiscard.min) {
    drawCards(state, fx.drawIfDiscard.draw);
    logLine(state, `${card.name}: arsip buangan ${state.player.discard.length} kartu — tarik ${fx.drawIfDiscard.draw} lagi.`);
  }
  if (fx.damageFoe) damageFoe(state, fx.damageFoe, card.name);
  if (fx.healSelf) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + fx.healSelf);
    logLine(state, `${card.name}: sembuh ${fx.healSelf}.`);
  }
  if (fx.shieldSelf) { state.player.shield += fx.shieldSelf; logLine(state, `${card.name}: Perisai +${fx.shieldSelf}.`); }
  if (fx.draw) { drawCards(state, fx.draw); logLine(state, `${card.name}: tarik ${fx.draw} kartu.`); }
  if (fx.damageWeakestFoeRoh) {
    const target = weakest(state.foe.board, state, "foe");
    if (target) damageRoh(state, state.foe.board, target, fx.damageWeakestFoeRoh, "foe");
  }
  if (fx.damageStrongestFoeRoh) {
    const target = strongest(state.foe.board, state, "foe");
    if (target) damageRoh(state, state.foe.board, target, fx.damageStrongestFoeRoh, "foe");
  }
  if (fx.damageAllFoeRoh) {
    for (const r of [...state.foe.board]) damageRoh(state, state.foe.board, r, fx.damageAllFoeRoh, "foe");
    logLine(state, `${card.name} menghantam semua roh lawan.`);
  }
  if (fx.buffOwnRohHp) {
    for (const r of state.player.board) r.hpBonus += fx.buffOwnRohHp;
    logLine(state, `${card.name}: semua rohmu +1 Nyawa.`);
  }
  if (fx.buffWeakestOwnAtk) {
    const target = weakest(state.player.board, state, "player");
    if (target) { target.atkBonus += fx.buffWeakestOwnAtk; logLine(state, `${card.name}: ${cardOf(target).name} +${fx.buffWeakestOwnAtk} Serang.`); }
  }
  if (fx.debuffStrongestFoeAtk) debuffStrongestFoe(state, fx.debuffStrongestFoeAtk, card.name);
  if (fx.stunStrongestFoeRoh) stunStrongestFoe(state, card.name);
  if (fx.shieldPerTanah) {
    const tanahCount = state.player.board.filter((r) => cardOf(r).family === "tanah").length;
    const gained = fx.shieldPerTanah * tanahCount;
    state.player.shield += gained;
    logLine(state, `${card.name}: benteng akar — Perisai +${gained} (${tanahCount} roh Tanah di meja).`);
  }
  if (fx.buffTanahHp) buffOwnTanah(state, fx.buffTanahHp, card.name);
}

// Hembusan Angin: roh lawan terkuat kehilangan Serang (permanen duel ini).
function debuffStrongestFoe(state, amount, why) {
  const target = strongest(state.foe.board, state, "foe");
  if (!target) { logLine(state, `${why}: tidak ada roh lawan untuk dihembus.`); return; }
  target.atkBonus -= amount;
  logLine(state, `${why}: Hembusan — ${cardOf(target).name} -${amount} Serang (sekarang ${effectiveAtk(state, target, "foe")}).`);
}

// Pusaran Angin: roh lawan terkuat tertahan — melewatkan serangan giliran depan.
function stunStrongestFoe(state, why) {
  const target = strongest(state.foe.board, state, "foe");
  if (!target) { logLine(state, `${why}: tidak ada roh lawan untuk ditahan.`); return; }
  target.stunned = true;
  logLine(state, `${why}: Pusaran — ${cardOf(target).name} tertahan, tidak menyerang giliran depan.`);
}

// Benteng Tanah: semua roh Tanah pemain +Nyawa (hpBonus permanen duel ini).
function buffOwnTanah(state, amount, why) {
  let buffed = 0;
  for (const r of state.player.board) {
    if (cardOf(r).family === "tanah") { r.hpBonus += amount; buffed++; }
  }
  logLine(state, `${why}: ${buffed} roh Tanahmu +${amount} Nyawa.`);
}

function applySpell(state, card, chain) {
  const s = card.spell ?? {};
  const mantraBonus = passiveSum(state, "mantraDamage");
  const chainBonus = chain > 0
    ? (s.chainBonus ?? 0) + passiveSum(state, "chainDamage") + fieldFx(state, "chainBonusAll") + (state.phase.name === "Senja Emas" ? 1 : 0)
    : 0;
  if (s.echoLast) echoLastMantra(state, s.echoLast, card.name);
  if (s.returnMantraToHand) returnLastMantra(state, card.name);
  if (s.echoIfDiscard && state.player.discard.length >= s.echoIfDiscard.min) {
    state.lastMantraDamage = s.echoIfDiscard.damage + mantraBonus + chainBonus;
    damageFoe(state, state.lastMantraDamage, `${card.name} (arsip buangan bergema)`);
  }
  if (s.damageFoe) {
    state.lastMantraDamage = s.damageFoe + mantraBonus + chainBonus;
    damageFoe(state, state.lastMantraDamage, card.name);
  }
  if (s.damageAllFoeRoh) {
    for (const r of [...state.foe.board]) damageRoh(state, state.foe.board, r, s.damageAllFoeRoh + mantraBonus + chainBonus, "foe");
    logLine(state, `${card.name} menghantam semua roh lawan.`);
  }
  if (s.damageStrongestFoeRoh) {
    const target = strongest(state.foe.board, state, "foe");
    if (target) damageRoh(state, state.foe.board, target, s.damageStrongestFoeRoh + mantraBonus, "foe");
  }
  if (s.healSelf) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + s.healSelf);
    logLine(state, `${card.name}: sembuh ${s.healSelf}.`);
  }
  if (s.draw) { drawCards(state, s.draw); logLine(state, `${card.name}: tarik ${s.draw} kartu.`); }
  if (s.shieldSelf) { state.player.shield += s.shieldSelf; logLine(state, `${card.name}: Perisai +${s.shieldSelf}.`); }
  if (s.destroyStrongestFoeRoh) {
    const target = strongest(state.foe.board, state, "foe");
    if (target) { damageRoh(state, state.foe.board, target, 999, "foe"); logLine(state, `${card.name} menghancurkan ${cardOf(target).name}.`); }
    else logLine(state, `${card.name}: tidak ada roh lawan.`);
  }
  if (s.mirrorAtk) {
    const foeBest = strongest(state.foe.board, state, "foe");
    const mineWeak = weakest(state.player.board, state, "player");
    if (foeBest && mineWeak) {
      mineWeak.atkBonus += effectiveAtk(state, foeBest, "foe") - effectiveAtk(state, mineWeak, "player");
      logLine(state, `${card.name}: ${cardOf(mineWeak).name} meniru Serang ${cardOf(foeBest).name}.`);
    }
  }
  if (s.buffOwnRohAtkThisTurn) {
    for (const r of state.player.board) r.atkBonus += s.buffOwnRohAtkThisTurn;
    logLine(state, `${card.name}: rohmu +${s.buffOwnRohAtkThisTurn} Serang.`);
  }
  if (s.debuffStrongestFoeAtk) debuffStrongestFoe(state, s.debuffStrongestFoeAtk, card.name);
  if (s.stunStrongestFoeRoh) stunStrongestFoe(state, card.name);
  if (s.buffOwnTanahHp) buffOwnTanah(state, s.buffOwnTanahHp, card.name);
  if (s.returnWeakestOwnRohToHand) {
    const target = weakest(state.player.board, state, "player");
    if (target && state.player.hand.length < 8) {
      state.player.board.splice(state.player.board.indexOf(target), 1);
      target.damageTaken = 0;
      target.sick = true;
      target.attackedThisTurn = false;
      state.player.hand.push(target);
      state.stats.combos++;
      logLine(state, `${card.name}: Angin Pulang — ${cardOf(target).name} kembali ke tanganmu, siap turun lagi.`);
    } else logLine(state, `${card.name}: tidak ada rohmu di meja untuk dipulangkan.`);
  }
}

export function attackWith(state, uid, targetUid = null) {
  const inst = state.player.board.find((c) => c.uid === uid);
  if (!inst || state.over) return { ok: false, why: "Roh tidak bisa menyerang" };
  if (inst.sick) return { ok: false, why: "Roh baru turun — tunggu giliran depan (kecuali Gesit)" };
  if (inst.attackedThisTurn) return { ok: false, why: "Sudah menyerang giliran ini" };
  const atk = effectiveAtk(state, inst, "player");
  inst.attackedThisTurn = true;
  if (targetUid) {
    const target = state.foe.board.find((c) => c.uid === targetUid);
    if (!target) return { ok: false, why: "Target hilang" };
    const back = effectiveAtk(state, target, "foe");
    logLine(state, `${cardOf(inst).name} menyerang ${cardOf(target).name} (${atk} vs ${back}).`);
    damageRoh(state, state.foe.board, target, atk, "foe");
    // Akar Tanah lawan membalas penyerangnya.
    const foeThorns = thornsOf(state, target, "foe");
    if (foeThorns > 0 && state.player.board.includes(inst)) {
      logLine(state, `Akar ${cardOf(target).name} membalas ${foeThorns} damage.`);
      damageRoh(state, state.player.board, inst, foeThorns, "player");
    }
    // Terbang: roh Angin menyerang dari langit — tanpa serangan balik.
    if (isFlying(inst)) {
      logLine(state, `${cardOf(inst).name} terbang tinggi — tanpa serangan balik.`);
    } else if (state.player.board.includes(inst)) {
      damageRoh(state, state.player.board, inst, back, "player");
      // Akar roh Tanahmu membalas roh lawan yang menyerang balik.
      const myThorns = thornsOf(state, inst, "player");
      if (myThorns > 0 && state.foe.board.includes(target)) {
        logLine(state, `Akar ${cardOf(inst).name} membalas ${myThorns} damage.`);
        damageRoh(state, state.foe.board, target, myThorns, "foe");
      }
    }
  } else {
    damageFoe(state, atk, `${cardOf(inst).name} menyerang Penjaga`);
  }
  // Angin Pulang: roh kembali ke tangan sesudah menyerang (bila masih hidup).
  if (cardOf(inst).returnAfterAttack && state.player.board.includes(inst) && !state.over) {
    state.player.board.splice(state.player.board.indexOf(inst), 1);
    inst.damageTaken = 0;
    inst.sick = true;
    inst.attackedThisTurn = false;
    if (state.player.hand.length < 8) state.player.hand.push(inst);
    state.stats.combos++;
    logLine(state, `Angin Pulang: ${cardOf(inst).name} kembali ke tanganmu sesudah menyerang.`);
  }
  state.lastEvent = `${cardOf(inst).name} menyerang!`;
  return { ok: true };
}

// ---- Niat Penjaga: 11 jenis, selalu terbaca sebelum giliran lawan ----
const INTENT_LABELS = {
  "serang": { label: "Serang", detail: "Roh Penjaga menyerang rohmu / dirimu", icon: "⚔" },
  "serang-besar": { label: "Serang Besar", detail: "Serangan +2 ke dirimu — pasang penahan!", icon: "⚔⚔" },
  "panggil": { label: "Panggil Roh", detail: "Penjaga memanggil roh baru ke meja", icon: "✦" },
  "panggil-besar": { label: "Panggil Agung", detail: "Roh Agung besar datang — siapkan Gerhana!", icon: "✦★" },
  "perisai": { label: "Perisai", detail: "Penjaga menambah Perisai +4", icon: "⛨" },
  "sembuh": { label: "Sembuh", detail: "Penjaga menyembuhkan diri 4", icon: "✚" },
  "mantra": { label: "Mantra", detail: "3 damage ke dirimu", icon: "✦✦" },
  "mantra-rantai": { label: "Rantai Mantra", detail: "5 damage ke dirimu — naikkan Perisai!", icon: "✦✦✦" },
  "gerhana": { label: "Gerhana", detail: "Hancurkan roh terkuatmu — jangan taruh raja!", icon: "◐" },
  "kutuk": { label: "Kutuk Bulan", detail: "Roh terkuatmu -2 Serang — serang duluan!", icon: "☾" },
  "simpan": { label: "Simpan Tenaga", detail: "Perisai +2, serangan +2 — habiskan Perisainya!", icon: "❖" },
};

export function intentInfo(intent) {
  return INTENT_LABELS[intent] ?? INTENT_LABELS["serang"];
}

function nextIntent(state) {
  const pattern = state.guardian.intents;
  const intent = pattern[state.foe.intentIndex % pattern.length];
  state.foe.intentIndex++;
  return intent;
}

function foeSummon(state, big = false) {
  if (state.foe.board.length >= BOARD_SLOTS) return;
  let pool = state.guardian.deck.filter((id) => CARD_BY_ID[id].kind === "roh");
  if (big) {
    const agung = pool.filter((id) => CARD_BY_ID[id].tags.includes("agung"));
    if (agung.length) pool = agung;
  }
  const pick = pool[Math.floor(state.rng() * pool.length)] ?? "bara-kecil";
  const inst = makeInstance(pick);
  inst.sick = true;
  inst.damageTaken = 0;
  state.foe.board.push(inst);
  logLine(state, `Penjaga memanggil ${cardOf(inst).name}.`);
}

export function endTurn(state) {
  if (state.over) return state;
  const intent = state.foe.intent;
  const ascBonus = ascensionFor(state.ascension ?? 0).intentBonus;
  logLine(state, `— Giliran Penjaga: ${intentInfo(intent).label} —`);
  if (intent === "panggil") foeSummon(state);
  else if (intent === "panggil-besar") foeSummon(state, true);
  else if (intent === "perisai") { state.foe.shield += 4; logLine(state, "Penjaga menambah Perisai +4."); }
  else if (intent === "simpan") { state.foe.shield += 2; state.foe.charge = 2; logLine(state, "Penjaga menyimpan tenaga: Perisai +2, serangan berikutnya +2."); }
  else if (intent === "sembuh") { state.foe.hp = Math.min(state.foe.maxHp, state.foe.hp + 4); logLine(state, "Penjaga sembuh 4."); }
  else if (intent === "mantra") damagePlayer(state, 3 + ascBonus, "Mantra Penjaga");
  else if (intent === "mantra-rantai") damagePlayer(state, 5 + ascBonus, "Rantai Mantra Penjaga");
  else if (intent === "kutuk") {
    const target = strongest(state.player.board, state, "player");
    if (target) { target.atkBonus -= 2; logLine(state, `Kutuk Bulan: ${cardOf(target).name} -2 Serang.`); }
    else damagePlayer(state, 2, "Kutuk Penjaga");
  } else if (intent === "gerhana") {
    const target = strongest(state.player.board, state, "player");
    if (target) { damageRoh(state, state.player.board, target, 999, "player"); logLine(state, `Gerhana menghancurkan ${cardOf(target).name}!`); }
    else damagePlayer(state, 4, "Gerhana Penjaga");
  }
  for (const roh of [...state.foe.board]) {
    if (state.over) break;
    if (roh.sick) { roh.sick = false; continue; }
    if (roh.stunned) {
      roh.stunned = false;
      logLine(state, `${cardOf(roh).name} tertahan pusaran angin — melewatkan serangan.`);
      continue;
    }
    const atk = effectiveAtk(state, roh, "foe") + (intent === "serang-besar" ? 2 : 0) + (state.foe.charge ?? 0);
    // Terbang: roh lawan menyerang roh non-Terbang dulu; roh Terbang hanya
    // diserang bila ia satu-satunya roh di mejamu.
    const grounded = state.player.board.filter((r) => !isFlying(r));
    const target = weakest(grounded.length ? grounded : state.player.board, state, "player");
    if (target && intent !== "serang-besar") {
      logLine(state, `${cardOf(roh).name} menyerang ${cardOf(target).name} (${atk}).`);
      damageRoh(state, state.player.board, target, atk, "player");
      // Akar Tanah membalas penyerangnya, di luar serangan balik biasa.
      const targetThorns = thornsOf(state, target, "player");
      if (targetThorns > 0 && state.foe.board.includes(roh)) {
        logLine(state, `Akar ${cardOf(target).name} membalas ${targetThorns} damage ke ${cardOf(roh).name}.`);
        damageRoh(state, state.foe.board, roh, targetThorns, "foe");
      }
      if (state.foe.board.includes(roh)) {
        // Roh Terbang lawan menyerang tanpa menerima serangan balik.
        if (isFlying(roh)) logLine(state, `${cardOf(roh).name} terbang tinggi — tanpa serangan balik.`);
        else damageRoh(state, state.foe.board, roh, effectiveAtk(state, target, "player"), "foe");
      }
    } else {
      damagePlayer(state, atk, cardOf(roh).name);
    }
  }
  state.foe.charge = 0; // tenaga tersimpan habis dipakai giliran ini
  if (state.over) return state;
  state.turn++;
  // Sisa Senja habis: senja menentukan pemenang dari sisa nyawa.
  if (state.turn > (state.maxTurns ?? MAX_TURNS)) {
    state.over = state.foe.hp < state.player.hp ? "win" : "loss";
    state.lastEvent = state.over === "win"
      ? "Sisa Senja habis — nyawa Penjaga lebih rendah. Senja memihakmu!"
      : "Sisa Senja habis — malam menang. Serang lebih cepat di duel berikutnya.";
    logLine(state, state.lastEvent);
    return state;
  }
  state.phase = phaseForTurn(state.turn);
  state.mantraThisTurn = 0;
  state.player.maxEnergy = Math.min(10, 3 + Math.floor((state.turn - 1) / 2) + passiveSum(state, "maxEnergy"));
  state.player.energy = state.player.maxEnergy;
  for (const r of state.player.board) { r.sick = false; r.attackedThisTurn = false; }
  const healTick = passiveSum(state, "healPerTurn") + fieldFx(state, "healAllPerTurn");
  if (healTick) state.player.hp = Math.min(state.player.maxHp, state.player.hp + healTick);
  if (fieldFx(state, "healAllPerTurn")) state.foe.hp = Math.min(state.foe.maxHp, state.foe.hp + fieldFx(state, "healAllPerTurn"));
  const shieldTick = passiveSum(state, "shieldPerTurn");
  if (shieldTick) state.player.shield += shieldTick;
  drawCards(state, 1 + passiveSum(state, "drawPerTurn"));
  state.foe.handCount = 3 + Math.floor(state.rng() * 3);
  state.foe.intent = nextIntent(state);
  state.lastEvent = `Giliran ${state.turn} — ${state.phase.name}. Sisa Senja ${sisaSenja(state)}. Niat Penjaga: ${intentInfo(state.foe.intent).label}.`;
  logLine(state, `Giliran ${state.turn}: ${state.phase.name}. Sisa Senja ${sisaSenja(state)}. Cahaya ${state.player.energy}.`);
  return state;
}

export function verdictFor(state) {
  const s = state.stats;
  const g = state.guardian;
  const score = scoreBreakdown(state).total;
  if (state.over === "win") {
    return {
      title: "MENANG — Senja Kembali",
      narrative: `${g.verdictWin} ${s.maxChain >= 3 ? `Rantai mantramu menyala ${s.maxChain} kali berturut-turut.` : s.combos >= 2 ? "Kombinasi kartumu rapi dan terbaca." : "Duel yang sabar dan bersih."}${s.echoes ? ` Gema Arsipmu berdentang ${s.echoes} kali.` : ""} Sisa Senja ${sisaSenja(state)} giliran — ${sisaSenja(state) >= 4 ? "menang cepat, gaya raja." : "menang tipis, jantung berdebar."}`,
      score,
    };
  }
  return {
    title: "KALAH — Malam Menang",
    narrative: `${g.verdictLoss} ${state.turn > (state.maxTurns ?? MAX_TURNS) ? "Sisa Senja habis sebelum Penjaga tumbang — naikkan tekanan sejak giliran awal." : state.foe.hp <= 5 ? `Sangat dekat! ${g.name} tersisa ${Math.max(0, state.foe.hp)} nyawa.` : "Baca niat Penjaga, simpan Mantra Gerhana untuk roh terkuatnya, lalu coba lagi."}`,
    score,
  };
}
