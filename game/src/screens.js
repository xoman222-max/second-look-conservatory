// screens.js — overlay screens drawn over the stage: title/mode menu,
// the conservatory map (level select with stars + locks), pause, and
// the results card. Each takes callbacks; main.js owns the game flow.

import { MODES, formatClock } from "./state.js";
import { FORGERS, PLATE_COUNT, TOTAL_SLIPS } from "./scenes-data.js";

const overlay = () => document.getElementById("overlay");

export function closeOverlay() {
  const o = overlay();
  o.classList.remove("open");
  o.innerHTML = "";
}
function openCard(html) {
  const o = overlay();
  o.innerHTML = `<div class="overlay-card">${html}</div>`;
  o.classList.add("open");
  return o;
}
function wire(o, selector, fn) {
  o.querySelectorAll(selector).forEach((node) =>
    node.addEventListener("click", () => fn(node.dataset)));
}

export function showMenu({ save, scenes, onMode, onMap }) {
  const totalStars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  const o = openCard(`
    <h2>✿ Second Look Conservatory</h2>
    <h3>${PLATE_COUNT} plates, ${TOTAL_SLIPS} forger's slips — name the forger hiding in every picture.</h3>
    <p>Each plate is pictured twice, and between the two looks one of
       <strong>${FORGERS.length} forgers</strong> slipped in their changes. Click every
       difference on either panel; the golden pill counts what is left. One slip per
       plate is the forger's signature — it glints under the right
       <strong>lens spectrum</strong> (Moonlight, Amber or Violet; press L to cycle).
       Clear a plate, then <strong>name its forger</strong> for a bounty.
       You have earned <strong>${totalStars} ★</strong>, unlocked
       <strong>${save.unlocked} of ${scenes.length}</strong> plates and unmasked
       <strong>${Object.keys(save.forgersCaught || {}).length} of ${FORGERS.length}</strong> forgers.</p>
    <div class="mode-row">
      ${Object.values(MODES).map((m) => `
        <button type="button" class="mode-btn" data-mode="${m.id}">
          <strong>${m.icon} ${m.name}</strong><span>${m.blurb}</span>
        </button>`).join("")}
    </div>
    <button type="button" class="big-btn" data-act="map">✦ Open the Conservatory Map</button>
    <p style="font-size:14px;color:var(--ink-dim)">
      Keyboard: arrows move the reticle, Enter marks, H hint, M magnifier,
      L lens spectrum, P pause. 9 slip tricks · 4 modes · 32 plates · 427 slips.</p>`);
  wire(o, ".mode-btn", (d) => onMode(d.mode));
  wire(o, "[data-act='map']", () => onMap());
}

export function showMap({ save, scenes, mode, currentIndex, onPick, onMode, onBack }) {
  const o = openCard(`
    <h3>✦ The Conservatory Map — ${PLATE_COUNT} plates, ${TOTAL_SLIPS} slips · Playing: ${MODES[mode].icon} ${MODES[mode].name}</h3>
    <div class="mode-row" style="gap:8px">
      ${Object.values(MODES).map((m) => `
        <button type="button" class="big-btn ${m.id === mode ? "primary" : ""}"
                data-mode="${m.id}" style="font-size:15px;padding:7px 16px">
          ${m.icon} ${m.name}</button>`).join("")}
    </div>
    <div class="level-grid">
      ${scenes.map((s, i) => {
        const locked = i >= save.unlocked && mode !== "blitz" && mode !== "daily";
        const stars = save.stars[s.id] || 0;
        return `
        <button type="button" class="level-node ${i === currentIndex ? "current" : ""}"
                data-level="${i}" ${locked ? "disabled" : ""}>
          <span class="lv-num">PLATE ${i + 1} · ${s.wing.toUpperCase()}</span>
          <span class="lv-name">${locked ? "🔒 " : ""}${s.name}</span>
          <span class="lv-stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>
          <span class="lv-meta">${s.diffs} differences · ${formatClock(s.seconds)}${save.best[s.id] ? ` · best ${save.best[s.id]}` : ""}</span>
        </button>`;
      }).join("")}
    </div>
    <button type="button" class="big-btn" data-act="back">← Back</button>`);
  wire(o, ".level-node", (d) => onPick(Number(d.level)));
  wire(o, "[data-mode]", (d) => onMode(d.mode));
  wire(o, "[data-act='back']", () => onBack());
}

