# The Last Lamp of Emberwick

[![Make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Jake0832/point-and-click-game/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Jake0832/point-and-click-game/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point and click adventure, built for the [Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000) bounty on make.fun. Pure static files, playable offline in a desktop browser — no network requests, no libraries, all art hand-drawn with Canvas 2D.

## The story

Festival night in Emberwick harbour — and the great lighthouse lamp has gone dark. You are **Pip**, the apprentice lamp-keeper. The fleet comes home by the lamp's light, and dawn is not far off. Relight it.

## How to play

- **Click a hotspot** — Pip walks straight over and answers at once: talk to **Old Marlow**, open the **lighthouse door**, tend the **great lamp**. Hovering a hotspot lights its ring and shows what it does.
- **The satchel** holds two objects: a **Brass Key** and a box of **Matches**. Click one to take it in hand, then click the scene to use it. Keys are 1 and 2 on the keyboard; Tab cycles the hotspots, Enter uses one, R restarts after the win.
- **The puzzle** runs on the story, not on combining everything with everything: the door needs the key, the lamp needs oil, and fire needs oil first. Old Marlow remembers everything you have done — talk to him again after opening the door and see what changes hands.

## Play it

Open `game/index.html` from any static server (for example `node serve.ts` is not included — any static file server works, or just serve `game/`).

## Layout

- `game/index.html` — the page, one full-screen canvas
- `game/src/config.js` — stage size, palette, hotspots, items
- `game/src/world.js` — game state and the puzzle rules
- `game/src/dialogue.js` — every spoken line, and Marlow's memory
- `game/src/inventory.js` — the satchel strip
- `game/src/render.js` — all hand-drawn Canvas 2D art
- `game/src/input.js` — mouse, touch and keyboard
- `game/src/main.js` — frame loop and the `?shot=` screenshot states
- `main.ts` — the make.fun entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the game running in a browser

## License

MIT — see [LICENSE](LICENSE).
