# sunnypatch-garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/wanglichao0315-muse/sunnypatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/wanglichao0315-muse/sunnypatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunnypatch Garden — a cozy gardening game.** Plant six crops across four
seasons, keep the soil wet with your watering can, pull the weeds, and sell
the harvest at a market whose prices move every morning. Carrots are quick,
pumpkins are the autumn prize, and planting out of season costs two extra
days — so the choice between planting now and waiting for the season is the
game. Rain waters every bed for free. Earn 300 coins before winter ends.

Play it: serve `game/` with any static server (`node serve.ts`, then open
http://localhost:8080) — keyboard and mouse, no network, no build step.

The source is split by job: `src/config.js` the crops, seasons and numbers,
`src/state.js` the rules (planting, water, growth, harvest, the market),
`src/weather.js` the forecast and the year calendar, `src/input.js` mouse
and keyboard and every clickable rectangle, `src/render.js` all the drawing
(beds, plants at every stage, the watering can in hand), `src/audio.js`
synthesized sound, `src/shots.js` the staged screenshot scenes, `src/main.js`
the conductor. `main.ts` at the root hands the game in: it copies `game/`
and `screenshots/` to the output and writes the dossier with the kit's
vendored library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=7r95c7nt&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
