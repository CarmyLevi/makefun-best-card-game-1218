// Senja Duel — gambar meja: kartu, tangan kedua pihak, niat Penjaga, nyawa besar.
// Semua teks kartu dibuat besar dan kontras agar terbaca saat diperkecil di contact sheet.

import { CARDS, FAMILIES, GUARDIANS, SYNERGIES } from "./cards-senja.js";
import { cardOf, effectiveAtk, currentHp, effectiveCost, canPlay, intentInfo, verdictFor, BOARD_SLOTS } from "./duel-engine.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function cardFaceHTML(card, { cost = null, atk = null, hp = null, small = false } = {}) {
  const fam = FAMILIES[card.family];
  const shownCost = cost ?? card.cost;
  const stats = card.kind === "roh"
    ? `<div class="card-stats"><span class="stat atk" title="Serang">⚔ ${atk ?? card.atk}</span><span class="stat hp" title="Nyawa">♥ ${hp ?? card.hp}</span></div>`
    : card.kind === "pusaka" ? `<div class="card-stats"><span class="stat passive">PASIF</span></div>`
    : card.kind === "medan" ? `<div class="card-stats"><span class="stat passive">MEDAN</span></div>`
    : `<div class="card-stats"><span class="stat passive">MANTRA</span></div>`;
  return `
  <div class="card-face ${small ? "small" : ""}" style="--fam:${fam.color}">
    <div class="card-top"><span class="card-cost" title="Biaya Cahaya">${shownCost}</span><span class="card-family">${fam.icon} ${fam.name}</span></div>
    <div class="card-art" aria-hidden="true"><span class="art-glyph">${fam.icon}</span><span class="art-sun"></span></div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-text">${esc(card.text)}</div>
    ${stats}
    <div class="card-tags">${card.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
  </div>`;
}

function boardSlotHTML(state, inst, side, selectedUid) {
  if (!inst) return `<div class="slot empty"><span>Slot kosong</span></div>`;
  const card = cardOf(inst);
  const atk = effectiveAtk(state, inst, side);
  const hp = currentHp(state, inst, side);
  const ready = side === "player" && !inst.sick && !inst.attackedThisTurn && !state.over;
  return `
  <button class="slot filled ${ready ? "ready" : ""} ${selectedUid === inst.uid ? "selected" : ""}" data-board-uid="${inst.uid}" data-side="${side}" title="${esc(card.name)} — Serang ${atk}, Nyawa ${hp}">
    ${cardFaceHTML(card, { atk, hp, small: true })}
    ${inst.sick ? `<span class="slot-badge">Baru turun</span>` : ready ? `<span class="slot-badge ready-badge">Siap serang — klik</span>` : ""}
  </button>`;
}

function foeHandHTML(count) {
  const backs = Array.from({ length: count }, () => `<div class="card-back" aria-hidden="true"><span>✦</span></div>`).join("");
  return `<div class="foe-hand" aria-label="Tangan Penjaga: ${count} kartu">${backs}<span class="foe-hand-count">${count} kartu di tangan Penjaga</span></div>`;
}

function lifePanelHTML(label, hp, maxHp, shield, extra) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `
  <div class="life-panel">
    <div class="life-label">${esc(label)}</div>
    <div class="life-big">♥ ${hp}<span class="life-max">/${maxHp}</span>${shield ? ` <span class="shield">⛨ ${shield}</span>` : ""}</div>
    <div class="life-bar"><span style="width:${pct}%"></span></div>
    <div class="life-extra">${extra}</div>
  </div>`;
}

