# The Funfair in 3D (2026-12-30, branch `w-funfair`)

The fifth place on the journey, built to the Garden's standard and, more to the point, built as the **template for a world**: a place is now a row of data in a few tables, not a fork of the Garden's code. Nothing here has been played by the owner, on a real phone, or heard.

## What exists

- **The stage** (`?diorama=1` in test builds, like the Garden). The inside of the painted big top, as paper cut-outs on the Garden's own pipeline: the back wall is a row of canvas strips (the fence's boards, `slat_a..d`, so the board machinery is reused), the roof is the sky (stripes fanning from a point, string lights in swags), the floor is raked sand with sawdust and confetti, tent poles, hanging bunting, a lamp, a plinth, a ring on a stand, balloons, a striped ball, popcorn, tickets, streamers; far canvas panels, a popcorn cart, crates, a drum, a stool as props; **the ticket booth** and **a striped tent stall** are the cover creatures hide behind (and shake confetti, not leaves, when they are splashed). Every picture is drawn by code (`tools/r3d/worlds/fairdraw.py`, `make_funfair.py`, `make_funfair_props.py`), the glb built by `tools/r3d/models/funfair_stage.py`. Warm tent light comes from the Funfair's own rows in `src/r3d/light/lightRows.data.ts` (already there) and its air/sky/sun numbers in the Funfair row.
- **The row** (`src/r3d/worlds/funfair/funfair.data.ts`): every replacement for the Garden's constants (`ART`, `PARTS`, `SKY_BOX`, `FLOOR`, `AIR`, `FENCE`, `TALL`, `WIDE`, `WILD`, covers, props, sky bands, grade, sun, dapple, mist, floaters, screen, motion, the splash palette). `src/r3d/worlds/stageWorlds.data.ts` lists the rows; `stagePlace.ts` (`hasStage`, `setStagePlace`) and `overlay.ts` (pure, unit-tested) stand a place up on the data the stage already reads, and give the Garden's back when the Garden plays. Kill switch: `STAGE_WORLDS_ON` (a place with no row plays as the painted picture); `?diorama=0` as before.
- **The look**: the Garden's ground look (`groundOn`) applies only to the Garden; the Funfair has no grass, clouds or blades (counts of 0), warm dust motes and confetti, and the Garden's ladybird, bee, sparrows, butterflies and sleeping cat are Garden-only (`Ambient` reads the place). Splash droplets and shaken-off bits are confetti and sawdust colours.
- **Creature motion**: the Funfair is in `GROUNDED_PLACES` (walkers on the sand, fliers flying, floaters floating) and in `DEPTHFIRE_PLACES` (the depth firing). Clarity, calm, one-bomb, rapid-fire, moments and the Garden balance stay Garden-only: they are tuned numbers, not looks.
- **The gang** (`src/scenes/carnival/worlds/funfair.gang.ts`, the registry `GANG_SETS` in `gang/gang.data.ts`): Ringmaster Grimm's Crew, ten members on existing painted pictures, each in his colours (a red bow tie with a gold star, `kit: 'bowtie'`, and the thick V brow). Chatter Chomper and Windup Scamp (fodder), Rubber Rogue and Ticket Toucan (fliers), Wild Wig (sneak), Prize Pincher Teddy (carrier), Ticket Pincher (thief), Spark Plug (the one shooter), Dodgem Dasher (bruiser, two hits) and Sergeant Skittle (mini-boss, leads the big-one wave). Every wave theme has a Funfair pool; the cute things of the fair (balloons, rubber duck, candyfloss, balloon dog) are never thrown, and no singer is thrown (its own caged friend sings). Kill switch: `GANG_ON` / `?gang=0`.
- **3D bodies** for five of the ten (`c_chatter_teeth`, `c_windup_mouse`, `c_rubber_chicken`, `c_dodgem`, `c_plug_imp`, all within the 1,500-triangle creature budget, rows in `CREATURES` in `src/r3d/creatures/cast.data.ts`); the other five wear their painted sticker, as the Garden's mole and raccoon do. The singer and boss (`singer_funfair.glb`, Ringmaster Grimm's painted poses) were already there.
- **Tests**: `tests/unit/worldFunfair.test.ts` (overlay mechanism, the row's pictures/parts/props exist, the gang is ten with their own ids, a pool for every wave theme, no cute thing or singer, one shooter, one mini-boss, the filler draws only its own members, bodies exist).

## How to add the next world (the steps this one took)

1. `tools/r3d/worlds/make_<id>.py` (copy `make_funfair.py`; flats named so `PARTS` lists them in sorted order, the fence strips named `slat_*`), then `python3 tools/r3d/worlds/make_<id>.py public/r3d/diorama`.
2. `tools/r3d/models/<id>_stage.py` (copy `funfair_stage.py`, point it at `<id>_cuts.json`) and add `<id>_stage` to `ELSEWHERE` in `tools/r3d/build-models.mjs`; `node tools/r3d/build-models.mjs <id>_stage`.
3. Props and cover: `make_funfair_props.py` as the pattern (writes the boxes file for the row).
4. `src/r3d/worlds/<id>/<id>.data.ts` with the row; one line in `stageWorlds.data.ts`; the place's `LIGHT_ROWS` row already exists for the planned ones.
5. The gang: `src/scenes/carnival/worlds/<id>.gang.ts` (a `GangSet`), one line in `GANG_SETS`; ids `gang_<xx>_*`; add them to `CLASS_OF` in `grounded.data.ts`; add the place to `GROUNDED_PLACES` / `DEPTHFIRE_PLACES`.
6. Models: `tools/r3d/models/c_<picture>.py` and a `CREATURES` row keyed by the picture's id; `node tools/r3d/build-models.mjs c_<picture>`.
7. Log every asset in `docs/R3D_ASSET_LOG.md`; look at it with `node tools/r3d/worlds/world-shot.mjs <id> --spawn <ids> --boss`.

## Not done / not verified

See the bottom of this file for what was seen in frames and what was not.

### Frames seen (headless Chrome, software-free Metal, sound off; PNGs in `reports/`, untracked)

`ff2-*` and `ff3-*` (Funfair: count-in `a`, the nine gang members spawned `gang` / `gang2`, Ringmaster Grimm `boss`) at 390x844, 820x1180 and 1280x720 (`ff3` is phone and desktop after the brow tuning); `gd-phone-gang.png` is the **Garden after the change** (purple scarves, sparrows, ground look all as before). No error in any console. Stage cost: median 0.4 to 0.5 ms a frame, p95 0.7 to 0.8 ms, 60 fps, 11 to 18 thousand triangles (the Garden's: 19 thousand). Built with `npm run build && npm run budget`: 6.56 MB initial (1.44 MB headroom); the Funfair's art (`r3d/diorama/funfair_*`, five gang glbs, 0.22 MB in all) is fetched only when the Funfair plays. `tsc`, `eslint src tests` and the whole unit suite (517 files, plus the new one) pass.

### Weakest points, honestly

- The gang's brows and bow ties are placed by hand per member (`brow` / `scarf` / `markScale` in `funfair.gang.ts`); the chicken, mouse, plug and chomp were tuned by eye on one frame each, the toucan, teddy, pincher, dodgem and Sergeant Skittle were not tuned. The brow sits a little high on a 3D body because the marks are sized from the painted sticker's box.
- Five of ten members are painted stickers on the stage (no 3D body yet): Ticket Toucan, Wild Wig, Prize Pincher Teddy, Ticket Pincher, Sergeant Skittle. Their models are `tools/r3d/models/c_<picture>.py` and a `CREATURES` row each.
- The stage's flats are drawn in a clean storybook style with a mottle; they are not as hand-painted as the Garden's (cut from the owner's own painting). The stills (`STILLS`) point at the existing painted big-top pictures, so the first frame before the stage is up is the old 2D Funfair, not a capture of the 3D one; re-capture them with the Garden's still pipeline for a seamless fade.
- The balloon parade and other global set pieces (balloons, the treats) still throw hittable cute things in every place, the Funfair included; making them scenery there is a change to the set-piece tables, not done here.
- The Funfair's wave balance (star fill, counts, Garden-only first-ten and clarity features) is the global, un-tuned one; the Garden-only features were left Garden-only on purpose.
- `Ambient` for the Funfair is only drifting motes and confetti: no fair-specific life (a moth at the lamp, a bobbing balloon) was built.
- Not seen: touch on a real phone, any sound, a human play, the Funfair as a returning player reaches it (the map, the bus), LOW_POWER on a slow device (no new per-frame work was added; the fair has fewer ambient sprites than the Garden).
