// Senja Duel v5 — gambar meja: kartu berbentuk per keluarga (10 keluarga),
// tangan kedua pihak, niat Penjaga, nyawa + skor besar, countdown Sisa
// Senja, chip mode (Campaign/Endless/Daily/Ascension), draft Pusaka, Kitab
// Senja 120 kartu, akhir duel dengan rincian skor dan replay log. Semua teks
// kartu dibuat besar dan kontras agar terbaca saat diperkecil di contact sheet.
// v5: badge mekanik keluarga di slot meja (Terbang/Akar/Gema terbaca sekilas),
// Galeri 10 Keluarga di pandangan pertama Kitab Senja, tangga 9 Penjaga di judul.

import { CARDS, FAMILIES, GUARDIANS, SYNERGIES, PLAYER_DECK_IDS, CARD_BY_ID } from "./cards-senja.js";
import { cardOf, effectiveAtk, currentHp, effectiveCost, canPlay, intentInfo, verdictFor, sisaSenja, sisaSenjaFraction, MAX_TURNS, BOARD_SLOTS } from "./duel-engine.js";
import { ASCENSIONS, ascensionFor, liveScore, scoreBreakdown, runSummary, replayLines, modeLabel, dailySeedFor } from "./modes-senja.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function cardFaceHTML(card, { cost = null, atk = null, hp = null, small = false } = {}) {
  const fam = FAMILIES[card.family];
  const shownCost = cost ?? card.cost;
  const stats = card.kind === "roh"
    ? `<div class="card-stats"><span class="stat atk" title="Serang">⚔ ${atk ?? card.atk}</span><span class="stat hp" title="Nyawa">♥ ${hp ?? card.hp}</span></div>`
    : card.kind === "pusaka" ? `<div class="card-stats"><span class="stat passive">${card.family === "langka" ? "★ LANGKA" : "PASIF"}</span></div>`
    : card.kind === "medan" ? `<div class="card-stats"><span class="stat passive">MEDAN</span></div>`
    : `<div class="card-stats"><span class="stat passive">MANTRA</span></div>`;
  return `
  <div class="card-face fam-${fam.shape} ${small ? "small" : ""}" style="--fam:${fam.color}">
    <div class="card-top"><span class="card-cost" title="Biaya Cahaya">${shownCost}</span><span class="card-family">${fam.icon} ${fam.name}</span></div>
    <div class="card-art art-${fam.shape}" aria-hidden="true"><span class="art-shape shape-${fam.shape}"></span><span class="art-glyph">${fam.icon}</span><span class="art-sun"></span></div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-text">${esc(card.text)}</div>
    ${stats}
    <div class="card-tags">${card.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
  </div>`;
}

