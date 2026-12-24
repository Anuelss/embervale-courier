# Embervale Courier

[![Competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![Rank](https://make.fun/badge/best-open-world-game-20261224-0000/Anuelss/embervale-courier/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![Reward](https://make.fun/badge/best-open-world-game-20261224-0000/Anuelss/embervale-courier/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An open world delivery adventure built for the make.fun bounty
"Make the best open world game". Cross one whole valley on foot or by
Moth Trike, follow the gold route on the map, and finish six linked
delivery tasks between eight named landmarks.

## The valley

- **Lantern Village** - post house, market stalls and the trike yard
- **Pinewatch Tower** - Wren watches the north road from the pine forest
- **Old Mill** - a turning water wheel and festival berry pies
- **Mirror Lake** - reed beds, a swan and still water
- **Ember Dunes** - warm sand, cactus fruit and a half buried bell arch
- **Harbor Dock** - fishing boats and crates of lamp oil
- **Sunspire Lighthouse** - a striped tower whose beam sweeps the shore
- **Frostcap Shrine** - three lantern crystals above the snow line

## How to play

Open `game/index.html` in a desktop browser, or serve the `game/` folder
with any static file server. The game makes no network requests and loads
no external files: every sound is synthesized with WebAudio and every
sprite is drawn with canvas paths at run time.

| Input | Action |
| --- | --- |
| WASD or arrow keys | Walk, drive and steer |
| Shift | Sprint (watch the stamina bar) |
| Space | Dash on foot, honk on the Moth Trike |
| E | Ride or leave the trike, talk to a villager |
| M | World map and delivery ledger |
| H | Help overlay |
| N | Sound on or off |
| Mouse click | Drop a white waypoint, or click the minimap for the full map |

## The task chain

1. Collect the sealed parcel at the Lantern Village post house.
2. Deliver it north to Wren at Pinewatch Tower.
3. Gather 5 glowing sunberries in the pine forest.
4. Take the berries to Fenwick at the Old Mill.
5. Carry lamp oil across the Ember Dunes to Sunspire Lighthouse.
6. Light all three lantern crystals at Frostcap Shrine.

The gold dotted route follows the valley roads to the star on the minimap
and the full world map. Twenty four lantern sparks hide off the road for
bonus coins, villagers have something to say, and the final score mixes
coins, sparks and delivery time.

## Project layout

- `main.ts` - Node 22 entry program: copies `game/` and `screenshots/` to
  the output folder and writes `dossier.json` with the vendored library
- `vendor/makefun-game.ts` - the kit library, copied unchanged
- `game/index.html` - the playable page
- `game/src/world.js` - landmarks, roads, tasks and deterministic scatter
- `game/src/render.js` - pre-rendered terrain and every drawn actor
- `game/src/main.js` - game loop, routing, HUD, minimap and world map
- `game/src/audio.js` - synthesized WebAudio sound kit
- `screenshots/` - four real renders of the game at 1280 by 720

Run the entry program locally with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT. See `LICENSE`.
