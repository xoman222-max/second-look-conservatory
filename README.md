# Second Look Conservatory

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/xoman222-max/second-look-conservatory/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/xoman222-max/second-look-conservatory/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A moonlit spot-the-difference game: **32 plates, 427 forger's slips,
8 forgers to name.** Every plate of the glasshouse conservatory is
pictured twice — and between the two looks, one of eight forgers has
slipped in their changes. Compare the two panels, click every
difference you can find, watch the golden counter fall to zero, then
name the forger before the moon moves on.

## How to play

- Click (or tap) a difference on **either** picture. A green ring marks
  each one you catch on both panels; the big pill counts how many are left.
- 9 slip tricks: vanished or appeared objects, colour swaps, size and
  position shifts, turned objects, changed patterns, renumbered labels
  and changed counts of blooms, flames and caps. Plates grow from 8
  slips to 16; 427 slips hide across the 32 plates.
- **Name the forger:** one slip per plate is a signature. Clear the
  plate, then accuse one of four suspects — Vera the Vanisher, Casper
  Chroma, Mabel Measure, Silas Shifter, Petra Pattern, Nils the
  Numberer, Tessa Turncoat or Otto Overcount — for a +500 bounty.
- **3-spectrum lens:** the magnifier cycles Moonlight, Amber and
  Violet spectra (L). A signature slip glints gold only under its
  forger's own spectrum.
- **Modes:** Classic Tour (timed, unlock plates), Relaxed Stroll
  (untimed), Blitz Chain (clear plates to bank time, endless chain)
  and Daily Seedling (a date-seeded puzzle, same for everyone all day).
- **Tools:** limited hints that circle a region, the spectrum lens,
  pause and restart. Streaks multiply your score; wrong guesses cost
  time in timed modes.
- **Keyboard:** arrow keys move the reticle (crossing an edge hops to
  the other picture), Enter/Space marks, Tab flips panels, H hint,
  M magnifier, L lens spectrum, P pause.
- Progress, stars, best scores and unmasked forgers are kept in
  `localStorage`.

Every scene is drawn procedurally on canvas from a seed — no image or
sound files, no network requests. Sound is a small WebAudio synth with
a soft glasshouse ambience.

## Run it

Serve the `game/` folder with any static file server and open it in a
browser, for example:

```sh
python3 -m http.server 8000 --directory game
# then open the local address it prints
```

To produce the hand-in bundle (copies `game/` and `screenshots/` and
writes `dossier.json`), with Node 22:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/second-look-out node main.ts
```

## Layout

- `game/index.html`, `game/style.css` — page and HUD
- `game/src/scenes-data.js` — the 32 plates, 427 slips, 8 forgers, 3 lens spectra
- `game/src/props.js` — object placement and difference mutations
- `game/src/draw-props.js` — one painter per object kind
- `game/src/render-scene.js` — backdrop, shelves, rings, hint, reticle
- `game/src/state.js` — modes, scoring, streaks, save data
- `game/src/screens.js` — menu, conservatory map, pause, results
- `game/src/input.js` — pointer, magnifier lens, keyboard reticle
- `game/src/hud.js`, `game/src/audio.js`, `game/src/main.js`
- `screenshots/` — renders of the game itself (`?shot=cover` etc.)
- `main.ts`, `vendor/makefun-game.ts` — hand-in program and kit library

MIT licensed; see `LICENSE`.
