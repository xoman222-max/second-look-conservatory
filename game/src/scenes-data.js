// scenes-data.js — the thirty-two plates of the conservatory, and
// the eight forgers who signed them.
// Each plate is pictured twice; between the two looks a forger has
// slipped in a handful of changes ("slips"). 32 plates hide 427 slips
// in total. One slip per plate is the forger's signature: it glints
// under the right lens spectrum, and naming its forger after clearing
// the plate earns a bounty. Difference kinds: vanish, appear, recolor,
// resize, shift, spin, pattern, relabel, recount (see props.js).

export const DIFF_KINDS = [
  "vanish", "recolor", "resize", "shift", "pattern",
  "relabel", "spin", "recount", "appear",
];

// The magnifier's three spectra. A forger's signature slip only
// glints under their own spectrum; cycle the lens with L.
export const LENS_SPECTRA = [
  { id: "moon", name: "Moonlight", tint: "rgba(150,180,255,0.16)", ring: "#b8c8ff" },
  { id: "amber", name: "Amber", tint: "rgba(255,176,66,0.20)", ring: "#ffc46b" },
  { id: "violet", name: "Violet", tint: "rgba(178,120,255,0.20)", ring: "#cfa6ff" },
];

// Eight forgers haunt the glasshouse. Each signs their work with one
// kind of slip and one lens spectrum; the clue is what the curator
// tells you before you accuse.
export const FORGERS = [
  { id: "vera", name: "Vera the Vanisher", trick: "vanish", lens: 0,
    clue: "Things she touches simply stop being there." },
  { id: "casper", name: "Casper Chroma", trick: "recolor", lens: 1,
    clue: "He cannot resist repainting one object per plate." },
  { id: "mabel", name: "Mabel Measure", trick: "resize", lens: 2,
    clue: "Her copies are always a little too big, or too small." },
  { id: "silas", name: "Silas Shifter", trick: "shift", lens: 0,
    clue: "Everything he forges sits one thumb-width off true." },
  { id: "petra", name: "Petra Pattern", trick: "pattern", lens: 1,
    clue: "Dots where stripes should be — that is Petra." },
  { id: "nils", name: "Nils the Numberer", trick: "relabel", lens: 2,
    clue: "He renumbers labels and hopes nobody counts." },
  { id: "tessa", name: "Tessa Turncoat", trick: "spin", lens: 0,
    clue: "Her work always faces the wrong way round." },
  { id: "otto", name: "Otto Overcount", trick: "recount", lens: 1,
    clue: "Blooms, flames, caps — Otto always adds or takes two." },
];

export function forgerFor(levelIndex) {
  return FORGERS[levelIndex % FORGERS.length];
}

// palette order: sky1 sky2 wall wall2 floor trim accent glow
function plate(id, name, wing, seed, windows, diffs, palette, pool) {
  const [sky1, sky2, wall, wall2, floor, trim, accent, glow] = palette;
  return {
    id, name, wing, seed, windows, diffs,
    seconds: diffs * 38,
    palette: { sky1, sky2, wall, wall2, floor, trim, accent, glow },
    pool,
  };
}