export function renderDuel(root, state, ui, handlers) {
  const intent = intentInfo(state.foe.intent);
  const playable = new Map(state.player.hand.map((inst) => [inst.uid, canPlay(state, inst)]));
  const selected = ui.selectedUid ? state.player.board.find((c) => c.uid === ui.selectedUid) : null;
  root.innerHTML = `
  <section class="table" aria-label="Meja duel Senja Duel">
    <header class="table-top">
      <div class="brand"><span class="brand-mark">◐</span> SENJA DUEL <span class="brand-sub">duel kartu roh senja</span></div>
      <div class="phase-banner" title="Fase senja berganti tiap giliran">
        <strong>Giliran ${state.turn}</strong> · ${esc(state.phase.name)} <span class="phase-note">${esc(state.phase.note)}</span>
      </div>
      <div class="top-actions">
        <button class="btn ghost" data-action="codex">📖 Kitab Senja (36 kartu)</button>
        <button class="btn ghost" data-action="title">Judul</button>
      </div>
    </header>

    <div class="foe-row">
      ${lifePanelHTML(state.guardian.name, state.foe.hp, state.foe.maxHp, state.foe.shield, esc(state.guardian.title))}
      <div class="intent-panel" title="Niat Penjaga selalu terbaca sebelum gilirannya">
        <div class="intent-label">NIAT PENJAGA — TERBACA</div>
        <div class="intent-main">${intent.icon} ${esc(intent.label)}</div>
        <div class="intent-detail">${esc(intent.detail)}</div>
      </div>
      ${foeHandHTML(state.foe.handCount)}
    </div>

    <div class="board foe-board" aria-label="Meja Penjaga">
      ${Array.from({ length: BOARD_SLOTS }, (_, i) => boardSlotHTML(state, state.foe.board[i] ?? null, "foe", null)).join("")}
      <button class="foe-face ${selected ? "targetable" : ""}" data-action="attack-foe" ${selected ? "" : "disabled"} title="Serang Penjaga langsung">
        <span class="foe-face-glyph">◐</span><span>Serang<br>Penjaga</span><strong>♥ ${state.foe.hp}</strong>
      </button>
    </div>

    <div class="mid-strip">
      <span class="mid-item field-item">${state.field ? `Medan: <strong>${esc(cardOf(state.field).name)}</strong> — ${esc(cardOf(state.field).text)}` : "Medan: belum ada — mainkan kartu Medan untuk mengubah aturan"}</span>
      <span class="mid-item combo-item">Rantai Mantra: <strong>${state.mantraThisTurn > 0 ? `x${state.mantraThisTurn} MENYALA` : "—"}</strong> · Kombo total <strong>${state.stats.combos}</strong></span>
      <span class="mid-item">${esc(state.lastEvent)}</span>
    </div>

    <div class="board player-board" aria-label="Meja pemain">
      ${Array.from({ length: BOARD_SLOTS }, (_, i) => boardSlotHTML(state, state.player.board[i] ?? null, "player", ui.selectedUid)).join("")}
      <div class="pusaka-panel">
        <div class="pusaka-label">PUSAKA AKTIF</div>
        ${state.player.pusaka.length ? state.player.pusaka.map((p) => `<span class="pusaka-chip" title="${esc(cardOf(p).text)}">▲ ${esc(cardOf(p).name)}</span>`).join("") : `<span class="pusaka-none">belum ada</span>`}
      </div>
    </div>

    <div class="player-row">
      ${lifePanelHTML("Kamu — Penduel Senja", state.player.hp, state.player.maxHp, state.player.shield, `Dek ${state.player.deck.length} · Buang ${state.player.discard.length}`)}
      <div class="energy-panel" title="Cahaya: energi untuk memainkan kartu">
        <div class="energy-label">CAHAYA</div>
        <div class="energy-pips">${Array.from({ length: state.player.maxEnergy }, (_, i) => `<span class="pip ${i < state.player.energy ? "on" : ""}"></span>`).join("")}</div>
        <div class="energy-num">${state.player.energy}/${state.player.maxEnergy}</div>
      </div>
      <button class="btn primary end-turn" data-action="end-turn" ${state.over ? "disabled" : ""}>Akhiri Giliran ▸<span>Penjaga menjalankan niatnya</span></button>
    </div>

    <div class="hand" aria-label="Tangan pemain">
      ${state.player.hand.map((inst) => {
        const card = cardOf(inst);
        const chk = playable.get(inst.uid);
        return `<button class="hand-card ${chk.ok ? "playable" : "blocked"}" data-hand-uid="${inst.uid}" ${chk.ok ? "" : `title="${esc(chk.why)}"`} aria-label="Mainkan ${esc(card.name)}, biaya ${effectiveCost(state, inst)}">${cardFaceHTML(card, { cost: effectiveCost(state, inst) })}${chk.ok ? `<span class="play-hint">Klik: mainkan</span>` : `<span class="play-hint blocked-hint">${esc(chk.why)}</span>`}</button>`;
      }).join("") || `<p class="hand-empty">Tangan kosong — akhiri giliran untuk menarik kartu.</p>`}
    </div>

    <footer class="table-foot">
      <span class="howto"><strong>Cara main:</strong> klik kartu untuk memainkan · klik roh “Siap serang” lalu klik roh lawan / tombol Serang Penjaga · baca Niat Penjaga sebelum Akhiri Giliran.</span>
      <span class="log-line">${esc(state.log[state.log.length - 1] ?? "")}</span>
    </footer>
  </section>`;

  root.querySelectorAll("[data-hand-uid]").forEach((el) => el.addEventListener("click", () => handlers.play(Number(el.dataset.handUid))));
  root.querySelectorAll("[data-board-uid]").forEach((el) => el.addEventListener("click", () => handlers.boardClick(Number(el.dataset.boardUid), el.dataset.side)));
  root.querySelector('[data-action="end-turn"]')?.addEventListener("click", handlers.endTurn);
  root.querySelector('[data-action="attack-foe"]')?.addEventListener("click", handlers.attackFoe);
  root.querySelector('[data-action="codex"]')?.addEventListener("click", handlers.codex);
  root.querySelector('[data-action="title"]')?.addEventListener("click", handlers.title);
}

