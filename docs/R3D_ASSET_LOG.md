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

<!-- launchers -->

| rung | launcher | archetype | source file | triangles | outlined | shot | working parts | bytes | sha256 (first 16) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | shark_soaker | bomb | `tools/r3d/models/shark_soaker.py` | 3160 | 2324 | 600 | 1 | 30608 | 8628b5711a3bc856 |
| 2 | bubble_blitz | rapid | `tools/r3d/models/bubble_blitz.py` | 3152 | 2016 | 562 | 1 | 42724 | 0d6061a1cf3961a0 |
| 3 | squirter | triple | `tools/r3d/models/squirter.py` | 2958 | 2174 | its archetype’s | 1 | 26424 | e48f722dc352231e |
| 4 | slime_slinger | puddle | `tools/r3d/models/slime_slinger.py` | 3340 | 2552 | 574 | 3 | 39492 | 7b2f132250ca2847 |
| 5 | penguin_popper | lobber | `tools/r3d/models/penguin_popper.py` | 3012 | 2576 | 600 | 2 | 35748 | 8a87d07df9990416 |
| 6 | splashjr | bouncer | `tools/r3d/models/splashjr.py` | 2850 | 2628 | 330 | 2 | 35972 | 9b3de45dc17d3de1 |
| 7 | paper_plane_launcher | piercer | `tools/r3d/models/paper_plane_launcher.py` | 1268 | 1008 | its archetype’s | 2 | 23800 | 0479d84d761501e7 |
| 8 | hydro_blaster | wide | `tools/r3d/models/hydro_blaster.py` | 3076 | 2492 | its archetype’s | 2 | 28752 | 0dbf27f6c9bd0086 |
| 9 | snowball_slinger | volley | `tools/r3d/models/ladder/backyard.py` | 2056 | 1858 | 414 | 1 | 21404 | f71fd0e4d2a691a7 |
| 10 | popcorn_popper | cluster | `tools/r3d/models/ladder/backyard.py` | 2564 | 2126 | 548 | 2 | 26196 | 10cbdd34279815df |
| 11 | bowling_ball_blaster | roller | `tools/r3d/models/ladder/backyard.py` | 1524 | 1352 | 420 | 1 | 19140 | b0d7add52ff37e21 |
| 12 | whistle_blaster | triple | `tools/r3d/models/ladder/backyard.py` | 1610 | 1468 | 524 | 2 | 21328 | 29d9be6e7f5ee508 |
| 13 | coffee_cannon | puddle | `tools/r3d/models/ladder/backyard.py` | 2982 | 2186 | 524 | 2 | 30928 | 59cfa80a73036603 |
| 14 | spin_cycle_soaker | wide | `tools/r3d/models/ladder/backyard.py` | 2786 | 1796 | 476 | 3 | 32300 | 79f6364835aae16c |
| 15 | teddy_blaster | bouncer | `tools/r3d/models/ladder/backyard.py` | 3008 | 2592 | 504 | 2 | 28412 | e02a60e78b7a4546 |
| 16 | stapler_squirter | rapid | `tools/r3d/models/ladder/backyard.py` | 1588 | 1328 | 440 | 3 | 22644 | 94d1df3547a2e0ad |
| 17 | tea_kettle_torrent | puddle | `tools/r3d/models/ladder/workshop.py` | 2028 | 2028 | 520 | 3 | 22044 | 22183fa86bc5be0a |
| 18 | soaker3000 | triple | `tools/r3d/models/ladder/workshop.py` | 2960 | 2484 | 436 | 1 | 26244 | 0a3028241e1d4dd8 |
| 19 | windup_zapper | bouncer | `tools/r3d/models/ladder/workshop.py` | 3356 | 2504 | 508 | 5 | 36496 | 2dbf15ffb32e6078 |
| 20 | cricket_bat_blaster | piercer | `tools/r3d/models/ladder/workshop.py` | 1898 | 1182 | 560 | 1 | 21620 | fb7f44e0b7c0b238 |
| 21 | goal_getter | volley | `tools/r3d/models/ladder/workshop.py` | 1996 | 1568 | 494 | 1 | 21548 | 1dbe16a2625ef3b0 |
| 22 | strike_popper | rapid | `tools/r3d/models/ladder/workshop.py` | 2162 | 1842 | 460 | 2 | 29008 | 9f4267a97502efc3 |
| 23 | mega_cannon | cluster | `tools/r3d/models/ladder/workshop.py` | 3722 | 2954 | 598 | 2 | 32364 | 9be87f7ef59cc498 |
| 24 | castle_crasher | mega | `tools/r3d/models/ladder/workshop.py` | 3618 | 2260 | 346 | 2 | 31844 | e57f194b937a5285 |
| 25 | triceratops_tank | geyser | `tools/r3d/models/ladder/menagerie.py` | 3976 | 3548 | 594 | 5 | 41608 | 9772d2b29ef1d45a |
| 26 | banana_blaster | boomerang | `tools/r3d/models/ladder/menagerie.py` | 2140 | 1896 | 464 | 1 | 22936 | d105cae69fabfe70 |
| 27 | snake_blaster | seeker | `tools/r3d/models/ladder/menagerie.py` | 3366 | 3126 | 488 | 4 | 36756 | a4dba522d778648e |
| 28 | chicken_egg_blaster | sticky | `tools/r3d/models/ladder/menagerie.py` | 3842 | 2976 | 514 | 2 | 32768 | 1990c1678cb3656d |
| 29 | rocking_chair_flinger | roller | `tools/r3d/models/ladder/menagerie.py` | 3244 | 2992 | 582 | 3 | 33636 | 369676eb34b3deab |
| 31 | peacock_blaster | triple | `tools/r3d/models/ladder/menagerie.py` | 3980 | 3104 | 590 | 4 | 41872 | cb0294ca4618aba6 |
| 32 | coconut_cannon | bouncer | `tools/r3d/models/ladder/menagerie.py` | 2926 | 2800 | 470 | 1 | 26164 | 76d05ec3d4359df7 |
| 33 | seal_splasher | volley | `tools/r3d/models/ladder/jungle.py` | 1774 | 1046 | 488 | 3 | 23412 | ad4ad384886a56f3 |
| 34 | vine_whipper | puddle | `tools/r3d/models/ladder/jungle.py` | 3374 | 2618 | 586 | 3 | 30988 | 78547813dfa1532b |
| 35 | pineapple_blaster | cluster | `tools/r3d/models/ladder/jungle.py` | 3226 | 2080 | 588 | 1 | 31112 | 9071de870bd41f47 |
| 36 | jellyfish_jet | wide | `tools/r3d/models/ladder/jungle.py` | 2500 | 2048 | 544 | 2 | 27016 | d8bf7474ed560739 |
| 37 | scarab_spinner | roller | `tools/r3d/models/ladder/jungle.py` | 3046 | 2456 | 492 | 5 | 39768 | de343e437073d8a2 |
| 38 | giraffe_flinger | mega | `tools/r3d/models/ladder/jungle.py` | 3640 | 2944 | 568 | 3 | 35844 | 3cf5291a4922fdd9 |
| 39 | ogre_spoon | volley | `tools/r3d/models/ladder/jungle.py` | 2292 | 1956 | 568 | 1 | 23960 | 368d84d01b2c0cc1 |
| 40 | knights_lance | piercer | `tools/r3d/models/ladder/jungle.py` | 2136 | 1988 | 468 | 5 | 30736 | 5f3ad210eb68089c |

<!-- /launchers -->

The rungs from 9 up are drawn in `tools/r3d/models/ladder/*.py`, several to a file, with the shared bits of `parts.py`; the table is written by `node tools/r3d/log-models.mjs`. A launcher's own shot is the part called `ammo` in its file; where there is none it throws its archetype's.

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