// Badge mekanik keluarga: kata kunci yang menentukan cara roh itu dimainkan,
// ditampilkan besar di slot meja agar terbaca sekilas (termasuk di contact
// sheet). Terbang = tanpa serangan balik; Akar = membalas penyerang.
function mechanicBadgeHTML(card) {
  if (card.flying) return `<span class="mech-badge mech-angin" title="Terbang: menyerang roh lawan tanpa menerima serangan balik">༄ TERBANG</span>`;
  if (card.thorns) return `<span class="mech-badge mech-tanah" title="Akar: penyerang roh ini menerima ${card.thorns} damage">⛰ AKAR ${card.thorns}</span>`;
  if (card.family === "arsip") return `<span class="mech-badge mech-arsip" title="Arsip: gema mantra dan mantra buangan kembali ke tangan">❖ GEMA</span>`;
  if (card.swift) return `<span class="mech-badge mech-gesit" title="Gesit: boleh menyerang di giliran dimainkan">⚡ GESIT</span>`;
  return "";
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
    ${mechanicBadgeHTML(card)}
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

// Countdown Sisa Senja: angka besar + bar menurun (12 -> 0). Bukan count-up.
function senjaCountdownHTML(state) {
  const sisa = sisaSenja(state);
  const pct = Math.round(sisaSenjaFraction(state) * 100);
  const danger = sisa <= 3;
  return `
  <div class="senja-countdown ${danger ? "danger" : ""}" title="Sisa Senja: duel harus selesai sebelum senja habis. Bila habis, nyawa terendah kalah.">
    <div class="senja-label">☀ SISA SENJA — COUNTDOWN</div>
    <div class="senja-big">${sisa}<span class="senja-max">/${state.maxTurns ?? MAX_TURNS} giliran</span></div>
    <div class="senja-bar"><span style="width:${pct}%"></span></div>
    <div class="senja-note">${danger ? "Senja hampir habis — serang sekarang!" : "Turunkan Penjaga ke 0 sebelum senja habis"}</div>
  </div>`;
}

export function renderDuel(root, state, ui, handlers) {
  const intent = intentInfo(state.foe.intent);
  const playable = new Map(state.player.hand.map((inst) => [inst.uid, canPlay(state, inst)]));
  const selected = ui.selectedUid ? state.player.board.find((c) => c.uid === ui.selectedUid) : null;
  root.innerHTML = `
  <section class="table" aria-label="Meja duel Senja Duel">
    <header class="table-top">
      <div class="brand"><span class="brand-mark">◐</span> SENJA DUEL <span class="brand-sub">120 kartu · 9 Penjaga</span></div>
      <div class="mode-chip" title="Mode duel yang sedang berjalan">${esc(modeLabel(state))}</div>
      <div class="phase-banner" title="Fase senja berganti tiap giliran">
        <strong>Giliran ${state.turn}</strong> · ${esc(state.phase.name)} <span class="phase-note">${esc(state.phase.note)}</span>
      </div>
      <div class="top-actions">
        <button class="btn ghost" data-action="codex">📖 Kitab Senja (120 kartu)</button>
        <button class="btn ghost" data-action="title">Judul</button>
      </div>
    </header>

    <div class="foe-row">
      ${lifePanelHTML(state.guardian.name, state.foe.hp, state.foe.maxHp, state.foe.shield, `${esc(state.guardian.title)} · <strong class="win-cond">MENANG bila ♥ ini 0</strong>`)}
      <div class="intent-panel" title="Niat Penjaga selalu terbaca sebelum gilirannya">
        <div class="intent-label">NIAT PENJAGA — TERBACA</div>
        <div class="intent-main">${intent.icon} ${esc(intent.label)}</div>
        <div class="intent-detail">${esc(intent.detail)}</div>
      </div>
      ${senjaCountdownHTML(state)}
      ${foeHandHTML(state.foe.handCount)}
    </div>

    <div class="board foe-board" aria-label="Meja Penjaga">
      ${Array.from({ length: BOARD_SLOTS }, (_, i) => boardSlotHTML(state, state.foe.board[i] ?? null, "foe", null)).join("")}
      <button class="foe-face ${selected ? "targetable" : ""}" data-action="attack-foe" ${selected ? "" : "disabled"} title="Serang Penjaga langsung">
        <span class="foe-face-glyph">◐</span><span>Serang<br>Penjaga</span><strong>♥ ${state.foe.hp}</strong>
      </button>
    </div>

    <div class="mid-strip">
      <span class="mid-item field-item">${state.field ? `Medan aktif: <strong>${esc(cardOf(state.field).name)}</strong> — ${esc(cardOf(state.field).text.replace(/^Medan: /, ""))}` : "Medan: belum ada — mainkan kartu Medan"}</span>
      <span class="mid-item combo-item ${state.mantraThisTurn >= 2 ? "chain-glow" : ""}">Rantai: <strong>${state.mantraThisTurn > 0 ? `x${state.mantraThisTurn} MENYALA` : "—"}</strong> · Kombo <strong>${state.stats.combos}</strong>${state.stats.echoes ? ` · Gema <strong>${state.stats.echoes}x</strong>` : ""}</span>
      <span class="mid-item score-item">Skor: <strong>${liveScore(state)}</strong> · Menang +200 · Sisa +${sisaSenja(state) * 10}</span>
      <span class="mid-item senja-item">Sisa Senja: <strong>${sisaSenja(state)} giliran lagi</strong></span>
    </div>

    <div class="board player-board" aria-label="Meja pemain">
      ${Array.from({ length: BOARD_SLOTS }, (_, i) => boardSlotHTML(state, state.player.board[i] ?? null, "player", ui.selectedUid)).join("")}
      <div class="pusaka-panel">
        <div class="pusaka-label">PUSAKA AKTIF</div>
        ${state.player.pusaka.length ? state.player.pusaka.map((p) => `<span class="pusaka-chip" title="${esc(cardOf(p).text)}">${cardOf(p).family === "langka" ? "★" : "▲"} ${esc(cardOf(p).name)}</span>`).join("") : `<span class="pusaka-none">belum ada</span>`}
      </div>
    </div>

    <div class="player-row">
      ${lifePanelHTML("Kamu — Penduel Senja", state.player.hp, state.player.maxHp, state.player.shield, `Dek ${state.player.deck.length} · Buang ${state.player.discard.length} · <strong class="loss-cond">KALAH bila ♥ ini 0</strong>`)}
      <div class="energy-panel" title="Cahaya: energi untuk memainkan kartu">
        <div class="energy-label">CAHAYA</div>
        <div class="energy-pips">${Array.from({ length: state.player.maxEnergy }, (_, i) => `<span class="pip ${i < state.player.energy ? "on" : ""}"></span>`).join("")}</div>
        <div class="energy-num">${state.player.energy}/${state.player.maxEnergy}</div>
      </div>
      <button class="btn primary end-turn" data-action="end-turn" ${state.over ? "disabled" : ""}>Akhiri Giliran ▸<span>Penjaga menjalankan niatnya · Sisa Senja ${sisaSenja(state)}</span></button>
    </div>

    <div class="hand" aria-label="Tangan pemain">
      ${state.player.hand.map((inst) => {
        const card = cardOf(inst);
        const chk = playable.get(inst.uid);
        return `<button class="hand-card ${chk.ok ? "playable" : "blocked"}" data-hand-uid="${inst.uid}" ${chk.ok ? "" : `title="${esc(chk.why)}"`} aria-label="Mainkan ${esc(card.name)}, biaya ${effectiveCost(state, inst)}">${cardFaceHTML(card, { cost: effectiveCost(state, inst) })}${chk.ok ? `<span class="play-hint">Klik: mainkan</span>` : `<span class="play-hint blocked-hint">${esc(chk.why)}</span>`}</button>`;
      }).join("") || `<p class="hand-empty">Tangan kosong — akhiri giliran untuk menarik kartu.</p>`}
    </div>

    <footer class="table-foot">
      <span class="howto"><strong>Cara main:</strong> klik kartu · klik roh “Siap serang” lalu target · baca Niat + Sisa Senja. <strong>Replay log:</strong> ${state.log.length} baris di akhir duel.</span>
      <span class="log-line">${esc(state.lastEvent)}</span>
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
  const asc = ascensionFor(ui.ascension ?? 0);
  const dailyDate = ui.dailyDate ?? "2026-12-18";
  const dailyGuardian = GUARDIANS[dailySeedFor(dailyDate) % GUARDIANS.length];
  root.innerHTML = `
  <section class="title-screen" aria-label="Layar judul Senja Duel">
    <div class="title-sun" aria-hidden="true"></div>
    <h1 class="game-title">SENJA DUEL</h1>
    <p class="game-subtitle">Duel kartu roh senja nusantara — <strong>120 kartu bernama</strong> (10 keluarga × 12, termasuk Roh Arsip, Roh Angin, Roh Tanah), rantai mantra + gema,<br>countdown <strong>Sisa Senja</strong>, draft Pusaka, mode <strong>Endless · Daily · Ascension</strong>, dan 9 Penjaga yang niatnya selalu terbaca.</p>
    <div class="title-cards" aria-hidden="true">
      ${["naga-senja", "arsiparis-agung", "naga-angin", "gajah-tanah"].map((id) => cardFaceHTML(CARDS.find((c) => c.id === id), { small: true })).join("")}
    </div>
    <div class="modes-panel" aria-label="Pilih mode permainan">
      <div class="mode-card"><strong>◐ Campaign</strong><span>9 Penjaga bertingkat. Menang = draft 1 dari 3 Pusaka.</span></div>
      <div class="mode-card"><strong>∞ Endless Senja</strong><span>Raja tumbang → putaran baru, Penjaga +6 ♥ tiap putaran.</span></div>
      <button class="mode-card mode-btn" data-action="daily"><strong>☀ Daily Senja ${esc(dailyDate)}</strong><span>Seed ${dailySeedFor(dailyDate)} · lawan ${esc(dailyGuardian.name)} — duel yang sama untuk semua hari ini. Klik: main Daily.</span></button>
      <div class="mode-card"><strong>▲ Ascension ${asc.level} · ${esc(asc.name.replace("Senja ", ""))}</strong><span>${esc(asc.name)}: ${esc(asc.note)} · Sisa Senja ${asc.maxTurns}.</span>
        <span class="asc-row">${ASCENSIONS.map((a) => `<button class="asc-chip ${a.level === asc.level ? "chosen" : ""}" data-ascension="${a.level}" title="${esc(a.note)}">${a.level}</button>`).join("")}</span>
      </div>
    </div>
    <div class="campaign" aria-label="Pilih Penjaga (campaign bertingkat)">
      <h2>Campaign — Tangga 9 Penjaga Senja · Menang = Draft 1 dari 3 Pusaka (30 di kolam)</h2>
      <div class="guardian-ladder" aria-label="Tangga progres campaign dari Penjaga I sampai Raja Senja IX">
        ${GUARDIANS.map((g, i) => `<span class="ladder-step ${ui.guardianIndex === i ? "chosen" : ""}"><strong>${["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][i]}</strong> ${esc(g.name.replace("Penjaga ", ""))} <em>♥${g.hp + asc.hpBonus}</em></span>${i < GUARDIANS.length - 1 ? `<span class="ladder-arrow" aria-hidden="true">▸</span>` : ""}`).join("")}
      </div>
      <div class="guardian-grid nine">
        ${GUARDIANS.map((g, i) => `
        <button class="guardian-card ${ui.guardianIndex === i ? "chosen" : ""}" data-guardian="${i}">
          <strong>${["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][i]} · ${esc(g.name)}</strong><span>${esc(g.title)}</span><span class="g-hp">♥ ${g.hp + asc.hpBonus}${asc.hpBonus ? ` (+${asc.hpBonus})` : ""}</span><span class="g-style">${esc(g.style)}</span>
        </button>`).join("")}
      </div>
    </div>
    <div class="title-actions">
      <button class="btn primary big" data-action="start">▶ Mulai Duel</button>
      <button class="btn big" data-action="daily">☀ Main Daily</button>
      <button class="btn big" data-action="quick">⚡ Duel Cepat (acak)</button>
      <button class="btn big" data-action="codex">📖 Kitab Senja — 120 Kartu</button>
    </div>
    <div class="title-rules">
      <span><strong>Menang:</strong> Penjaga 0 · <strong>Kalah:</strong> nyawamu 0 · <strong>Draft:</strong> 1 dari 3 Pusaka.</span>
      <span><strong>Kombo+Gema:</strong> Rantai x2+ &amp; gema mantra terakhirmu.</span>
      <span><strong>Kunci:</strong> 11 Niat terbaca — counter duluan.</span>
    </div>
  </section>`;
  root.querySelectorAll("[data-guardian]").forEach((el) => el.addEventListener("click", () => handlers.pickGuardian(Number(el.dataset.guardian))));
  root.querySelectorAll("[data-ascension]").forEach((el) => el.addEventListener("click", () => handlers.pickAscension?.(Number(el.dataset.ascension))));
  root.querySelector('[data-action="start"]')?.addEventListener("click", handlers.start);
  root.querySelectorAll('[data-action="daily"]').forEach((el) => el.addEventListener("click", handlers.daily));
  root.querySelector('[data-action="quick"]')?.addEventListener("click", handlers.quick);
  root.querySelector('[data-action="codex"]')?.addEventListener("click", handlers.codex);
}

// Draft Pusaka antar-duel campaign: pilih 1 dari 3 pusaka bernama.
export function renderDraft(root, { guardian, choices, ownedIds }, handlers) {
  root.innerHTML = `
  <section class="draft-screen" aria-label="Draft Pusaka antar-duel">
    <header class="codex-head">
      <h1>★ DRAFT PUSAKA</h1>
      <p><strong>${esc(guardian.name)} tumbang!</strong> Pilih <strong>1 dari 3 Pusaka</strong> — pusaka pilihanmu aktif sejak giliran 1 duel berikutnya.
      ${ownedIds.length ? `<br>Pusaka campaign yang sudah kamu miliki: ${ownedIds.map((id) => `<strong>${esc(CARD_BY_ID[id].name)}</strong>`).join(", ")}` : ""}</p>
    </header>
    <div class="draft-grid">
      ${choices.map((id) => {
        const c = CARD_BY_ID[id];
        return `<button class="draft-card" data-draft="${esc(id)}">${cardFaceHTML(c)}<span class="draft-pick">Pilih ${esc(c.name)} ▸</span><p class="slip-flavor">“${esc(c.flavor)}”</p></button>`;
      }).join("")}
    </div>
    <p class="draft-note">30 pusaka bernama di kolam draft (12 Pusaka + 12 Pusaka Langka ★ + 2 Arsip ❖ + 2 Angin ༄ + 2 Tanah ⛰). Bangun mesinmu: rantai mantra, gema arsip, sayap angin, akar tanah, roh agung, atau benteng sembuh.</p>
  </section>`;
  root.querySelectorAll("[data-draft]").forEach((el) => el.addEventListener("click", () => handlers.pick(el.dataset.draft)));
}

function ratingBar(rating) {
  return `<span class="rating-bar" title="Rating kekuatan ${rating}/5">${Array.from({ length: 5 }, (_, i) => `<span class="rating-seg ${i < rating ? "on" : ""}"></span>`).join("")}<strong>${rating}/5</strong></span>`;
}

function deckViewerHTML() {
  const counts = new Map();
  for (const id of PLAYER_DECK_IDS) counts.set(id, (counts.get(id) ?? 0) + 1);
  const rows = [...counts.entries()].map(([id, n]) => {
    const c = CARD_BY_ID[id];
    return `<span class="deck-chip" style="--fam:${FAMILIES[c.family].color}">${FAMILIES[c.family].icon} ${esc(c.name)} <strong>×${n}</strong> · biaya ${c.cost}${c.kind === "roh" ? ` · ⚔${c.atk} ♥${c.hp}` : ""}</span>`;
  }).join("");
  return `
  <section class="deck-viewer" aria-label="Deck viewer: dek pemain 30 kartu">
    <h2>Deck Viewer — Dek Pemain 30 Kartu (dari katalog 120, 10 keluarga)</h2>
    <div class="deck-chips">${rows}</div>
  </section>`;
}

// Galeri 10 Keluarga: peta satu pandangan ke seluruh katalog — nama tiap
// keluarga, jumlah kartu, dan kata kunci mekaniknya. Ditampilkan di
// pandangan pertama Kitab Senja bersama panel sinergi, agar kedalaman
// katalog terbaca sebelum menggulir slip kartu satu per satu.
function familyGalleryHTML(byFamily) {
  return `
  <section class="family-gallery" aria-label="Galeri 10 Keluarga: peta katalog 120 kartu">
    <h2>Galeri 10 Keluarga — 120 Kartu (12 per Keluarga)</h2>
    <div class="family-grid">
      ${byFamily.map(({ fam, cards }) => `<article class="family-chip" style="--fam:${fam.color}"><strong>${fam.icon} ${esc(fam.name)}</strong><span class="family-count">${cards.length} kartu</span><span class="family-keyword">${esc(fam.keyword ?? fam.note)}</span></article>`).join("")}
    </div>
  </section>`;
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
      <p><strong>120 kartu bernama · 10 keluarga × 12 · 20 sinergi bernama · dek pemain 30 kartu · 30 pusaka draft.</strong> Slip di bawah sama persis dengan kartu di meja — tiap keluarga dibedakan warna DAN bentuk.</p>
      <button class="btn primary" data-action="back">◂ Kembali</button>
    </header>
    ${familyGalleryHTML(byFamily)}
    <section class="synergy-panel top">
      <h2>20 Sinergi Bernama — Rating Kekuatan</h2>
      <div class="synergy-grid">
        ${SYNERGIES.map((s) => `<article class="synergy-slip"><strong>${esc(s.name)}</strong> ${ratingBar(s.rating)}<br><em>${esc(s.pair)}:</em> ${esc(s.rule)}</article>`).join("")}
      </div>
      <p class="synergy-counter"><strong>Counter Niat (11 jenis):</strong> Gerhana → jangan taruh roh terkuat · Serang Besar → roh penahan / Perisai · Kutuk Bulan → serang sebelum dikutuk · Panggil Agung → simpan Mantra Gerhana · Rantai Mantra → Perisai +5 · Simpan Tenaga → habiskan Perisainya sebelum serangan +2.</p>
    </section>
    ${deckViewerHTML()}
    ${byFamily.map(({ fam, cards }) => `
    <h2 class="codex-family" style="--fam:${fam.color}">${fam.icon} ${esc(fam.name)} — ${esc(fam.note)} <span>(${cards.length} kartu)</span></h2>
    <div class="codex-grid">
      ${cards.map((c) => `<article class="codex-slip">${cardFaceHTML(c, { small: true })}<p class="slip-power">Kekuatan ${ratingBar(c.power)}</p><p class="slip-flavor">“${esc(c.flavor)}”</p></article>`).join("")}
    </div>`).join("")}
  </section>`;
  root.querySelector('[data-action="back"]')?.addEventListener("click", handlers.back);
}

export function endPanelHTML(state, kind) {
  const endState = { ...state, over: kind };
  const view = verdictFor(endState);
  const breakdown = scoreBreakdown(endState);
  const summary = runSummary(endState);
  const replay = replayLines(endState, 6);
  return `
  <article class="end-panel ${kind}" aria-label="${kind === "win" ? "Layar menang" : "Layar kalah"}">
    <div class="end-glyph">${kind === "win" ? "☀" : "☾"}</div>
    <h2>${esc(view.title)}</h2>
    <p class="end-rival">${esc(state.guardian.title)} · ${esc(modeLabel(state))}</p>
    <p class="end-narrative">${esc(view.narrative)}</p>
    <dl class="end-stats">
      ${summary.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd></div>`).join("")}
    </dl>
    <div class="score-breakdown" aria-label="Rincian skor">
      <strong>Rincian Skor — total ${breakdown.total}</strong>
      ${breakdown.rows.map((r) => `<span class="score-row"><span>${esc(r.label)}</span><strong>+${r.value}</strong></span>`).join("")}
    </div>
    <div class="replay-log" aria-label="Replay log duel">
      <strong>Replay Log — ${endState.log.length} baris tercatat</strong>
      ${replay.map((l) => `<span class="replay-row"><span class="replay-n">#${l.n}</span> ${esc(l.text)}</span>`).join("")}
    </div>
    <p class="end-hp">Nyawamu ♥ ${Math.max(0, state.player.hp)} · ${esc(state.guardian.name)} ♥ ${Math.max(0, state.foe.hp)}</p>
    ${kind === "win" ? `<p class="end-draft">★ Menang campaign? Lanjut ke <strong>Draft Pusaka: pilih 1 dari 3</strong> untuk duel berikutnya.</p>` : ""}
  </article>`;
}

export function renderEnd(root, state, handlers) {
  root.innerHTML = `
  <section class="end-screen" aria-label="Akhir duel">
    ${endPanelHTML(state, state.over === "win" ? "win" : "loss")}
    <div class="title-actions">
      ${state.over === "win" && state.guardianIndex < GUARDIANS.length - 1 ? `<button class="btn primary big" data-action="next">★ Draft Pusaka &amp; Penjaga Berikutnya ▸</button>` : ""}
      ${state.over === "win" && state.guardianIndex >= GUARDIANS.length - 1 ? `<button class="btn primary big" data-action="endless">∞ Draft &amp; Endless Senja Putaran ${(state.endlessLoop ?? 0) + 2} ▸</button>` : ""}
      <button class="btn primary big" data-action="rematch">↻ Duel Lagi</button>
      <button class="btn big" data-action="codex">📖 Kitab Senja</button>
      <button class="btn big" data-action="title">Judul</button>
    </div>
  </section>`;
  root.querySelector('[data-action="rematch"]')?.addEventListener("click", handlers.rematch);
  root.querySelector('[data-action="next"]')?.addEventListener("click", handlers.next);
  root.querySelector('[data-action="endless"]')?.addEventListener("click", handlers.endless);
  root.querySelector('[data-action="codex"]')?.addEventListener("click", handlers.codex);
  root.querySelector('[data-action="title"]')?.addEventListener("click", handlers.title);
}

// Layar "Akhir Duel" gabungan: bukti layar menang DAN kalah dalam satu pandangan.
export function renderVerdictShowcase(root, state, handlers) {
  // Panel kalah punya log-nya sendiri: baris bersama dipertahankan sampai
  // Rantai x4 menyala, lalu duel berakhir kalah (Raja tersisa 4 nyawa,
  // skor 795 = rincian panel kalah) — bukan log kemenangan yang sama.
  // Koherensi ini dipertahankan persis di v5 (tidak diubah selain versi).
  const lossLog = [
    ...state.log.slice(0, -2),
    "Niat Gerhana Raja Senja: roh terkuatmu hancur, mejamu kosong.",
    "Raja Senja menyerang: nyawamu habis. Raja Senja tersisa 4 nyawa.",
    "KALAH — Malam Menang. Skor 795.",
  ];
  const lossState = { ...state, player: { ...state.player, hp: 0 }, foe: { ...state.foe, hp: 4 }, log: lossLog };
  root.innerHTML = `
  <section class="verdict-showcase" aria-label="Kedua layar akhir duel: menang dan kalah">
    <header class="codex-head">
      <h1>AKHIR DUEL — MENANG &amp; KALAH</h1>
      <p>Setiap duel berakhir di salah satu layar ini: verdict khas tiap Penjaga, <strong>rincian skor per baris</strong>, ringkasan run, dan <strong>replay log</strong> duelmu.</p>
      <button class="btn primary" data-action="back">◂ Kembali ke Meja</button>
    </header>
    <div class="verdict-grid">
      ${endPanelHTML(state, "win")}
      ${endPanelHTML(lossState, "loss")}
    </div>
  </section>`;
  root.querySelector('[data-action="back"]')?.addEventListener("click", handlers.back);
}
