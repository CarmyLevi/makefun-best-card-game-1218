// Senja Duel v2 — gambar meja: kartu, tangan kedua pihak, niat Penjaga,
// nyawa besar, countdown Sisa Senja, draft Pusaka, Kitab Senja 84 kartu.
// Semua teks kartu dibuat besar dan kontras agar terbaca saat diperkecil di contact sheet.

import { CARDS, FAMILIES, GUARDIANS, SYNERGIES, PLAYER_DECK_IDS, CARD_BY_ID } from "./cards-senja.js";
import { cardOf, effectiveAtk, currentHp, effectiveCost, canPlay, intentInfo, verdictFor, sisaSenja, sisaSenjaFraction, MAX_TURNS, BOARD_SLOTS } from "./duel-engine.js";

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

// Countdown Sisa Senja: angka besar + bar menurun (12 -> 0). Bukan count-up.
function senjaCountdownHTML(state) {
  const sisa = sisaSenja(state);
  const pct = Math.round(sisaSenjaFraction(state) * 100);
  const danger = sisa <= 3;
  return `
  <div class="senja-countdown ${danger ? "danger" : ""}" title="Sisa Senja: duel harus selesai sebelum senja habis. Bila habis, nyawa terendah kalah.">
    <div class="senja-label">☀ SISA SENJA — COUNTDOWN</div>
    <div class="senja-big">${sisa}<span class="senja-max">/${MAX_TURNS} giliran</span></div>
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
      <div class="brand"><span class="brand-mark">◐</span> SENJA DUEL <span class="brand-sub">84 kartu · 9 Penjaga · draft Pusaka</span></div>
      <div class="phase-banner" title="Fase senja berganti tiap giliran">
        <strong>Giliran ${state.turn}</strong> · ${esc(state.phase.name)} <span class="phase-note">${esc(state.phase.note)}</span>
      </div>
      <div class="top-actions">
        <button class="btn ghost" data-action="codex">📖 Kitab Senja (84 kartu)</button>
        <button class="btn ghost" data-action="title">Judul</button>
      </div>
    </header>

    <div class="foe-row">
      ${lifePanelHTML(state.guardian.name, state.foe.hp, state.foe.maxHp, state.foe.shield, `${esc(state.guardian.title)} · Penjaga ${state.guardianIndex + 1} dari 9`)}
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
      <span class="mid-item field-item">${state.field ? `Medan: <strong>${esc(cardOf(state.field).name)}</strong> — ${esc(cardOf(state.field).text)}` : "Medan: belum ada — mainkan kartu Medan untuk mengubah aturan"}</span>
      <span class="mid-item combo-item">Rantai Mantra: <strong>${state.mantraThisTurn > 0 ? `x${state.mantraThisTurn} MENYALA` : "—"}</strong> · Kombo total <strong>${state.stats.combos}</strong></span>
      <span class="mid-item senja-item">Sisa Senja: <strong>${sisaSenja(state)} giliran lagi</strong></span>
      <span class="mid-item">${esc(state.lastEvent)}</span>
    </div>

    <div class="board player-board" aria-label="Meja pemain">
      ${Array.from({ length: BOARD_SLOTS }, (_, i) => boardSlotHTML(state, state.player.board[i] ?? null, "player", ui.selectedUid)).join("")}
      <div class="pusaka-panel">
        <div class="pusaka-label">PUSAKA AKTIF</div>
        ${state.player.pusaka.length ? state.player.pusaka.map((p) => `<span class="pusaka-chip" title="${esc(cardOf(p).text)}">${cardOf(p).family === "langka" ? "★" : "▲"} ${esc(cardOf(p).name)}</span>`).join("") : `<span class="pusaka-none">belum ada</span>`}
      </div>
    </div>

    <div class="player-row">
      ${lifePanelHTML("Kamu — Penduel Senja", state.player.hp, state.player.maxHp, state.player.shield, `Dek ${state.player.deck.length} · Buang ${state.player.discard.length}`)}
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
      <span class="howto"><strong>Cara main:</strong> klik kartu untuk memainkan · klik roh “Siap serang” lalu klik roh lawan / tombol Serang Penjaga · baca Niat Penjaga + Sisa Senja sebelum Akhiri Giliran.</span>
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
    <p class="game-subtitle">Duel kartu roh senja nusantara — <strong>84 kartu bernama</strong> (7 keluarga × 12), rantai mantra,<br>countdown <strong>Sisa Senja 12 giliran</strong>, draft Pusaka antar-duel, dan 9 Penjaga yang niatnya selalu terbaca.</p>
    <div class="title-cards" aria-hidden="true">
      ${["naga-senja", "ratu-purnama", "mantra-senja-akhir", "keris-purnama"].map((id) => cardFaceHTML(CARDS.find((c) => c.id === id), { small: true })).join("")}
    </div>
    <div class="campaign" aria-label="Pilih Penjaga (campaign bertingkat)">
      <h2>Campaign — 9 Penjaga Senja · Menang = Draft 1 dari 3 Pusaka</h2>
      <div class="guardian-grid nine">
        ${GUARDIANS.map((g, i) => `
        <button class="guardian-card ${ui.guardianIndex === i ? "chosen" : ""}" data-guardian="${i}">
          <strong>${esc(g.name)}</strong><span>${esc(g.title)}</span><span class="g-hp">♥ ${g.hp}</span><span class="g-style">${esc(g.style)}</span>
        </button>`).join("")}
      </div>
    </div>
    <div class="title-actions">
      <button class="btn primary big" data-action="start">▶ Mulai Duel</button>
      <button class="btn big" data-action="quick">⚡ Duel Cepat (acak)</button>
      <button class="btn big" data-action="codex">📖 Kitab Senja — 84 Kartu</button>
    </div>
    <div class="title-rules">
      <span><strong>Menang:</strong> Penjaga ke 0 sebelum Sisa Senja habis.</span>
      <span><strong>Kalah:</strong> nyawamu habis / senja habis dengan nyawa lebih rendah.</span>
      <span><strong>Draft:</strong> menang campaign → pilih 1 dari 3 Pusaka untuk duel berikutnya.</span>
      <span><strong>Kombo:</strong> Mantra ke-2+ menyalakan Rantai Mantra.</span>
      <span><strong>Kunci:</strong> 10 jenis Niat Penjaga selalu terbaca — counter sebelum ia bergerak.</span>
    </div>
  </section>`;
  root.querySelectorAll("[data-guardian]").forEach((el) => el.addEventListener("click", () => handlers.pickGuardian(Number(el.dataset.guardian))));
  root.querySelector('[data-action="start"]')?.addEventListener("click", handlers.start);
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
    <p class="draft-note">24 pusaka bernama di kolam draft (12 Pusaka + 12 Pusaka Langka ★). Bangun mesinmu: rantai mantra, roh agung, atau benteng sembuh.</p>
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
    <h2>Deck Viewer — Dek Pemain 30 Kartu (dari katalog 84)</h2>
    <div class="deck-chips">${rows}</div>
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
      <p><strong>84 kartu bernama · 7 keluarga × 12 · 12 sinergi bernama · dek pemain 30 kartu.</strong> Slip di bawah sama persis dengan kartu di meja.</p>
      <button class="btn primary" data-action="back">◂ Kembali</button>
    </header>
    <section class="synergy-panel top">
      <h2>12 Sinergi Bernama — Rating Kekuatan</h2>
      <div class="synergy-grid">
        ${SYNERGIES.map((s) => `<article class="synergy-slip"><strong>${esc(s.name)}</strong> ${ratingBar(s.rating)}<br><em>${esc(s.pair)}:</em> ${esc(s.rule)}</article>`).join("")}
      </div>
      <p class="synergy-counter"><strong>Counter Niat:</strong> Gerhana → jangan taruh roh terkuat · Serang Besar → roh penahan / Perisai · Kutuk Bulan → serang sebelum dikutuk · Panggil Agung → simpan Mantra Gerhana · Rantai Mantra → Perisai +5.</p>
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
  const view = verdictFor({ ...state, over: kind });
  const s = state.stats;
  return `
  <article class="end-panel ${kind}" aria-label="${kind === "win" ? "Layar menang" : "Layar kalah"}">
    <div class="end-glyph">${kind === "win" ? "☀" : "☾"}</div>
    <h2>${esc(view.title)}</h2>
    <p class="end-rival">${esc(state.guardian.name)} — ${esc(state.guardian.title)}</p>
    <p class="end-narrative">${esc(view.narrative)}</p>
    <dl class="end-stats">
      <div><dt>Giliran</dt><dd>${state.turn}</dd></div>
      <div><dt>Sisa Senja</dt><dd>${sisaSenja(state)}</dd></div>
      <div><dt>Damage</dt><dd>${s.damageDealt}</dd></div>
      <div><dt>Kombo</dt><dd>${s.combos}</dd></div>
      <div><dt>Rantai maks</dt><dd>x${Math.max(1, s.maxChain)}</dd></div>
      <div><dt>Skor</dt><dd>${view.score}</dd></div>
    </dl>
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

// Layar "Akhir Duel" gabungan: bukti layar menang DAN kalah dalam satu pandangan.
export function renderVerdictShowcase(root, state, handlers) {
  const lossState = { ...state, player: { ...state.player, hp: 0 }, foe: { ...state.foe, hp: 4 } };
  root.innerHTML = `
  <section class="verdict-showcase" aria-label="Kedua layar akhir duel: menang dan kalah">
    <header class="codex-head">
      <h1>AKHIR DUEL — MENANG &amp; KALAH</h1>
      <p>Setiap duel berakhir di salah satu layar ini, lengkap dengan verdict khas tiap Penjaga, statistik, dan Sisa Senja.</p>
      <button class="btn primary" data-action="back">◂ Kembali ke Meja</button>
    </header>
    <div class="verdict-grid">
      ${endPanelHTML(state, "win")}
      ${endPanelHTML(lossState, "loss")}
    </div>
  </section>`;
  root.querySelector('[data-action="back"]')?.addEventListener("click", handlers.back);
}
