# Starlight Salvage

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Moustakimm/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Moustakimm/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game for the [make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

You are **Mote**, a little salvage drone with a golden net, working the night
sky over a junkyard planet. Star shards rain down — catch them in your net
before they hit the ground. Void rocks rain down too, and one crack costs a
life. Golden novas are worth five times a shard at full combo, but they fall
right where the rocks are: that is the gamble.

## How to play

- **Move:** `←` `→` or `A` / `D`, or steer with the mouse.
- **Start / restart instantly:** click, `Space`, or `R`.
- **Catch:** ember shards (+10), azure shards (+25), golden novas (+50).
- **Combo:** every catch in a row without dropping a shard raises the
  multiplier, up to x5. Dropping a shard — or taking a rock — resets it.
- **Lives:** 3 to start, up to 5; rare pink hearts repair one. A rock costs
  one life and a short grace period.
- **Waves:** every 18 catches the wave rises — shards fall faster and more
  of them are rocks. Survive, and the score keeps compounding.

## Run it

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no build step, no network requests, no assets beyond the files
here. Deterministic screenshots: `index.html?shot=start|play|end&seed=1`.

## Layout

- `game/src/config.js` — tuning: speeds, odds, points, waves
- `game/src/random.js` — seeded RNG for reproducible runs
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — generated WebAudio sounds (no audio files)
- `game/src/world.js` — simulation: falling items, waves, combo, lives
- `game/src/render.js` — canvas drawing: sky, drone, HUD, screens
- `game/src/shots.js` — deterministic screenshot driver
- `game/src/main.js` — game loop and state machine
- `main.ts` — hands the game in via the vendored make.fun library
