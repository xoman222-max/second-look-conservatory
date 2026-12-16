// scenes-data.js — the twelve wings of the conservatory.
// Each entry: palette, window shape, the prop pool that fills its shelves,
// how many differences hide there, and which kinds of trick they use.
// Difference kinds: vanish, appear, recolor, resize, shift, spin,
// pattern, relabel, recount. (See props.js for how each is applied.)

export const DIFF_KINDS = [
  "vanish", "recolor", "resize", "shift", "pattern",
  "relabel", "spin", "recount", "appear",
];

export const SCENES = [
  {
    id: "fern-parlour", name: "The Fern Parlour", wing: "West Wing",
    seed: "fern-parlour-11", windows: "arch", diffs: 5, seconds: 240,
    palette: { sky1: "#1b3a5c", sky2: "#7fb2c9", wall: "#33523f", wall2: "#274233",
               floor: "#5a4030", trim: "#c9a45c", accent: "#ef6f8f", glow: "#ffd98a" },
    pool: ["fern", "pot", "lantern", "jar", "book", "teapot", "mushroom", "candle",
           "flower", "bottle", "key", "butterfly"],
  },
  {
    id: "orchid-loft", name: "Orchid Loft", wing: "West Wing",
    seed: "orchid-loft-23", windows: "tall", diffs: 5, seconds: 240,
    palette: { sky1: "#2a2350", sky2: "#a58fd0", wall: "#4a3550", wall2: "#3a2942",
               floor: "#4e3628", trim: "#e3b7d4", accent: "#f2c14e", glow: "#ffe6b8" },
    pool: ["orchid", "flower", "vase", "candle", "jar", "butterfly", "gem", "book",
           "lantern", "pot", "bottle", "hat"],
  },
  {
    id: "cartographers-nook", name: "Cartographer's Nook", wing: "North Wing",
    seed: "cartographer-37", windows: "round", diffs: 6, seconds: 260,
    palette: { sky1: "#12283f", sky2: "#5f93b8", wall: "#4a3d2a", wall2: "#3a2f20",
               floor: "#513824", trim: "#d8b878", accent: "#6fc3df", glow: "#ffd98a" },
    pool: ["globe", "scroll", "book", "compass", "telescope", "jar", "candle", "key",
           "bottle", "clock", "hat", "gem"],
  },
  {
    id: "rain-barrel-corner", name: "Rain-Barrel Corner", wing: "North Wing",
    seed: "rain-barrel-41", windows: "arch", diffs: 6, seconds: 260,
    palette: { sky1: "#16324a", sky2: "#8fc3d8", wall: "#2e4a4a", wall2: "#233b3b",
               floor: "#4c3a2c", trim: "#b8d0c0", accent: "#f2a65a", glow: "#ffe0a8" },
    pool: ["umbrella", "pot", "fern", "fishbowl", "jar", "lantern", "mushroom", "boot",
           "flower", "bottle", "teapot", "butterfly"],
  },
  {
    id: "seed-library", name: "The Seed Library", wing: "East Wing",
    seed: "seed-library-53", windows: "tall", diffs: 7, seconds: 280,
    palette: { sky1: "#20304a", sky2: "#93b4c9", wall: "#54432a", wall2: "#443622",
               floor: "#5c4028", trim: "#e0c184", accent: "#7fe3b1", glow: "#ffedb8" },
    pool: ["jar", "book", "scroll", "bottle", "clock", "candle", "pot", "key",
           "gem", "lantern", "flower", "compass"],
  },
  {
    id: "moth-and-lamp", name: "Moth & Lamp Gallery", wing: "East Wing",
    seed: "moth-lamp-67", windows: "round", diffs: 7, seconds: 280,
    palette: { sky1: "#1c1f42", sky2: "#7d84c4", wall: "#33354f", wall2: "#282a40",
               floor: "#42302c", trim: "#cbb8e8", accent: "#ffd166", glow: "#fff0c0" },
    pool: ["lantern", "butterfly", "candle", "gem", "jar", "clock", "book", "vase",
           "flower", "key", "bottle", "hat"],
  },
  {
    id: "citrus-terrace", name: "Citrus Terrace", wing: "South Wing",
    seed: "citrus-71", windows: "bay", diffs: 8, seconds: 300,
    palette: { sky1: "#274b63", sky2: "#cfe3b8", wall: "#5c5230", wall2: "#4a4226",
               floor: "#6b4a30", trim: "#f2d492", accent: "#f28c4b", glow: "#fff3c4" },
    pool: ["citrus", "pot", "teapot", "flower", "jar", "lantern", "hat", "bottle",
           "butterfly", "book", "candle", "mushroom"],
  },
  {
    id: "tidepool-table", name: "Tidepool Table", wing: "South Wing",
    seed: "tidepool-83", windows: "bay", diffs: 8, seconds: 300,
    palette: { sky1: "#10344a", sky2: "#7fc8c0", wall: "#27505a", wall2: "#1e4049",
               floor: "#54402e", trim: "#a8dcd2", accent: "#ef8f6f", glow: "#ffe8b8" },
    pool: ["fishbowl", "shell", "jar", "bottle", "gem", "lantern", "flower", "compass",
           "candle", "pot", "key", "butterfly"],
  },
  {
    id: "astronomers-attic", name: "Astronomer's Attic", wing: "The Attic",
    seed: "astronomer-97", windows: "round", diffs: 9, seconds: 320,
    palette: { sky1: "#0e1738", sky2: "#5d6fb8", wall: "#2c2c48", wall2: "#222238",
               floor: "#3e2f28", trim: "#b8c4f0", accent: "#f2c14e", glow: "#ffeec0" },
    pool: ["telescope", "globe", "clock", "book", "candle", "gem", "scroll", "compass",
           "jar", "lantern", "bottle", "key"],
  },
  {
    id: "winter-rosehouse", name: "Winter Rosehouse", wing: "The Attic",
    seed: "rosehouse-103", windows: "arch", diffs: 10, seconds: 340,
    palette: { sky1: "#2c3e63", sky2: "#c4d6ea", wall: "#4c3a44", wall2: "#3e2f38",
               floor: "#503a30", trim: "#eec9d4", accent: "#e8507a", glow: "#ffe9c9" },
    pool: ["rose", "flower", "vase", "candle", "teapot", "jar", "book", "lantern",
           "gem", "pot", "butterfly", "hat"],
  },
  {
    id: "clockwork-aviary", name: "Clockwork Aviary", wing: "The Dome",
    seed: "aviary-113", windows: "tall", diffs: 11, seconds: 360,
    palette: { sky1: "#1d3550", sky2: "#a8c8d8", wall: "#3d4a3a", wall2: "#303b2e",
               floor: "#584330", trim: "#d8c488", accent: "#6fd3c9", glow: "#ffedb5" },
    pool: ["bird", "clock", "key", "lantern", "flower", "jar", "gem", "book",
           "compass", "candle", "pot", "butterfly"],
  },
  {
    id: "midnight-dome", name: "The Midnight Dome", wing: "The Dome",
    seed: "midnight-dome-127", windows: "bay", diffs: 12, seconds: 390,
    palette: { sky1: "#0a1430", sky2: "#46639e", wall: "#26354a", wall2: "#1d2a3c",
               floor: "#40342c", trim: "#e8cf8f", accent: "#ef6f8f", glow: "#fff0bd" },
    pool: ["telescope", "orchid", "lantern", "globe", "gem", "clock", "rose", "jar",
           "bird", "candle", "book", "butterfly", "key", "vase"],
  },
];

// Rotating trick order per level so early levels teach one idea at a time
// and late levels mix everything. Length always equals scene.diffs.
export function diffPlanFor(scene, levelIndex) {
  const gentle = ["vanish", "recolor", "resize", "appear", "shift"];
  const plan = [];
  for (let i = 0; i < scene.diffs; i++) {
    if (levelIndex < 2 && i < gentle.length) plan.push(gentle[(i + levelIndex) % gentle.length]);
    else plan.push(DIFF_KINDS[(i * 4 + levelIndex * 2) % DIFF_KINDS.length]);
  }
  return plan;
}
