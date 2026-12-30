# The Workshop in 3D (2026-12-30, branch `w-workshop`)

Third place of the journey, built to the Garden's standard: a three.js diorama stage under Phaser, its own props, wall and floor, a gang of ten under Rivet Rex's colours, grounded motion, 3D creatures and a 3D singer. Everything drawn by our own scripts (docs/R3D_ASSET_LOG.md, "Workshop stage and creatures"). Not played by the owner; not tried on a phone or by touch; no sound.

## What exists

- **A stage kit per place** (`src/r3d/worlds/stageKit.ts`, rows in `garden.stage.ts`, `workshop.stage.ts`). The diorama was Garden-only (constants read in `stageArt`, `stageGround`, `stageProps`, `stageMesh`, `StageLayer`); it now reads `activeKit()`, selected as a side effect of `dioramaWanted(placeId)`. A kit says which art to load (model, wall atlas, floor tile, props atlas), where the sky quad samples, the floor's far edge and tile, where the props stand (tall and wide), which parts are on (painted flats, ground look, air, blades, leaves, cover, life), the clear colour, and the stills shown before the stage (null: keep the painted backdrop). The kit's id picks the light row in `light/lightRows.data.ts` (the Workshop's row already existed).
- **Workshop art** (`tools/r3d/props/`): `workshop_props.py` models fourteen props in Blender (pegboard with tools, shelf, workbench, crates, barrel, tyres, anvil, toolbox, cogs, pendant lamp, sawhorse, paint cans, ladder, window); `pack_workshop.py` packs them into `workshop_props.webp`, draws the plank wall and a seamless plank floor, and writes `src/r3d/worlds/workshopAtlas.data.ts`.
- **A gang** (`src/scenes/carnival/worlds/workshop.gang.ts`, rows in `gangRows.ts`): ten members under Rivet Rex: Plug Imp, Windup Mouse, Chatter Teeth (stampede and bouncy), Peg Crab (sneaks), Robo-Vac (carries gold), Bolt Bot (the shooter), Hairdryer Hornet (flies), Penny Pincher (thief), Sponge Knight with a colander helmet (bruiser, two hits) and the Tumble Dryer (the big one, three hits). Gang look: rust scarf, steel hex-bolt patch, the shared thick V brow (`gangArt.ts` now takes the row's colours). Cute things (rubber duck, seagull) are scenery and lessons only. Themes: stampede, bouncy, flyers, treats, thieves, knights, bigone. The gang system (`gang/*`) now reads rows by place; the Garden's row is unchanged.
- **Grounded motion**: `GROUNDED_PLACES` has the workshop and `CLASS_OF` has a class for every member (tested to match the member's motion).
- **Models** (`tools/r3d/models/c_<id>.py`, rows in `src/r3d/worlds/workshop.cast.ts`): ten creatures at 1230 to 1500 triangles and `singer_workshop` (a punk beaver with a pink guitar, 2990). `worlds/creaturePlaces.ts` makes a place's models load only on its own stage, so the Garden's stage does not fetch them. `swoopCast` lets a place with a kit use modelled singers.

## Adding the next place (what the template costs)

1. A kit file `src/r3d/worlds/<id>.stage.ts` and a row in `KITS`; props, wall and floor from a pack script like `pack_workshop.py`.
2. A gang file `src/scenes/carnival/worlds/<id>.gang.ts` and a row in `GANG_ROWS`; ids in `GROUNDED_PLACES` / `CLASS_OF`; set-piece costar and critter rows.
3. A model script per picture and a `CREATURES` row (in the place's own `*.cast.ts`), and rows in `CREATURE_PLACES`.
4. `GANG_PLACES` gets the id; a unit test like `tests/unit/workshopGang.test.ts`.

## Kill switches

`WORKSHOP_GANG_ON` (gang), the kit row itself (remove it from `KITS` and the Workshop plays the painted backdrop as before), `?diorama=0`, `?creatures3d=0` in test builds.

## Frames

`reports/ws2-phone-*.png`, `ws2-tablet-*`, `ws2-desk-*` (Workshop) beside `ws-garden0-*` (Garden). Stage runs on all three: 13 to 17 draw calls, about 22k triangles, 0.3 to 0.4 ms median, no errors. The singer and the boss show on the desk frame; the gang itself was not seen in play.

## Unverified

Touch, a real phone, sound, the owner's eye. Prop placements on the wall and floor are first guesses tuned by screenshot only; the gang's balance has not been played; frame cost on a slow phone is not measured.
