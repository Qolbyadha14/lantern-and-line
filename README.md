# Lantern & Line — The Duskwater Ledger

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/qolbyadha14/lantern-and-line/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/qolbyadha14/lantern-and-line/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Entry for [make.fun](https://make.fun/c/best-fishing-game-20261213-1200) —
"Make the best fishing game".

One boat, three waters, a day that must pay. Cast from a lantern-lit boat
at dusk, read the bobber, strike on the bite, then fight the fish home:
hold to reel, ease off when it surges, lean with its run or watch the
line tension climb into the red and snap. Every catch is counted in the
day's ledger with its weight and worth; beat the daily target, spend the
coins at the chandlery on rods, lines and lures that genuinely change
the cast and the fight, and fill a twelve-species logbook — from Copper
Minnow to Old Lanternjaw, who only stirs in deep water after dark.

Spot, hour and weather all decide what bites: Reedmere Shallows for
quick bright fish, Lantern Deep for slow heavy money, Gullrock Channel
for strong fish in fast water. Rain wakes them, mist hides the rare ones.

## Play

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No network requests, no build step, no dependencies — every
sound is synthesised WebAudio and every fish is drawn in canvas paths.

- Hold **SPACE** or mouse to charge the cast, release to throw
- Strike with SPACE / click the instant the bobber plunges
- Hold to reel; release during a **SURGE**; lean **◀ ▶** with the fish
- **1–3** change fishing spot · **B** chandlery shop · **L** logbook · **M** mute

## Layout

- `game/src/config.js` — species, spots, weather, gear tables
- `game/src/world.js` — the harbour simulation (pure logic, testable)
- `game/src/render.js` — all canvas art: sky, water, boat, fish, ledger
- `game/src/main.js` — input and the frame loop
- `game/src/audio.js` — synthesised harbour sounds
- `game/src/shots.js` — deterministic staged screenshot states
- `main.ts` — hands in `game/`, `screenshots/` and `dossier.json`
- `vendor/makefun-game.ts` — the kit library, unchanged

MIT licensed. All names, art and sounds are original to this game.
