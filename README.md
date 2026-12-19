[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/tungviperls-rgb/flight-game/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/tungviperls-rgb/flight-game/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

# Vale Courier: Ring Run

A complete chase-view flight game in plain canvas 2D — no libraries, no
assets, no network. You fly a little red mail plane down a river valley:
patchwork fields, a winding river and road, pine forest, farmhouses, a
windmill, a town of lit-window blocks, snow-capped ridges on both sides,
drifting clouds, birds and a hot-air balloon. Thread all **12 golden rings**,
mind your fuel, hull and the mountains, then put her down on **runway 09**
to deliver the parcel.

## How it plays

- **Steer** with arrow keys / WASD, or just move the mouse (the plane banks
  and pitches toward your pointer). Touch-drag works too.
- **Shift / Ctrl** work the throttle, **Space** (or holding the mouse) boosts
  and burns fuel fast. Too slow in a climb and she stalls — nose down!
- **P** pauses, **M** mutes, **R** restarts, **T** changes the time of day
  (golden morning, bright noon, dusk).
- Dead-centre rings score 300, a clean pass 150, and every ring tops up the
  tank a little. Clipping a ring or scraping terrain costs hull; you have
  three airframes. Landing pays out for fuel and hull remaining.
- The HUD is a real pilot's spread: compass tape with heading, altitude and
  airspeed tapes, big ALT / SPD / HDG readouts, score, ring pips, fuel and
  hull bars, plus a lit instrument cluster — attitude indicator, altimeter
  and airspeed dials — and a marker with distance to the next ring.
- Sound is synthesised live with WebAudio: engine note follows throttle and
  airspeed, wind rises with speed, and rings, misses, scrapes, landing and
  game-over each get their own chime. Nothing is sampled or loaded.

## Run it

Play in a desktop browser from the static files:

```sh
node serve.ts          # then open http://localhost:8080
```

Hand the entry in (copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22+ is all either command needs. Staged screenshot scenes are built in:
open `?shot=cover`, `?shot=title`, `?shot=city` or `?shot=landed` — each one
flies the real flight model forward under an autopilot and poses the courier
for the frame, so every screenshot is a frame the game itself produces.

## Layout

- `game/index.html` — the page (fullscreen canvas, nothing external).
- `game/src/world.js` — deterministic valley, ring course and flight model.
- `game/src/render.js` — every pixel: pseudo-3D terrain, town, rings, runway,
  the plane, HUD, gauges and a stroke font (no font files needed).
- `game/src/main.js` — input, fixed-step loop, synthesised audio.
- `game/src/shots.js` — the staged screenshot scenes.
- `main.ts` / `vendor/makefun-game.ts` — the make.fun hand-in.
- `screenshots/` — four renders of the game itself; the first is the cover.
