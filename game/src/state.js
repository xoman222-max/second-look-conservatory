// state.js — save data (localStorage) and one round's rules:
// scoring, streaks, mistake penalties, hints, stars, mode timers.

const SAVE_KEY = "second-look-conservatory-v1";

export const MODES = {
  classic: {
    id: "classic", name: "Classic Tour", icon: "🌙",
    blurb: "One wing at a time against the moon-clock. Wrong guesses cost 8 seconds. Finish to unlock the next wing.",
    hints: 3, timed: true, mistakeSeconds: 8,
  },
  relaxed: {
    id: "relaxed", name: "Relaxed Stroll", icon: "🍵",
    blurb: "No clock, no penalties, five hints. Wander the glasshouse and look twice at everything.",
    hints: 5, timed: false, mistakeSeconds: 0,
  },
  blitz: {
    id: "blitz", name: "Blitz Chain", icon: "⚡",
    blurb: "150 seconds on the clock. Clear a plate to bank +60 seconds and roll straight into the next — how far can the chain run?",
    hints: 2, timed: true, mistakeSeconds: 5, chain: true, startSeconds: 150, bonusSeconds: 60,
  },
  daily: {
    id: "daily", name: "Daily Seedling", icon: "🌱",
    blurb: "Today's date seeds a one-off arrangement of a wing. Same puzzle for everyone, all day long.",
    hints: 3, timed: true, mistakeSeconds: 8, daily: true,
  },
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const save = JSON.parse(raw);
      if (save && typeof save === "object")
        return { unlocked: 1, stars: {}, best: {}, forgersCaught: {}, ...save };
    }
  } catch { /* private mode etc. — play unsaved */ }
  return { unlocked: 1, stars: {}, best: {}, forgersCaught: {} };
}
export function storeSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* unsaved */ }
}

export function dailySeed(date = new Date(), plateCount = 32) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  return { seed: `daily-${y}-${m}-${d}`, sceneIndex: (y * 372 + m * 31 + d) % plateCount,
           label: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` };
}

export class Round {
  constructor({ mode, scene, built, carryScore = 0, carrySeconds = null }) {
    this.mode = mode;
    this.scene = scene;
    this.built = built;
    this.found = new Set();
    this.score = carryScore;
    this.streak = 0;
    this.bestStreak = 0;
    this.mistakes = 0;
    this.hintsLeft = mode.hints;
    this.hintsUsed = 0;
    this.elapsed = 0;
    this.timeLeft = carrySeconds !== null ? carrySeconds
      : mode.chain ? mode.startSeconds
      : mode.timed ? scene.seconds
      : Infinity;
    this.timeBudget = this.timeLeft === Infinity ? scene.seconds : this.timeLeft;
    this.over = false;
    this.won = false;
    this.hintDiff = null;
    this.hintUntil = 0;
    this.lastMiss = null;
    this.lastFoundAt = -99;
  }

  get total() { return this.built.diffs.length; }
  get left() { return this.total - this.found.size; }
  get multiplier() { return Math.min(5, 1 + Math.floor(this.streak / 3)); }

  // A guess in panel coordinates. Returns "found" | "miss" | "already".
  guess(x, y, now) {
    if (this.over) return "over";
    let nearest = null, nearestDist = Infinity;
    for (const d of this.built.diffs) {
      const dist = Math.hypot(d.x - x, d.y - y);
      if (dist < nearestDist) { nearest = d; nearestDist = dist; }
    }
    if (nearest && nearestDist <= nearest.r + 12) {
      if (this.found.has(nearest.id)) return "already";
      this.found.add(nearest.id);
      this.lastFound = nearest;
      this.streak++;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.lastFoundAt = now;
      const speedBonus = this.mode.timed ? Math.round(Math.max(0, this.timeLeft) / 6) : 0;
      this.score += (100 + speedBonus) * this.multiplier;
      if (this.hintDiff && this.hintDiff.id === nearest.id) this.hintDiff = null;
      if (this.left === 0) { this.over = true; this.won = true; }
      return "found";
    }
    this.mistakes++;
    this.streak = 0;
    this.score = Math.max(0, this.score - 40);
    if (this.mode.timed) this.timeLeft = Math.max(0, this.timeLeft - this.mode.mistakeSeconds);
    this.lastMiss = { x, y, at: now };
    return "miss";
  }

  useHint(now) {
    if (this.over || this.hintsLeft <= 0) return null;
    const remaining = this.built.diffs.filter((d) => !this.found.has(d.id));
    if (!remaining.length) return null;
    this.hintsLeft--;
    this.hintsUsed++;
    this.score = Math.max(0, this.score - 60);
    // Point at the difference the player has had longest to notice.
    this.hintDiff = remaining[Math.floor(Math.random() * remaining.length)];
    this.hintUntil = now + 4.5;
    return this.hintDiff;
  }

  tick(dt, now) {
    if (this.over) return;
    this.elapsed += dt;
    if (this.mode.timed) {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.over = true;
        this.won = false;
      }
    }
    if (this.hintDiff && now > this.hintUntil) this.hintDiff = null;
    // A streak cools if nothing is found for a while.
    if (this.streak > 0 && now - this.lastFoundAt > 25) this.streak = 0;
  }

  stars() {
    if (!this.won) return 0;
    let s = 1;
    if (this.mistakes <= 3 && this.hintsUsed <= 1) s++;
    const par = this.scene.seconds * 0.55;
    if ((this.mode.timed && this.timeLeft > this.timeBudget * 0.3) ||
        (!this.mode.timed && this.elapsed < par)) s++;
    return Math.min(3, s);
  }

  finishBonus() {
    if (!this.won) return 0;
    const bonus = this.mode.timed ? Math.round(this.timeLeft) * 5 : Math.max(0, 600 - Math.round(this.elapsed) * 2);
    this.score += bonus;
    return bonus;
  }
}

export function formatClock(seconds) {
  if (!isFinite(seconds)) return "∞";
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
