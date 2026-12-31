# One template for a world (2026-12-30)

Four worlds were built in parallel (Kitchen, Workshop, Toy Shop, Funfair) and merged on branch `worlds4` onto **one** mechanism. A world is now one row per table. Garden behaviour is unchanged (the Garden is a row too, with no kill switch).

## The tables (one row each)

| Table | File | Row means |
|---|---|---|
| `STAGE_SWITCH` | `src/r3d/worlds/stagePlaces.data.ts` | the place has a 3D stage; the value is its `?param=0` kill switch, written out as a literal (null for the Garden) |
| `FETCH` (makes `PLACE_STAGES`) | `src/r3d/worlds/placeStages.ts` | one `import()` line: where the place's stage is. The stage itself, in `<place>/<place>Stage.ts`, is a `PlaceStage { id, art(), geometry(stage, full, art), air, life?, enter? }`: what the stage is made of |
| `PACKS` | `src/scenes/carnival/worlds/packLoaders.ts` | one `import()` line: where the place's pack is (`<place>.pack.ts`: its `GangSet`, its rigs, who shuffles sideways). It fills `GANG_SETS`, `CLASS_OF` and the rig tables when it arrives. `GangSet { members, loot, themes, early, shooters, colours, standIn, retired? }`: the place's gang and its marks (`colours.kit` 'scarf' or 'bowtie') |
| `GROUNDED_PLACES` | `src/scenes/carnival/grounded/grounded.data.ts` | the place's gang walks the lawn (each member's `motion` in its gang file says how: ground, mixed, fly, hover; no `CLASS_OF` row to write) |
| `DEPTHFIRE_PLACES` | `src/scenes/carnival/depthfire/depthfire.data.ts` | water flies into depth there (the stage's floor must match) |
| `CREATURES` | `src/r3d/creatures/cast.<place>.data.ts`, joined in `cast.data.ts` | the place's own 3D models (rig numbers) |
| `CREATURE_OWNER` | `src/r3d/worlds/creatureOwners.data.ts` | which places load which model (a list: a model may be shared) |
| `PIECE_ROWS` | `src/scenes/carnival/setpiece/setPieces.data.ts` | star, costar, critter of the place |
| stage light rows | `src/r3d/light/lightRows.data.ts` | the place's light, from a file of its own (`<place>.light.data.ts`: a light, nothing else) |

Files for a place live in `src/r3d/worlds/<place>/` (data, stage) and `src/scenes/carnival/worlds/<place>.gang.ts` (or `<place>/gang.<place>.data.ts`). Gang member ids start `gang_` (the attach filter reads the prefix) and carry a place tag (`gang_k_`, `gang_toy_`, `gang_wk_`, `gang_ff_`).

## Two kinds of stage, one table

- **Own geometry** (Kitchen, Toy Shop, Workshop): `geometry()` builds the room from `sky()` and `lawn()` (`diorama/stageGround.ts`, parametrised: wall box, floor distance and tile) and a prop set (`worlds/propSet.ts`: `PropSetData`, `standing`, `drawSet`). Art is a painted or baked atlas (`art()`).
- **Garden pipeline with an overlay** (Funfair): a Blender stage glb of flats built through the Garden's own board machinery, with the Garden's constants swapped for the place's (`worlds/overlay.ts`, `stagePlace.ts`, row in `stageWorlds.data.ts`). Its `PlaceStage.enter()` stands the overlay up; `enterPlace(place)` (called by `DioramaHost` and `backstage`) does it before anything is asked, and gives the Garden's numbers back for any other place. Use this kind only when the world is a glb of flats like the Garden.

## Lazy code (a world must not grow the first download)

A world's code is fetched where it is played (docs/LAZY_WORLDS_2026-12-30.md). Three rules:

1. **Two `import()` lines, and nothing else, lead to a world's files**: `FETCH` in `placeStages.ts` for its stage, `PACKS` in `packLoaders.ts` for its pack. No other file outside the world may import from `src/r3d/worlds/<place>/`, `<place>.gang.ts`, `<place>.pack.ts` or `rigs.<place>.data.ts`. Allowed: `import type`, and the light file.
2. **A switch's name is a literal in `STAGE_SWITCH`**, never a constant exported by the world (one imported constant brings its whole file into the first download).
3. The small rows left in shared tables (`CREATURES`, `CREATURE_OWNER`, `PIECE_ROWS`, the villain's `bossB` row, `GROUNDED_PLACES`, the light) are a few hundred bytes together. Keep them that small.

`tests/unit/lazyWorlds.test.ts` fails, naming the file, if rule 1 is broken or a line is missing; `npm run budget` prints the later worlds' code on its own line and does not count it. In unit tests every pack is already in (`tests/setup/allPacks.ts`).

A world written to the older pattern (rows spread into `gangSets.ts`, `rigArt.data.ts`, `rigged.data.ts`, `grounded.data.ts`) is converted by moving those rows into its `<place>.pack.ts`; `office.pack.ts` is the example.

## Steps for the next world

1. Row in `STAGE_SWITCH` (the switch's name written out).
2. `<place>Stage.ts` and its line in `FETCH`: art, geometry, `AirSpec` (copy `TOY_AIR` or `WORKSHOP_AIR`; `DAPPLE: null` for indoors).
3. `<place>.gang.ts`, `<place>.pack.ts` and its line in `PACKS`. The `GangSet`: ten members (each with its `motion`), the loot (`trophy`, `crown`), themes, early, shooters, colours, `standIn`, `retired` (the cute things that are scenery there).
4. `GROUNDED_PLACES`; `DEPTHFIRE_PLACES` if it has depth floors.
5. Models: `tools/r3d/models/c_<picture-id>.py`, then `BLENDER=/opt/homebrew/bin/blender node tools/r3d/build-models.mjs c_<id>`; a `CREATURES` row (limbs only for parts that exist as pieces: the test checks) and a `CREATURE_OWNER` entry. **One model per picture id**: a picture shared by several worlds (chatter_teeth, plug_imp, robot_vacuum, windup_mouse, penny_pincher, sponge_knight, tumble_dryer, rubber_chicken) has one model, the first world's wins (windup_mouse is the Toy Shop's); the others list the id in their `CREATURE_OWNER` row.
6. Set-piece row in `PIECE_ROWS`; a gang place other than the Garden never gets the balloon parade (`momentIn` gives it the Gong); the idle lure's guests and the between-waves flock are that gang's fodder and loot there (`lureGuestsFor`, `flockDefFor`).
7. Log the assets in `docs/R3D_ASSET_LOG.md`.
8. Checks: `tsc`, `eslint src tests`, `vitest run` (`worldHittables.test.ts` fails if a wave can throw a non-gang non-loot id), no src file over 300 lines, `npm run build && npm run budget` (world art loads on demand).
9. Hittables: `node tools/r3d/worlds/hittable-log.mjs <place> --nolock --secs 40` lists every id that stood on the field in a real run (all four worlds: only their gang, trophy/crown loot and their `sp_<place>_star`).
10. Frames: `node tools/r3d/worlds/world-shot.mjs <place> --tag <t> --profiles phone,tablet,desk --spawn <ids> [--boss]` (needs `npx vite --port 5472`; waits for `.claude/chrome.lock`).

## Kill switches (test-link builds: `?name=0`)

`diorama`, `creatures3d`, `gang` (every gang), `grounded`, `cast2` (Garden's second cast pass), `stage3d` (Garden stage extras), `kitchen`, `workshop`, `toystage`, `officestage`, `stageworlds` (the Funfair overlay), `bowlingstage`, `discostage`, `stadiumstage`, `carstage`, `trainstage`, `saloonstage`, `dinostage`, `desertstage`, `junglestage`, `cricketstage`, `beachstage`, `seastage`, `speedboatstage`, `castlestage`, `shipstage`, `spacestage`. Each world's switch only takes that world's 3D stage away; it then plays as the painted picture.
`diorama`, `creatures3d`, `gang` (every gang), `grounded`, `cast2` (Garden's second cast pass), `stage3d` (Garden stage extras), `kitchen`, `workshop`, `toystage`, `officestage`, `stageworlds` (the Funfair overlay), `bowlingstage`, `discostage`, `stadiumstage`, `carstage`, `trainstage`, `saloonstage`, `dinostage`, `desertstage`, `junglestage`, `cricketstage`, `beachstage`, `seastage`, `speedboatstage`, `castlestage`, `shipstage`, `mountainsstage`. Each world's switch only takes that world's 3D stage away; it then plays as the painted picture.

## Not changed on purpose

Cast2's spawn guard and gang marks stay **Garden-only** (`cast2For` returns false for any other place); no Garden mapping is applied to other worlds.

## Unverified

- Frames of the four worlds at 390x844 with spawned gang members were taken (`reports/w4*-phone-*.png`; Chrome ran with `--nolock` because another lane held the lock for over an hour). Gang members in the Toy Shop show their marks over bodies that were not always visible in the frame.
- The Toy Shop's bunting is still not visible upright (it hangs above the view; lowering `lift` to 2.6 did not bring it in, so the numbers were left alone).
- The pinata and zeppelin big moments still appear in gang worlds (one big set piece each); only the balloon parade was swapped.
- No frame-rate measure of any world on a phone; no touch play; no sound.
- Funfair's overlay is a different kind of stage; the others' stages were checked by their own branches only.
- Same-picture models in the Workshop and Funfair use the Kitchen's or Toy Shop's rig, so their limbs may not match the other worlds' look.
