[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/nusacreativenetwork/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/nusacreativenetwork/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

# Mirror Harbor — Spot the Difference

Two pictures, almost twins. **Mirror Harbor** is a spot-the-difference
hunt across six hand-painted scenes: a harbor at dawn, a lantern night
market, a pine cabin in first snow, a coral reef, then the harbor again
at dusk and the market in festival dress — same places, new light, more
and subtler differences.

Every scene is drawn procedurally in code (boats and a pier cat,
lantern strings and spice jars, a deer and a snowman, a turtle and a
treasure chest), and each difference is a designed change to one
element: a sail stripe recolours, a gull vanishes, a chest spills gold.
Finds ring in gold with a check mark on **both** panels, the HUD always
shows found dots, a big REMAIN counter, the draining clock and your
score.

Vanilla JavaScript ES modules on a 1280×720 canvas. No libraries, no
network, no image or audio files: all art is canvas drawing and all
sound (find chimes that rise with your combo, wrong-click thuds, hint
shimmers, a plucked background loop) is synthesized with WebAudio.

## How to play

1. **Pick a painting** on the title screen (later hunts unlock as you
   finish earlier ones; stars and best score persist).
2. **Click either picture** where the two disagree — or aim with the
   **arrow keys**, **Tab** to switch picture, **Enter/Space** to mark.
3. **Beat the clock**: 7–10 differences per hunt. A wrong click costs
   **five seconds** and breaks your combo; consecutive finds pay
   100 + 25 per combo step.
4. **Hints (H)** pulse a dashed ring around one unfound difference,
   for 150 points — two or three per hunt, so spend them late.
5. Finish with time to spare for a time bonus and up to **three stars**
   (no mistakes and 45+ seconds left earns all three).
6. **P** pauses, **M** mutes, **R** restarts the hunt.

## The six hunts

| # | Painting | Differences | Clock |
|---|----------|-------------|-------|
| 1 | Mirror Harbor (dawn) | 7 | 150s |
| 2 | Lantern Market | 8 | 160s |
| 3 | Pine Cabin | 8 | 160s |
| 4 | Coral Reef | 9 | 170s |
| 5 | Harbor at Dusk | 10 | 170s |
| 6 | Festival Market | 10 | 180s |

## Running it

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). It plays fully offline. `?autotest=1` runs a scripted
self-test and writes its JSON report into the page; `?shot=cover`,
`?shot=market`, `?shot=reef` and `?shot=title` stage the exact states
shown in `screenshots/`.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `game/src/main.js` — game state, HUD, markers, input, screens
- `game/src/levels.js` — the six hunts: scenes, clocks, hint counts
- `game/src/scene-harbor.js` · `scene-market.js` · `scene-cabin.js` ·
  `scene-reef.js` — one painter per scene, each with its difference list
- `game/src/draw-helpers.js` — shared canvas primitives
- `game/src/audio-synth.js` — WebAudio chimes, thuds and music loop
- `main.ts` + `vendor/makefun-game.ts` — dossier hand-in

MIT licensed. An original game: its own scenes, names, art and sounds.
