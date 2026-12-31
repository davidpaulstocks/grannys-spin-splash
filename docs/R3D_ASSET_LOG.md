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
| 1 | shark_soaker | bomb | `tools/r3d/models/shark_soaker.py` | 3160 | 2324 | 436 | 1 | 29564 | 15512a795a21872c |
| 2 | bubble_blitz | rapid | `tools/r3d/models/bubble_blitz.py` | 3152 | 2016 | 562 | 1 | 42724 | 0d6061a1cf3961a0 |
| 3 | squirter | triple | `tools/r3d/models/squirter.py` | 2958 | 2174 | its archetype’s | 1 | 26424 | e14049850cd59e66 |
| 4 | slime_slinger | puddle | `tools/r3d/models/slime_slinger.py` | 3340 | 2552 | 538 | 3 | 39256 | 005dd028596af78c |
| 5 | penguin_popper | lobber | `tools/r3d/models/penguin_popper.py` | 3012 | 2576 | 468 | 2 | 35020 | 1661d88a33df3f0b |
| 6 | splashjr | bouncer | `tools/r3d/models/splashjr.py` | 2850 | 2628 | 330 | 2 | 35972 | fb7a90826b92a516 |
| 7 | paper_plane_launcher | piercer | `tools/r3d/models/paper_plane_launcher.py` | 1268 | 1008 | its archetype’s | 2 | 23800 | 0479d84d761501e7 |
| 8 | hydro_blaster | wide | `tools/r3d/models/hydro_blaster.py` | 3076 | 2492 | its archetype’s | 2 | 28752 | 1b0180de9bdeeb28 |
| 9 | snowball_slinger | volley | `tools/r3d/models/ladder/backyard.py` | 2056 | 1858 | 414 | 1 | 21444 | 425fbc233cd7fdb9 |
| 10 | popcorn_popper | cluster | `tools/r3d/models/ladder/backyard.py` | 2564 | 2126 | 548 | 2 | 26236 | ef9080aa27d43460 |
| 11 | bowling_ball_blaster | roller | `tools/r3d/models/ladder/backyard.py` | 1524 | 1352 | 420 | 1 | 19180 | da3593937a51a691 |
| 12 | whistle_blaster | triple | `tools/r3d/models/ladder/backyard.py` | 1610 | 1468 | 524 | 2 | 21368 | 28739772661e8c61 |
| 13 | coffee_cannon | puddle | `tools/r3d/models/ladder/backyard.py` | 2742 | 2090 | 488 | 2 | 29728 | 126c4b155143b650 |
| 14 | spin_cycle_soaker | wide | `tools/r3d/models/ladder/backyard.py` | 2546 | 1700 | 476 | 3 | 31328 | acbe8233a0f67893 |
| 15 | teddy_blaster | bouncer | `tools/r3d/models/ladder/backyard.py` | 3008 | 2592 | 504 | 2 | 28456 | 1a8adc4f45c53356 |
| 16 | stapler_squirter | rapid | `tools/r3d/models/ladder/backyard.py` | 1588 | 1328 | 404 | 3 | 22532 | 1b9aa446b600a02e |
| 17 | tea_kettle_torrent | puddle | `tools/r3d/models/ladder/workshop.py` | 2028 | 2028 | 520 | 3 | 22080 | a6f7653e2726dd2c |
| 18 | soaker3000 | triple | `tools/r3d/models/ladder/workshop.py` | 2960 | 2484 | 436 | 1 | 26280 | 0c8d6ef017d1eb8b |
| 19 | windup_zapper | bouncer | `tools/r3d/models/ladder/workshop.py` | 3356 | 2504 | 508 | 5 | 36536 | 5f38bdffbcf50515 |
| 20 | cricket_bat_blaster | piercer | `tools/r3d/models/ladder/workshop.py` | 1898 | 1182 | 560 | 1 | 21660 | 0ef8013f4b1b78c9 |
| 21 | goal_getter | volley | `tools/r3d/models/ladder/workshop.py` | 1996 | 1568 | 494 | 1 | 21588 | 7c34d19f477d2eda |
| 22 | strike_popper | rapid | `tools/r3d/models/ladder/workshop.py` | 2162 | 1842 | 424 | 2 | 28888 | 946405fa5f81d044 |
| 23 | mega_cannon | cluster | `tools/r3d/models/ladder/workshop.py` | 3722 | 2954 | 598 | 2 | 32404 | 91b6cdffcda39566 |
| 24 | castle_crasher | mega | `tools/r3d/models/ladder/workshop.py` | 3378 | 2164 | 346 | 2 | 30868 | 2bf33b1f767ddd89 |
| 25 | triceratops_tank | geyser | `tools/r3d/models/ladder/menagerie.py` | 3976 | 3548 | 558 | 5 | 41560 | d916301985bfa8c8 |
| 26 | banana_blaster | boomerang | `tools/r3d/models/ladder/menagerie.py` | 2140 | 1896 | 428 | 1 | 22920 | 3d00f5ff19afea7f |
| 27 | snake_blaster | seeker | `tools/r3d/models/ladder/menagerie.py` | 3366 | 3126 | 452 | 4 | 36652 | 70d6a5fa13f0a8c9 |
| 28 | chicken_egg_blaster | sticky | `tools/r3d/models/ladder/menagerie.py` | 3842 | 2976 | 478 | 2 | 32636 | feaa2eb39dcf2871 |
| 29 | rocking_chair_flinger | roller | `tools/r3d/models/ladder/menagerie.py` | 3244 | 2992 | 582 | 3 | 33680 | 3f749efc140f0c4e |
| 30 | cactus_cannon | piercer | `tools/r3d/models/ladder/menagerie.py` | 3686 | 3008 | 556 | 2 | 33076 | f090da3427e18fa5 |
| 31 | peacock_blaster | triple | `tools/r3d/models/ladder/menagerie.py` | 3980 | 2416 | 590 | 4 | 43880 | 207e5835f3f2c6e5 |
| 32 | coconut_cannon | bouncer | `tools/r3d/models/ladder/menagerie.py` | 2926 | 2800 | 470 | 1 | 26148 | 275ff33769a35373 |
| 33 | seal_splasher | volley | `tools/r3d/models/ladder/jungle.py` | 1774 | 1046 | 488 | 3 | 23440 | 21d61ec5dc142822 |
| 34 | vine_whipper | puddle | `tools/r3d/models/ladder/jungle.py` | 3374 | 1916 | 586 | 3 | 35460 | b6f666bbf16f3461 |
| 35 | pineapple_blaster | cluster | `tools/r3d/models/ladder/jungle.py` | 2394 | 2080 | 588 | 1 | 27304 | 0539f52f4a704071 |
| 36 | jellyfish_jet | wide | `tools/r3d/models/ladder/jungle.py` | 2500 | 2048 | 544 | 2 | 27180 | 18140cda2858b7c4 |
| 37 | scarab_spinner | roller | `tools/r3d/models/ladder/jungle.py` | 3046 | 2456 | 492 | 5 | 39816 | 0cb3ab7defea1db7 |
| 38 | giraffe_flinger | mega | `tools/r3d/models/ladder/jungle.py` | 3640 | 2944 | 568 | 3 | 35884 | a41a9cf86fb042dd |
| 39 | ogre_spoon | volley | `tools/r3d/models/ladder/jungle.py` | 2292 | 1746 | 568 | 1 | 23780 | 394bf79a80b1bb5b |
| 40 | knights_lance | piercer | `tools/r3d/models/ladder/jungle.py` | 2136 | 1844 | 468 | 5 | 33484 | cd86db5c4329f331 |
| 41 | tiki_torrent | rapid | `tools/r3d/models/ladder/parade.py` | 3944 | 2756 | 378 | 1 | 33552 | 463db423af8a0481 |
| 42 | lasso_looper | seeker | `tools/r3d/models/ladder/parade.py` | 3888 | 3490 | 586 | 4 | 40600 | 3e6dfdc4bfc8f759 |
| 43 | ghost_gusher | puddle | `tools/r3d/models/ladder/parade.py` | 2064 | 1696 | 502 | 2 | 24404 | 2420ab6eb18e5801 |
| 44 | pumpkin_pumper | lobber | `tools/r3d/models/ladder/parade.py` | 3066 | 2318 | 482 | 2 | 28776 | b51dd76c0d461438 |
| 45 | anchor_launcher | roller | `tools/r3d/models/ladder/parade.py` | 3578 | 3166 | 504 | 3 | 32768 | da1bf04ba3b9f91c |
| 46 | crown_jewel | cluster | `tools/r3d/models/ladder/parade.py` | 2760 | 1258 | 332 | 1 | 25940 | 3b0e6a471db86f19 |
| 47 | steam_train_soaker | piercer | `tools/r3d/models/ladder/parade.py` | 4000 | 2722 | 600 | 5 | 41580 | c3a27d8c0a5eec7b |
| 48 | hot_rod_hose | rapid | `tools/r3d/models/ladder/parade.py` | 3088 | 2004 | 544 | 2 | 29760 | 0a202220acd8e1c8 |
| 49 | traffic_light_blaster | triple | `tools/r3d/models/ladder/parade.py` | 3108 | 2502 | 452 | 1 | 25944 | 07b3583da16ab6c3 |
| 50 | stretch_blue_blaster | bouncer | `tools/r3d/models/ladder/harbour.py` | 3760 | 3612 | 554 | 6 | 41808 | 914d356a130b6e41 |
| 51 | castle_cannon | wide | `tools/r3d/models/ladder/harbour.py` | 2142 | 1512 | 384 | 2 | 27164 | 7b12433782846771 |
| 52 | kraken_cannon | sticky | `tools/r3d/models/ladder/harbour.py` | 3380 | 2328 | 560 | 1 | 28812 | 896ee5d4c33e44e1 |
| 53 | submarine_soaker | seeker | `tools/r3d/models/ladder/harbour.py` | 3670 | 2464 | 454 | 5 | 36256 | f5b9eac56045ebae |
| 54 | surf_soaker | wave | `tools/r3d/models/ladder/harbour.py` | 2978 | 1200 | 572 | 1 | 28176 | a8c94c2232110a5f |
| 55 | jetski_jetter | piercer | `tools/r3d/models/ladder/harbour.py` | 2618 | 2388 | 530 | 3 | 31296 | 6adfca9411a178c7 |
| 56 | speedboat_spray | roller | `tools/r3d/models/ladder/harbour.py` | 1702 | 1198 | 382 | 2 | 24880 | 491126a6ad738ed0 |
| 57 | neptunes_trident | triple | `tools/r3d/models/ladder/harbour.py` | 3668 | 2610 | 578 | 4 | 37100 | 4327d71b5d3130fa |
| 58 | whale_wallop | geyser | `tools/r3d/models/ladder/legends.py` | 2258 | 1790 | 516 | 4 | 29180 | d60960f50dd6a7e1 |
| 59 | mammoth_mangonel | freeze | `tools/r3d/models/ladder/legends.py` | 3114 | 2628 | 396 | 2 | 29580 | dc6261577b9929a7 |
| 60 | dragon_drencher | rapid | `tools/r3d/models/ladder/legends.py` | 2400 | 2068 | 552 | 4 | 35660 | 6f3bd1d7ccd5c7e1 |
| 61 | unicorn_sparkler | bouncer | `tools/r3d/models/ladder/legends.py` | 4000 | 2872 | 574 | 4 | 40420 | 851f229d7831e742 |
| 62 | star_pony | pinball | `tools/r3d/models/ladder/legends.py` | 3752 | 2120 | 594 | 2 | 34264 | 97ba7f4f72c0a2e1 |
| 63 | phoenix_fury | cluster | `tools/r3d/models/ladder/legends.py` | 3922 | 3226 | 594 | 5 | 41072 | 3fc3e899a21d14d0 |
| 64 | crystal_blaster | piercer | `tools/r3d/models/ladder/legends.py` | 1212 | 808 | 372 | 3 | 29864 | d5293e687bb960c0 |
| 65 | robo_rex | mega | `tools/r3d/models/ladder/legends.py` | 3348 | 2724 | 358 | 6 | 39204 | 1cd3eb19bb7aed96 |
| 66 | thunder_soaker | bouncer | `tools/r3d/models/ladder/legends.py` | 1940 | 1784 | 600 | 2 | 23104 | 942ae12bd24719da |
| 67 | blizzard_blaster | freeze | `tools/r3d/models/ladder/storm.py` | 1696 | 1328 | 480 | 4 | 33896 | cc5a34a2abf60f81 |
| 68 | turbo_tornado | vortex | `tools/r3d/models/ladder/storm.py` | 2864 | 2562 | 492 | 2 | 29736 | b6040ad7474b4845 |
| 69 | inferno | wide | `tools/r3d/models/ladder/storm.py` | 3856 | 2744 | 568 | 3 | 36236 | 16fa2a0babaffcbd |
| 70 | rainbow_rocket | volley | `tools/r3d/models/ladder/storm.py` | 2496 | 2316 | 536 | 4 | 30368 | ff7a14397b275408 |
| 71 | iceberg_cannon | lobber | `tools/r3d/models/ladder/storm.py` | 1514 | 1128 | 372 | 1 | 23916 | 61d3992c674fa342 |
| 72 | sandstorm_blower | wave | `tools/r3d/models/ladder/storm.py` | 3004 | 2596 | 506 | 2 | 28148 | 5c1afbbc1e8003af |
| 73 | oasis_soaker | rain | `tools/r3d/models/ladder/storm.py` | 3198 | 2004 | 576 | 2 | 32888 | d25f48e0e386c918 |
| 74 | aurora_blaster | boomerang | `tools/r3d/models/ladder/storm.py` | 3260 | 2208 | 596 | 2 | 29540 | a1e8c5ef87036839 |
| 75 | volcano_blaster | geyser | `tools/r3d/models/ladder/storm.py` | 2174 | 1720 | 596 | 1 | 27412 | 2b0544f1535a5960 |
| 76 | meteor_blaster | mega | `tools/r3d/models/ladder/storm.py` | 3354 | 2916 | 594 | 3 | 36996 | 89cc74fc0393320d |
| 77 | rocket_ship_soaker | seeker | `tools/r3d/models/ladder/storm.py` | 2894 | 1730 | 464 | 4 | 36188 | 4d69f76652ef2691 |
| 78 | saucer_spinner | bola | `tools/r3d/models/ladder/cosmos.py` | 2284 | 1684 | 456 | 4 | 28524 | 9e393c701099bb0d |
| 79 | hover_suck_blaster | vortex | `tools/r3d/models/ladder/cosmos.py` | 3270 | 2940 | 508 | 3 | 30516 | 6a7b0e5ceaed25e9 |
| 80 | galaxy_blaster | cluster | `tools/r3d/models/ladder/cosmos.py` | 3742 | 2528 | 436 | 4 | 34948 | b4e6e259a0f38d63 |
| 81 | ferris_flinger | rapid | `tools/r3d/models/ladder/cosmos.py` | 3808 | 2794 | 436 | 2 | 32252 | 6bd32b1556a84bee |
| 82 | alphorn_avalanche | roller | `tools/r3d/models/ladder/cosmos.py` | 2414 | 2326 | 496 | 1 | 24364 | 9c32f4db58bdd098 |
| 83 | honey_hive_hurler | sticky | `tools/r3d/models/ladder/cosmos.py` | 3076 | 2530 | 418 | 3 | 27720 | 77d7a208fb2caacb |
| 84 | jumbo_squirt | wave | `tools/r3d/models/ladder/cosmos.py` | 2596 | 1642 | 492 | 4 | 31004 | 70650e931e2b1acc |
| 85 | summit_storm | rain | `tools/r3d/models/ladder/cosmos.py` | 1696 | 1492 | 456 | 4 | 29080 | da795cf3843e8740 |
| 86 | tower_of_showers | volley | `tools/r3d/models/ladder/cosmos.py` | 3090 | 2000 | 520 | 5 | 42556 | 78d9f7f07708f675 |
| 87 | black_hole_blaster | vortex | `tools/r3d/models/ladder/cosmos.py` | 3396 | 2524 | 552 | 4 | 36108 | 486124f4b3ca77d5 |
| 88 | supernova | mega | `tools/r3d/models/ladder/cosmos.py` | 2550 | 2164 | 384 | 4 | 27056 | 09400c6ca18f2cb3 |
| 89 | omega_soaker | triple | `tools/r3d/models/ladder/cosmos.py` | 3760 | 2364 | 596 | 5 | 41620 | e0979803ea49293e |
| 90 | macaron_blaster | volley | `tools/r3d/models/ladder/cosmos.py` | 3840 | 3504 | 564 | 3 | 37152 | 8472680a520f0ae9 |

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
| balloon_dog.glb | `tools/r3d/models/c_balloon_dog.py`, kit `creature.py` | 1496 | 25628 | 11b4e023067a0bc9 |
| balloons.glb | `tools/r3d/models/c_balloons.py`, kit `creature.py` | 1410 | 10840 | 3720d0b7e48ee66f |
| bananas.glb | `tools/r3d/models/c_bananas.py`, kit `creature.py` | 620 | 7820 | 047312cee0e7c26e |
| bm_balloon.glb | `tools/r3d/models/c_bm_balloon.py`, kit `creature.py` | 868 | 8064 | e02cfc961dc57ac6 |
| bumblebee.glb | `tools/r3d/models/c_bumblebee.py`, kit `creature.py` | 1438 | 20188 | 600e6ce2bcd12a2e |
| cat.glb | `tools/r3d/models/c_cat.py`, kit `creature.py` | 1274 | 18176 | fd2e8bbb07eb16c2 |
| crow_bar.glb | `tools/r3d/models/c_crow_bar.py`, kit `creature.py` (rebuilt 2026-12-29, smooth model) | 9050 | 74444 | 7f8637abaa5c11eb |
| crow_bar_v1.glb | the first Baron model, kept for the `?bosslook=0` kill switch (same script as before 2026-12-29, no new source) | 2975 | 43140 | 0dfda6c12eef0edf |
| crow_cage.glb | `tools/r3d/models/c_crow_cage.py`, kit `creature.py`, `crow.py` | 2062 | 18676 | c7f9083716dbe8d5 |
| crow_dive.glb | `tools/r3d/models/c_crow_dive.py`, kit `creature.py`, `crow.py` | 1490 | 15472 | 02ddfdcee184d671 |
| dust_bunny.glb | `tools/r3d/models/c_dust_bunny.py`, kit `creature.py` | 1494 | 25324 | 08886b4270bfaa4c |
| gnome.glb | `tools/r3d/models/c_gnome.py`, kit `creature.py` | 1482 | 19968 | 4c7ff156bdd8ffbd |
| moth_squad.glb | `tools/r3d/models/c_moth_squad.py`, kit `creature.py` | 2830 | 26396 | 46c1d56f2a19e6e4 |
| pigeon.glb | `tools/r3d/models/c_pigeon.py`, kit `creature.py` | 1496 | 22124 | a478dedb8d148bc9 |
| rubber_duck.glb | `tools/r3d/models/c_rubber_duck.py`, kit `creature.py` | 1286 | 14188 | d263da7435f10a50 |
| seagull.glb | `tools/r3d/models/c_seagull.py`, kit `creature.py` | 1322 | 18912 | b9e20a3df8c3f335 |
| singer_beach.glb | `tools/r3d/models/c_singer_beach.py`, kit `creature.py`, `singer.py` | 3040 | 32612 | 71c6fc8b6b2434d9 |
| singer_castle.glb | `tools/r3d/models/c_singer_castle.py`, kit `creature.py`, `singer.py` | 3066 | 32760 | 5ea3c9ad4ab49072 |
| singer_disco.glb | `tools/r3d/models/c_singer_disco.py`, kit `creature.py`, `singer.py` | 2800 | 29264 | f21949919bc27ed8 |
| singer_funfair.glb | `tools/r3d/models/c_singer_funfair.py`, kit `creature.py`, `singer.py` | 3368 | 35044 | f419a64e7863416b |
| singer_garden.glb | `tools/r3d/models/c_singer_garden.py`, kit `creature.py`, `singer.py` | 3378 | 32112 | 7d4f612f64bbc4f7 |
| singer_haunted.glb | `tools/r3d/models/c_singer_haunted.py`, kit `creature.py`, `singer.py` | 2962 | 33696 | 416eca5d627e2ee8 |
| singer_jungle.glb | `tools/r3d/models/c_singer_jungle.py`, kit `creature.py`, `singer.py` | 2952 | 29140 | 2d8bbd441ac2edfa |
| singer_kitchen.glb | `tools/r3d/models/c_singer_kitchen.py`, kit `creature.py`, `singer.py` | 2804 | 31440 | 84b5384e6efeb8f1 |
| sock_puppet.glb | `tools/r3d/models/c_sock_puppet.py`, kit `creature.py` | 1332 | 16768 | 4627cde04b2783b1 |
| chatter_teeth.glb | `tools/r3d/models/c_chatter_teeth.py`, kit `creature.py` (the Kitchen's crew, 2026-12-30) | 1176 | 20668 | a96caf6e60b4c692 |
| grumpy_pot.glb | `tools/r3d/models/c_grumpy_pot.py`, kit `creature.py` (the Kitchen's crew, 2026-12-30) | 1492 | 24364 | d03071127dd6318f |
| mop.glb | `tools/r3d/models/c_mop.py`, kit `creature.py` (the Kitchen's crew, 2026-12-30) | 1498 | 23432 | 05de39c4bed72a37 |
| penny_pincher.glb | `tools/r3d/models/c_penny_pincher.py`, kit `creature.py` (the Kitchen's crew, 2026-12-30) | 1500 | 27884 | f1708b796be5b8c8 |
| plug_imp.glb | `tools/r3d/models/c_plug_imp.py`, kit `creature.py` (the Kitchen's crew, 2026-12-30) | 1266 | 25380 | 79583ab4ab4acbb6 |
| robot_vacuum.glb | `tools/r3d/models/c_robot_vacuum.py`, kit `creature.py` (the Kitchen's crew, 2026-12-30) | 1320 | 18636 | 01125f55117ec3d3 |
| rubber_chicken.glb | `tools/r3d/models/c_rubber_chicken.py`, kit `creature.py` (the Kitchen's crew, 2026-12-30) | 1462 | 21180 | c9fc68557e90b9ec |
| sponge_knight.glb | `tools/r3d/models/c_sponge_knight.py`, kit `creature.py` (the Kitchen's crew, 2026-12-30) | 1404 | 23732 | 57073bdd0ac24210 |
| tea_tray_saucer.glb | `tools/r3d/models/c_tea_tray_saucer.py`, kit `creature.py` (the Kitchen's crew, 2026-12-30) | 1218 | 14848 | 8cea76dc738792e3 |
| tumble_dryer.glb | `tools/r3d/models/c_tumble_dryer.py`, kit `creature.py` (the Kitchen's crew, 2026-12-30) | 1446 | 22272 | 52fe8d6deec36062 |

## Skinned creatures (`public/r3d/creatures/`, prototype gate of 2026-12-29)

Route K (rigged): modelled, rigged and animated by our own Blender scripts, `tools/r3d/rig/rigkit.py` (joins the creature kit's solids into one mesh, builds the armature, keys the clips from tables, exports the skin and the animations) and `tools/r3d/rig/<id>.py` (the model and its clips); packed by `node tools/r3d/rig/build-rig.mjs <id>` (`pack-rig.mjs`: quantised, one bone and weight 1 for every vertex, clips cut to the keys that matter, meshopt). Blender 5.2.2 LTS, run with `BLENDER=/opt/homebrew/bin/blender`. No AI service, no network, no bought or downloaded part, no texture: vertex colours only. Licence: ours. Drawn from the strategy's brief (docs/STRATEGY_VILLAINS_2026-12-29.md), not after any picture. Loaded only with the diorama and `?creatures3d=1`, and only when `RIGGED_ON` and not `?rigged=0`.

| asset | script | triangles | bones | clips | bytes | sha256 (first 16) |
|---|---|---|---|---|---|---|
| crowling.glb | `tools/r3d/rig/crowling.py`, kit `rigkit.py`, `creature.py` | 1564 | 8 (body, head, jaw, wing_l, wing_r, leg_l, leg_r, tail) | idle, walk, fly, hit, defeat, attack | 39552 | 5e7afd763159f7b6 |

## The Kitchen's 3D set (2026-12-30, `src/r3d/worlds/kitchen/`)

No file: every picture of the Kitchen's stage (cabinets, wall units, the window, the tiled wall and lino floor, the kettle, jars, pots, the stool and the rest, the mouse and the steam) is painted at load on a canvas by our own code (`src/r3d/worlds/kitchen/paint/`, `kitchenArt.ts`) and made into textures. Nothing is downloaded, traced, copied or generated; no AI image is used in it. Licence: ours. The ten creature models above (rows dated 2026-12-30) are drawn by our own Blender scripts from the painted kitchen pictures' shapes (not traced; the pictures were the brief) and loaded only where the Kitchen is played (`src/r3d/worlds/creatureOwners.data.ts`).
## The Toy Shop (2026-12-30, branch `w-toyshop`)

Everything is ours: drawn in code or modelled in Blender, no AI image output, no downloads, no licence to carry.

**The stage's pictures** are painted on a canvas when the Toy Shop's stage loads (`src/r3d/worlds/toyshop/toyDraw.ts`, `toyMini.ts`, `toyProps1.ts`, `toyProps2.ts`, baked by `toyBake.ts`): an atlas of 21 props (two shelves of mini toys, a window, bunting, fairy lights, a light beam, letter blocks, a rocking horse, a teddy, presents, balloons, a beach ball, a top, a drum, a train, a brick, a wooden track, a rug, a jack-in-the-box, a mobile, a toy soldier), a floorboard tile and a wallpaper-and-panelling tile. No file is shipped for them: they cost nothing in the download.

**Creature models** (`public/r3d/creatures/`; Route A, the creature kit `tools/r3d/models/creature.py`; built with `BLENDER=/opt/homebrew/bin/blender node tools/r3d/build-models.mjs c_<id>`; each wears the picture of the same name):

| asset | script | triangles | bytes | sha256 (first 16) |
|---|---|---|---|---|
| spinning_top.glb | `tools/r3d/models/c_spinning_top.py`, kit `creature.py` | 876 | 14996 | f944bdd334b73122 |
| block_tower.glb | `tools/r3d/models/c_block_tower.py`, kit `creature.py` | 1226 | 13196 | c3caac3df2a4b2d0 |
| windup_mouse.glb | `tools/r3d/models/c_windup_mouse.py`, kit `creature.py` | 1354 | 18812 | 0da646b5dd665d99 |
| chatter_teeth.glb | `tools/r3d/models/c_chatter_teeth.py`, kit `creature.py` | 1160 | 20756 | 24316650e4a84ec6 |
| robot_vacuum.glb | `tools/r3d/models/c_robot_vacuum.py`, kit `creature.py` | 1426 | 14376 | 1175dd2871c260ad |
| kite.glb | `tools/r3d/models/c_kite.py`, kit `creature.py` | 840 | 11616 | 07d984560baf2508 |
| bandit_teddy.glb | `tools/r3d/models/c_bandit_teddy.py`, kit `creature.py` | 1414 | 22640 | 0fc7b7315d07000d |
## Workshop stage and creatures (2026-12-30, branch `w-workshop`; docs/WORLD_WORKSHOP_2026-12-30.md)

Everything here is drawn by our own scripts: no AI picture, no scan, no download, no bought part. Blender 5.2.2 LTS (`/opt/homebrew/bin/blender`; set `BLENDER` for `build-models.mjs`). Licence: ours. The painted Workshop backdrop (`worlds/workshop_bg*.webp`) is not used by the stage; it stays the still shown before the stage fades in.

**Props atlas** (`public/r3d/diorama/workshop_props.webp`, 1024 x 1748, about 140 KB): fourteen props modelled from primitives in `tools/r3d/props/workshop_props.py` (kit helpers copied from the Garden's `garden_props.py` into `tools/r3d/props/props_kit.py`: three-tone toon shading in the painted Workshop's colours, an inked back-face shell, an orthographic render from the eye's height onto transparent), packed with the clear pixels in Ink colour by `tools/r3d/props/pack_workshop.py`: pegboard with tools and cogs, shelf with tins and jars, workbench with vice, crates, barrel, tyre stack, anvil, toolbox, cogs, pendant lamp, sawhorse, paint cans, ladder, window. Where each lies: `src/r3d/worlds/workshopAtlas.data.ts` (written by the pack script).

**Wall and floor** (`workshop_atlas.webp` 1024 x 1024 about 65 KB, `workshop_floor.webp` 512 x 512 about 14 KB): drawn by `pack_workshop.py` with numpy and Pillow: plank boards with staggered joints, nails, knots and periodic grain (seamless in x for the floor), a pale wash where the lamp falls, oil stains and sawdust specks on the floor. Nothing is sampled from any picture.

**Creatures** (`public/r3d/creatures/`, scripts `tools/r3d/models/c_<id>.py`, kit `creature.py`; modelled after the 256 px painted pictures of the Workshop gang, in the pictures' own space):

| asset | script | triangles | bytes | sha256 (first 16) |
|---|---|---|---|---|
| plug_imp.glb | `c_plug_imp.py` | 1274 | 18256 | adb8b5de8dbb1a47 |
| windup_mouse.glb | `c_windup_mouse.py` | 1494 | 19256 | 54f3e3256505c234 |
| chatter_teeth.glb | `c_chatter_teeth.py` | 1300 | 15576 | 1a3b54576a9c0fe4 |
| peg_crab.glb | `c_peg_crab.py` | 1232 | 13584 | 01b639949992ed58 |
| robot_vacuum.glb | `c_robot_vacuum.py` | 1358 | 12556 | eb898743344bbb2a |
| robot.glb | `c_robot.py` | 1458 | 19024 | 134bec13f613455c |
| penny_pincher.glb | `c_penny_pincher.py` | 1496 | 18144 | fac5f1bed3ce68f0 |
| sponge_knight.glb | `c_sponge_knight.py` | 1366 | 22148 | c0e08e99d41736fb |
| tumble_dryer.glb | `c_tumble_dryer.py` | 1432 | 19060 | 917afc43e8f6edae |
| hairdryer_hornet.glb | `c_hairdryer_hornet.py` | 1346 | 17432 | 822ba3213e87faff |
| singer_workshop.glb | `c_singer_workshop.py`, kit `singer.py` | 2988 | 27660 | c1602ea572bd73ea |
## The Funfair (2026-12-30, branch `w-funfair`; docs/WORLD_FUNFAIR_2026-12-30.md)

All drawn or modelled by our own scripts; no AI picture, scan or download is in any of them. The flats, props, cover, sky and sand are drawn in code (PIL, 4x supersampled, hand-washed mottle, a warm light edge and a cool shade) by `tools/r3d/worlds/fairdraw.py`; the stage glb is built from their cut outlines by `tools/r3d/models/funfair_stage.py` (a copy of `garden_stage.py` reading `funfair_cuts.json`) through `node tools/r3d/build-models.mjs funfair_stage`.

| asset | script | notes | bytes | sha256 (first 16) |
|---|---|---|---|---|
| funfair_atlas.webp | `tools/r3d/worlds/make_funfair.py` | the flats (canvas strips `slat_a..d`, poles, bunting, balloons, ring, lamp, plinth, ball, popcorn, ticket, streamer) and the roof's sky, one 1024 sheet | 94560 | 4af85e060582f456 |
| funfair_sand.webp | `tools/r3d/worlds/make_funfair.py` | the floor's tile: raked sand, sawdust, confetti, ticket stubs | 15190 | 45bad31134a7d363 |
| funfair_stage.glb | `tools/r3d/models/funfair_stage.py` | 1051 triangles (+1051 outlined), 23 shells | 38088 | c5efcd56172f3903 |
| funfair_props.webp | `tools/r3d/worlds/make_funfair_props.py` | far canvas panels, popcorn cart, crates, drum, stool (writes `src/r3d/worlds/funfair/propsAtlas.data.ts`) | 42116 | 795530e6acf00dd0 |
| funfair_cover.webp | `tools/r3d/worlds/make_funfair_props.py` | the ticket booth (the bush's slot) and the striped tent stall (the tree's) | 32142 | 2fbc456aabfa0305 |

The Funfair gang's five modelled bodies (`public/r3d/creatures/`, kit `creature.py`; each is built to the picture it wears, the other five members wear their painted sticker as the Garden's mole and raccoon do):

| asset | script | triangles | bytes | sha256 (first 16) |
|---|---|---|---|---|
| chatter_teeth.glb | `tools/r3d/models/c_chatter_teeth.py` | 1100 | 17612 | b8ffd58ab6bb7904 |
| windup_mouse.glb | `tools/r3d/models/c_windup_mouse.py` | 1384 | 20624 | c68df4dd3f3da9fb |
| rubber_chicken.glb | `tools/r3d/models/c_rubber_chicken.py` | 1490 | 18260 | 03d5e655c8d44348 |
| dodgem.glb | `tools/r3d/models/c_dodgem.py` | 1292 | 15444 | e097c5ed37c79c4e |
| plug_imp.glb | `tools/r3d/models/c_plug_imp.py` | 1402 | 20576 | 473eeb72d4e28be4 |
## Garden cast, second pass (2026-12-30, branch `cast2`)

No file was added and nothing was fetched. Two small textures are drawn in code at run time and baked once (`src/utils/bake.ts`): the gang's soft warm glow (`cast2_glow`: fourteen stacked white discs, tinted Cream Gold 0xffe6b0 in the scene, `src/scenes/carnival/cast2/CastGlow.ts`) and the dizzy spiral (`cast2_dizzy`: a two-and-a-half-turn spiral in Water Blue on a Cloud rim, `CastDizzy.ts`). Licence: ours; procedural only; no AI image output, no model, no download.

### The Garden gang's skeletons (2026-12-30, branch `rigall`, docs/GARDEN_RIGALL_2026-12-30.md)

Same route K, same licence and tools; `rigkit.py` gained `key`, `cycle`, `once` and `sw` for the clip tables. New clips: `run`, `dizzy`, and `pop` (mole, rat). Body plans: `a_biped.py` (gnome_rig, sergeant), `a_pip.py`, `a_slug.py` (slug, snail), `a_rodent.py` (mole, rat), `wasp.py`; `magpie.py` re-skins `crowling.py`. `gnome_rig.glb` is a new file: the static `gnome.glb` is untouched.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
|---|---|---|---|---|---|
| crowling.glb | `tools/r3d/rig/crowling.py`, kit `rigkit.py` | 1564 | 8 | 44368 | 083015325f20edf5 |
| magpie.glb | `tools/r3d/rig/magpie.py (over crowling.py)`, kit `rigkit.py` | 1644 | 8 | 44852 | 2db5c7a4f6ae237c |
| pip.glb | `tools/r3d/rig/pip.py, a_pip.py`, kit `rigkit.py` | 1172 | 7 | 42556 | ae6d6dacb38b8e2b |
| slug.glb | `tools/r3d/rig/slug.py, a_slug.py`, kit `rigkit.py` | 1322 | 7 | 40304 | f2f0b626c7dcfdba |
| snail.glb | `tools/r3d/rig/snail.py, a_slug.py`, kit `rigkit.py` | 1444 | 7 | 40644 | a2751f740edd3215 |
| mole.glb | `tools/r3d/rig/mole.py, a_rodent.py`, kit `rigkit.py` | 1534 | 7 | 46548 | 3970a05e8869c8d1 |
| rat.glb | `tools/r3d/rig/rat.py, a_rodent.py`, kit `rigkit.py` | 1608 | 7 | 47008 | 3b4681448c455c75 |
| wasp.glb | `tools/r3d/rig/wasp.py`, kit `rigkit.py` | 1856 | 7 | 40584 | e8f725675bda5b94 |
| gnome_rig.glb | `tools/r3d/rig/gnome_rig.py, a_biped.py`, kit `rigkit.py` | 1354 | 7 | 43668 | 61b127fd55e04972 |
| sergeant.glb | `tools/r3d/rig/sergeant.py, a_biped.py`, kit `rigkit.py` | 1616 | 7 | 45300 | 5745b906a45beebd |

### Two villains' skeletons: Toy Shop and Funfair (2026-12-30, branch `boss3db`, docs/BOSS3D_B_2026-12-30.md)

Same route K, same licence and tools: every vertex, bone and key is written by our own scripts and run through Blender 5.2; no AI-generated 3D, no AI image output, no texture, no download. The painted pictures (`visitor_jack_*`, `visitor_grimm_*`) were looked at as the design and are not in the files. Built by `node tools/r3d/rig/build-boss-b.mjs`; clips `idle`, `attack`, `throw`, `hit`, `dizzy`, `defeat`, `gloat`.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
|---|---|---|---|---|---|
| jack_rig.glb | `tools/r3d/rig/jack_rig.py, bosskit_b.py`, kit `rigkit.py` | 5194 | 22 | 133152 | ca9d7ff770bae0b2 |
| grimm_rig.glb | `tools/r3d/rig/grimm_rig.py, bosskit_b.py`, kit `rigkit.py` | 5174 | 20 | 119332 | 734a4d056a8fb3eb |

### The Bowling Alley: ten gang members and Sir Gutterball (2026-12-30, branch `w_bowling`, docs/WORLD_BOWLING_2026-12-30.md)

Same route K, same licence and tools: every vertex, bone and key is written by our own scripts and run through Blender 5.2; no AI-generated 3D, no AI image output, no texture, no download. The painted pictures (`visitor_gutter_*`, the bowling visitors) were looked at as the design and are not in the files. Gang built by `node tools/r3d/rig/build-rig.mjs <id>`, the villain by `node tools/r3d/rig/build-boss-b.mjs gutter_rig`. The stage has no file: its props, boards and wall are drawn in code at run time (`src/r3d/worlds/bowling/bowlProps*.ts`), its geometry is `bowlGeometry.ts`.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
|---|---|---|---|---|---|
| wobble_pin.glb | `tools/r3d/rig/wobble_pin.py, bowlkit.py`, kits `bosskit_b.py`, `rigkit.py` | 2504 | 6 | 47624 | 4258a3a62ed1f2bb |
| rolly_ball.glb | `tools/r3d/rig/rolly_ball.py, bowlkit.py`, kits `bosskit_b.py`, `rigkit.py` | 2068 | 6 | 43164 | 169c41d85131d3b2 |
| stinky_shoe.glb | `tools/r3d/rig/stinky_shoe.py, bowlkit.py`, kits `bosskit_b.py`, `rigkit.py` | 2488 | 7 | 47572 | 98363c4c2673b851 |
| neon_moth.glb | `tools/r3d/rig/neon_moth.py, bowlkit.py`, kits `bosskit_b.py`, `rigkit.py` | 2540 | 7 | 47008 | 2418461c37dda3c8 |
| fizz_rocket.glb | `tools/r3d/rig/fizz_rocket.py, bowlkit.py`, kits `bosskit_b.py`, `rigkit.py` | 2514 | 7 | 49920 | f576d398e055d75d |
| hustler_hamster.glb | `tools/r3d/rig/hustler_hamster.py, bowlkit.py`, kits `bosskit_b.py`, `rigkit.py` | 2586 | 7 | 54044 | 28830fe6e18815c7 |
| grabby_glove.glb | `tools/r3d/rig/grabby_glove.py, bowlkit.py`, kits `bosskit_b.py`, `rigkit.py` | 2074 | 7 | 51840 | 891481f9a41de897 |
| triple_pin.glb | `tools/r3d/rig/triple_pin.py, bowlkit.py`, kits `bosskit_b.py`, `rigkit.py` | 2466 | 8 | 55568 | 7a5d7f75d8f0d121 |
| return_beast.glb | `tools/r3d/rig/return_beast.py, bowlkit.py`, kits `bosskit_b.py`, `rigkit.py` | 2428 | 8 | 56468 | 89cedbc2ee941c1f |
| king_pin.glb | `tools/r3d/rig/king_pin.py, bowlkit.py`, kits `bosskit_b.py`, `rigkit.py` | 2360 | 8 | 52472 | bcff01a745c89162 |
| gutter_rig.glb | `tools/r3d/rig/gutter_rig.py`, kits `bosskit_b.py`, `rigkit.py` | 4904 | 20 | 119040 | 2f8e6b298bb3d069 |

## Environment life, V5 (2026-12-30, branch `v5env`)

No file was added and nothing was fetched. The 25 landmark silhouettes (`src/r3d/look/life/env/landmarkKits1.ts`, `landmarkKits2.ts`, `landmarkSpin.ts`) and the balloon and bird drifters (`envArt.ts`) are drawn in code on 2D canvases at run time and baked once into textures. Licence: ours; procedural only; no AI image output, no model, no download.

## Boss ammo extras (2026-12-30)
Source: Flow (Nano Banana 3, 2K) sheet `Cartoon_game_assets_sheet_7a6f5147.jpg`, kept in `_art_inbox/ammo/sheet-01.jpg` (ignored). Edited: cut from white, matte fringe tightened, cropped, scaled to 256 px, WebP under 30 KB, by `tools/cut-ammo.py`. Files in `public/sprites/ammo/`: `bomb` (the baked-bomb stand-in, used by every boss with no row of its own), `alien` (Space Station's Captain Zorp throws this), `bomb_tumble` and `alien_tumble` (second pose, not wired yet), `landing` (red landing decal), `warn` (warning sign). Not yet seen by the owner.

## Painted hit effects, WP-C5 (2026-12-30, branch `fxart`)

Source: Flow (Nano Banana 3, 2K, 1:1), three sheets, reference picture attached for style only (the 26 December key art in the same project); kept in `_art_inbox/fx/` (ignored). Edited by `tools/cut-fx.py` (places in `tools/fx-sheets.json`): cut from white, pale fringe shaved, specks removed, a new outline drawn round every shape, scaled, packed as strips, WebP. Files in `public/sprites/fx/`, keys in `src/scenes/carnival/hitfeel/fxArt.data.ts`, contact sheet `reports/fx-art-sheet.jpg`. Not yet seen by the owner.

| asset | sheet | cells | bytes | further edits |
|---|---|---|---|---|
| splat | `sheet-01-splash.jpg` | 5 of 256x256 | 56616 | colour dropped, greys levelled for tinting, core brightened, frames centred at one scale |
| splat_core | `sheet-01-splash.jpg` | 3 of 128x128 | 5732 | only the glints and core of splat frames 1 to 3, made white on clear |
| spark | `sheet-01-splash.jpg` | 1 of 192x192 | 9522 | colour dropped, greys levelled, centre brightened |
| muzzle | `sheet-01-splash.jpg` | 3 of 256x256 | 28430 | painted nozzle cut off, colour dropped, greys levelled |
| mark | `sheet-02-marks-pieces.jpg` | 3 of 192x112 | 17626 | painted shadow removed, colour dropped, greys levelled |
| impact | `sheet-03-impact.jpg` | 1 of 512x512 | 27944 | every pixel snapped to Ink, white or Sunny Gold; stray gold hairlines removed |
| pieces_garden | `sheet-02-marks-pieces.jpg` | 3 of 128x128 | 16204 | Baron Crow-Bar's hat, button, straw; three button holes cut through |
| pieces_kitchen | `sheet-02-marks-pieces.jpg` | 3 of 128x128 | 15316 | Chef Chop-Chop's hat, pan lid, apron string |

## Boss skeletons A: Chef Chop-Chop and Rivet Rex (2026-12-30, branch `boss3da`; docs/BOSS3D_A_2026-12-30.md)

Route K (rigged): modelled from primitives, rigged and keyed by our own Blender scripts with `tools/r3d/rig/rigkit.py`, after the game's own painted villains (`public/sprites/visitors/chef_*.webp`, `rivet_*.webp`), which were looked at and not copied into the file: the colours are the paintings' own, there is no texture. No AI output of any kind, no download, no bought part. Licence: ours. Built with `BLENDER=/opt/homebrew/bin/blender node tools/r3d/rig/build-rig.mjs chef_rig`, then the same with `rivet_rig` (Blender 5.2.2 LTS), packed by `pack-rig.mjs` (meshopt, key times shared between the bones).

| asset | script | triangles | bones | clips | bytes | sha256 (first 16) |
|---|---|---|---|---|---|---|
| chef_rig.glb | `tools/r3d/rig/chef_rig.py`, kit `rigkit.py`, `creature.py` | 5108 | 23 | idle, walk, wind, throw, hit, dizzy, gloat, defeat | 123956 | bb022363fa079ab4 |
| rivet_rig.glb | `tools/r3d/rig/rivet_rig.py`, kit `rigkit.py`, `creature.py` | 5136 | 23 | idle, walk, wind, throw, hit, dizzy, gloat, defeat | 130868 | 803c95a9abc41291 |

## Loot, the cage, the padlock and the chest (2026-12-30, branch `unify3d`, docs/UNIFY3D_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; modelled by eye on the game's paintings; vertex colours only. Packed by `node tools/r3d/build-models.mjs c_trophy c_crown c_cupcake p_cage p_padlock p_chest`.

| asset | script | triangles | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- |
| `public/r3d/creatures/trophy.glb` | `tools/r3d/models/c_trophy.py` | 1288 | 8920 | 689cbf7e8dd3ef15 |
| `public/r3d/creatures/crown.glb` | `tools/r3d/models/c_crown.py` | 1120 | 10312 | ee8158c23241d858 |
| `public/r3d/creatures/cupcake.glb` | `tools/r3d/models/c_cupcake.py` | 1106 | 11188 | 1a2e1af5ba5defe8 |
| `public/r3d/props/cage.glb` | `tools/r3d/models/p_cage.py, prop.py` | 2436 | 18748 | 66a6c32e13bb02aa |
| `public/r3d/props/padlock.glb` | `tools/r3d/models/p_padlock.py, prop.py` | 1936 | 16404 | abb00b8c1c2a461d |
| `public/r3d/props/chest.glb` | `tools/r3d/models/p_chest.py, prop.py` | 3596 | 33260 | 97c4675f46d4b81a |

## The Office's gang and Mr Shred (2026-12-30, branch `w_office`, docs/WORLD_OFFICE_2026-12-30.md)

Route K (keyed rigs): our own Blender scripts in `tools/r3d/rig/` (shared kit `office_plan.py` over `rigkit.py`; the boss over `bosskit_b.py`), vertex colours and bones only, no texture. No AI service, no network, no bought or downloaded part; modelled by eye (Mr Shred on his own painting). Licence: ours. Packed by `node tools/r3d/rig/build-rig.mjs of_<id>` and `node tools/r3d/rig/build-boss-b.mjs shred_rig`. The Office's stage has no asset file: its atlas, carpet and wall are painted on a canvas at load (`src/r3d/worlds/office/`).

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/of_mouse.glb` | `tools/r3d/rig/of_mouse.py` | 2068 | 8 | 51028 | 9b0c5c5958f8bcb9 |
| `public/r3d/creatures/of_stapler.glb` | `tools/r3d/rig/of_stapler.py` | 1330 | 5 | 35004 | 643fc31675c58ec9 |
| `public/r3d/creatures/of_plane.glb` | `tools/r3d/rig/of_plane.py` | 672 | 6 | 31344 | 63691367312de4e3 |
| `public/r3d/creatures/of_tape.glb` | `tools/r3d/rig/of_tape.py` | 2164 | 8 | 46580 | efb2b3cc7b2c0e70 |
| `public/r3d/creatures/of_cash.glb` | `tools/r3d/rig/of_cash.py` | 1908 | 7 | 50968 | f71822cd46bc78cd |
| `public/r3d/creatures/of_pencil.glb` | `tools/r3d/rig/of_pencil.py` | 1482 | 6 | 38276 | d5ae60af406f4c55 |
| `public/r3d/creatures/of_lamp.glb` | `tools/r3d/rig/of_lamp.py` | 2258 | 9 | 54244 | 85f2d5a686e36298 |
| `public/r3d/creatures/of_chair.glb` | `tools/r3d/rig/of_chair.py` | 1900 | 6 | 41020 | 07383ce7262a9e51 |
| `public/r3d/creatures/of_cabinet.glb` | `tools/r3d/rig/of_cabinet.py` | 1858 | 8 | 51752 | 0f214a8a175f2a93 |
| `public/r3d/creatures/of_copier.glb` | `tools/r3d/rig/of_copier.py` | 2408 | 10 | 59812 | 4b0dd1b43b69dcd0 |
| `public/r3d/creatures/shred_rig.glb` | `tools/r3d/rig/shred_rig.py` | 5107 | 20 | 116028 | f9c846980f55be33 |

Route P (procedural), packed by `node tools/r3d/build-models.mjs c_doughnut`: the Office's big surprise, by eye on its painting.

| asset | script | triangles | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- |
| `public/r3d/creatures/doughnut.glb` | `tools/r3d/models/c_doughnut.py` | 1384 | 12400 | be8dbbf37212218f |

## The Disco (2026-12-30, branch `w_disco`, docs/WORLD_DISCO_2026-12-30.md)

Route K (our own rig scripts, as the Garden's gang and the two villains above): every vertex, bone and key is written by our Python and run through Blender 5.2 (`blender -b -P tools/r3d/rig/<id>.py`, kits `rigkit.py`, `disco_kit.py`, `bosskit_b.py`). No AI-generated 3D, no AI image output, no texture, nothing bought or downloaded. The painted villain (`visitor_glitter_*`) was looked at as the design and is not in the file.

| asset | who | script | triangles | bones | bytes | sha256 (first 16) |
|---|---|---|---|---|---|---|
| d_lava.glb | Lava Lout | `tools/r3d/rig/d_lava.py` | 1538 | 8 | 59628 | 87844f86c8335546 |
| d_vinyl.glb | Scratch | `tools/r3d/rig/d_vinyl.py` | 1268 | 6 | 43540 | 38191b9dd2389da6 |
| d_moth.glb | Strobe Moth | `tools/r3d/rig/d_moth.py` | 1772 | 7 | 41516 | dcf3b0c6090af3c2 |
| d_tape.glb | Tangle | `tools/r3d/rig/d_tape.py` | 1380 | 7 | 39372 | da624b16640763bb |
| d_mic.glb | Hiss | `tools/r3d/rig/d_mic.py` | 1654 | 6 | 42176 | 6c43b0e04340abf8 |
| d_lizard.glb | Lounge Lizard | `tools/r3d/rig/d_lizard.py` | 1998 | 8 | 54020 | 9868a65721086aa5 |
| d_skate.glb | Skate Shark | `tools/r3d/rig/d_skate.py` | 1890 | 8 | 52388 | e7779a91fff5a75a |
| d_peacock.glb | Strutter | `tools/r3d/rig/d_peacock.py` | 2530 | 10 | 63968 | 00931c7d5a19ee89 |
| d_boombox.glb | Boomer | `tools/r3d/rig/d_boombox.py` | 1808 | 9 | 61164 | a05427fd181e97c2 |
| d_gorilla.glb | King Groove | `tools/r3d/rig/d_gorilla.py` | 2432 | 9 | 58976 | 9ce10a50d80e2a29 |
| glitter_rig.glb | Count Glitterball | `tools/r3d/rig/glitter_rig.py` | 4966 | 18 | 115896 | 9b0c45b2984ed777 |

Pictures: stills of those same ten models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when the Disco is played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| disco_lava.webp | 10258 | 88e4316c77520f4c |
| disco_lava_flung.webp | 10402 | 267a76a7f8b89001 |
| disco_vinyl.webp | 12130 | 3c328a7481c2dbab |
| disco_vinyl_flung.webp | 11742 | 96930098afb214e0 |
| disco_moth.webp | 15180 | 929ea7a739e69650 |
| disco_moth_flung.webp | 10450 | 6394529af6215bdf |
| disco_tape.webp | 11060 | 95b6e999240727e4 |
| disco_tape_flung.webp | 11314 | e18cdb89bf6c4012 |
| disco_mic.webp | 11872 | 918c79f24e812707 |
| disco_mic_flung.webp | 12724 | 527a43438f98bf57 |
| disco_lizard.webp | 12468 | 893c6f52ff5f5b62 |
| disco_lizard_flung.webp | 12568 | 33881e1c943033d1 |
| disco_skate.webp | 9688 | eafccbf3737024f8 |
| disco_skate_flung.webp | 9128 | 4f70d7b5107514ff |
| disco_peacock.webp | 17534 | 715ea753e03475c2 |
| disco_peacock_flung.webp | 13504 | 8390364831996650 |
| disco_boombox.webp | 12910 | 68a81a6d83b5a5ec |
| disco_boombox_flung.webp | 10312 | a7805ae7a9b76a20 |
| disco_gorilla.webp | 13698 | 778cb3d5466563c4 |
| disco_gorilla_flung.webp | 9788 | 13efcfe514912c7e |

The stage (curtain, dance floor, speakers, booth, jukebox, light rig, mirror ball and its light) is drawn in code at load (`src/r3d/worlds/disco/`): no file.
## The Football Stadium (2026-12-30, branch `w_stadium`, docs/WORLD_STADIUM_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/stadium/`) and has no file. Packed by `node tools/r3d/rig/build-rig.mjs st_<id>`, `node tools/r3d/rig/build-boss-b.mjs referee_rig` and `node tools/r3d/build-models.mjs c_golden_football`.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/st_ball.glb` | `tools/r3d/rig/st_ball.py, a_stadium.py` | 1650 | 6 | 41044 | 7d9bd790cd9ecb3c |
| `public/r3d/creatures/st_fox.glb` | `tools/r3d/rig/st_fox.py, a_stadium.py` | 2560 | 9 | 58960 | c09edbddbf26125f |
| `public/r3d/creatures/st_scarf.glb` | `tools/r3d/rig/st_scarf.py, a_stadium.py` | 1948 | 8 | 45616 | f64bd690abaebd7d |
| `public/r3d/creatures/st_flag.glb` | `tools/r3d/rig/st_flag.py, a_stadium.py` | 1556 | 7 | 41972 | 38ac0175ea65cfd3 |
| `public/r3d/creatures/st_boot.glb` | `tools/r3d/rig/st_boot.py, a_stadium.py` | 2464 | 7 | 48280 | e136aaae636a09f3 |
| `public/r3d/creatures/st_tout.glb` | `tools/r3d/rig/st_tout.py, a_stadium.py` | 2508 | 9 | 58192 | 63070c95b301bc56 |
| `public/r3d/creatures/st_whistle.glb` | `tools/r3d/rig/st_whistle.py, a_stadium.py` | 2100 | 7 | 44016 | f0069ed2d603634a |
| `public/r3d/creatures/st_drum.glb` | `tools/r3d/rig/st_drum.py, a_stadium.py` | 2212 | 7 | 48596 | 559974267f825af2 |
| `public/r3d/creatures/st_keeper.glb` | `tools/r3d/rig/st_keeper.py, a_stadium.py` | 2592 | 8 | 55076 | 557215b5a8ce2911 |
| `public/r3d/creatures/st_hand.glb` | `tools/r3d/rig/st_hand.py, a_stadium.py` | 1888 | 7 | 38000 | 32b78a624000990d |
| `public/r3d/creatures/referee_rig.glb` | `tools/r3d/rig/referee_rig.py, bosskit_b.py` | 5198 | 19 | 114512 | 0f9fadbac074efa3 |
| `public/r3d/creatures/golden_football.glb` | `tools/r3d/models/c_golden_football.py` | 1464 | - | 12424 | 99ab9c9b209e7a7b |

## The Cricket Pitch (2026-12-31, branch `w_cricket`, docs/WORLD_CRICKET_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/cricket/`) and has no file. Packed by `node tools/r3d/rig/build-rig.mjs cr_<id>`, `node tools/r3d/rig/build-boss-b.mjs howzat_rig` and `node tools/r3d/build-models.mjs c_golden_cricket_ball`.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/cr_ball.glb` | `tools/r3d/rig/cr_ball.py, a_cricket.py` | 1818 | 6 | 42368 | 88223c4a942cc658 |
| `public/r3d/creatures/cr_stumps.glb` | `tools/r3d/rig/cr_stumps.py, a_cricket.py` | 2358 | 7 | 62868 | bbc3944a096da780 |
| `public/r3d/creatures/cr_scone.glb` | `tools/r3d/rig/cr_scone.py, a_cricket.py` | 2580 | 7 | 51352 | e0d59f55cef5a49b |
| `public/r3d/creatures/cr_gull.glb` | `tools/r3d/rig/cr_gull.py, a_cricket.py` | 2596 | 8 | 49996 | cb78e4a70de02f72 |
| `public/r3d/creatures/cr_coat.glb` | `tools/r3d/rig/cr_coat.py, a_cricket.py` | 2546 | 8 | 50872 | e19796aec71351d4 |
| `public/r3d/creatures/cr_glove.glb` | `tools/r3d/rig/cr_glove.py, a_cricket.py` | 2556 | 8 | 62936 | 28193db8f0a80d60 |
| `public/r3d/creatures/cr_urn.glb` | `tools/r3d/rig/cr_urn.py, a_cricket.py` | 2274 | 9 | 59612 | 6e0cab16b5aa180e |
| `public/r3d/creatures/cr_bat.glb` | `tools/r3d/rig/cr_bat.py, a_cricket.py` | 2344 | 7 | 49964 | 7b7945b688a431db |
| `public/r3d/creatures/cr_roller.glb` | `tools/r3d/rig/cr_roller.py, a_cricket.py` | 2430 | 6 | 47048 | 42881cd059f0b207 |
| `public/r3d/creatures/cr_duck.glb` | `tools/r3d/rig/cr_duck.py, a_cricket.py` | 2562 | 9 | 56568 | 5fb399a059d1025a |
| `public/r3d/creatures/howzat_rig.glb` | `tools/r3d/rig/howzat_rig.py, bosskit_b.py` | 4974 | 21 | 117948 | af89b57583ace102 |
| `public/r3d/creatures/golden_cricket_ball.glb` | `tools/r3d/models/c_golden_cricket_ball.py` | 1456 | - | 11484 | 86a14b7b6611c33c |

## The Car's gang and Roadhog Rev (2026-12-31, branch `w_car`, docs/WORLD_CAR_2026-12-30.md)

Route K (keyed rigs): our own Blender scripts in `tools/r3d/rig/` (shared kit `car_plan.py` over `office_plan.py` and `rigkit.py`; the boss over `bosskit_b.py`), vertex colours and bones only, no texture. No AI service, no network, no bought or downloaded part; modelled by eye (Rev on his own painting). Licence: ours. Packed by `node tools/r3d/rig/build-rig.mjs ca_<id>` and `node tools/r3d/rig/build-boss-b.mjs rev_rig`. The Car's stage has no asset file: its atlases, carpet, lining, skyline and road are painted on canvases at load (`src/r3d/worlds/car/`).

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/ca_dice.glb` | `tools/r3d/rig/ca_dice.py` | 2576 | 9 | 55744 | ff1956700f804014 |
| `public/r3d/creatures/ca_cone.glb` | `tools/r3d/rig/ca_cone.py` | 1988 | 8 | 49672 | 0ac8126b57e8f697 |
| `public/r3d/creatures/ca_dog.glb` | `tools/r3d/rig/ca_dog.py` | 2476 | 11 | 59800 | 97a602a76a320b20 |
| `public/r3d/creatures/ca_map.glb` | `tools/r3d/rig/ca_map.py` | 1472 | 8 | 42556 | aafa4d847eb5513e |
| `public/r3d/creatures/ca_sat.glb` | `tools/r3d/rig/ca_sat.py` | 1752 | 6 | 39796 | 9124fcd69ea20ff8 |
| `public/r3d/creatures/ca_belt.glb` | `tools/r3d/rig/ca_belt.py` | 1822 | 6 | 41892 | 19430cf7bab015f2 |
| `public/r3d/creatures/ca_crisps.glb` | `tools/r3d/rig/ca_crisps.py` | 1922 | 8 | 53756 | 7770879a89c8e048 |
| `public/r3d/creatures/ca_wiper.glb` | `tools/r3d/rig/ca_wiper.py` | 1758 | 8 | 48292 | 58f2461a161cbedc |
| `public/r3d/creatures/ca_key.glb` | `tools/r3d/rig/ca_key.py` | 1970 | 9 | 51552 | 88363c3f47fd6af8 |
| `public/r3d/creatures/ca_sweets.glb` | `tools/r3d/rig/ca_sweets.py` | 2414 | 9 | 59652 | 543615735859a216 |
| `public/r3d/creatures/rev_rig.glb` | `tools/r3d/rig/rev_rig.py` | 5172 | 21 | 115696 | 94c626ac9d265d95 |

## On the Train (2026-12-31, branch `w_train`, docs/WORLD_TRAIN_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/train/`) and has no file. Packed by `node tools/r3d/rig/build-rig.mjs tr_<id>` and `node tools/r3d/rig/build-boss-b.mjs cinder_rig`.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/tr_bag.glb` | `tools/r3d/rig/tr_bag.py, train_plan.py` | 2190 | 6 | 43384 | bb434217370e7461 |
| `public/r3d/creatures/tr_punch.glb` | `tools/r3d/rig/tr_punch.py, train_plan.py` | 1902 | 6 | 41056 | ba09fad5007f71df |
| `public/r3d/creatures/tr_pigeon.glb` | `tools/r3d/rig/tr_pigeon.py, train_plan.py` | 2590 | 8 | 51476 | b4dfbb3866d3dd0f |
| `public/r3d/creatures/tr_puff.glb` | `tools/r3d/rig/tr_puff.py, train_plan.py` | 2452 | 7 | 43564 | eeda4064ea9d29c1 |
| `public/r3d/creatures/tr_ticket.glb` | `tools/r3d/rig/tr_ticket.py, train_plan.py` | 2264 | 6 | 43756 | 250fa3505aa050f1 |
| `public/r3d/creatures/tr_mouse.glb` | `tools/r3d/rig/tr_mouse.py, train_plan.py` | 2514 | 8 | 52112 | ad8914f07b0f662e |
| `public/r3d/creatures/tr_lamp.glb` | `tools/r3d/rig/tr_lamp.py, train_plan.py` | 1806 | 7 | 43940 | acde6ff9942401eb |
| `public/r3d/creatures/tr_trolley.glb` | `tools/r3d/rig/tr_trolley.py, train_plan.py` | 2450 | 9 | 53708 | 746db4a0e18ed97b |
| `public/r3d/creatures/tr_buffer.glb` | `tools/r3d/rig/tr_buffer.py, train_plan.py` | 2450 | 8 | 54508 | f316d62c0a4575ac |
| `public/r3d/creatures/tr_stack.glb` | `tools/r3d/rig/tr_stack.py, train_plan.py` | 2534 | 9 | 56252 | e15f00db90bdc152 |
| `public/r3d/creatures/cinder_rig.glb` | `tools/r3d/rig/cinder_rig.py, bosskit_b.py` | 5176 | 21 | 126752 | e5707cd14a256b62 |

## The Wild West (2026-12-31, branch `w_saloon`, docs/WORLD_SALOON_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/saloon/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/sa_can.glb` | `tools/r3d/rig/sa_can.py, saloon_plan.py` | 2370 | 7 | 50264 | c2da06ef4f7a2313 |
| `public/r3d/creatures/sa_tumble.glb` | `tools/r3d/rig/sa_tumble.py, saloon_plan.py` | 2384 | 4 | 36660 | d0477fdb1d99b835 |
| `public/r3d/creatures/sa_buzzard.glb` | `tools/r3d/rig/sa_buzzard.py, saloon_plan.py` | 2578 | 8 | 49016 | 4c3073e9ac9c7c1b |
| `public/r3d/creatures/sa_sock.glb` | `tools/r3d/rig/sa_sock.py, saloon_plan.py` | 2490 | 7 | 50232 | b94a3353f99e2574 |
| `public/r3d/creatures/sa_cart.glb` | `tools/r3d/rig/sa_cart.py, saloon_plan.py` | 2475 | 8 | 52308 | 5f8addf52bd28886 |
| `public/r3d/creatures/sa_raccoon.glb` | `tools/r3d/rig/sa_raccoon.py, saloon_plan.py` | 2574 | 9 | 57336 | 13a475fb2c3c17f1 |
| `public/r3d/creatures/sa_cactus.glb` | `tools/r3d/rig/sa_cactus.py, saloon_plan.py` | 2386 | 7 | 52064 | 012e55fd804a834c |
| `public/r3d/creatures/sa_star.glb` | `tools/r3d/rig/sa_star.py, saloon_plan.py` | 2116 | 7 | 46872 | f4ed67418e1de2c5 |
| `public/r3d/creatures/sa_doors.glb` | `tools/r3d/rig/sa_doors.py, saloon_plan.py` | 2598 | 9 | 53632 | 05e5e10b202549e7 |
| `public/r3d/creatures/sa_piano.glb` | `tools/r3d/rig/sa_piano.py, saloon_plan.py` | 2576 | 9 | 58220 | 689bcd6574deae01 |
| `public/r3d/creatures/bart_rig.glb` | `tools/r3d/rig/bart_rig.py, bosskit_b.py` | 5190 | 23 | 129860 | 00243aac183709b6 |
| `public/r3d/creatures/golden_horseshoe.glb` | `tools/r3d/models/c_golden_horseshoe.py` | 652 | - | 8284 | 0851d46389434560 |

Pictures: stills of six of those models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when the Wild West is played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| saloon_buzzard.webp | 12280 | cae693bd30d1a022 |
| saloon_buzzard_flung.webp | 9370 | c0a165a221f103ab |
| saloon_cactus.webp | 11802 | 060007f4aae0befd |
| saloon_cactus_flung.webp | 9196 | cdeb4f52b76d50ce |
| saloon_can.webp | 10938 | 6b93cfb00ec65009 |
| saloon_can_flung.webp | 11902 | dc31ec9f28d6b6e3 |
| saloon_cart.webp | 13340 | 6b7dbd107b95592f |
| saloon_cart_flung.webp | 11498 | 166c8c10f1872c09 |
| saloon_piano.webp | 12550 | cbf5469591f25594 |
| saloon_piano_flung.webp | 9278 | fbf57d00a12adce9 |
| saloon_sock.webp | 12398 | 31b6a25f59f84192 |
| saloon_sock_flung.webp | 11896 | c8e4d47ee6a3113f |

## The Desert (2026-12-31, branch `w_desert`, docs/WORLD_DESERT_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/desert/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/de_scarab.glb` | `tools/r3d/rig/de_scarab.py, desert_plan.py` | 2552 | 9 | 57004 | 3cae3852615357f1 |
| `public/r3d/creatures/de_melon.glb` | `tools/r3d/rig/de_melon.py, desert_plan.py` | 1690 | 8 | 49484 | c42b3edc5f6b248a |
| `public/r3d/creatures/de_rug.glb` | `tools/r3d/rig/de_rug.py, desert_plan.py` | 1836 | 8 | 45248 | 646b1b5ae981abae |
| `public/r3d/creatures/de_devil.glb` | `tools/r3d/rig/de_devil.py, desert_plan.py` | 2462 | 9 | 56588 | d030645678163054 |
| `public/r3d/creatures/de_meerkat.glb` | `tools/r3d/rig/de_meerkat.py, desert_plan.py` | 2566 | 8 | 52716 | e18d612181e0c77e |
| `public/r3d/creatures/de_cat.glb` | `tools/r3d/rig/de_cat.py, desert_plan.py` | 2600 | 9 | 56988 | 932af9552c3e54b3 |
| `public/r3d/creatures/de_cobra.glb` | `tools/r3d/rig/de_cobra.py, desert_plan.py` | 2568 | 8 | 57320 | fd109367b49e3a08 |
| `public/r3d/creatures/de_mummy.glb` | `tools/r3d/rig/de_mummy.py, desert_plan.py` | 2466 | 9 | 57100 | 426a3d43ec6fd47e |
| `public/r3d/creatures/de_tomb.glb` | `tools/r3d/rig/de_tomb.py, desert_plan.py` | 2414 | 8 | 54544 | ba909bd1c7aec13e |
| `public/r3d/creatures/de_pyramid.glb` | `tools/r3d/rig/de_pyramid.py, desert_plan.py` | 2452 | 10 | 60736 | ba427e5b12ef32ec |
| `public/r3d/creatures/sultan_rig.glb` | `tools/r3d/rig/sultan_rig.py, bosskit_b.py` | 5112 | 23 | 123724 | b2526678d39d59e1 |
| `public/r3d/creatures/golden_lamp.glb` | `tools/r3d/models/c_golden_lamp.py` | 1294 | - | 12232 | f892b0beac53978c |

Pictures: stills of six of those models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when the Desert is played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| desert_cat.webp | 12730 | 59ec10f0b81cc62e |
| desert_cat_flung.webp | 13056 | 86c3411f9855ca42 |
| desert_cobra.webp | 12216 | 46e7d7d06a17505b |
| desert_cobra_flung.webp | 11748 | e8ee51dd384728fe |
| desert_mummy.webp | 12688 | 265203e5482e8a10 |
| desert_mummy_flung.webp | 10476 | b96dbd8d9762edfa |
| desert_pyramid.webp | 16024 | c20e9148a68edf0d |
| desert_pyramid_flung.webp | 11108 | ffc4c5469f06dc60 |
| desert_scarab.webp | 16092 | 3fec111cfc490d7c |
| desert_scarab_flung.webp | 13620 | 8c400e60500e3585 |
| desert_tomb.webp | 16312 | 19881fb9f8c5dad3 |
| desert_tomb_flung.webp | 11130 | 1dd37bb83c526807 |

## The Jungle (2026-12-31, branch `w_jungle`, docs/WORLD_JUNGLE_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/jungle/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/ju_frog.glb` | `tools/r3d/rig/ju_frog.py, jungle_plan.py` | 2516 | 8 | 52692 | 7824598d4cc40b4e |
| `public/r3d/creatures/ju_nana.glb` | `tools/r3d/rig/ju_nana.py, jungle_plan.py` | 1640 | 7 | 47844 | 3c8cb9f57fbbb0d8 |
| `public/r3d/creatures/ju_macaw.glb` | `tools/r3d/rig/ju_macaw.py, jungle_plan.py` | 1986 | 9 | 48480 | 36401dec85e0af55 |
| `public/r3d/creatures/ju_fruit.glb` | `tools/r3d/rig/ju_fruit.py, jungle_plan.py` | 1836 | 8 | 50304 | e8fb4a96e2501ad1 |
| `public/r3d/creatures/ju_snake.glb` | `tools/r3d/rig/ju_snake.py, jungle_plan.py` | 2300 | 8 | 50108 | c3ae093e00f3088d |
| `public/r3d/creatures/ju_beetle.glb` | `tools/r3d/rig/ju_beetle.py, jungle_plan.py` | 2580 | 9 | 58732 | bbd41878b616423a |
| `public/r3d/creatures/ju_monkey.glb` | `tools/r3d/rig/ju_monkey.py, jungle_plan.py` | 2552 | 9 | 56760 | cd81dbfaeb1473c7 |
| `public/r3d/creatures/ju_mask.glb` | `tools/r3d/rig/ju_mask.py, jungle_plan.py` | 2598 | 9 | 55688 | 255cd5f6f8ceb82c |
| `public/r3d/creatures/ju_tiger.glb` | `tools/r3d/rig/ju_tiger.py, jungle_plan.py` | 2584 | 9 | 57824 | f78ac53f02d20b30 |
| `public/r3d/creatures/ju_curtain.glb` | `tools/r3d/rig/ju_curtain.py, jungle_plan.py` | 2570 | 11 | 64016 | 55f9862e7fff6a7e |
| `public/r3d/creatures/grumbo_rig.glb` | `tools/r3d/rig/grumbo_rig.py, bosskit_b.py` | 5170 | 20 | 118320 | 911ea24bfde614ba |
| `public/r3d/creatures/golden_idol.glb` | `tools/r3d/models/c_golden_idol.py` | 1494 | - | 12608 | aac574ca6e9e3bee |

Pictures: stills of seven of those models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when the Jungle is played. The monkey, the bananas and the vine curtain keep the paintings the place already had.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| jungle_beetle.webp | 14520 | 16d737086d7ee110 |
| jungle_beetle_flung.webp | 14468 | a7f45e10905c8b2c |
| jungle_frog.webp | 14368 | bda1f541c56b010f |
| jungle_frog_flung.webp | 14402 | 902ce8fac5ab8b7a |
| jungle_fruit.webp | 14838 | 06b4db8aaa88fd88 |
| jungle_fruit_flung.webp | 12906 | f4a260372b572c0d |
| jungle_leaf.webp | 25276 | 6a54fdbc672d229c |
| jungle_macaw.webp | 13450 | 3b1b373d167e12fa |
| jungle_macaw_flung.webp | 10250 | 3c6fd6fcb0287977 |
| jungle_mask.webp | 14190 | e69b95d2264d8065 |
| jungle_mask_flung.webp | 14892 | 6e5867f01a12a31f |
| jungle_snake.webp | 12332 | 9f0245a766d92fd6 |
| jungle_snake_flung.webp | 11074 | 0b71d22e4076e8c6 |
| jungle_tiger.webp | 13960 | ec035b1955ef41cb |
| jungle_tiger_flung.webp | 13764 | 2f799bbf5ed5a872 |

## Dinosaur Valley (2026-12-31, branch `w_dino`, docs/WORLD_DINO_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/dino/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/di_egg.glb` | `tools/r3d/rig/di_egg.py, dino_plan.py` | 2180 | 8 | 58996 | dc2267f582d03f1b |
| `public/r3d/creatures/di_ammo.glb` | `tools/r3d/rig/di_ammo.py, dino_plan.py` | 2308 | 8 | 55692 | 7693c497b10df770 |
| `public/r3d/creatures/di_ptero.glb` | `tools/r3d/rig/di_ptero.py, dino_plan.py` | 2560 | 9 | 51716 | 0ab3b20e441bcd03 |
| `public/r3d/creatures/di_skull.glb` | `tools/r3d/rig/di_skull.py, dino_plan.py` | 2374 | 8 | 58448 | 4dfef4f14509ba15 |
| `public/r3d/creatures/di_fern.glb` | `tools/r3d/rig/di_fern.py, dino_plan.py` | 2456 | 8 | 57128 | 23fe3f3e31532dc8 |
| `public/r3d/creatures/di_raptor.glb` | `tools/r3d/rig/di_raptor.py, dino_plan.py` | 2528 | 9 | 58576 | 8b2d4ec70c0b42f9 |
| `public/r3d/creatures/di_mammoth.glb` | `tools/r3d/rig/di_mammoth.py, dino_plan.py` | 2547 | 11 | 63724 | 3bcd20f45b3d321c |
| `public/r3d/creatures/di_lava.glb` | `tools/r3d/rig/di_lava.py, dino_plan.py` | 2200 | 7 | 50516 | 0d195137bba0b523 |
| `public/r3d/creatures/di_trike.glb` | `tools/r3d/rig/di_trike.py, dino_plan.py` | 2430 | 8 | 54160 | 3e979916d8ec5365 |
| `public/r3d/creatures/di_long.glb` | `tools/r3d/rig/di_long.py, dino_plan.py` | 2504 | 10 | 61536 | db3a5761f34f9f9c |
| `public/r3d/creatures/rumble_rig.glb` | `tools/r3d/rig/rumble_rig.py, bosskit_b.py` | 5098 | 23 | 120784 | 9bc4f5580ff00b40 |
| `public/r3d/creatures/amber_gem.glb` | `tools/r3d/models/c_amber_gem.py` | 1000 | - | 9728 | e18940625e0aa5b4 |

Pictures: stills of six of those models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when Dinosaur Valley is played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| dino_ammonite.webp | 15198 | 93ebd9f632a201a2 |
| dino_ammonite_flung.webp | 11234 | f13d8ca5dce606e5 |
| dino_lava.webp | 12720 | 87155378f8b94cf8 |
| dino_lava_flung.webp | 12248 | a9ed4ec051466f89 |
| dino_long.webp | 11944 | 1a2f8b1124d94a93 |
| dino_long_flung.webp | 11542 | b606d88b23fee2ad |
| dino_mammoth.webp | 11052 | 73f7aa44208a345a |
| dino_mammoth_flung.webp | 11802 | ac508199a2c02919 |
| dino_skull.webp | 15164 | b2c8e0675fbd8296 |
| dino_skull_flung.webp | 12088 | 37bb2d10d64e1f7f |
| dino_trike.webp | 11140 | dc05f790004df6e0 |
| dino_trike_flung.webp | 11908 | 1496491d36adee1f |

## The Beach (2026-12-31, branch `w_beach`, docs/WORLD_BEACH_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/beach/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/be_ball.glb` | `tools/r3d/rig/be_ball.py, beach_plan.py` | 1996 | 6 | 44404 | c13a91aef857ce12 |
| `public/r3d/creatures/be_board.glb` | `tools/r3d/rig/be_board.py, beach_plan.py` | 1772 | 7 | 47040 | 4c9663feb5b1f5cb |
| `public/r3d/creatures/be_brolly.glb` | `tools/r3d/rig/be_brolly.py, beach_plan.py` | 1620 | 5 | 34368 | cde1a1d081224936 |
| `public/r3d/creatures/be_castle.glb` | `tools/r3d/rig/be_castle.py, beach_plan.py` | 2364 | 7 | 51292 | 320911a0df15c58e |
| `public/r3d/creatures/be_chair.glb` | `tools/r3d/rig/be_chair.py, beach_plan.py` | 2166 | 7 | 47920 | 649efff5ad598a42 |
| `public/r3d/creatures/be_cone.glb` | `tools/r3d/rig/be_cone.py, beach_plan.py` | 2490 | 4 | 38264 | 2b0ddd4a227a0d03 |
| `public/r3d/creatures/be_hermit.glb` | `tools/r3d/rig/be_hermit.py, beach_plan.py` | 2532 | 7 | 49468 | c63050db3b113c96 |
| `public/r3d/creatures/be_jelly.glb` | `tools/r3d/rig/be_jelly.py, beach_plan.py` | 2584 | 7 | 45768 | 63e6a29d20918dd7 |
| `public/r3d/creatures/be_pelican.glb` | `tools/r3d/rig/be_pelican.py, beach_plan.py` | 2592 | 8 | 46852 | 1902afac2216bfb0 |
| `public/r3d/creatures/be_towel.glb` | `tools/r3d/rig/be_towel.py, beach_plan.py` | 1740 | 6 | 38972 | cc58b9da38ae6070 |
| `public/r3d/creatures/fin_rig.glb` | `tools/r3d/rig/fin_rig.py, bosskit_b.py` | 5188 | 21 | 115740 | 4912c4a9134025dd |
| `public/r3d/creatures/golden_starfish.glb` | `tools/r3d/models/c_golden_starfish.py` | 1160 | - | 11468 | 19dd11517b12cfdb |

Pictures: stills of three of those models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when the Beach is played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| beach_board.webp | 12210 | ec8698289279049f |
| beach_board_flung.webp | 14634 | 2ff6ffa00ff17078 |
| beach_castle.webp | 14134 | 7183496d0e972258 |
| beach_castle_flung.webp | 12046 | 1eadd3de8edb2d40 |
| beach_chair.webp | 12098 | 44767678cfba60bb |
| beach_chair_flung.webp | 11494 | 67c4e7056c848923 |

## The Speedboat (2026-12-31, branch `w_speedboat`, docs/WORLD_SPEEDBOAT_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/speedboat/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/mine_rig.glb` | `tools/r3d/rig/mine_rig.py, bosskit_b.py` | 4864 | 16 | 91760 | 94e2e78c2bc5fb20 |
| `public/r3d/creatures/sb_anchor.glb` | `tools/r3d/rig/sb_anchor.py, speedboat_plan.py` | 2412 | 7 | 48592 | fce982832cc8bf71 |
| `public/r3d/creatures/sb_buoy.glb` | `tools/r3d/rig/sb_buoy.py, speedboat_plan.py` | 1540 | 7 | 45852 | 77d1f4d57ed31a35 |
| `public/r3d/creatures/sb_can.glb` | `tools/r3d/rig/sb_can.py, speedboat_plan.py` | 1755 | 7 | 44848 | a394d8e7ec54fabe |
| `public/r3d/creatures/sb_corm.glb` | `tools/r3d/rig/sb_corm.py, speedboat_plan.py` | 2486 | 9 | 52992 | 2a4a88e733c72f51 |
| `public/r3d/creatures/sb_dolph.glb` | `tools/r3d/rig/sb_dolph.py, speedboat_plan.py` | 1942 | 8 | 42116 | 19e0768b49744c4a |
| `public/r3d/creatures/sb_fish.glb` | `tools/r3d/rig/sb_fish.py, speedboat_plan.py` | 1948 | 8 | 43720 | 5a9fed834bf98fba |
| `public/r3d/creatures/sb_horn.glb` | `tools/r3d/rig/sb_horn.py, speedboat_plan.py` | 2122 | 8 | 53044 | 5bc7bb0556aede91 |
| `public/r3d/creatures/sb_jet.glb` | `tools/r3d/rig/sb_jet.py, speedboat_plan.py` | 2082 | 6 | 42292 | 8be4b249827a5dec |
| `public/r3d/creatures/sb_ring.glb` | `tools/r3d/rig/sb_ring.py, speedboat_plan.py` | 1966 | 7 | 48064 | 3fdf5bc5152a97a0 |
| `public/r3d/creatures/sb_wave.glb` | `tools/r3d/rig/sb_wave.py, speedboat_plan.py` | 2158 | 8 | 52128 | a97341d431753b87 |
| `public/r3d/creatures/golden_anchor.glb` | `tools/r3d/models/c_golden_anchor.py` | 1034 | - | 8060 | dd050e506f828b06 |

Pictures: stills of six of those models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when the Speedboat is played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| air_horn.webp | 11226 | 56860ca446b970e2 |
| air_horn_flung.webp | 9252 | 43999c13be77aa19 |
| channel_buoy.webp | 11958 | a766a6f5a174d092 |
| channel_buoy_flung.webp | 11216 | d8c74f9558d8a1d1 |
| flying_fish.webp | 12234 | 6b3453eb315fad99 |
| flying_fish_flung.webp | 11246 | 6ccd09c9b946b63c |
| iron_anchor.webp | 14718 | ac15d1c2b56ebeb9 |
| iron_anchor_flung.webp | 11924 | 8e78e5d54345d425 |
| jerry_can.webp | 12656 | c1565d7ea673068b |
| jerry_can_flung.webp | 10372 | c1c5c7f0c6dda2fd |
| jet_ski.webp | 12538 | 4c86f074b9466b88 |
| jet_ski_flung.webp | 9408 | 5771d89631dc7014 |

## Under the Sea (2026-12-31, branch `w_sea`, docs/WORLD_SEA_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/sea/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/se_clam.glb` | `tools/r3d/rig/se_clam.py, sea_plan.py` | 2564 | 8 | 55232 | 840cdadb74b3733a |
| `public/r3d/creatures/se_clown.glb` | `tools/r3d/rig/se_clown.py, sea_plan.py` | 1816 | 9 | 47760 | 8e0ee32438e6df76 |
| `public/r3d/creatures/se_horse.glb` | `tools/r3d/rig/se_horse.py, sea_plan.py` | 2350 | 8 | 49656 | bb3000e23bb78cd6 |
| `public/r3d/creatures/se_jelly.glb` | `tools/r3d/rig/se_jelly.py, sea_plan.py` | 2430 | 9 | 50652 | b8891a3564d21fc6 |
| `public/r3d/creatures/se_octo.glb` | `tools/r3d/rig/se_octo.py, sea_plan.py` | 2444 | 10 | 52088 | c86a9d5ec3d3d126 |
| `public/r3d/creatures/se_puffer.glb` | `tools/r3d/rig/se_puffer.py, sea_plan.py` | 1986 | 8 | 45168 | 677942714053f994 |
| `public/r3d/creatures/se_star.glb` | `tools/r3d/rig/se_star.py, sea_plan.py` | 2084 | 7 | 48300 | d1a6bb003429d25a |
| `public/r3d/creatures/se_sword.glb` | `tools/r3d/rig/se_sword.py, sea_plan.py` | 1204 | 7 | 37224 | ecf1859fbd968281 |
| `public/r3d/creatures/se_turtle.glb` | `tools/r3d/rig/se_turtle.py, sea_plan.py` | 2308 | 8 | 53760 | 271063d7ba5b42c3 |
| `public/r3d/creatures/se_urchin.glb` | `tools/r3d/rig/se_urchin.py, sea_plan.py` | 2074 | 7 | 50308 | fd218c7dc76331ee |
| `public/r3d/creatures/gloom_rig.glb` | `tools/r3d/rig/gloom_rig.py, bosskit_b.py` | 5176 | 23 | 123368 | 4a9eaebbb79453f1 |
| `public/r3d/creatures/golden_seahorse.glb` | `tools/r3d/models/c_golden_seahorse.py` | 1404 | - | 13848 | e6dc64b1e3d30fc6 |

Pictures: stills of six of those models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI; the swordfish turned with `R3D_PICTURE_YAW=58`), 256 px WebP in `public/sprites/visitors/`, fetched only when the place is played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| sea_clown.webp | 12992 | 3487451b181cef57 |
| sea_clown_flung.webp | 11568 | 57657d29846f722d |
| sea_horse.webp | 13524 | 1a98f82ca3af7be3 |
| sea_horse_flung.webp | 9244 | 1159c439445e43ce |
| sea_star.webp | 12576 | 4e2d62e1e0081d9a |
| sea_star_flung.webp | 12094 | c8686a92809fd64b |
| sea_sword.webp | 9468 | b098e8d1b6062df6 |
| sea_sword_flung.webp | 9392 | d1c8d39e74cb4d83 |
| sea_turtle.webp | 12758 | ca3c510b78b48c95 |
| sea_turtle_flung.webp | 12214 | 0bcd40a1f8dc515d |
| sea_urchin.webp | 17184 | c6f928230dbc8ce2 |
| sea_urchin_flung.webp | 14092 | 702640e503bd4d64 |

## The Castle (2026-12-31, branch `w_castle`, docs/WORLD_CASTLE_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/castle/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/cs_book.glb` | `tools/r3d/rig/cs_book.py, castle_plan.py` | 1314 | 4 | 28644 | 3a8dbbe9f064696b |
| `public/r3d/creatures/cs_candle.glb` | `tools/r3d/rig/cs_candle.py, castle_plan.py` | 2202 | 6 | 44820 | 88287ffe30769506 |
| `public/r3d/creatures/cs_dragon.glb` | `tools/r3d/rig/cs_dragon.py, castle_plan.py` | 2580 | 9 | 49884 | 4f2bd0d204301298 |
| `public/r3d/creatures/cs_gargoyle.glb` | `tools/r3d/rig/cs_gargoyle.py, castle_plan.py` | 2582 | 9 | 55160 | 4e43c9fc007efcbc |
| `public/r3d/creatures/cs_gate.glb` | `tools/r3d/rig/cs_gate.py, castle_plan.py` | 2356 | 8 | 52788 | b9e3da843bb5857a |
| `public/r3d/creatures/cs_goblet.glb` | `tools/r3d/rig/cs_goblet.py, castle_plan.py` | 2112 | 6 | 46276 | 6620c38a6b792ba0 |
| `public/r3d/creatures/cs_helm.glb` | `tools/r3d/rig/cs_helm.py, castle_plan.py` | 2092 | 5 | 41168 | 344e1fd9b8fab328 |
| `public/r3d/creatures/cs_jester.glb` | `tools/r3d/rig/cs_jester.py, castle_plan.py` | 2598 | 9 | 56752 | 3740908b8ad9d10e |
| `public/r3d/creatures/cs_mouse.glb` | `tools/r3d/rig/cs_mouse.py, castle_plan.py` | 2598 | 7 | 50544 | 5bdd404bf106eb34 |
| `public/r3d/creatures/cs_raven.glb` | `tools/r3d/rig/cs_raven.py, castle_plan.py` | 2534 | 11 | 55236 | 501ab8743b7a4215 |
| `public/r3d/creatures/clank_rig.glb` | `tools/r3d/rig/clank_rig.py, bosskit_b.py` | 5172 | 18 | 105600 | 3398e44f1b5bc87f |
| `public/r3d/creatures/golden_key.glb` | `tools/r3d/models/c_golden_key.py` | 912 | - | 9424 | 6046dd16cd579adb |
| `public/r3d/creatures/royal_banner.glb` | `tools/r3d/models/c_royal_banner.py` | 1484 | - | 13524 | 2c256f5d0ba0c00b |

Pictures: stills of the ten gang models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when the Castle is played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| castle_book.webp | 12366 | f05219996e584da0 |
| castle_book_flung.webp | 12158 | 54c2f392cdfd981a |
| castle_candle.webp | 12414 | b996dc9b9052c639 |
| castle_candle_flung.webp | 11054 | fb41db1b07f4bd17 |
| castle_dragon.webp | 15266 | f3d8bf2208e4611c |
| castle_dragon_flung.webp | 10876 | 009fb8dcc61eaa6a |
| castle_gargoyle.webp | 14578 | d191eb1f85d6611e |
| castle_gargoyle_flung.webp | 10468 | c8ae2695da29af24 |
| castle_gate.webp | 14756 | d6b44a2d2b35da0d |
| castle_gate_flung.webp | 13242 | a070f7f30631c2d7 |
| castle_goblet.webp | 14152 | 38ffc233bf510bbc |
| castle_goblet_flung.webp | 11338 | 48c69503c0aa1c5f |
| castle_helm.webp | 10036 | a9c13797d47033be |
| castle_helm_flung.webp | 10332 | 57a390eab2497d93 |
| castle_jester.webp | 14964 | f578ff9dc28c499c |
| castle_jester_flung.webp | 12186 | 5d696e2d5c5a11ba |
| castle_mouse.webp | 13270 | 13a25dc2a25d4a58 |
| castle_mouse_flung.webp | 9926 | 5a32996111b5a0e5 |
| castle_raven.webp | 12476 | c592ce6058603347 |
| castle_raven_flung.webp | 8340 | 4502b0b8fbbcad26 |

## The Pirate Ship (2026-12-31, branch `w_ship`, docs/WORLD_SHIP_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/ship/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/sh_ball.glb` | `tools/r3d/rig/sh_ball.py, ship_plan.py` | 2036 | 6 | 43328 | 13fcc5c43acd7e63 |
| `public/r3d/creatures/sh_barrel.glb` | `tools/r3d/rig/sh_barrel.py, ship_plan.py` | 2518 | 6 | 46616 | 1898df23bc6d770f |
| `public/r3d/creatures/sh_cat.glb` | `tools/r3d/rig/sh_cat.py, ship_plan.py` | 2586 | 8 | 54644 | 5c28aaba817167bb |
| `public/r3d/creatures/sh_chest.glb` | `tools/r3d/rig/sh_chest.py, ship_plan.py` | 2596 | 7 | 51256 | f5607ebf30e1d502 |
| `public/r3d/creatures/sh_crab.glb` | `tools/r3d/rig/sh_crab.py, ship_plan.py` | 2300 | 7 | 46768 | 2d013b743b65cc4a |
| `public/r3d/creatures/sh_flag.glb` | `tools/r3d/rig/sh_flag.py, ship_plan.py` | 2362 | 7 | 42928 | 96667293a6031954 |
| `public/r3d/creatures/sh_kraken.glb` | `tools/r3d/rig/sh_kraken.py, ship_plan.py` | 1978 | 8 | 50628 | e5d659928e25863d |
| `public/r3d/creatures/sh_net.glb` | `tools/r3d/rig/sh_net.py, ship_plan.py` | 2570 | 7 | 44660 | 3f03e007b312ee37 |
| `public/r3d/creatures/sh_sail.glb` | `tools/r3d/rig/sh_sail.py, ship_plan.py` | 2492 | 5 | 40136 | 7e7ed8827ca1e59f |
| `public/r3d/creatures/sh_wheel.glb` | `tools/r3d/rig/sh_wheel.py, ship_plan.py` | 2330 | 3 | 35540 | d6649558fdce2368 |
| `public/r3d/creatures/cutlass_rig.glb` | `tools/r3d/rig/cutlass_rig.py, bosskit_b.py` | 5196 | 20 | 115284 | 15c651f8216bf766 |
| `public/r3d/creatures/golden_compass.glb` | `tools/r3d/models/c_golden_compass.py` | 1176 | - | 11692 | 63b8785021aaf679 |

Pictures: stills of six of those models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when the Pirate Ship is played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| ship_ball.webp | 11538 | 06b5c74b5037ce39 |
| ship_ball_flung.webp | 10232 | e5f1f3024bf69c15 |
| ship_barrel.webp | 12140 | d3ce942bf89f4c3d |
| ship_barrel_flung.webp | 11504 | c2360f11c3031ab5 |
| ship_cat.webp | 17448 | 256bdd9a70aa33fc |
| ship_cat_flung.webp | 11398 | 48323ae92b96e4a7 |
| ship_flag.webp | 12242 | 243bf26dd94c3732 |
| ship_flag_flung.webp | 10992 | bc69f7fada016418 |
| ship_kraken.webp | 16106 | ba9cfb3b377b9338 |
| ship_kraken_flung.webp | 10562 | edb2460c4a9d011b |
| ship_wheel.webp | 16854 | 7bc45f6be0dcd523 |
| ship_wheel_flung.webp | 15790 | b5186a7930bfc920 |

## Antarctica (2026-12-31, branch `w_antarctica`, docs/WORLD_ANTARCTICA_2026-12-30.md)
## The Haunted House (2026-12-31, branch `w_haunted`, docs/WORLD_HAUNTED_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/haunted/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/ha_bat.glb` | `tools/r3d/rig/ha_bat.py, haunted_plan.py` | 2194 | 9 | 46908 | 99899dd84d21535f |
| `public/r3d/creatures/ha_candle.glb` | `tools/r3d/rig/ha_candle.py, haunted_plan.py` | 2578 | 10 | 59064 | 558048aac6d2326d |
| `public/r3d/creatures/ha_cat.glb` | `tools/r3d/rig/ha_cat.py, haunted_plan.py` | 2352 | 10 | 55352 | 706dc018c647b14f |
| `public/r3d/creatures/ha_coat.glb` | `tools/r3d/rig/ha_coat.py, haunted_plan.py` | 2594 | 8 | 58248 | 19e6ee9d1da61a36 |
| `public/r3d/creatures/ha_hand.glb` | `tools/r3d/rig/ha_hand.py, haunted_plan.py` | 2412 | 11 | 60788 | 94255c172c43e789 |
| `public/r3d/creatures/ha_house.glb` | `tools/r3d/rig/ha_house.py, haunted_plan.py` | 2426 | 9 | 53060 | 8e37ecb83e38a1d4 |
| `public/r3d/creatures/ha_pump.glb` | `tools/r3d/rig/ha_pump.py, haunted_plan.py` | 2150 | 7 | 52652 | 70ca6fe45c0aa3b9 |
| `public/r3d/creatures/ha_sheet.glb` | `tools/r3d/rig/ha_sheet.py, haunted_plan.py` | 2210 | 6 | 44424 | 1283c1fdb1bc18ed |
| `public/r3d/creatures/ha_spider.glb` | `tools/r3d/rig/ha_spider.py, haunted_plan.py` | 2438 | 9 | 54080 | 8212e4fc09cce7f7 |
| `public/r3d/creatures/ha_tea.glb` | `tools/r3d/rig/ha_tea.py, haunted_plan.py` | 2536 | 6 | 42232 | d0c0f38a8fafa6c6 |
| `public/r3d/creatures/boohoo_rig.glb` | `tools/r3d/rig/boohoo_rig.py, bosskit_b.py` | 5174 | 20 | 126020 | ecdb641947ce0aca |
| `public/r3d/creatures/golden_sweet.glb` | `tools/r3d/models/c_golden_sweet.py` | 656 | - | 7448 | 352bb0bdce91f92f |

Pictures: stills of eight of the ten gang models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when the Haunted House is played. The pumpkin and the bat use the game's older `pumpkin` and `bat` pictures.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| haunted_candle.webp | 14582 | 58e2b27cc830faea |
| haunted_candle_flung.webp | 11382 | 69b95003ee5b72ab |
| haunted_cat.webp | 11038 | 0ae4cf2a22bbdb9f |
| haunted_cat_flung.webp | 10992 | 5b572eaf10b8944b |
| haunted_coat.webp | 13144 | fadf76101c019865 |
| haunted_coat_flung.webp | 11680 | 177ae65399f1aa9a |
| haunted_hand.webp | 13720 | 43ca45810b990233 |
| haunted_hand_flung.webp | 9510 | e868da2e273918df |
| haunted_house.webp | 14720 | 1b218848e3f833be |
| haunted_house_flung.webp | 12324 | 10e8127d6acb8af2 |
| haunted_sheet.webp | 12092 | 4a1d272f88806403 |
| haunted_sheet_flung.webp | 10942 | 535c87f013783ecf |
| haunted_spider.webp | 16788 | edde4a2d072b9309 |
| haunted_spider_flung.webp | 11266 | 3991dc77acd4b2fc |
| haunted_tea.webp | 16460 | aaef43c166b63ab8 |
| haunted_tea_flung.webp | 13038 | 46dbf19d406acfaf |

## The Space Station (2026-12-31, branch `w_space`, docs/WORLD_SPACE_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; vertex colours only. The villain had no painting: he is designed in his script. The stage is built and painted in code at load (`src/r3d/worlds/space/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/sp_blob.glb` | `tools/r3d/rig/sp_blob.py, space_plan.py` | 2172 | 8 | 50520 | 3f69df3512d02ddb |
| `public/r3d/creatures/sp_cat.glb` | `tools/r3d/rig/sp_cat.py, space_plan.py` | 2584 | 9 | 58552 | 3978dcc4e13f9cb2 |
| `public/r3d/creatures/sp_comet.glb` | `tools/r3d/rig/sp_comet.py, space_plan.py` | 2346 | 6 | 38336 | ee4760768a08f2ed |
| `public/r3d/creatures/sp_meteor.glb` | `tools/r3d/rig/sp_meteor.py, space_plan.py` | 2458 | 8 | 50148 | d0a4518cd13cf6f2 |
| `public/r3d/creatures/sp_planet.glb` | `tools/r3d/rig/sp_planet.py, space_plan.py` | 2472 | 6 | 47864 | ad4939900c3ef8a5 |
| `public/r3d/creatures/sp_robot.glb` | `tools/r3d/rig/sp_robot.py, space_plan.py` | 2206 | 6 | 45088 | 3fed4f01e51ed630 |
| `public/r3d/creatures/sp_sat.glb` | `tools/r3d/rig/sp_sat.py, space_plan.py` | 1828 | 6 | 39664 | 704e7250d3df5af7 |
| `public/r3d/creatures/sp_star.glb` | `tools/r3d/rig/sp_star.py, space_plan.py` | 1730 | 6 | 43044 | ef466f813c73c906 |
| `public/r3d/creatures/sp_suit.glb` | `tools/r3d/rig/sp_suit.py, space_plan.py` | 2590 | 7 | 50976 | f4ca713ec8b6b57e |
| `public/r3d/creatures/sp_ufo.glb` | `tools/r3d/rig/sp_ufo.py, space_plan.py` | 2222 | 8 | 45148 | 4f9aa9c8bcbbe9ef |
| `public/r3d/creatures/zorp_rig.glb` | `tools/r3d/rig/zorp_rig.py, bosskit_b.py` | 5124 | 20 | 113528 | 03d5df1401c057ab |
| `public/r3d/creatures/golden_planet.glb` | `tools/r3d/models/c_golden_planet.py` | 1176 | - | 10540 | 25e6443e0aa62209 |
| `public/r3d/creatures/shooting_star.glb` | `tools/r3d/models/c_shooting_star.py` | 906 | - | 9056 | 34434c26d4bc9098 |

Pictures: stills of those models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (the gang) and `tools/r3d/rig/zorp-pictures.py` (the villain's poses and, from `zorp_ammo.py`, his missile): our models, our Ink line, no AI. Fetched only when the Space Station is played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| space_blob.webp | 12630 | 7fe1c63cf5424fb4 |
| space_blob_flung.webp | 9762 | 653f94fff85cde6e |
| space_cat.webp | 16400 | 2c956811f9d6fe3e |
| space_cat_flung.webp | 12200 | 3e47acb1759098dc |
| space_comet.webp | 12958 | d7acdb9f9f244314 |
| space_comet_flung.webp | 10484 | b7f8e57a6e0956f1 |
| space_meteor.webp | 13850 | 8e236726129b5c74 |
| space_meteor_flung.webp | 10396 | c89333e4b2de76da |
| space_planet.webp | 11788 | a31e816cf4ca3022 |
| space_planet_flung.webp | 12422 | 0ac9195323163221 |
| space_robot.webp | 13652 | 968bae35bbde2642 |
| space_robot_flung.webp | 10204 | 0c6cecec86dda094 |
| space_sat.webp | 14186 | 101fcf4a75860eb9 |
| space_sat_flung.webp | 11686 | 68d4ee0ac5be83a7 |
| space_star.webp | 11936 | 16bfcd5575b61c59 |
| space_star_flung.webp | 12632 | 3271315798defb88 |
| space_suit.webp | 14554 | fbdb978c5a24a360 |
| space_suit_flung.webp | 12246 | 653426b93c84a577 |
| space_ufo.webp | 12250 | c25cecd529412da9 |
| space_ufo_flung.webp | 11322 | 54dc36c647582174 |
| zorp_defeated.webp | 23978 | 72d6765514527940 |
| zorp_hurt.webp | 23982 | 717568d69fa2e0a3 |
| zorp_idle.webp | 29768 | 701c927506dfeb1f |
| zorp_laugh.webp | 29004 | 3075474f09dc2063 |
| zorp_windup.webp | 27594 | 5fed5a66035afab2 |
| villains/ammo/zorp.webp | 11046 | 45ef6e8110ce71e7 |
## The Mountains (2026-12-31, branch `w_mountains`, docs/WORLD_MOUNTAINS_2026-12-30.md)

Route P (procedural): our own Blender scripts, no AI service, no network, no bought or downloaded part; the villain is modelled by eye over his painting; vertex colours only. The stage is built and painted in code at load (`src/r3d/worlds/mountains/`) and has no file.

| asset | script | triangles | bones | bytes | sha256 (first 16) |
| --- | --- | --- | --- | --- | --- |
| `public/r3d/creatures/mt_bernard.glb` | `tools/r3d/rig/mt_bernard.py, mountains_plan.py` | 2570 | 10 | 59572 | d7163ebdd591c342 |
| `public/r3d/creatures/mt_boot.glb` | `tools/r3d/rig/mt_boot.py, mountains_plan.py` | 2578 | 7 | 49976 | 2aecad73e9e0f8c4 |
| `public/r3d/creatures/mt_cheese.glb` | `tools/r3d/rig/mt_cheese.py, mountains_plan.py` | 1762 | 6 | 38144 | 1cb2ada151856d67 |
| `public/r3d/creatures/mt_clock.glb` | `tools/r3d/rig/mt_clock.py, mountains_plan.py` | 2550 | 7 | 51740 | ef7dcbb75ce02ddb |
| `public/r3d/creatures/mt_eagle.glb` | `tools/r3d/rig/mt_eagle.py, mountains_plan.py` | 2598 | 10 | 53420 | a670b13845e1b695 |
| `public/r3d/creatures/mt_glider.glb` | `tools/r3d/rig/mt_glider.py, mountains_plan.py` | 1780 | 5 | 35720 | 9399d40a6de58d42 |
| `public/r3d/creatures/mt_goat.glb` | `tools/r3d/rig/mt_goat.py, mountains_plan.py` | 2500 | 8 | 54660 | 4b51379713c6eec0 |
| `public/r3d/creatures/mt_horn.glb` | `tools/r3d/rig/mt_horn.py, mountains_plan.py` | 1970 | 7 | 49540 | 850d4b1b082e3103 |
| `public/r3d/creatures/mt_marmot.glb` | `tools/r3d/rig/mt_marmot.py, mountains_plan.py` | 2150 | 7 | 49368 | fae3924dd852f751 |
| `public/r3d/creatures/mt_peak.glb` | `tools/r3d/rig/mt_peak.py, mountains_plan.py` | 2056 | 8 | 54548 | 1597315672ef4577 |
| `public/r3d/creatures/grizzle_rig.glb` | `tools/r3d/rig/grizzle_rig.py, bosskit_b.py` | 5154 | 21 | 123700 | 91d86f8454950a02 |
| `public/r3d/creatures/fluffy_cloud.glb` | `tools/r3d/models/c_fluffy_cloud.py` | 1402 | - | 15820 | 2a75200f7dde586b |
| `public/r3d/creatures/golden_cowbell.glb` | `tools/r3d/models/c_golden_cowbell.py` | 1426 | - | 14344 | 5a9860bbf7ce84b8 |

Pictures: stills of the ten gang models, rendered in Blender by `tools/r3d/rig/rig-pictures.py` (our models, our Ink line; no AI), 256 px WebP in `public/sprites/visitors/`, fetched only when the Mountains are played.

| picture | bytes | sha256 (first 16) |
|---|---|---|
| mount_bernard.webp | 13072 | f41770bed7928c2d |
| mount_bernard_flung.webp | 12136 | 918c7838f61cd378 |
| mount_boot.webp | 13624 | 507a57a424ff2238 |
| mount_boot_flung.webp | 10190 | fc942a99c62afe1c |
| mount_cheese.webp | 12824 | 2388743517385e85 |
| mount_cheese_flung.webp | 10392 | 5c5fded686fcd6e0 |
| mount_clock.webp | 15102 | ab87ee701d0c6487 |
| mount_clock_flung.webp | 12856 | bbe6b9d146f58188 |
| mount_eagle.webp | 13768 | 5da91289ae7c7298 |
| mount_eagle_flung.webp | 10450 | 40326c63a8aa7cd4 |
| mount_glider.webp | 11314 | 79558af388a0e7b1 |
| mount_glider_flung.webp | 10668 | cdfdd0a6aab9b964 |
| mount_goat.webp | 12558 | fcc62180feb8944d |
| mount_goat_flung.webp | 12008 | ce5fa2bfe33ad4c9 |
| mount_horn.webp | 11804 | 177d74b479f4caa2 |
| mount_horn_flung.webp | 11948 | addb0ae4f3ad354f |
| mount_marmot.webp | 12102 | 4cb1f144cf9f09f4 |
| mount_marmot_flung.webp | 11156 | 01ce1775b160d1f3 |
| mount_peak.webp | 12578 | bdee9c0901fce585 |
| mount_peak_flung.webp | 11668 | 8c4a07bea24e7836 |

## Wheel of worlds pictures (2026-12-31)

Painted by Claude in the owner's Google Flow project (Nano Banana 3, 2K, 0 credits), one picture a prompt, each using the game's own painted garden picture only as a style reference ("use the reference ONLY for its painting style and bold ink outline"; no characters, no text). Cut by `tools/cut-wheel.py` from the Flow downloads kept in `_art_inbox/wheel/` (git-ignored). The cutter edits every picture, so none ships as the raw model output: it floods the white ground out (and the empty centre of the rim and frames), shrinks the matte 1 px and feathers it, grades saturation and contrast a little, crops to content, centres on a square and scales down; the burst and the gold frame take their alpha from the distance to white (un-whitened colours) and the burst gets a solid warm centre made in code; the glow is drawn in code; the backdrop is cropped to 9:16, scaled to 1080x1920 and its saturation is capped at 30%. The owner has not looked at any of them.

| asset | prompt summary | source jpg (sha256, first 16) | shipped | bytes |
|---|---|---|---|---|
| wheel_rim | hollow ornate circular wood-and-brass prize wheel ring with bulbs | rim.jpg 4a0e024b1a39098c | 1024 px | 111352 |
| wheel_hub | domed brass centre cap with a water-drop splash emblem | hub.jpg 5eda58e348bf297e | 512 px | 46660 |
| wheel_pointer | cute chunky pink and cream tour bus from above, nose down | bus.jpg de8558362e92d9b7 | 512 px | 39124; replaced 2026-12-31 by `jet_pointer.webp` (the jet over a gold needle, `tools/make-jet-pointer.py`) |
| wheel_peg | single brass peg | peg.jpg dd1cf73e07f8dc52 | 128 px | 3914 |
| wheel_seg_frame | square gold and cream frame, empty centre | seg_frame.jpg a87279d61940510c | 512 px | 28516 |
| wheel_seg_gold | jewelled glowing gold jackpot frame, empty centre | seg_gold.jpg ce9b13dff7b222d1 | 512 px | 58216 |
| wheel_burst | jackpot starburst with confetti and sparkles | burst.jpg 242fdf90667680bc | 768 px | 153704 |
| wheel_glow | soft warm radial glow | none (drawn in code) | 512 px | 10946 |
| wheel_backdrop | calm festive carnival stage: curtains, string lights, spotlight on empty floor | backdrop.jpg 20dbb3f2735a1e90 | 1080x1920 | 143178 |
| jet | granny's pink fighter jet from above, nose up (full prompt below) | jet.jpg d34848d58b4ce39c | 512 px, sha256 2601152b12e7f4c4 | 43858 |

**The jet (2026-12-31, the owner: the aeroplane "looks like a car with wings"):** eight candidates in two goes of four (Nano Banana 3, 2K, 1:1, 0 credits, the same garden picture as style reference). In the first four the pilot's white hair read as a beard; the second prompt fixed that, and its first picture was chosen (largest clear face with the cannon at the nose and the knitted tail fins in full view). Edited by `python3 tools/cut-wheel.py jet`: white ground flooded out, matte shrunk and feathered, the outer edge re-inked in the game's warm ink (`reink`), saturation 1.14 and contrast 1.06, cropped, centred, scaled to 512 px. The afterburner flames, vapour trail and shadow are drawn in code (`upliftArt.ts`, `FlyPlane.ts`). The owner has not looked at it. Prompt: "Use the reference picture ONLY for its painting style and bold warm ink outline. No scenery, no other characters. Paint ONE square game asset: a bad-ass granny's toy fighter jet seen from directly above (top-down bird's-eye view), nose pointing straight UP the picture, perfectly symmetrical left and right. A chunky, stubby, powerful cartoon fighter jet: pointed nose with a short brass water-cannon barrel at its tip, big swept-back delta wings with a small fat water rocket at each wing tip, two tail fins and two big round jet engine nozzles side by side at the bottom. Hot pink body with cream panels and shiny gold trim, a bold cream lightning stripe on each wing, a pink and cream knitted zigzag wool pattern on the tail fins. In the middle a very large round open cockpit with a cheerful sweet old LADY, a grandmother, looking up at us: a big fluffy cloud of curly white hair on TOP of her head and round the sides like a halo with a bun, big round brown leather aviator goggles, rosy pink cheeks, a clean smooth chin, pink lipstick and a big cheeky grin, a red scarf knotted at her neck. Her chin and mouth are bare skin: absolutely NO beard, NO moustache, no hair below her cheeks. Head large and easy to read at small size. Fierce, fast and funny. Thick dark brown outline all the way round the outside, saturated storybook colours, shaded. No flames, no smoke, no shadow. Centred, filling about 85 percent of the square, on a plain pure white background. No text, no letters, no numbers."

## The painted map in full colour (2026-12-31)

The owner: the map should be "more of a exciting kind of coloured in map... you might need to paint it". The eight panels of the journey map (four tall, four wide) were repainted by Claude in the owner's Google Flow project (Nano Banana 3, 2K, Thinking High, 0 credits), one panel a prompt, each with **the shipped panel's own original as the reference**, two candidates each (the "a" ones ship; the "b" ones are kept beside them in `_art_inbox/map/vivid/`, git-ignored). Every repaint was checked against its original and lies within a pixel at half scale, so `mapPlaces.data.ts` and the slice sizes are unchanged. Downloaded on demand only (`sprites/map/`), never at start-up.

| slice | source jpg (sha256, first 16) | bytes | sha256, first 16 |
|---|---|---|---|
| map_0.webp | map-1-a.jpg (Repaint_reference_map_colors_70b578f1.jpg) a7d76e48763598bf | 298770 | aea629ca63843f53 |
| map_1.webp | map-2-a.jpg (Repaint_map_with_vibrant_colors_2d116e05.jpg) c12545e806f6ec15 | 381070 | 14c9b401bc3a4033 |
| map_2.webp | map-3-a.jpg (Repaint_map_in_vivid_colors_8e95fc6f.jpg) c87bd2060b8bc64d | 409818 | 7e87d82a451fec5f |
| map_3.webp | map-4-a.jpg (Repaint_reference_map_colors_c5b912ce.jpg) 4da009f663edf829 | 508486 | b70ebade31a27164 |
| mapwide_0.webp | mapwide-1-a.jpg (Repaint_reference_map_colors_1ce45240.jpg) 11fafbf047dbc504 | 411230 | 3df3718160b7578f |
| mapwide_1.webp | mapwide-2-a.jpg (Repaint_map_in_vivid_colors_b9d33b5f.jpg) 252e1a148ac034db | 385366 | 85e658bee515a7ef |
| mapwide_2.webp | mapwide-3-a.jpg (Repaint_map_in_vivid_colors_f6851542.jpg) 084b2cae7f5adfac | 318986 | 1b9d59d7f8798f71 |
| mapwide_3.webp | mapwide-4-a.jpg (Repaint_map_in_vivid_colors_17dbcd10.jpg) 9d67154ce0d5bd65 | 268706 | 18bdc465df4fcd23 |

**Edits** (`tools/stitch-map.py`; no slice is raw model output; a slice also holds the seam it shares with its neighbours): panels resized and joined, blank or pale borders painted out by hand-placed colour areas (`PAINT_OUTS`), colours matched across each seam, a ragged cross-fade at the seams, a light grade (saturation 1.06, contrast 1.04) and sharpening, then cut into the same slices as before. The white mist of the first set is gone.

**Prompt** (all eight): "Repaint the reference map picture in much richer colour. Keep the composition EXACTLY as it is: every building, landmark, path, dotted trail, coastline and hill stays in the same place at the same size and shape, same framing, same warm ink outlines, no new landmarks, no text, no characters. Change ONLY the colour: a joyful, vivid, fully saturated storybook adventure-game map, juicy emerald and lime greens, bright turquoise and royal blue water, golden sand, coral red and sunny yellow roofs, crisp light and shade. Remove all white fog, mist, haze and pale empty paper: paint the ground, sea or sky right up to all four edges in full colour, with nothing blank or faded at the borders." The two fourth panels also asked for "deep glowing night blues and purples"; the tall one ended "The pale bottom becomes bright turquoise sea.", the wide one "The pale top becomes bright blue sky, the empty bottom right becomes icy turquoise sea."
