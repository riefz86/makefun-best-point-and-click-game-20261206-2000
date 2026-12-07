# Ember & the Last Lantern

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000) [![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/riefz86/makefun-best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000) [![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/riefz86/makefun-best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Entry for the make.fun bounty "Best Point-and-Click Game": an original point-and-click adventure that plays offline in a desktop browser from its own static files.

## The game

Ember, apprentice keeper of the Grey Gull lighthouse, must light the great lantern before dawn — or the ships will find the rocks instead of the bay. The lamp oil is in the old chest, the flint is lost, and old Marlow, dozing by the fire, cannot remember where he put it.

- **Click to walk.** Click a person or an object and Ember walks over and uses it; the cursor always says what a click would do.
- **Talk, look, take, use.** Every hotspot answers with a line of its own, and Marlow remembers what you did for him: return his spectacles and he remembers where the flint is.
- **A puzzle from the story, not from combining everything:** oil the lamp first, then strike the flint — a spark on a dry wick dies.
- **Two scenes:** the keeper's cottage and the lamp room at the top of the stairs, ending in dawn over the bay.
- **Inventory strip** with the objects Ember carries; click an object, then click where to use it.

All art is painted in code on a canvas — no image or audio files ship with the game; the few sounds are made by the Web Audio oscillator.

## Play it

Serve `game/` with any static server and open `game/index.html`, or run `node serve.ts` and open http://localhost:8080. No network is needed and nothing is installed.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`, as the kit's starter does. The screenshots under `screenshots/` are real renders of the game's own code: the title, the cottage, the lamp room, and the dawn ending.
