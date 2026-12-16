// main.js — boot, game flow (menu → map → round → results), the render
// loop, toolbar wiring, and deterministic ?shot= demo states used for
// the entry screenshots (real renders of this same code).

import { SCENES, FORGERS, PLATE_COUNT, TOTAL_SLIPS } from "./scenes-data.js";
import { buildScene, leftProps, mutatedProps } from "./props.js";
import { paintPanel, paintFoundRings, paintHintRing, paintReticle, paintMissMark } from "./render-scene.js";
import { MODES, Round, loadSave, storeSave, dailySeed } from "./state.js";
import { updateHud, showToast, shakePanel } from "./hud.js";
import { showMenu, showMap, showPause, showResults, closeOverlay } from "./screens.js";
import { Input } from "./input.js";
import { sfx, unlockAudio, setSoundEnabled, soundEnabled } from "./audio.js";

const $ = (id) => document.getElementById(id);
const leftCanvas = $("panel-left"), rightCanvas = $("panel-right");
const leftCtx = leftCanvas.getContext("2d"), rightCtx = rightCanvas.getContext("2d");

const game = {
  save: loadSave(),
  modeId: "classic",
  levelIndex: 0,
  round: null,
  built: null,
  leftList: [],
  rightList: [],
  paused: false,
  demo: false,          // ?shot= states freeze the clock
  chainCleared: 0,
  chainCycle: 0,
  resultTimer: null,
  lastTickSecond: -1,
  sceneLabel: `${PLATE_COUNT} plates · ${TOTAL_SLIPS} forger's slips · name the forger`,
};

const input = new Input({
  leftCanvas, rightCanvas,
  lensCanvas: $("lens"), stage: $("stage"),
  onGuess: (side, x, y) => guess(side, x, y),
  onKey: (key) => {
    unlockAudio();
    if (key === "h") useHint();
    else if (key === "m") toggleLens();
    else if (key === "l") cycleLensSpectrum();
    else if (key === "p" || key === "escape") togglePause();
  },
});

function sceneLabelFor(scene, index) {
  const daily = game.modeId === "daily" ? ` · Daily ${dailySeed(new Date(), SCENES.length).label}` : "";
  const chain = game.modeId === "blitz" ? ` · Chain ×${game.chainCleared}` : "";
  return `Plate ${index + 1}/${PLATE_COUNT} · ${scene.wing} — ${scene.name} · ${scene.diffs} slips · ${MODES[game.modeId].name}${daily}${chain}`;
}

function renderWingStrip() {
  const strip = $("wing-strip");
  strip.innerHTML = `<span class="strip-label">PLATES</span>` + SCENES.map((s, i) => {
    const stars = game.save.stars[s.id] || 0;
    const cls = i === game.levelIndex ? "current"
      : stars > 0 ? "cleared" : i >= game.save.unlocked ? "locked" : "";
    const mark = stars > 0 ? "★".repeat(stars) : i >= game.save.unlocked ? "🔒" : "·";
    return `<span class="wing-dot ${cls}" title="${s.name}">${i + 1} ${mark}</span>`;
  }).join("");
}

function startRound(levelIndex, { carryScore = 0, carrySeconds = null, seedOverride = null } = {}) {
  clearTimeout(game.resultTimer);
  game.levelIndex = levelIndex;
  const scene = SCENES[levelIndex];
  const mode = MODES[game.modeId];
  let seed = seedOverride;
  if (mode.daily && !seed) seed = `${dailySeed(new Date(), SCENES.length).seed}-${scene.id}`;
  if (mode.chain && game.chainCycle > 0) seed = `${scene.seed}-cycle${game.chainCycle}`;
  game.built = buildScene(scene, levelIndex, seed);
  input.signature = game.built.signature;
  input.signatureLens = game.built.forger.lens;
  game.leftList = leftProps(game.built);
  game.rightList = mutatedProps(game.built);
  game.round = new Round({ mode, scene, built: game.built, carryScore, carrySeconds });
  game.paused = false;
  game.sceneLabel = sceneLabelFor(scene, levelIndex);
  closeOverlay();
  renderWingStrip();
  updateHud(game.round, game.sceneLabel);
  draw(performance.now() / 1000);
}

