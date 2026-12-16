// hud.js — the always-visible readouts: big LEFT counter pill, clock,
// score, streak, timer bar, hint count and the toast line.

import { formatClock } from "./state.js";

const el = (id) => document.getElementById(id);
let toastTimer = null;

export function showToast(text, ms = 1700) {
  const toast = el("toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), ms);
}

export function shakePanel(side) {
  const wrap = el(side === "left" ? "wrap-left" : "wrap-right");
  wrap.classList.remove("shake");
  void wrap.offsetWidth; // restart the animation
  wrap.classList.add("shake");
}

export function updateHud(round, sceneLabel) {
  el("scene-name").textContent = sceneLabel;
  if (!round) {
    el("left-count").textContent = "–";
    el("found-count").textContent = "found 0 of 0";
    el("time-readout").textContent = "--:--";
    el("score-readout").textContent = "0";
    el("streak-readout").textContent = "×1";
    el("timer-fill").style.width = "100%";
    el("hint-count").textContent = "(–)";
    return;
  }
  el("left-count").textContent = String(round.left);
  el("found-count").textContent = `found ${round.found.size} of ${round.total}`;
  const clock = round.mode.timed ? round.timeLeft : round.elapsed;
  el("time-readout").textContent = formatClock(clock);
  el("time-readout").parentElement.classList.toggle(
    "danger", round.mode.timed && round.timeLeft <= 20 && !round.over);
  el("score-readout").textContent = String(round.score);
  el("streak-readout").textContent = `×${round.multiplier}` +
    (round.streak >= 2 ? ` 🔥${round.streak}` : "");
  const frac = round.mode.timed
    ? Math.max(0, Math.min(1, round.timeLeft / Math.max(1, round.timeBudget)))
    : 1;
  const fill = el("timer-fill");
  fill.style.width = `${frac * 100}%`;
  fill.classList.toggle("low", round.mode.timed && frac < 0.18);
  el("hint-count").textContent = `(${round.hintsLeft})`;
  el("btn-hint").disabled = round.hintsLeft <= 0 || round.over;
}
