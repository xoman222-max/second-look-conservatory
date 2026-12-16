// props.js — builds one scene's worth of objects and hides its differences.
// A prop is { kind, x, y, s, color, color2, variant, label, count, flip, rot }
// where (x, y) is the centre of the object in the 600x450 panel space and
// s is its rough radius. The right-hand panel is the same prop list with
// each difference's mutation applied (see mutatedProps).

import { makeRng } from "./rng.js";
import { diffPlanFor, forgerFor } from "./scenes-data.js";

export const PANEL_W = 600;
export const PANEL_H = 450;

const PROP_COLORS = [
  "#c94f6d", "#e8845c", "#f2c14e", "#7fb069", "#4f9d8f", "#5b8e7d",
  "#6a8eae", "#8e7cc3", "#d4a0c0", "#b5654d", "#e0c184", "#7fc8c0",
];
const LABEL_WORDS = ["7", "12", "3", "9", "21", "5", "14", "8", "30", "6", "17", "4"];
const LABELABLE = new Set(["jar", "book", "bottle", "clock", "scroll", "compass"]);
const COUNTABLE = new Set(["flower", "orchid", "rose", "candle", "mushroom", "citrus", "fern"]);
const SPINNABLE = new Set(["key", "butterfly", "umbrella", "hat", "compass", "shell", "bird", "gem"]);
const PATTERNED = new Set(["pot", "vase", "teapot", "hat", "umbrella", "book", "jar", "fishbowl", "boot"]);

function makeProp(rng, kind, x, y, s) {
  return {
    kind, x, y, s,
    color: rng.pick(PROP_COLORS),
    color2: rng.pick(PROP_COLORS),
    variant: rng.int(0, 2),          // pattern style 0 plain, 1 dots, 2 stripes
    label: rng.pick(LABEL_WORDS),
    count: rng.int(3, 5),            // blooms / flames / caps
    flip: LABELABLE.has(kind) ? 1 : (rng.chance(0.5) ? -1 : 1), // never mirror a label
    rot: rng.range(-0.06, 0.06),
    seed: rng.int(1, 99999),
  };
}

// Shelf geometry shared with render-scene.js: two long shelves and the floor.
export const SHELVES = [
  { y: 222, x0: 34, x1: 566 },
  { y: 332, x0: 34, x1: 566 },
];
export const FLOOR_Y = 438;

export function buildScene(scene, levelIndex, seedOverride) {
  const rng = makeRng(seedOverride || scene.seed);
  const props = [];

  // Hanging row: lanterns and trailing plants along the top beam.
  const hangKinds = ["lantern", "fern", "lantern", "butterfly", "lantern", "fern"];
  for (let i = 0; i < 6; i++) {
    const x = 62 + i * 96 + rng.range(-10, 10);
    props.push(makeProp(rng, hangKinds[i], x, rng.range(58, 84), rng.range(21, 27)));
  }
  // Two crowded shelves.
  for (const shelf of SHELVES) {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const x = shelf.x0 + 34 + i * ((shelf.x1 - shelf.x0 - 68) / (n - 1)) + rng.range(-7, 7);
      const s = rng.range(25, 34);
      props.push(makeProp(rng, rng.pick(scene.pool), x, shelf.y - s * 0.92, s));
    }
  }
  // Floor row: bigger statement pieces.
  for (let i = 0; i < 6; i++) {
    const x = 66 + i * 94 + rng.range(-9, 9);
    const s = rng.range(34, 44);
    props.push(makeProp(rng, rng.pick(scene.pool), x, FLOOR_Y - s * 0.95, s));
  }

  const diffs = chooseDifferences(rng, props, diffPlanFor(scene, levelIndex));
  // One slip is the forger's signature: the first slip of their trick
  // kind (the plan guarantees one is planted). It glints under their
  // lens spectrum and its text is the accusation clue.
  const forger = forgerFor(levelIndex);
  const signature = diffs.find((d) => d.kind === forger.trick) || diffs[0];
  if (signature) {
    signature.signature = true;
    signature.text += " — the forger's signature slip";
  }
  return { scene, props, diffs, forger, signature };
}