function guess(side, x, y) {
  unlockAudio();
  const round = game.round;
  if (!round || round.over || game.paused || game.demo) return;
  const now = performance.now() / 1000;
  const result = round.guess(x, y, now);
  if (result === "found") {
    sfx.found(round.streak);
    showToast(round.lastFound && round.lastFound.signature
      ? `🕵 The forger's signature slip! ${round.left} left`
      : round.left === 0 ? "✦ That's the last one!"
      : `✓ Found! ${round.left} left${round.streak >= 3 ? ` · streak 🔥${round.streak}` : ""}`);
    if (round.over && round.won) onRoundWon();
  } else if (result === "miss") {
    sfx.miss();
    shakePanel(side);
    showToast(round.mode.mistakeSeconds
      ? `✗ Not there — −${round.mode.mistakeSeconds}s` : "✗ Not there — keep looking");
    if (round.over) onRoundLost();
  } else if (result === "already") {
    showToast("Already ringed ✓");
  }
  updateHud(round, game.sceneLabel);
  draw(now);
  if (input.lensOn) input.updateLens();
}

function onRoundWon() {
  const round = game.round;
  const scene = SCENES[game.levelIndex];
  sfx.win();
  if (round.mode.chain) {
    game.chainCleared++;
    const carrySeconds = round.timeLeft + round.mode.bonusSeconds;
    showToast(`⚡ Wing cleared! +${round.mode.bonusSeconds}s — chain ×${game.chainCleared}`, 1500);
    game.resultTimer = setTimeout(() => {
      let next = game.levelIndex + 1;
      if (next >= SCENES.length) { next = 0; game.chainCycle++; }
      startRound(next, { carryScore: round.score, carrySeconds });
    }, 1300);
    return;
  }
  const bonus = round.finishBonus();
  const stars = round.stars();
  if (stars > (game.save.stars[scene.id] || 0)) game.save.stars[scene.id] = stars;
  if (round.score > (game.save.best[scene.id] || 0)) game.save.best[scene.id] = round.score;
  const wasLocked = game.levelIndex + 1 >= game.save.unlocked;
  game.save.unlocked = Math.min(SCENES.length, Math.max(game.save.unlocked, game.levelIndex + 2));
  storeSave(game.save);
  if (wasLocked && game.levelIndex + 1 < SCENES.length) setTimeout(() => sfx.unlock(), 650);
  const forger = game.built.forger;
  const showWon = (accusation) => showResults({
    round, scene, bonus, chainInfo: null,
    hasNext: game.levelIndex + 1 < SCENES.length,
    onNext: () => { sfx.click(); startRound(game.levelIndex + 1); },
    onReplay: () => { sfx.click(); startRound(game.levelIndex); },
    onMap: () => openMap(),
    forger, accusation,
    onAccuse: (forgerId) => {
      const picked = FORGERS.find((f) => f.id === forgerId);
      const correct = forgerId === forger.id;
      if (correct) {
        round.score += 500;
        game.save.forgersCaught = game.save.forgersCaught || {};
        game.save.forgersCaught[forger.id] = true;
        if (round.score > (game.save.best[scene.id] || 0)) game.save.best[scene.id] = round.score;
        storeSave(game.save);
        sfx.win();
      } else sfx.miss();
      showWon({ correct, name: picked ? picked.name : forgerId });
    },
  });
  game.resultTimer = setTimeout(() => showWon(null), 950);
}

function onRoundLost() {
  const round = game.round;
  const scene = SCENES[game.levelIndex];
  sfx.lose();
  showToast("🌒 Time's up!");
  game.resultTimer = setTimeout(() => {
    showResults({
      round, scene, bonus: 0,
      chainInfo: round.mode.chain ? `chain reached ×${game.chainCleared}` : null,
      hasNext: false,
      onNext: () => {},
      onReplay: () => { sfx.click(); resetChain(); startRound(game.levelIndex); },
      onMap: () => openMap(),
    });
  }, 950);
}

function resetChain() { game.chainCleared = 0; game.chainCycle = 0; }

