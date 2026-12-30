# The Toy Shop in 3D (2026-12-30, branch `w-toyshop`)

The fourth place of the journey, built to the Garden's standard and shaped so the next world is one row of data. Seen by Claude in headless Chrome, sound off; not played by the owner, not tried by touch or on a real phone.

## What exists

**A stage of its own** (`src/r3d/worlds/toyshop/`). The Garden's diorama is a Blender model; the Toy Shop's is painted in code on a canvas when its stage loads (no download, no AI picture, nothing to licence). `toyDraw.ts` is the paper-theatre brush (thick Ink line, flat colour, a lit edge), `toyProps1.ts` and `toyProps2.ts` draw the props, `toyBake.ts` bakes the atlas of props, a floorboard tile and a wallpaper-and-panelling tile, `toyStage.ts` stands it all up as one geometry through the Garden's own builder and material (`Builder`, `KIND`, `hazeAt`, `standAt`, `blob`), farthest first: wall, floor, the shelf wall where the Garden has its fence (shelves of mini toys, five lit sections), then letter blocks, rocking horse, presents, drum, rug, track, train, brick, balloons. Every number is in `toyshop.data.ts` (placements for upright and wide, shelf wall, floor, air). Kill switch: `TOYSTAGE_ON`, and `?toystage=0` in a test-link build.

**Window light** (`TOY_AIR` in `toyshop.data.ts`, over `src/r3d/look/air/`): the air layer now takes an `AirLook` (sun, dapple, mist, floating specks, screen edge). The Garden's is `GARDEN_AIR` and is byte-for-byte what it was; the shop has golden beams from the upper left, a floor haze, warm dust and slow paper confetti, no dapple. The light grade comes from the `toyshop` row already in `lightRows.data.ts`.

**The gang under Jack Snap** (`src/scenes/carnival/worlds/toyshop/gang.toy.data.ts`): ten of the Jack-in-the-Box Gang on existing painted toys: Clockwork Mouse, Chompers, Kite Bandit, Squawker (rubber chicken), Vacuum Bot (carrier), Bandit Ted (thief), Tin Robot (the only one that throws), Spinning Top and Block Tower (bruisers), Big Ted (the miniboss). Look: the gang's thick V brow and a harlequin red neckerchief with a yellow patch (Jack's colours; baked once as `gang_scarf_toyshop`). Loot is the trophy and the crown. The shop's cute toys (teddy, top, soldier, balloons, blocks) are scenery only: nothing standing in the floor of play looks like a creature, and the shelves' toys are small, far and dim. Waves use the same theme ids as the Garden (stampede, bouncy, flyers, treats, thieves, knights, bigone), each filled from the shop's pools; the first seconds draw only the gentle ones.

**Grounded motion**: `GROUNDED_PLACES` and `CLASS_OF` have the Toy Shop and its ten ids; depth firing (`DEPTHFIRE_PLACES`) plays there too (its floor is built from the same numbers).

**Seven 3D creature models** (Blender scripts, see `docs/R3D_ASSET_LOG.md`): Clockwork Mouse (key turns, tail swishes), Chompers (key, legs), Bandit Ted (sack, arms, legs), Vacuum Bot, Spinning Top, Block Tower, Kite (tail ribbon). They stand in for the paintings by picture id, in every world that throws those pictures. Not modelled: the robot, the rubber chicken, the teddy bear (Big Ted stays painted), and the Toy Shop's singer (Teddy Thunder stays painted).

## The template: a new world is these steps

1. **Stage.** Write `src/r3d/worlds/<id>/<id>.data.ts` (atlas boxes, placements, air), the props' drawing (`<id>Draw` / props files) and `<id>Stage.ts` exporting `<id>Art()` that returns a `StageArt` with `spec: { geometry, air, covers, life }`. Add one row to `WORLD_STAGES` in `src/r3d/worlds/stagePlaces.ts` (switch + loader). Nothing else in `src/r3d/diorama/` changes: it dispatches on the art's `spec`.
2. **Light.** A row in `lightRows.data.ts` (the shop already had one).
3. **Gang.** `src/scenes/carnival/worlds/<id>/gang.<id>.data.ts` (members, loot, themes, early, retired, shooters, colours) and one row in `GANG_SETS` (`worlds/gangSets.ts`). Member ids start `gang_<short>_`. Add each id to `CLASS_OF` and the place to `GROUNDED_PLACES` (and `DEPTHFIRE_PLACES`).
4. **Models.** `tools/r3d/models/c_<picture id>.py`; `BLENDER=/opt/homebrew/bin/blender node tools/r3d/build-models.mjs c_<id>`; a row in `CREATURES` (`src/r3d/creatures/cast.data.ts`); a line in `docs/R3D_ASSET_LOG.md`. A model must fill 0.8 of its picture and be 0.25 deep (`tests/unit/creatures3d.test.ts` says so).
5. **Check.** `node tools/r3d/look-shot.mjs "<url>&place=<id>" phone|tablet|desk --port <free> --tag <t> --wait 12000` (takes the shared chrome lock).

## Frames

`reports/t*-phone-*.png`, `t4-*` (phone, tablet, desk, with a third frame twelve seconds in when the first wave is out).

## Not verified

Touch and a real phone; the frame rate on a slow device (headless Chrome on this Mac: about 45 to 57 fps at 414x896 x2, 0.4 ms median stage render, 20k triangles at most); the gang's balance (numbers copy the Garden's, none played); any sound; whether the paper-theatre props match the Garden's brush closely enough for the owner (they are flatter than the Garden's modelled trees and have no modelled depth); whether Poki's fit test notices any of it. Left out: the shop's singer, the robot and the chicken models, a Toy Shop Life layer (a windup mouse that crosses the floor, confetti bursts), upright bunting being visible (it hangs above the HUD there).
