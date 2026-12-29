# Garden life and hit juice (2026-12-29, branch `looklife`)

Part of `docs/GARDEN_LOOK_BRIEF_2026-12-29.md`. New code is in `src/r3d/look/life/`; the switch is `LIFE_ON` in `life.data.ts` (`?life=0` in a test-link build). Nothing here changes a rule, a hit area, a position or a number of play.

## What it adds (all on the diorama's stage, under Phaser's canvas)

- **Ambient life** (`Ambient.ts`): four butterflies (two on `LOW_POWER`) on loose figure-of-eight paths with a wing flap; a ladybird that walks the lawn edge and pauses; two sparrows on the fence that hop, fly off when a bomb bursts within 330 px and come back a few seconds later; a bee circling a flower; a sprinkler far back on the lawn with a pale rainbow (no rainbow on a slow phone); drifting dandelion seeds. Everything is behind the play plane, small (13 to 42 px seen), pale and calm, and painted once into small canvases at load (no download).
- **The world answers a splash** (`Juice.ts`): 12 to 20 droplets (6 to 8 on a slow phone) fly with gravity and land on the lawn, each landing a tiny ring and now and then a glint that lingers about a second; petals flutter outward; for a low hit a ring of water spreads on the grass and blades of grass jump. From a chain of 5 the splash is 1.55 times bigger with three times the petals.
- **A freed bandleader** (hook in `CageFinale._burst`): petals and gold sparkles burst and a warm light blooms behind the singer's leap, gliding to the middle, 2.4 s.
- One draw call for every bit (`Sparks.ts`, a points shader, never more than `IMPACT_MAX_LIVE` = 120 bits, 48 on a slow phone); three to eight small billboards.

## Hooks (shared files, one line each)

`WaterFx.burst` calls `lifeSplash(x, y, chain, size)`; `CageFinale._burst` calls `lifeFreed(x, y)`; `DioramaHost` makes, steps and destroys `Life`. The listener is `null` with the switch off.

## Already in the game, so not rebuilt

The 2D `ImpactFx` already has the bright core flash, shockwave ring and camera nudge scaled by strength; creatures already squash, stretch and recoil with decay (`CarnivalTarget.squash`); the launcher has a squash move and the bomb is stretched along its flight.

## Not done

No audio (another helper). No camera kick of its own beyond the existing nudge. The ambient things do not react to anything but a bomb burst.