export function renderTitle(root, ui, handlers) {
  root.innerHTML = `
  <section class="title-screen" aria-label="Layar judul Senja Duel">
    <div class="title-sun" aria-hidden="true"></div>
    <h1 class="game-title">SENJA DUEL</h1>
    <p class="game-subtitle">Duel kartu roh senja nusantara — 36 kartu bernama, kombo rantai mantra,<br>dan Penjaga Senja yang niatnya selalu terbaca.</p>
    <div class="title-cards" aria-hidden="true">
      ${["naga-senja", "dewi-danau", "mantra-rantai", "keris-senja"].map((id) => cardFaceHTML(CARDS.find((c) => c.id === id), { small: true })).join("")}
    </div>
    <div class="campaign" aria-label="Pilih Penjaga (campaign bertingkat)">
      <h2>Campaign — 5 Penjaga Senja</h2>
      <div class="guardian-grid">
        ${GUARDIANS.map((g, i) => `
        <button class="guardian-card ${ui.guardianIndex === i ? "chosen" : ""}" data-guardian="${i}">
          <strong>${esc(g.name)}</strong><span>${esc(g.title)}</span><span class="g-hp">♥ ${g.hp}</span><span class="g-style">${esc(g.style)}</span>
        </button>`).join("")}
      </div>
    </div>
    <div class="title-actions">
      <button class="btn primary big" data-action="start">▶ Mulai Duel</button>
      <button class="btn big" data-action="quick">⚡ Duel Cepat (acak)</button>
      <button class="btn big" data-action="codex">📖 Kitab Senja — 36 Kartu</button>
    </div>
    <div class="title-rules">
      <span><strong>Menang:</strong> turunkan nyawa Penjaga ke 0.</span>
      <span><strong>Kalah:</strong> nyawamu habis — layar kalah &amp; verdict menanti.</span>
      <span><strong>Kombo:</strong> Mantra ke-2+ dalam satu giliran menyalakan Rantai Mantra.</span>
      <span><strong>Kunci:</strong> Niat Penjaga selalu terbaca — counter sebelum ia bergerak.</span>
    </div>
  </section>`;
  root.querySelectorAll("[data-guardian]").forEach((el) => el.addEventListener("click", () => handlers.pickGuardian(Number(el.dataset.guardian))));
  root.querySelector('[data-action="start"]')?.addEventListener("click", handlers.start);
  root.querySelector('[data-action="quick"]')?.addEventListener("click", handlers.quick);
  root.querySelector('[data-action="codex"]')?.addEventListener("click", handlers.codex);
}

