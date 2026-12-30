# A later world's code is fetched where it is played (2026-12-30)

Every new 3D world used to add 20 to 30 KB of code to the first download. Now it adds about half a kilobyte: the world's stage and its gang are fetched while the world before it is being played. The Garden stays in the first download.

## Sizes (`npm run build && npm run budget`, both on main `5c6b462b`, eight later worlds)

| | Before | After |
|---|---|---|
| Room under Poki's 8 MB | 245.6 KB | **377.0 KB** (131.4 KB recovered) |
| `index` | 1.96 MB | 1.92 MB |
| `backstage` | 146.9 KB | 74.2 KB |
| Later worlds' code, fetched on demand | not separate (the Office's and Stadium's painters, 29 KB, were already files of their own) | 154.3 KB in 22 files |

## How it works

Each later world is two files the browser fetches on demand:

- **The pack** (`src/scenes/carnival/worlds/<place>.pack.ts`, 3 to 4 KB): the gang, its rigs, its motion. `loadPack` (`worldPacks.ts`) adds it to the live tables (`GANG_SETS`, `CLASS_OF`, `RIG_KINDS` and the rest).
- **The stage** (`src/r3d/worlds/<place>/<place>Stage.ts`, 1 to 26 KB, plus shared pieces): how its set is built and painted. `LazyStage` in `placeStages.ts` stands in for it until its art is asked for.

| When | What is fetched | Where |
|---|---|---|
| The game opens on a later world (a returning player) | its pack and stage, behind the loading screen | `BootScene.ts`, `warm/backstageGate.ts` |
| 2.5 s into a world | the next world's pack and stage | `prefetchNext.ts` |
| 5.2 s into a world | the next world's own pictures (the pack says which) | `win/winPrefetch.ts` |
| The win moment begins | anything above that failed, again | `WinMoment.show` |
| The change of world | nothing if it is in; else the last picture stays up until it is, 6 s at most (`PACK_CAP_MS`), and only then is the paper curtain raised | `resume.ts` |

## If a file cannot be had

- **No pack:** the world opens painted, with the old pool of flying things, as its kill switches do. `packs.without` names it, so it has no stage either. A pack that arrives late waits for the next time the world is opened; it never changes a world being played.
- **No stage:** the world has its gang on the painted picture, as when any stage art fails.
- Both are asked for again the next time. Nothing throws.

## The size check

The build names a file `assets/place-<name>-<hash>.js` when everything in it belongs to later worlds (`tools/vite/placeChunks.ts`). `tools/budget-check.ts` leaves those out and prints their total. It does not trust the name alone: a `place-` file that a counted file imports outright is counted.

## Left in the first download on purpose

Creature tables, the villains' rows, lights, set-piece rows and `GROUNDED_PLACES`: a few hundred bytes a world, and the models are shared between worlds.

## Seen and not seen

Headless Chrome on a Mac, 390x844, production builds with the test links, compared with a build of `5c6b462b`:

- All nine places play their waves in 3D with no console error; over 25 s each later place threw its own gang, as in the old build.
- Garden to Kitchen, filmed in both builds: the same frames, no dark or empty frame, no gap over 34 ms. The world's name card is up in both. Funfair to Disco: longest gap 50 ms in the old build, 50 to 66 ms in the new one (two runs each), and 133 ms once in a separate new-build run.
- With the pack blocked, the stage blocked, or both: the painted place, its waves and its boss, no error. Garden to Kitchen with the Kitchen's pack blocked: the crossing takes as long and the Kitchen opens painted.
- The plain build, first launch: no later world's file is asked for until 4.3 s after the page opens, then the Kitchen's two.

Not seen: a real phone, a slow connection (the 6 s wait is only unit-tested), touch, sound, tablet and desktop shapes, and the other crossings.

## Found on the way, not changed

- **`CarnivalFx.destroy()` is never called when a world ends** (main has this too). The old world's listeners in `hitfeel/exits/Exits.ts` stay on, and in the next world some of them draw on pictures that are gone: `Cannot read properties of undefined (reading 'sys')` in `ScreenSplat.start` and `Sparks.show`. The loop guard catches it, at the cost of that frame. Seen in the unchanged build too (2 of 3 long runs into the Kitchen; 3 of 4 in the new one). The fix is probably to call it from the scene's shutdown; it is combat feel, so it was left.
- `retiredScenes-*.js` (892 KB) is the largest thing in the count that the Carnival does not play from. A first launch of the plain build did not fetch it in its first 14 s, and `main.ts` asks for it only when the launch is not a Carnival one, so it could probably be left out the same way.
