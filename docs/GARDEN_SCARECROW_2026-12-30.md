# The Garden's two Scarecrows (2026-12-30)

Owner: "in the very beginning of the garden world there are 2 different versions of the Scarecrow boss that flash up ... really cheap and nasty." Branch `scarecrow`. Tool: `tools/scarecrow/frames.mjs` (headless Chrome, a screenshot about every 100 ms from navigation, a log of which scarecrow pictures and which 3D bodies exist at each frame; flags `--profile phone|desk`, `--cpu N` throttle, `--glbdelay ms` holds the boss model back, `--boss ms`, `--hunt`).

## Cause

Baron Crow-Bar is drawn two ways, and nothing made the choice once:

1. **The 3D model** (`public/r3d/creatures/crow_bar.glb`, stood on the diorama stage by `Creatures3d`), which is what the 3D game means him to be: the opening gag (`OpeningActor`, a Phaser image `visitor_crow_bar_windup`), the payoff, and the boss fight all use the same key-to-model mapping (`pictures.ts`), so on a normal run they are one model.
2. **The painted sticker** (`public/sprites/visitors/crow_bar_*.webp`), which `Creatures3d._stand` still draws whenever the model is not up. Two ways to get there, both seen:
   - **Sticker first, model after.** The Phaser images exist from the scene's first frame; the stage (`DioramaHost`) and its bodies arrive later (frames 1-17 of a run show `(no cast)`; the model stands up one body every `BODY_EVERY` frames when the backstage did not make them ready). The loading screen normally covers this, but `raise3d` lifts it after `LIFT_CAP_MS` (1.5 s) and the backstage after 7 s, so on a slow phone the sticker shows and then swaps to the model.
   - **Model first, sticker after (reproduced).** On a slow device `DioramaHost._tick` gives the models up after the probe window (`graceMs` 2 s + `watchMs` 3 s) and then the whole stage. Run with the CPU slowed 20x: the opening scarecrow is the 3D model (frames 26-34 of `reports/scarecrow-before-slow-sheet-phone.jpg`), then the world drops to the flat painted backdrop and the payoff scarecrow (hurt, windup) is the 2D painted sticker (frames 79-84). Two renderings of him in the first minute.

No second model system is involved: `public/r3d/relief/crow_bar_idle.glb` is read only by `Launcher3d`, and `crow_bar_v1` is loaded only with `?bosslook=0`.

## Fix (`scarecrow` branch)

- `src/r3d/creatures/PendingBodies.ts`, `holdRules.ts`: until a creature's model has stood up, **its sticker is not drawn at all** (never sticker, then model). Held by `raise3d` the moment the scene is built (before three.js is even fetched), released when the stage takes the cast. Gives up after `PENDING_GIVE_UP_MS` (5 s), so a model that never arrives leaves the sticker as before. Applies to every creature that has a model, so every boss and villain, not just the Scarecrow. `CreatureStock.pending(id)` covers the gap after the cast exists while bodies are still standing up one by one (`Creatures3d._held`). Kill switch: `?bodyhold=0` where test links work (`bodyHoldOn`).
- `DioramaHost`: a slow device no longer gives the models up while a villain is on screen (`Creatures3d.villain`); it waits up to `DEFER_MS` (4 s), so he never changes in front of the player.
- Tests: `tests/unit/pendingBodies.test.ts`. tsc, eslint src tests, vitest pass; no file over 300 lines (Creatures3d 300, DioramaHost 299).

## Evidence

- Before, normal phone (414x896): `(no cast)` for the first ~17 frames, model from frame 18; covered by the loading screen on this fast machine, so no flash is visible there.
- Before, slow (`--cpu 20`): `reports/scarecrow-before-slow-sheet-phone.jpg`: 3D scarecrow, then the flat world with the painted scarecrow.
- After, normal: `reports/scarecrow-after-sheet-phone.jpg` (the model fades in with the world, no regression; boss fight unchanged, same model, `visitor_crow_bar_idle` in 3D).
- After, slow: the opening scarecrow still goes 3D, then the world drops to flat after he has left (deferred), and the payoff scarecrow is still the sticker.

## Not fixed, not verified

- **A slow device still shows him twice across the first minute** (3D in the opening, sticker in the payoff): the probe cannot know the device is slow until 5 s in. Options, needing the owner's choice: hold the opening gag until the probe has closed on a first-ever launch (about 5 s of no gag), or make weak devices start at the sticker tier (`deviceSays()` already exists for the first guess).
- The held-sticker path could not be shown on screen: the loading screen hides the scene whenever the model is slow in this setup, so it rests on the unit test and the logic above. Not tried on a real phone.
- Payoff and boss entrance beyond 40 s were not captured on a normal run (`--hunt` did not clear wave 1); the boss fight itself was (same model).
