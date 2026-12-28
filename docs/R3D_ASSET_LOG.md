# R3D asset log

Route R (relief): tool is our script `tools/r3d/relief-build.mjs`; source is the owner's painting. No AI service, no network. Geometry only: the game reuses the painting as the texture.

| asset         | kind     | source file                                       | script version  | triangles | bytes |
| ------------- | -------- | ------------------------------------------------- | --------------- | --------- | ----- |
| shark_soaker  | launcher | `public/sprites/rig/launchers/shark_soaker.webp`  | relief-build v1 | 792       | 14276 |
| squirter      | launcher | `public/sprites/rig/launchers/squirter.webp`      | relief-build v1 | 810       | 14184 |
| slime_slinger | launcher | `public/sprites/rig/launchers/slime_slinger.webp` | relief-build v1 | 798       | 14060 |
| crow_bar_idle | villain  | `public/sprites/visitors/crow_bar_idle.webp`      | relief-build v1 | 812       | 11992 |
| dust_bunny    | creature | `public/sprites/visitors/dust_bunny.webp`         | relief-build v1 | 790       | 12144 |
| plug_imp      | creature | `public/sprites/visitors/plug_imp.webp`           | relief-build v1 | 809       | 11848 |
| mime_pigeon   | creature | `public/sprites/visitors/mime_pigeon.webp`        | relief-build v1 | 913       | 13148 |
| mop           | creature | `public/sprites/visitors/mop.webp`                | relief-build v1 | 798       | 11852 |

Route P (procedural): each launcher is drawn by our own Blender script, `tools/r3d/models/<id>.py` (Blender 5.2.2 LTS), and packed by `node tools/r3d/build-models.mjs`. No AI service, no network, no bought or downloaded part. Licence: ours. Modelled by eye on the owner's painting `public/sprites/launchers/rig/<id>_a.webp`. No textures: vertex colours only. "Outlined" is how many of the triangles are drawn a second time for the Ink line.

| asset                | kind     | archetype | source file                                | script version | triangles | outlined | bytes | sha256 (first 16) |
| -------------------- | -------- | --------- | ------------------------------------------ | -------------- | --------- | -------- | ----- | ----------------- |
| bubble_blitz         | launcher | rapid     | `tools/r3d/models/bubble_blitz.py`         | v1             | 3792      | 2600     | 34496 | a04733fba436d89e  |
| hydro_blaster        | launcher | wide      | `tools/r3d/models/hydro_blaster.py`        | v1             | 3472      | 2888     | 30844 | aaff6729b1dcd129  |
| paper_plane_launcher | launcher | piercer   | `tools/r3d/models/paper_plane_launcher.py` | v1             | 1268      | 1008     | 20660 | 23b84fe7a00d3305  |
| penguin_popper       | launcher | lobber    | `tools/r3d/models/penguin_popper.py`       | v1             | 3660      | 3224     | 35292 | 23025d3f42c260ba  |
| shark_soaker         | launcher | bomb      | `tools/r3d/models/shark_soaker.py`         | v1             | 3720      | 2884     | 28260 | 4cb62a3f4a824d54  |
| slime_slinger        | launcher | puddle    | `tools/r3d/models/slime_slinger.py`        | v1             | 3744      | 2988     | 34932 | a3142ed2a615bc65  |
| splashjr             | launcher | bouncer   | `tools/r3d/models/splashjr.py`             | v1             | 3982      | 3760     | 36900 | f94dd1363c3454ac  |
| squirter             | launcher | triple    | `tools/r3d/models/squirter.py`             | v1             | 3210      | 2426     | 27620 | 5566b02563f6e2b3  |

The eight 3D shots (`src/r3d/projectiles/`) are built in code at run time: no files.

## Garden diorama (`public/r3d/diorama/`)

No AI service, no network, no bought or downloaded part. Licence: ours. Loaded only when the stage plays.

| file              | kind          | made from                                                                                                      | bytes  | sha256 (first 16) |
| ----------------- | ------------- | -------------------------------------------------------------------------------------------------------------- | ------ | ----------------- |
| garden_atlas.webp | stage picture | the owner's Garden paintings in `public/sprites/worlds/`, cut and cleaned by `tools/r3d/diorama/cut_garden.py` | 143078 | 3f32065a60e371d8  |
| garden_grass.webp | stage picture | drawn by hand-written code in `tools/r3d/diorama/cut_garden.py`                                                | 11392  | b5ba12e3bdc8f98e  |
| garden_stage.glb  | stage flats   | `tools/r3d/models/garden_stage.py` (Blender 5.2, 1,481 triangles), outlines from `outline.py`                  | 40488  | ebf11cf21278a7ad  |
| garden_cover.webp | bush and tree | drawn by hand-written code, `tools/r3d/diorama/paint_cover.py`                                                 | 38046  | 31d40ad198629792  |