export const SCENES = [
  plate("fern-parlour", "The Fern Parlour", "West Wing", "fern-parlour-11", "arch", 8,
    ["#1b3a5c", "#7fb2c9", "#33523f", "#274233", "#5a4030", "#c9a45c", "#ef6f8f", "#ffd98a"],
    ["fern", "pot", "lantern", "jar", "book", "teapot", "mushroom", "candle", "flower", "bottle", "key", "butterfly"]),
  plate("orchid-loft", "Orchid Loft", "West Wing", "orchid-loft-23", "tall", 8,
    ["#2a2350", "#a58fd0", "#4a3550", "#3a2942", "#4e3628", "#e3b7d4", "#f2c14e", "#ffe6b8"],
    ["orchid", "flower", "vase", "candle", "jar", "butterfly", "gem", "book", "lantern", "pot", "bottle", "hat"]),
  plate("cartographers-nook", "Cartographer's Nook", "North Wing", "cartographer-37", "round", 9,
    ["#12283f", "#5f93b8", "#4a3d2a", "#3a2f20", "#513824", "#d8b878", "#6fc3df", "#ffd98a"],
    ["globe", "scroll", "book", "compass", "telescope", "jar", "candle", "key", "bottle", "clock", "hat", "gem"]),
  plate("rain-barrel-corner", "Rain-Barrel Corner", "North Wing", "rain-barrel-41", "arch", 9,
    ["#16324a", "#8fc3d8", "#2e4a4a", "#233b3b", "#4c3a2c", "#b8d0c0", "#f2a65a", "#ffe0a8"],
    ["umbrella", "pot", "fern", "fishbowl", "jar", "lantern", "mushroom", "boot", "flower", "bottle", "teapot", "butterfly"]),
  plate("seed-library", "The Seed Library", "East Wing", "seed-library-53", "tall", 10,
    ["#20304a", "#93b4c9", "#54432a", "#443622", "#5c4028", "#e0c184", "#7fe3b1", "#ffedb8"],
    ["jar", "book", "scroll", "bottle", "clock", "candle", "pot", "key", "gem", "lantern", "flower", "compass"]),
  plate("moth-and-lamp", "Moth & Lamp Gallery", "East Wing", "moth-lamp-67", "round", 10,
    ["#1c1f42", "#7d84c4", "#33354f", "#282a40", "#42302c", "#cbb8e8", "#ffd166", "#fff0c0"],
    ["lantern", "butterfly", "candle", "gem", "jar", "clock", "book", "vase", "flower", "key", "bottle", "hat"]),
  plate("citrus-terrace", "Citrus Terrace", "South Wing", "citrus-71", "bay", 11,
    ["#274b63", "#cfe3b8", "#5c5230", "#4a4226", "#6b4a30", "#f2d492", "#f28c4b", "#fff3c4"],
    ["citrus", "pot", "teapot", "flower", "jar", "lantern", "hat", "bottle", "butterfly", "book", "candle", "mushroom"]),
  plate("tidepool-table", "Tidepool Table", "South Wing", "tidepool-83", "bay", 11,
    ["#10344a", "#7fc8c0", "#27505a", "#1e4049", "#54402e", "#a8dcd2", "#ef8f6f", "#ffe8b8"],
    ["fishbowl", "shell", "jar", "bottle", "gem", "lantern", "flower", "compass", "candle", "pot", "key", "butterfly"]),
  plate("astronomers-attic", "Astronomer's Attic", "The Attic", "astronomer-97", "round", 12,
    ["#0e1738", "#5d6fb8", "#2c2c48", "#222238", "#3e2f28", "#b8c4f0", "#f2c14e", "#ffeec0"],
    ["telescope", "globe", "clock", "book", "candle", "gem", "scroll", "compass", "jar", "lantern", "bottle", "key"]),
  plate("winter-rosehouse", "Winter Rosehouse", "The Attic", "rosehouse-103", "arch", 12,
    ["#2c3e63", "#c4d6ea", "#4c3a44", "#3e2f38", "#503a30", "#eec9d4", "#e8507a", "#ffe9c9"],
    ["rose", "flower", "vase", "candle", "teapot", "jar", "book", "lantern", "gem", "pot", "butterfly", "hat"]),
  plate("clockwork-aviary", "Clockwork Aviary", "The Dome", "aviary-113", "tall", 12,
    ["#1d3550", "#a8c8d8", "#3d4a3a", "#303b2e", "#584330", "#d8c488", "#6fd3c9", "#ffedb5"],
    ["bird", "clock", "key", "lantern", "flower", "jar", "gem", "book", "compass", "candle", "pot", "butterfly"]),
  plate("midnight-dome", "The Midnight Dome", "The Dome", "midnight-dome-127", "bay", 13,
    ["#0a1430", "#46639e", "#26354a", "#1d2a3c", "#40342c", "#e8cf8f", "#ef6f8f", "#fff0bd"],
    ["telescope", "orchid", "lantern", "globe", "gem", "clock", "rose", "jar", "bird", "candle", "book", "butterfly", "key", "vase"]),
  plate("camellia-court", "Camellia Court", "West Wing", "camellia-131", "arch", 13,
    ["#24365e", "#a9c6de", "#4a3a4e", "#3a2d3e", "#553c30", "#e8b8c8", "#ef7d9b", "#ffe3c2"],
    ["rose", "flower", "vase", "teapot", "lantern", "jar", "book", "candle", "gem", "pot", "butterfly", "hat"]),
  plate("herbarium-hall", "Herbarium Hall", "West Wing", "herbarium-137", "tall", 13,
    ["#1a3049", "#8fb8a8", "#3d4a30", "#303b26", "#52402c", "#cfe0a8", "#a8d86f", "#fff0bd"],
    ["fern", "jar", "scroll", "book", "bottle", "mushroom", "flower", "pot", "candle", "key", "lantern", "compass"]),
  plate("compass-rose-room", "Compass Rose Room", "North Wing", "compass-rose-139", "round", 14,
    ["#142c46", "#6fa3c4", "#453a2c", "#372e22", "#4e3826", "#e3c98f", "#5fd0c9", "#ffe8b0"],
    ["compass", "globe", "scroll", "telescope", "clock", "book", "jar", "key", "bottle", "gem", "hat", "candle"]),
  plate("mushroom-grotto", "Mushroom Grotto", "North Wing", "grotto-149", "arch", 14,
    ["#16283e", "#7fae9e", "#2e4238", "#24352c", "#46342a", "#b8d8b0", "#f28c6f", "#ffe0b8"],
    ["mushroom", "fern", "lantern", "jar", "pot", "gem", "flower", "bottle", "butterfly", "candle", "key", "teapot"]),
  plate("violet-vestibule", "Violet Vestibule", "East Wing", "violet-151", "tall", 14,
    ["#2c2150", "#b09ad8", "#463258", "#382845", "#4c342c", "#d8bce8", "#b88fe8", "#ffe9c9"],
    ["orchid", "flower", "vase", "gem", "candle", "jar", "butterfly", "book", "lantern", "bottle", "hat", "rose"]),
  plate("apothecary-alcove", "Apothecary Alcove", "East Wing", "apothecary-157", "round", 14,
    ["#1e3040", "#94b8b0", "#4a4030", "#3b3326", "#58422c", "#e0cfa0", "#7fe3b1", "#ffedb8"],
    ["bottle", "jar", "book", "candle", "key", "gem", "scroll", "flower", "pot", "lantern", "compass", "mushroom"]),
  plate("pomegranate-porch", "Pomegranate Porch", "South Wing", "pomegranate-163", "bay", 15,
    ["#2e3c5e", "#d8c8a8", "#5c3a34", "#4a2e2a", "#66452e", "#f0c898", "#e8505a", "#fff0c4"],
    ["citrus", "flower", "teapot", "pot", "jar", "lantern", "hat", "bottle", "butterfly", "book", "vase", "candle"]),
  plate("shell-collectors-den", "Shell Collector's Den", "South Wing", "shell-den-167", "bay", 15,
    ["#123850", "#8fd0cc", "#2a4e52", "#214043", "#54422e", "#bce4d8", "#f2a65a", "#ffecc0"],
    ["shell", "fishbowl", "jar", "bottle", "gem", "compass", "lantern", "flower", "candle", "pot", "key", "butterfly"]),
  plate("planetarium-loft", "Planetarium Loft", "The Attic", "planetarium-173", "round", 15,
    ["#0c1636", "#6678c0", "#2e2e4e", "#24243e", "#403028", "#c0ccf2", "#ffd166", "#fff2c8"],
    ["telescope", "globe", "clock", "gem", "book", "scroll", "compass", "candle", "jar", "lantern", "key", "bottle"]),
  plate("snowdrop-stair", "Snowdrop Stair", "The Attic", "snowdrop-179", "arch", 15,
    ["#30466a", "#ccdcee", "#44504e", "#36403e", "#504034", "#e8e4c8", "#a8d8ef", "#fff3d0"],
    ["flower", "fern", "vase", "candle", "lantern", "jar", "book", "teapot", "gem", "pot", "butterfly", "hat"]),
  plate("brass-menagerie", "Brass Menagerie", "The Dome", "menagerie-181", "tall", 16,
    ["#203a54", "#b4ccda", "#44402e", "#363224", "#5c4630", "#e6d096", "#6fd3c9", "#ffedb5"],
    ["bird", "clock", "key", "compass", "lantern", "gem", "book", "jar", "flower", "candle", "pot", "butterfly"]),
  plate("glass-beehive", "The Glass Beehive", "The Dome", "beehive-191", "bay", 16,
    ["#2a4060", "#e8d8a8", "#54482a", "#443a22", "#604830", "#f2dc9e", "#f2b84b", "#fff3c4"],
    ["jar", "flower", "citrus", "lantern", "pot", "teapot", "butterfly", "book", "candle", "bottle", "gem", "hat"]),
  plate("night-blooming-gallery", "Night-Blooming Gallery", "West Wing", "night-bloom-193", "arch", 16,
    ["#181c44", "#7d84c8", "#363050", "#2b2742", "#44322c", "#cbb8e8", "#ef8fc0", "#fff0c0"],
    ["orchid", "rose", "flower", "lantern", "candle", "vase", "gem", "jar", "butterfly", "book", "bottle", "key"]),
  plate("fern-and-fossil-room", "Fern & Fossil Room", "West Wing", "fossil-197", "tall", 16,
    ["#1c344c", "#93b4ac", "#3c4636", "#30382c", "#52402e", "#d4d8a8", "#c9a45c", "#ffe9bd"],
    ["fern", "shell", "jar", "scroll", "book", "mushroom", "gem", "pot", "lantern", "candle", "compass", "key"]),
  plate("harbourmasters-study", "Harbourmaster's Study", "North Wing", "harbour-199", "round", 16,
    ["#122e4a", "#74a8c8", "#3e3a30", "#322e26", "#4e3a28", "#dcc490", "#5fb8d8", "#ffe6b0"],
    ["compass", "telescope", "globe", "clock", "scroll", "book", "lantern", "bottle", "key", "jar", "hat", "gem"]),
  plate("rain-chain-court", "Rain-Chain Court", "North Wing", "rain-chain-211", "arch", 16,
    ["#18344e", "#96c4da", "#2e4a46", "#243b38", "#4c3c2c", "#bcd8c4", "#f2a65a", "#ffe4b0"],
    ["umbrella", "boot", "fishbowl", "fern", "pot", "jar", "lantern", "flower", "teapot", "bottle", "mushroom", "butterfly"]),
  plate("ink-and-ivy-library", "Ink & Ivy Library", "East Wing", "ink-ivy-223", "tall", 16,
    ["#20304c", "#9ab4cc", "#42402e", "#353324", "#56422c", "#e0d0a0", "#7fb069", "#ffedb8"],
    ["book", "scroll", "jar", "candle", "fern", "clock", "key", "bottle", "gem", "lantern", "flower", "compass"]),
  plate("firefly-terrarium", "Firefly Terrarium", "East Wing", "firefly-227", "round", 16,
    ["#14223e", "#6f9e8e", "#2c4038", "#22332c", "#42342a", "#c8e0a8", "#ffd166", "#fff3bd"],
    ["jar", "lantern", "fern", "mushroom", "flower", "gem", "butterfly", "candle", "pot", "bottle", "key", "book"]),
  plate("fig-and-fountain-hall", "Fig & Fountain Hall", "South Wing", "fig-fountain-229", "bay", 16,
    ["#284c66", "#cfe0b8", "#4c5232", "#3e4228", "#66482e", "#f0da9e", "#8fd86f", "#fff3c4"],
    ["citrus", "fern", "teapot", "flower", "pot", "fishbowl", "jar", "lantern", "hat", "butterfly", "vase", "candle"]),
  plate("the-forgers-vault", "The Forger's Vault", "The Dome", "vault-233", "bay", 16,
    ["#0a1230", "#54649e", "#2a3048", "#20263c", "#44362c", "#ecd28f", "#ef6f8f", "#fff0bd"],
    ["telescope", "orchid", "lantern", "globe", "gem", "clock", "rose", "jar", "bird", "candle", "book", "butterfly", "key", "vase", "compass", "shell"]),
];

export const PLATE_COUNT = SCENES.length;
export const TOTAL_SLIPS = SCENES.reduce((sum, s) => sum + s.diffs, 0);

// Rotating trick order per plate so early plates teach one idea at a
// time and late plates mix everything. The forger's signature trick
// is always planted once (props.js marks it), so the accusation at
// the end of a cleared plate is always answerable from the slips.
export function diffPlanFor(scene, levelIndex) {
  const gentle = ["vanish", "recolor", "resize", "appear", "shift"];
  const plan = [];
  for (let i = 0; i < scene.diffs; i++) {
    if (levelIndex < 2 && i < gentle.length) plan.push(gentle[(i + levelIndex) % gentle.length]);
    else plan.push(DIFF_KINDS[(i * 4 + levelIndex * 2) % DIFF_KINDS.length]);
  }
  const trick = forgerFor(levelIndex).trick;
  if (!plan.includes(trick)) plan[plan.length - 1] = trick;
  return plan;
}