function useHint() {
  unlockAudio();
  const round = game.round;
  if (!round || round.over || game.paused) return;
  const diff = round.useHint(performance.now() / 1000);
  if (diff) {
    sfx.hint();
    showToast(`💡 Look inside the golden circle (${round.hintsLeft} hints left)`);
  } else {
    showToast("No hints left — trust your second look 👀");
  }
  updateHud(round, game.sceneLabel);
}

function toggleLens() {
  unlockAudio();
  const on = !input.lensOn;
  input.setLens(on);
  $("btn-lens").setAttribute("aria-pressed", String(on));
  showToast(on ? "🔍 Magnifier on — hover a picture, L cycles spectrum" : "Magnifier off");
}

function cycleLensSpectrum() {
  unlockAudio();
  const spectrum = input.cycleSpectrum();
  $("btn-lens").setAttribute("aria-pressed", "true");
  showToast(`🔍 ${spectrum.name} lens — a signature slip glints under its forger's spectrum`);
}

function togglePause() {
  const round = game.round;
  if (!round || round.over || game.demo) return;
  if (game.paused) {
    game.paused = false;
    closeOverlay();
  } else {
    game.paused = true;
    showPause({
      onResume: () => togglePause(),
      onRestart: () => { resetChain(); startRound(game.levelIndex); },
      onMap: () => { game.paused = false; openMap(); },
    });
  }
}

function openMenu() {
  clearTimeout(game.resultTimer);
  showMenu({
    save: game.save, scenes: SCENES,
    onMode: (modeId) => { sfx.click(); pickMode(modeId); },
    onMap: () => openMap(),
  });
}

function pickMode(modeId) {
  game.modeId = modeId;
  resetChain();
  if (modeId === "daily") {
    startRound(dailySeed(new Date(), SCENES.length).sceneIndex);
    showToast(`🌱 Daily Seedling · ${dailySeed(new Date(), SCENES.length).label}`);
  } else if (modeId === "blitz") {
    startRound(0);
    showToast("⚡ Blitz Chain — clear wings to bank time!");
  } else {
    openMap();
  }
}

function openMap() {
  clearTimeout(game.resultTimer);
  showMap({
    save: game.save, scenes: SCENES, mode: game.modeId,
    currentIndex: game.levelIndex,
    onPick: (i) => { sfx.click(); resetChain(); startRound(i); },
    onMode: (modeId) => { game.modeId = modeId; resetChain(); openMap(); },
    onBack: () => openMenu(),
  });
}

// ---------- toolbar ----------
$("btn-map").addEventListener("click", () => { unlockAudio(); sfx.click(); openMap(); });
$("btn-hint").addEventListener("click", useHint);
$("btn-lens").addEventListener("click", toggleLens);
$("btn-pause").addEventListener("click", () => { unlockAudio(); togglePause(); });
$("btn-restart").addEventListener("click", () => {
  unlockAudio(); sfx.click(); resetChain(); startRound(game.levelIndex);
  showToast("↺ Fresh look at this wing");
});
$("btn-sound").addEventListener("click", () => {
  const on = !soundEnabled();
  setSoundEnabled(on);
  $("btn-sound").textContent = on ? "🔊 Sound" : "🔇 Muted";
  $("btn-sound").setAttribute("aria-pressed", String(on));
  if (on) { unlockAudio(); sfx.click(); }
});

// ---------- render loop ----------
function draw(now) {
  if (!game.built) return;
  paintPanel(leftCtx, game.built, game.leftList);
  paintPanel(rightCtx, game.built, game.rightList);
  const round = game.round;
  if (round) {
    paintFoundRings(leftCtx, game.built.diffs, round.found, now);
    paintFoundRings(rightCtx, game.built.diffs, round.found, now);
    if (round.hintDiff) {
      paintHintRing(leftCtx, round.hintDiff, now);
      paintHintRing(rightCtx, round.hintDiff, now);
    }
    if (round.lastMiss) {
      paintMissMark(leftCtx, round.lastMiss, now);
      paintMissMark(rightCtx, round.lastMiss, now);
    }
  }
  if (input.reticle) {
    paintReticle(input.reticle.side === "left" ? leftCtx : rightCtx, input.reticle, now);
  }
}

