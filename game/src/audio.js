// audio.js — tiny WebAudio synth: no sound files, everything is an
// oscillator with an envelope. A soft glasshouse ambience (slow sine
// pads + occasional droplet plinks) runs under the effects.

let ctx = null;
let master = null;
let enabled = true;
let ambienceTimer = null;

export function setSoundEnabled(on) {
  enabled = on;
  if (!on) stopAmbience();
  else if (ctx) startAmbience();
}
export function soundEnabled() { return enabled; }

function ensureContext() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  if (enabled) startAmbience();
  return ctx;
}

function tone(freq, { type = "sine", dur = 0.25, gain = 0.16, delay = 0, glideTo = null } = {}) {
  if (!enabled || !ensureContext()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  found(streak = 1) {
    const base = 660 * Math.pow(1.059, Math.min(streak - 1, 8));
    tone(base, { type: "triangle", dur: 0.22, gain: 0.2 });
    tone(base * 1.5, { type: "sine", dur: 0.34, gain: 0.16, delay: 0.07 });
    tone(base * 2, { type: "sine", dur: 0.2, gain: 0.07, delay: 0.14 });
  },
  miss() {
    tone(196, { type: "sawtooth", dur: 0.2, gain: 0.07, glideTo: 147 });
    tone(98, { type: "triangle", dur: 0.24, gain: 0.1 });
  },
  hint() {
    tone(1175, { type: "sine", dur: 0.4, gain: 0.12 });
    tone(1568, { type: "sine", dur: 0.5, gain: 0.09, delay: 0.12 });
  },
  click() { tone(880, { type: "triangle", dur: 0.07, gain: 0.08 }); },
  tick() { tone(1320, { type: "square", dur: 0.045, gain: 0.035 }); },
  win() {
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      tone(f, { type: "triangle", dur: 0.55, gain: 0.16, delay: i * 0.13 }));
    tone(262, { type: "sine", dur: 1.1, gain: 0.1, delay: 0.1 });
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) =>
      tone(f, { type: "triangle", dur: 0.5, gain: 0.13, delay: i * 0.18 }));
  },
  unlock() {
    tone(784, { type: "triangle", dur: 0.3, gain: 0.14 });
    tone(1175, { type: "triangle", dur: 0.45, gain: 0.14, delay: 0.11 });
  },
};

const PAD_CHORDS = [
  [220, 277, 330], [196, 247, 294], [174, 220, 262], [165, 208, 247],
];
function padChord(freqs) {
  if (!ctx || !enabled) return;
  for (const f of freqs) tone(f, { type: "sine", dur: 6.5, gain: 0.028 });
}
function droplet() {
  if (!ctx || !enabled) return;
  const f = 1400 + Math.random() * 900;
  tone(f, { type: "sine", dur: 0.32, gain: 0.035, glideTo: f * 0.62 });
}
export function startAmbience() {
  if (!ctx || ambienceTimer) return;
  let step = 0;
  padChord(PAD_CHORDS[0]);
  ambienceTimer = setInterval(() => {
    step++;
    if (step % 6 === 0) padChord(PAD_CHORDS[(step / 6) % PAD_CHORDS.length]);
    if (Math.random() < 0.55) droplet();
  }, 1050);
}
export function stopAmbience() {
  if (ambienceTimer) { clearInterval(ambienceTimer); ambienceTimer = null; }
}
// Browsers want a user gesture before audio; call this from any click/key.
export function unlockAudio() { if (enabled) ensureContext(); }