Route S (rendered sprites, 2026-12-28): modelled and rendered by our own Blender script `tools/standins/render_standins.py` (Blender 5.2.2 LTS, Cycles) and finished by `tools/standins/finish.py` (grain, Ink line, WebP); rebuild with `tools/standins/build.sh`. No AI service, no network, no bought or downloaded part. Licence: ours. Files in `public/sprites/carnival/standins/`, drawn as ordinary sprites.

| asset | kind | bytes | sha256 (first 16) |
|---|---|---|---|
| balloon | set piece | 5728 | 82b05415ea48fdc2 |
| cloud_a | cloud | 7552 | 9014f3725bc9d11a |
| cloud_b | cloud | 7498 | e52e9f05c21b51d6 |
| cloud_c | cloud | 7932 | 8fe77bdcdfc81e4a |
| crown | conga | 5716 | 59de6cb41f22f602 |
| hat | conga | 3760 | af376309322949f6 |
| pinata | set piece | 16176 | 227f71d30ba5d31d |
| rain_a | cloud | 7742 | 67455a15b790cb40 |
| rain_b | cloud | 7540 | a660040977445f4f |

Route D (diorama props, 2026-12-29): the Garden diorama's bush, tree, hedge, bird bath, wheelbarrow, stepping stones and far tree line are modelled by our own Blender script `tools/r3d/props/garden_props.py` (Blender 5.2.2 LTS; clumps of leaves, a tapered trunk, turned bowls, built by code), shaded as a three-tone toon in the painted Garden's colours and inked by a swollen back-face shell, rendered to transparent sprites from the eye's height, and packed (with a few ink leaf marks drawn by `tools/r3d/props/pack_props.py`) into `public/r3d/diorama/garden_cover.webp` (the bush and tree creatures hide behind) and `garden_props.webp` (the rest). No AI service, no scan, no download, no texture file: the materials are procedural. Licence: ours. The packed boxes are written to `src/r3d/diorama/propsAtlas.data.ts`. Re-make: `blender -b -P tools/r3d/props/garden_props.py -- <dir>` then `python3 tools/r3d/props/pack_props.py <dir> public/r3d/diorama src/r3d/diorama/propsAtlas.data.ts`.

| asset                 | kind          | source file                         | script version | size (px)   | bytes (webp, shared atlas) |
| --------------------- | ------------- | ----------------------------------- | -------------- | ----------- | -------------------------- |
| bush (cover)          | diorama prop  | `tools/r3d/props/garden_props.py`   | v1             | 560 x 337   | atlas 52 KB with the tree  |
| tree (cover)          | diorama prop  | `tools/r3d/props/garden_props.py`   | v1             | 440 x 506   | (same atlas)               |
| bush_b, bush_c        | diorama prop  | `tools/r3d/props/garden_props.py`   | v1             | 520 / 380   | atlas 98 KB (all below)    |
| hedge, fartrees       | diorama prop  | `tools/r3d/props/garden_props.py`   | v1             | 640 wide    |                            |
| birdbath, barrow      | diorama prop  | `tools/r3d/props/garden_props.py`   | v1             | 220 / 300   |                            |
| stones                | diorama prop  | `tools/r3d/props/garden_props.py`   | v1             | 240 wide    |                            |

## Garden creatures (`public/r3d/creatures/`)

Modelled by hand-written Blender 5.2.2 scripts after the game's own pictures of the same creatures; built by `node tools/r3d/build-models.mjs c_<id>`. No AI service, no network, no bought or downloaded part. Licence: ours. Loaded only with the diorama and `?creatures3d=1`.

| file | made from | triangles | bytes | sha256 (first 16) |
|---|---|---|---|---|
| ball_of_wool.glb | `tools/r3d/models/c_ball_of_wool.py`, kit `creature.py` | 1490 | 23400 | a8ef6946ce1f9d7a |
| balloons.glb | `tools/r3d/models/c_balloons.py`, kit `creature.py` | 1410 | 10840 | 3720d0b7e48ee66f |
| bumblebee.glb | `tools/r3d/models/c_bumblebee.py`, kit `creature.py` | 1438 | 20188 | 600e6ce2bcd12a2e |
| cat.glb | `tools/r3d/models/c_cat.py`, kit `creature.py` | 1274 | 18176 | fd2e8bbb07eb16c2 |
| dust_bunny.glb | `tools/r3d/models/c_dust_bunny.py`, kit `creature.py` | 1494 | 25468 | e8a1e559ebda1b50 |
| gnome.glb | `tools/r3d/models/c_gnome.py`, kit `creature.py` | 1482 | 19968 | 4c7ff156bdd8ffbd |
| rubber_duck.glb | `tools/r3d/models/c_rubber_duck.py`, kit `creature.py` | 1286 | 14188 | d263da7435f10a50 |
| seagull.glb | `tools/r3d/models/c_seagull.py`, kit `creature.py` | 1322 | 18912 | b9e20a3df8c3f335 |
| sock_puppet.glb | `tools/r3d/models/c_sock_puppet.py`, kit `creature.py` | 1332 | 16768 | 4627cde04b2783b1 |
