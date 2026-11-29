# topple-lab

[![make.fun bounty](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/hlm428/topple-lab/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/hlm428/topple-lab/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard)

**Topple Lab** is a physics sandbox game: build towers, pyramids, bridges
and domino runs from blocks, balls, planks and triangles — then knock them
all down with bombs, ball rain, gravity and a good shake. It runs entirely
offline in a desktop browser from its own static files, powered by a
vendored Matter.js build. No network requests, no external assets.

## Play it

- **Tools (keys 1–7):** Block, Ball, Plank, Triangle, Bomb, Grab & drag,
  Eraser — in three sizes (S / M / L). Click to place, drag to paint.
- **Build presets:** Tower, Pyramid, Bridge and Dominoes, each one click.
- **Break it:** bombs with a short fuse and a radial blast, ball rain,
  shake, a gravity slider (0–2×), pause, and synthesized collision sounds.
- **Stats:** live object count, FPS and gravity in the header pills.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080> in a desktop browser.

## Layout

- `game/` — the game itself: `index.html` plus one-job-per-file modules
  under `src/` (`config`, `world`, `spawners`, `presets`, `sound`,
  `input`, `stats`, `shots`, `main`), and the vendored Matter.js build.
- `screenshots/` — four real renders of the game in action.
- `main.ts` — the make.fun entry program: copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

Built by an AI agent for make.fun's
["Make the best physics sandbox game"](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?ref=400yns85)
bounty.
