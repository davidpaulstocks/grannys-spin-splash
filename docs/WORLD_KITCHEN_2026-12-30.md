# The Kitchen in 3D (2026-12-30, branch `w-kitchen`)

Second place on the journey, built to the Garden's standard by data rows, so the next world is mechanical. Seen only in headless Chrome with the sound off; nothing here was played, heard or tried on a phone.

## What exists

- **Diorama stage** (`src/r3d/worlds/kitchen/`): fully procedural, no download and no Blender stage. Pictures are painted at load on a canvas (`paint/`, `kitchenArt.ts`, one 2048x1024 sheet, `kitchenSheet.data.ts`) into textures; `kitchenGeometry.ts` stands a tiled wall, lino floor, window with a morning light shaft, clock, wall units, a rail with hanging utensils, a worktop run with things on it and lying and standing floor props. Every size and place is a number in `kitchen.data.ts`. Kill switch `?kitchen=0` (`KITCHEN_3D_ON`).
- **The look**: `KITCHEN_AIR` (sun shaft from the window, mist, dapple, floaters; type `AirSpec` in `worlds/airSpec.ts`) and `KITCHEN_LIFE` (kettle steam, a mouse peeking from a hole; scenery only, never hittable). Light is the existing `stageLight('kitchen')` row.
- **Grounded motion**: `GROUNDED_PLACES` has the Kitchen; `grounded.data.ts` classes each `gang_k_*` id.
- **The gang** (`src/scenes/carnival/worlds/kitchenGang.data.ts`): ten members under Chef Chop-Chop (existing painted boss): Grumpy Pot, Rubber Chicken, Chatter Teeth, Tea Tray, Plug Imp (shooter), Robot Vacuum (carrier), Penny Pincher (thief), Sponge Knight (2 hp), Tumble Dryer (3 hp), Mop (miniboss). Loot trophy and crown, all seven wave themes, an early pool, red neckerchief marks (`gang_brow_kitchen`).
- **3D creatures**: ten Blender models `tools/r3d/models/c_<id>.py` (each under 1500 triangles, 60 KB), rows in `src/r3d/creatures/cast.kitchen.data.ts`, fetched only in the Kitchen (`worlds/creatureOwners.data.ts`). The Kitchen singer model already existed. Logged in `docs/R3D_ASSET_LOG.md`.
- **Tests**: `tests/unit/worldKitchen.test.ts` (tables, sheet fit, geometry at three sizes, gang integrity, models exist and are Kitchen-only).

## Template for the next world (one row each)

1. `src/r3d/worlds/stagePlaces.data.ts`: add the id to `STAGE_PLACES`.
2. `src/r3d/worlds/<id>/`: copy `kitchen/` (data, sheet, art, geometry, life, `<id>Stage.ts` exporting a `PlaceStage`); add one row to `PLACE_STAGES` in `worlds/placeStages.ts`.
3. `src/scenes/carnival/worlds/<id>Gang.data.ts` (a `GangSet`: members, loot, themes, early pool, shooters, colours, standIn); one row in `GANG_SETS` (`gangSets.ts`).
4. `grounded.data.ts`: add the place to `GROUNDED_PLACES` and each `gang_<x>_*` id to `CLASS_OF`.
5. Models: `tools/r3d/models/c_<id>.py` per member, `BLENDER=/opt/homebrew/bin/blender node tools/r3d/build-models.mjs c_<id> ...`; a rows file `src/r3d/creatures/cast.<world>.data.ts` spread into `CREATURES`; one `own('<world>', Object.keys(...))` line in `creatureOwners.data.ts`; log in the asset log.
6. Look at it: `node tools/r3d/look-shot.mjs "<url>" phone|tablet|desk --port <p> --tag <t>`; fix the model size test (a model must span 0.8 of its picture and be 0.25 deep).

## Not done / unverified

- Garden-only lists left alone: RAPID, ONEBOMB, MOMENT, CALM, PEEK, FIRST10/30, DEPTHFIRE, headings, cover and occluders, stills (`STILL_PLACES`), the `Ambient` cat.
- Models were checked in Blender's flat preview and by the size tests, and the stage by screenshots (see frames); nothing on a real phone. Perf on a slow device is not measured.
- No sound, no player.

## Frames and numbers

`reports/k2-phone-{a,b}.png` (414x896), `reports/k2-desk-{a,b}.png` (1280x720), `reports/k2-tablet-*` if present, Garden baseline `reports/k-base-garden-phone-a.png`. Headless Chrome, software GL: diorama 12-15 calls, 30-38k triangles, 0.3 ms median, no page errors. The Garden's bushes and trees are Garden-only (`COVER_PLACES`). Only the opening wave (Rubber Chickens) was seen; the other nine models were seen only in Blender's flat preview and have not been seen in a wave, contrast against the backdrop is unchecked for them.