let lastFrame = performance.now();
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.1, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  const round = game.round;
  if (round && !game.paused && !game.demo && !round.over) {
    round.tick(dt, now);
    if (round.mode.timed && round.timeLeft <= 10.5 && round.timeLeft > 0) {
      const sec = Math.ceil(round.timeLeft);
      if (sec !== game.lastTickSecond) { game.lastTickSecond = sec; sfx.tick(); }
    }
    if (round.over && !round.won) onRoundLost();
    updateHud(round, game.sceneLabel);
  }
  draw(now);
  requestAnimationFrame(frame);
}

// ---------- deterministic demo states for screenshots ----------
// ?shot=cover | scene2 | late | map — real game renders with a round
// pre-played to a mid-game state (rings on both panels, some still left).
function demoState(shot) {
  game.demo = true;
  const plans = {
    cover:  { level: 11, found: 6, score: 2450, streak: 4, timeLeft: 296, hints: 2 },
    scene2: { level: 23, found: 7, score: 3180, streak: 3, timeLeft: 364, hints: 3 },
    late:   { level: 31, found: 9, score: 4640, streak: 5, timeLeft: 268, hints: 1, hint: true },
  };
  if (shot === "map") {
    game.save = { unlocked: 32, stars: {}, best: {}, forgersCaught: { vera: true, casper: true, mabel: true } };
    SCENES.forEach((s, i) => {
      if (i < 24) game.save.stars[s.id] = [3, 3, 2, 3, 2, 3, 2, 1][i % 8];
      if (i < 24) game.save.best[s.id] = 900 + i * 173;
    });
    startRound(11);
    game.demo = true;
    const r = game.round;
    game.built.diffs.slice(0, 4).forEach((d) => r.found.add(d.id));
    r.score = 1450; r.streak = 4; r.timeLeft = 196; r.hintsLeft = 2;
    updateHud(r, game.sceneLabel);
    openMap();
    draw(2.4);
    return;
  }
  const plan = plans[shot] || plans.cover;
  game.save = { unlocked: plan.level + 1, stars: {}, best: {}, forgersCaught: {} };
  SCENES.forEach((s, i) => { if (i < plan.level) game.save.stars[s.id] = i % 3 === 2 ? 2 : 3; });
  startRound(plan.level);
  game.demo = true;
  const r = game.round;
  // Leave the signature slip unfound so the lens glint has a target.
  game.built.diffs.filter((d) => !d.signature).slice(0, plan.found)
    .forEach((d) => r.found.add(d.id));
  r.score = plan.score;
  r.streak = plan.streak;
  r.bestStreak = plan.streak;
  r.timeLeft = plan.timeLeft;
  r.hintsLeft = plan.hints;
  if (plan.hint) {
    r.hintDiff = game.built.diffs.find((d) => !r.found.has(d.id) && !d.signature)
      || game.built.diffs[plan.found];
    r.hintUntil = Infinity;
    input.reticle = { side: "right", x: r.hintDiff.x, y: r.hintDiff.y };
  }
  updateHud(r, game.sceneLabel);
  draw(2.4);
  if (shot === "late") placeDemoLens();
}

// Park the magnifier over the forger's signature slip, under its own
// spectrum so the glint shows, for the late screenshot.
function placeDemoLens() {
  const target = game.built.signature || game.built.diffs[7];
  input.lensSpectrum = game.built.forger.lens;
  const rect = rightCanvas.getBoundingClientRect();
  const stageRect = $("stage").getBoundingClientRect();
  input.setLens(true);
  $("btn-lens").setAttribute("aria-pressed", "true");
  input.pointer = {
    side: "right", x: target.x, y: target.y,
    clientX: Math.min(rect.left + (target.x / 600) * rect.width,
                      window.innerWidth - 124),
    clientY: Math.max(rect.top + (target.y / 450) * rect.height,
                      stageRect.top + 116),
  };
  void stageRect;
  draw(2.4);
  input.updateLens();
}

// ---------- boot ----------
const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  demoState(shot);
} else {
  startRound(0);
  openMenu();
}
requestAnimationFrame(frame);