function suitable(kind, prop) {
  if (kind === "relabel") return LABELABLE.has(prop.kind);
  if (kind === "recount") return COUNTABLE.has(prop.kind);
  if (kind === "spin") return SPINNABLE.has(prop.kind);
  if (kind === "pattern") return PATTERNED.has(prop.kind);
  if (kind === "shift") return prop.y > 120; // hanging things would swing oddly
  return true;
}

const KIND_TEXT = {
  vanish: (p) => `The ${p.kind} vanished`,
  appear: (p) => `A ${p.kind} appeared`,
  recolor: (p) => `The ${p.kind} changed colour`,
  resize: (p) => `The ${p.kind} changed size`,
  shift: (p) => `The ${p.kind} moved`,
  spin: (p) => `The ${p.kind} turned`,
  pattern: (p) => `The ${p.kind} pattern changed`,
  relabel: (p) => `The ${p.kind} number changed`,
  recount: (p) => `The ${p.kind} count changed`,
};

function chooseDifferences(rng, props, plan) {
  const used = new Set();
  const diffs = [];
  const order = rng.shuffle(props.map((_, i) => i));
  for (const planned of plan) {
    // If the planned trick has no suitable prop left, fall back to any
    // trick that does, so the level always hides its full count.
    const fallbacks = [planned, "vanish", "recolor", "resize", "appear", "shift", "pattern", "spin"];
    let kind = planned, chosen = -1;
    for (const candidate of fallbacks) {
      // Prefer a well-spaced, suitable prop; relax spacing if the shelf is tight.
      for (const minDist of [118, 92, 64, 0]) {
        for (const i of order) {
          if (used.has(i)) continue;
          const p = props[i];
          if (p.x < 46 || p.x > PANEL_W - 46) continue;
          if (!suitable(candidate, p)) continue;
          if (diffs.some((d) => Math.hypot(d.x - p.x, d.y - p.y) < minDist)) continue;
          chosen = i; break;
        }
        if (chosen >= 0) break;
      }
      if (chosen >= 0) { kind = candidate; break; }
    }
    if (chosen < 0) continue;
    used.add(chosen);
    const p = props[chosen];
    diffs.push({
      id: diffs.length,
      kind,
      propIndex: chosen,
      x: p.x, y: p.y,
      r: Math.max(30, p.s * 0.95),
      text: KIND_TEXT[kind](p),
      // Mutation payload, decided now so both panels stay deterministic.
      altColor: rng.pick(PROP_COLORS.filter((c) => c !== p.color)),
      altLabel: rng.pick(LABEL_WORDS.filter((w) => w !== p.label)),
      grow: rng.chance(0.5),
      shiftBy: rng.chance(0.5) ? 21 : -21,
    });
  }
  return diffs;
}

// The right panel's prop list: same objects, differences applied.
// Returns a fresh array; the originals are never touched.
export function mutatedProps(built) {
  const byIndex = new Map(built.diffs.map((d) => [d.propIndex, d]));
  const out = [];
  built.props.forEach((p, i) => {
    const d = byIndex.get(i);
    if (!d) { out.push(p); return; }
    if (d.kind === "vanish") return; // gone from the second look
    const q = { ...p };
    switch (d.kind) {
      case "recolor": q.color = d.altColor; break;
      case "resize": q.s = p.s * (d.grow ? 1.42 : 0.62); q.y = p.y + (p.s - q.s) * 0.9; break;
      case "shift": q.x = p.x + d.shiftBy; break;
      case "spin": q.rot = p.rot + 0.85; q.flip = -p.flip; break;
      case "pattern": q.variant = (p.variant + 1) % 3; break;
      case "relabel": q.label = d.altLabel; break;
      case "recount": q.count = p.count >= 5 ? p.count - 2 : p.count + 2; break;
      case "appear": break; // present here, hidden on the left (see leftProps)
    }
    out.push(q);
  });
  return out;
}

// The left panel's prop list: "appear" differences are absent here.
export function leftProps(built) {
  const hidden = new Set(
    built.diffs.filter((d) => d.kind === "appear").map((d) => d.propIndex));
  return built.props.filter((_, i) => !hidden.has(i));
}