export function renderCodex(root, handlers) {
  const byFamily = Object.entries(FAMILIES).map(([key, fam]) => ({
    fam,
    cards: CARDS.filter((c) => c.family === key),
  }));
  root.innerHTML = `
  <section class="codex" aria-label="Kitab Senja — codex semua kartu">
    <header class="codex-head">
      <h1>📖 KITAB SENJA</h1>
      <p>36 kartu bernama · 5 keluarga · setiap kartu bisa dikombinasikan lebih dari satu cara. Slip di bawah sama persis dengan kartu di meja.</p>
      <button class="btn primary" data-action="back">◂ Kembali</button>
    </header>
    ${byFamily.map(({ fam, cards }) => `
    <h2 class="codex-family" style="--fam:${fam.color}">${fam.icon} ${esc(fam.name)} — ${esc(fam.note)} <span>(${cards.length} kartu)</span></h2>
    <div class="codex-grid">
      ${cards.map((c) => `<article class="codex-slip">${cardFaceHTML(c, { small: true })}<p class="slip-flavor">“${esc(c.flavor)}”</p></article>`).join("")}
    </div>`).join("")}
    <section class="synergy-panel">
      <h2>Sinergi &amp; Kombo Terbaca</h2>
      <ul>
        ${SYNERGIES.map((s) => `<li><strong>${esc(s.pair)}:</strong> ${esc(s.rule)}</li>`).join("")}
        <li><strong>Counter Niat:</strong> niat Gerhana → jangan taruh roh terkuat; niat Serang Besar → pasang roh penahan / Perisai.</li>
      </ul>
    </section>
  </section>`;
  root.querySelector('[data-action="back"]')?.addEventListener("click", handlers.back);
}

export function endPanelHTML(state, kind) {
  const view = kind === "win"
    ? { ...verdictFor({ ...state, over: "win" }) }
    : { ...verdictFor({ ...state, over: "loss" }) };
  const s = state.stats;
  return `
  <article class="end-panel ${kind}" aria-label="${kind === "win" ? "Layar menang" : "Layar kalah"}">
    <div class="end-glyph">${kind === "win" ? "☀" : "☾"}</div>
    <h2>${esc(view.title)}</h2>
    <p class="end-narrative">${esc(view.narrative)}</p>
    <dl class="end-stats">
      <div><dt>Giliran</dt><dd>${state.turn}</dd></div>
      <div><dt>Damage</dt><dd>${s.damageDealt}</dd></div>
      <div><dt>Kombo</dt><dd>${s.combos}</dd></div>
      <div><dt>Rantai maks</dt><dd>x${Math.max(1, s.maxChain)}</dd></div>
      <div><dt>Skor</dt><dd>${view.score}</dd></div>
    </dl>
    <p class="end-hp">Nyawamu ♥ ${Math.max(0, state.player.hp)} · ${esc(state.guardian.name)} ♥ ${Math.max(0, state.foe.hp)}</p>
  </article>`;
}

export function renderEnd(root, state, handlers) {
  root.innerHTML = `
  <section class="end-screen" aria-label="Akhir duel">
    ${endPanelHTML(state, state.over === "win" ? "win" : "loss")}
    <div class="title-actions">
      ${state.over === "win" && state.guardianIndex < GUARDIANS.length - 1 ? `<button class="btn primary big" data-action="next">Penjaga Berikutnya ▸</button>` : ""}
      <button class="btn primary big" data-action="rematch">↻ Duel Lagi</button>
      <button class="btn big" data-action="codex">📖 Kitab Senja</button>
      <button class="btn big" data-action="title">Judul</button>
    </div>
  </section>`;
  root.querySelector('[data-action="rematch"]')?.addEventListener("click", handlers.rematch);
  root.querySelector('[data-action="next"]')?.addEventListener("click", handlers.next);
  root.querySelector('[data-action="codex"]')?.addEventListener("click", handlers.codex);
  root.querySelector('[data-action="title"]')?.addEventListener("click", handlers.title);
}

// Layar "Akhir Duel" gabungan: bukti layar menang DAN kalah dalam satu pandangan
// (dipakai pemain untuk membaca kedua verdict; juga jadi shot verdict).
export function renderVerdictShowcase(root, state, handlers) {
  const lossState = { ...state, player: { ...state.player, hp: 0 }, foe: { ...state.foe, hp: 4 } };
  root.innerHTML = `
  <section class="verdict-showcase" aria-label="Kedua layar akhir duel: menang dan kalah">
    <header class="codex-head">
      <h1>AKHIR DUEL — MENANG &amp; KALAH</h1>
      <p>Setiap duel berakhir di salah satu layar ini, lengkap dengan verdict naratif dan statistik duelmu.</p>
      <button class="btn primary" data-action="back">◂ Kembali ke Meja</button>
    </header>
    <div class="verdict-grid">
      ${endPanelHTML(state, "win")}
      ${endPanelHTML(lossState, "loss")}
    </div>
  </section>`;
  root.querySelector('[data-action="back"]')?.addEventListener("click", handlers.back);
}