export function showPause({ onResume, onRestart, onMap }) {
  const o = openCard(`
    <h2>⏸ Paused</h2>
    <h3>The moon waits. The ferns hold still. Mostly.</h3>
    <button type="button" class="big-btn primary" data-act="resume">▶ Keep Looking</button>
    <button type="button" class="big-btn" data-act="restart">↺ Restart This Wing</button>
    <button type="button" class="big-btn" data-act="map">✦ Conservatory Map</button>`);
  wire(o, "[data-act='resume']", onResume);
  wire(o, "[data-act='restart']", onRestart);
  wire(o, "[data-act='map']", onMap);
}

// Four suspects for the accusation: the true forger plus the next
// three in the roster, rotated so the answer is never always first.
export function suspectsFor(forger) {
  const i = FORGERS.findIndex((f) => f.id === forger.id);
  const picks = [0, 1, 3, 5].map((off) => FORGERS[(i + off) % FORGERS.length]);
  return picks.sort((a, b) => a.name.localeCompare(b.name));
}

export function showResults({ round, scene, bonus, chainInfo, hasNext, onNext, onReplay, onMap,
                              forger, accusation, onAccuse }) {
  const stars = round.stars();
  const accuseBlock = !round.won || !forger ? "" : accusation ? `
    <p class="accuse-verdict">${accusation.correct
      ? `🕵 <strong>${forger.name}</strong> unmasked! +500 bounty. “${forger.clue}”`
      : `🕵 Not ${accusation.name} — it was <strong>${forger.name}</strong>. “${forger.clue}”`}</p>` : `
    <h3>🕵 Name the forger of this plate (+500)</h3>
    <p style="font-size:15px">One slip was a signature. Whose hand was it?</p>
    <div class="mode-row">
      ${suspectsFor(forger).map((f) => `
        <button type="button" class="mode-btn" data-forger="${f.id}">
          <strong>${f.name}</strong><span>${f.clue}</span>
        </button>`).join("")}
    </div>`;
  const o = openCard(`
    <h2>${round.won ? "✦ Wing Cleared!" : "🌒 The Moon Moved On…"}</h2>
    <h3>${scene.name} · ${round.mode.name}${chainInfo ? ` · ${chainInfo}` : ""}</h3>
    <div class="results-stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>
    <div class="results-grid">
      <div class="hud-chip"><small>FOUND</small><strong>${round.found.size}/${round.total}</strong></div>
      <div class="hud-chip"><small>SCORE</small><strong>${round.score}</strong></div>
      <div class="hud-chip"><small>${round.mode.timed ? "TIME LEFT" : "TIME"}</small>
        <strong>${formatClock(round.mode.timed ? round.timeLeft : round.elapsed)}</strong></div>
      <div class="hud-chip"><small>MISTAKES</small><strong>${round.mistakes}</strong></div>
      <div class="hud-chip"><small>BEST STREAK</small><strong>🔥${round.bestStreak}</strong></div>
      ${bonus ? `<div class="hud-chip"><small>FINISH BONUS</small><strong>+${bonus}</strong></div>` : ""}
    </div>
    ${accuseBlock}
    <ul class="diff-list">
      ${round.built.diffs.map((d) =>
        `<li>${round.found.has(d.id) ? "✓" : "✗"} ${d.text}</li>`).join("")}
    </ul>
    <div class="mode-row">
      ${hasNext ? `<button type="button" class="big-btn primary" data-act="next">Next Wing →</button>` : ""}
      <button type="button" class="big-btn" data-act="replay">↺ Look Again</button>
      <button type="button" class="big-btn" data-act="map">✦ Map</button>
    </div>`);
  if (hasNext) wire(o, "[data-act='next']", onNext);
  wire(o, "[data-act='replay']", onReplay);
  wire(o, "[data-act='map']", onMap);
  if (onAccuse) wire(o, "[data-forger]", (d) => onAccuse(d.forger));
}
