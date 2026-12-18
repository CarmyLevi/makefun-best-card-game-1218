// Senja Duel v2 — pengikat utama: judul (9 Penjaga), meja duel, draft Pusaka
// antar-duel campaign, Kitab Senja 84 kartu, akhir duel dengan verdict per rival.
// Keyboard: 1-8 mainkan kartu tangan · Enter akhiri giliran · C kitab · Esc judul.

import { newDuel, playCard, attackWith, endTurn, cardOf } from "./duel-engine.js";
import { GUARDIANS, draftChoicesFor } from "./cards-senja.js";
import { renderDuel, renderTitle, renderCodex, renderEnd, renderVerdictShowcase, renderDraft } from "./render-table.js";
import { buildCoverState, buildVerdictState, buildDraftState, shotFromQuery } from "./shots.js";
import { sfx } from "./sound-synth.js";

const root = document.getElementById("app");
const status = document.getElementById("status");
const ui = { screen: "title", guardianIndex: 0, selectedUid: null, returnTo: "title" };
let state = null;
let seedCounter = 2218;
// Campaign: pusaka hasil draft yang terbawa ke duel berikutnya.
const campaign = { seed: 2218, ownedPusakaIds: [] };

function announce(text) {
  if (status) status.textContent = text;
}

function showTitle() {
  ui.screen = "title";
  ui.selectedUid = null;
  renderTitle(root, ui, {
    pickGuardian(i) { ui.guardianIndex = i; showTitle(); },
    start() { campaign.ownedPusakaIds = []; startDuel(ui.guardianIndex, false); },
    quick() { startDuel(Math.floor(Math.random() * GUARDIANS.length), true); },
    codex() { ui.returnTo = "title"; showCodex(); },
  });
  announce("Senja Duel — layar judul. Pilih Penjaga lalu Mulai Duel.");
}

function startDuel(guardianIndex, quick) {
  seedCounter += 7;
  state = newDuel({ guardianIndex, seed: seedCounter, quick, bonusPusakaIds: quick ? [] : campaign.ownedPusakaIds });
  ui.screen = "duel";
  ui.selectedUid = null;
  sfx.deal();
  showDuel();
}

function showDuel() {
  ui.screen = "duel";
  renderDuel(root, state, ui, {
    play(uid) {
      const before = state.player.hand.find((c) => c.uid === uid);
      const res = playCard(state, uid);
      if (!res.ok) { announce(res.why); state.lastEvent = res.why; showDuel(); return; }
      if (before && cardOf(before).kind === "mantra") {
        if (state.mantraThisTurn > 1) sfx.combo(state.mantraThisTurn); else sfx.mantra();
      } else sfx.play();
      ui.selectedUid = null;
      if (state.over) return showEnd();
      showDuel();
    },
    boardClick(uid, side) {
      if (side === "player") {
        const roh = state.player.board.find((c) => c.uid === uid);
        if (roh && !roh.sick && !roh.attackedThisTurn) {
          ui.selectedUid = ui.selectedUid === uid ? null : uid;
          state.lastEvent = ui.selectedUid ? `${cardOf(roh).name} siap — klik roh lawan atau tombol Serang Penjaga.` : "Pilihan dibatalkan.";
        } else if (roh) {
          state.lastEvent = roh.sick ? `${cardOf(roh).name} baru turun — bisa menyerang giliran depan.` : `${cardOf(roh).name} sudah menyerang giliran ini.`;
        }
        showDuel();
      } else if (ui.selectedUid) {
        const res = attackWith(state, ui.selectedUid, uid);
        if (res.ok) sfx.hit(); else state.lastEvent = res.why;
        ui.selectedUid = null;
        if (state.over) return showEnd();
        showDuel();
      }
    },
    attackFoe() {
      if (!ui.selectedUid) return;
      const res = attackWith(state, ui.selectedUid, null);
      if (res.ok) sfx.hit(); else state.lastEvent = res.why;
      ui.selectedUid = null;
      if (state.over) return showEnd();
      showDuel();
    },
    endTurn() {
      const hpBefore = state.player.hp;
      endTurn(state);
      if (state.player.hp < hpBefore) sfx.hurt(); else sfx.turn();
      ui.selectedUid = null;
      if (state.over) return showEnd();
      showDuel();
    },
    codex() { ui.returnTo = "duel"; showCodex(); },
    title() { showTitle(); },
  });
  announce(state.lastEvent);
}

function showCodex() {
  ui.screen = "codex";
  renderCodex(root, {
    back() { if (ui.returnTo === "duel" && state) showDuel(); else if (ui.returnTo === "end" && state) showEnd(); else showTitle(); },
  });
  announce("Kitab Senja — 84 kartu bernama, 12 sinergi berating, deck viewer 30 kartu.");
}

// Draft antar-duel: setelah menang campaign, pilih 1 dari 3 Pusaka.
function showDraft() {
  ui.screen = "draft";
  const choices = draftChoicesFor(state.guardianIndex, campaign.seed).filter((id) => !campaign.ownedPusakaIds.includes(id));
  const picks = choices.length >= 3 ? choices : draftChoicesFor(state.guardianIndex + 3, campaign.seed);
  renderDraft(root, { guardian: state.guardian, choices: picks, ownedIds: campaign.ownedPusakaIds }, {
    pick(id) {
      if (!campaign.ownedPusakaIds.includes(id)) campaign.ownedPusakaIds.push(id);
      sfx.win();
      ui.guardianIndex = Math.min(GUARDIANS.length - 1, state.guardianIndex + 1);
      startDuel(ui.guardianIndex, false);
    },
  });
  announce("Draft Pusaka — pilih 1 dari 3 untuk duel berikutnya.");
}

function showEnd() {
  ui.screen = "end";
  if (state.over === "win") sfx.win(); else sfx.loss();
  renderEnd(root, state, {
    rematch() { startDuel(state.guardianIndex, state.quick); },
    next() { showDraft(); },
    codex() { ui.returnTo = "end"; showCodex(); },
    title() { showTitle(); },
  });
  announce(state.over === "win" ? "Menang — Senja Kembali." : "Kalah — Malam Menang.");
}

document.addEventListener("keydown", (e) => {
  if (ui.screen !== "duel" || !state) return;
  if (e.key >= "1" && e.key <= "8") {
    const inst = state.player.hand[Number(e.key) - 1];
    if (inst) { const res = playCard(state, inst.uid); if (res.ok) sfx.play(); if (state.over) showEnd(); else showDuel(); }
  } else if (e.key === "Enter") {
    endTurn(state);
    if (state.over) showEnd(); else showDuel();
  } else if (e.key.toLowerCase() === "c") { ui.returnTo = "duel"; showCodex(); }
  else if (e.key === "Escape") showTitle();
});

// Mode shot untuk screenshot resmi (deterministik, render asli game).
const shot = shotFromQuery(location.search);
if (shot === "cover") {
  state = buildCoverState();
  showDuel();
} else if (shot === "title") {
  showTitle();
} else if (shot === "codex") {
  ui.returnTo = "title";
  showCodex();
} else if (shot === "verdict") {
  state = buildVerdictState();
  ui.screen = "verdict";
  renderVerdictShowcase(root, state, { back() { showDuel(); } });
} else if (shot === "draft") {
  const d = buildDraftState();
  state = d.state;
  campaign.ownedPusakaIds = d.ownedIds;
  ui.screen = "draft";
  renderDraft(root, d, { pick() { showTitle(); } });
} else {
  showTitle();
}
