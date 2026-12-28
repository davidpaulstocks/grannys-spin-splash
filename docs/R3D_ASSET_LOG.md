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
| 1 | shark_soaker | bomb | `tools/r3d/models/shark_soaker.py` | 3160 | 2324 | 564 | 1 | 30436 | f191e53d559ba6d7 |
| 2 | bubble_blitz | rapid | `tools/r3d/models/bubble_blitz.py` | 3152 | 2016 | 562 | 1 | 42724 | 0d6061a1cf3961a0 |
| 3 | squirter | triple | `tools/r3d/models/squirter.py` | 2958 | 2174 | its archetype’s | 1 | 26424 | e14049850cd59e66 |
| 4 | slime_slinger | puddle | `tools/r3d/models/slime_slinger.py` | 3340 | 2552 | 538 | 3 | 39256 | 005dd028596af78c |
| 5 | penguin_popper | lobber | `tools/r3d/models/penguin_popper.py` | 3012 | 2576 | 564 | 2 | 35544 | 39a16a9090b4ba04 |
| 6 | splashjr | bouncer | `tools/r3d/models/splashjr.py` | 2850 | 2628 | 330 | 2 | 35972 | fb7a90826b92a516 |
| 7 | paper_plane_launcher | piercer | `tools/r3d/models/paper_plane_launcher.py` | 1268 | 1008 | its archetype’s | 2 | 23800 | 0479d84d761501e7 |
| 8 | hydro_blaster | wide | `tools/r3d/models/hydro_blaster.py` | 3076 | 2492 | its archetype’s | 2 | 28752 | 1b0180de9bdeeb28 |
| 9 | snowball_slinger | volley | `tools/r3d/models/ladder/backyard.py` | 2056 | 1858 | 414 | 1 | 21404 | b85b271fa3058d88 |
| 10 | popcorn_popper | cluster | `tools/r3d/models/ladder/backyard.py` | 2564 | 2126 | 548 | 2 | 26196 | f85682db54e0e0da |
| 11 | bowling_ball_blaster | roller | `tools/r3d/models/ladder/backyard.py` | 1524 | 1352 | 420 | 1 | 19140 | 3173b8f986d00406 |
| 12 | whistle_blaster | triple | `tools/r3d/models/ladder/backyard.py` | 1610 | 1468 | 524 | 2 | 21328 | 9ddd328036ed6733 |
| 13 | coffee_cannon | puddle | `tools/r3d/models/ladder/backyard.py` | 2742 | 2090 | 488 | 2 | 29688 | db28a680bca05468 |
| 14 | spin_cycle_soaker | wide | `tools/r3d/models/ladder/backyard.py` | 2546 | 1700 | 476 | 3 | 31288 | 7636dfd21073c4db |
| 15 | teddy_blaster | bouncer | `tools/r3d/models/ladder/backyard.py` | 3008 | 2592 | 504 | 2 | 28416 | 2c5227d027cd729a |
| 16 | stapler_squirter | rapid | `tools/r3d/models/ladder/backyard.py` | 1588 | 1328 | 404 | 3 | 22492 | 2523eafaacc5d368 |
| 17 | tea_kettle_torrent | puddle | `tools/r3d/models/ladder/workshop.py` | 2028 | 2028 | 520 | 3 | 22040 | 1d18ff97958a3a8e |
| 18 | soaker3000 | triple | `tools/r3d/models/ladder/workshop.py` | 2960 | 2484 | 436 | 1 | 26240 | 7a093b7c233fd656 |
| 19 | windup_zapper | bouncer | `tools/r3d/models/ladder/workshop.py` | 3356 | 2504 | 508 | 5 | 36496 | aa70260a9892c95e |
| 20 | cricket_bat_blaster | piercer | `tools/r3d/models/ladder/workshop.py` | 1898 | 1182 | 560 | 1 | 21620 | 9c9eb5c98194c62f |
| 21 | goal_getter | volley | `tools/r3d/models/ladder/workshop.py` | 1996 | 1568 | 494 | 1 | 21548 | 321f1308f9c512af |
| 22 | strike_popper | rapid | `tools/r3d/models/ladder/workshop.py` | 2162 | 1842 | 424 | 2 | 28848 | ce76f6c9e02b9ffd |
| 23 | mega_cannon | cluster | `tools/r3d/models/ladder/workshop.py` | 3722 | 2954 | 598 | 2 | 32364 | 7f84be4324d98627 |
| 24 | castle_crasher | mega | `tools/r3d/models/ladder/workshop.py` | 3378 | 2164 | 346 | 2 | 30828 | 1645da58af05f794 |
| 25 | triceratops_tank | geyser | `tools/r3d/models/ladder/menagerie.py` | 3976 | 3548 | 558 | 5 | 41404 | 409a32ca5882d612 |
| 26 | banana_blaster | boomerang | `tools/r3d/models/ladder/menagerie.py` | 2140 | 1896 | 428 | 1 | 22780 | 78f12d5bb2a7b807 |
| 27 | snake_blaster | seeker | `tools/r3d/models/ladder/menagerie.py` | 3366 | 3126 | 452 | 4 | 36612 | 84ab21be86a95503 |
| 28 | chicken_egg_blaster | sticky | `tools/r3d/models/ladder/menagerie.py` | 3842 | 2976 | 478 | 2 | 32596 | 5d55e631bd7ce294 |
| 29 | rocking_chair_flinger | roller | `tools/r3d/models/ladder/menagerie.py` | 3244 | 2992 | 582 | 3 | 33636 | c138e33cc9e251f9 |
| 30 | cactus_cannon | piercer | `tools/r3d/models/ladder/menagerie.py` | 3686 | 3008 | 556 | 2 | 33036 | e32ae29db7b079de |
| 31 | peacock_blaster | triple | `tools/r3d/models/ladder/menagerie.py` | 3980 | 3104 | 590 | 4 | 41872 | 291600a9bbaabac4 |
| 32 | coconut_cannon | bouncer | `tools/r3d/models/ladder/menagerie.py` | 2926 | 2800 | 470 | 1 | 26164 | b5d7563403c25b26 |
| 33 | seal_splasher | volley | `tools/r3d/models/ladder/jungle.py` | 1774 | 1046 | 488 | 3 | 23412 | ad4ad384886a56f3 |
| 34 | vine_whipper | puddle | `tools/r3d/models/ladder/jungle.py` | 3374 | 2618 | 586 | 3 | 30988 | dde70d40b241b270 |
| 35 | pineapple_blaster | cluster | `tools/r3d/models/ladder/jungle.py` | 2394 | 2080 | 588 | 1 | 27308 | 5b80b9f968403cb1 |
| 36 | jellyfish_jet | wide | `tools/r3d/models/ladder/jungle.py` | 2500 | 2048 | 544 | 2 | 27016 | d8bf7474ed560739 |
| 37 | scarab_spinner | roller | `tools/r3d/models/ladder/jungle.py` | 3046 | 2456 | 492 | 5 | 39756 | 24fdef3d969d87cf |
| 38 | giraffe_flinger | mega | `tools/r3d/models/ladder/jungle.py` | 3640 | 2944 | 568 | 3 | 35844 | 3cf5291a4922fdd9 |
| 39 | ogre_spoon | volley | `tools/r3d/models/ladder/jungle.py` | 2292 | 1956 | 568 | 1 | 23956 | 72768620ddec6535 |
| 40 | knights_lance | piercer | `tools/r3d/models/ladder/jungle.py` | 2136 | 1988 | 468 | 5 | 30736 | e8a2a11a3d120b65 |
| 41 | tiki_torrent | rapid | `tools/r3d/models/ladder/parade.py` | 3944 | 2756 | 378 | 1 | 33560 | 8d6ff5d42d0cb06f |
| 42 | lasso_looper | seeker | `tools/r3d/models/ladder/parade.py` | 3888 | 3490 | 586 | 4 | 40564 | cc24778b168e5743 |
| 43 | ghost_gusher | puddle | `tools/r3d/models/ladder/parade.py` | 2064 | 1696 | 502 | 2 | 24348 | f9cb5909be310809 |
| 44 | pumpkin_pumper | lobber | `tools/r3d/models/ladder/parade.py` | 3066 | 2502 | 482 | 2 | 28748 | da86cd77560951a6 |
| 45 | anchor_launcher | roller | `tools/r3d/models/ladder/parade.py` | 3578 | 3326 | 504 | 3 | 31232 | 16044327a354678c |
| 46 | crown_jewel | cluster | `tools/r3d/models/ladder/parade.py` | 2760 | 1386 | 332 | 1 | 25760 | 61df10fbb1d3d3d6 |
| 47 | steam_train_soaker | piercer | `tools/r3d/models/ladder/parade.py` | 4000 | 3220 | 600 | 5 | 41488 | 6411e41b6d1e4c99 |
| 48 | hot_rod_hose | rapid | `tools/r3d/models/ladder/parade.py` | 3088 | 2100 | 544 | 2 | 29744 | 23b8c9c6a7ed4f42 |
| 49 | traffic_light_blaster | triple | `tools/r3d/models/ladder/parade.py` | 3108 | 2622 | 452 | 1 | 25920 | b3083866d0d1be42 |
| 50 | stretch_blue_blaster | bouncer | `tools/r3d/models/ladder/harbour.py` | 3760 | 3612 | 554 | 6 | 41748 | 7fcae66727352f78 |
| 51 | castle_cannon | wide | `tools/r3d/models/ladder/harbour.py` | 2142 | 1600 | 384 | 2 | 26936 | 33d01437087561e9 |
| 52 | kraken_cannon | sticky | `tools/r3d/models/ladder/harbour.py` | 3380 | 2328 | 560 | 1 | 28744 | 8a70b86f9e558d2e |
| 53 | submarine_soaker | seeker | `tools/r3d/models/ladder/harbour.py` | 3670 | 2644 | 454 | 5 | 37796 | 91afcb2578c8f1ec |
| 54 | surf_soaker | wave | `tools/r3d/models/ladder/harbour.py` | 2978 | 1200 | 572 | 1 | 28188 | 0d306c94e04532d0 |
| 55 | jetski_jetter | piercer | `tools/r3d/models/ladder/harbour.py` | 2618 | 2514 | 530 | 3 | 29824 | a90502268bf970d4 |
| 56 | speedboat_spray | roller | `tools/r3d/models/ladder/harbour.py` | 1702 | 1378 | 382 | 2 | 24912 | 7cbff8cda04ccfee |
| 57 | neptunes_trident | triple | `tools/r3d/models/ladder/harbour.py` | 3668 | 3482 | 578 | 4 | 37224 | 00dbac95ba10092b |
| 58 | whale_wallop | geyser | `tools/r3d/models/ladder/legends.py` | 2258 | 1854 | 516 | 4 | 29216 | b9e1a5a00429f3ed |
| 59 | mammoth_mangonel | freeze | `tools/r3d/models/ladder/legends.py` | 3314 | 2828 | 396 | 2 | 30624 | f34d577ca8ac4bca |
| 60 | dragon_drencher | rapid | `tools/r3d/models/ladder/legends.py` | 2400 | 2272 | 552 | 4 | 32968 | bc8bd865b4a568eb |
| 61 | unicorn_sparkler | bouncer | `tools/r3d/models/ladder/legends.py` | 4000 | 3174 | 574 | 4 | 40484 | dc79967c211197e5 |
| 62 | star_pony | pinball | `tools/r3d/models/ladder/legends.py` | 3752 | 2660 | 594 | 2 | 33244 | fb86c965c8e60b00 |
| 63 | phoenix_fury | cluster | `tools/r3d/models/ladder/legends.py` | 3922 | 3310 | 594 | 5 | 41012 | 4d1d21aff6588f80 |
| 64 | crystal_blaster | piercer | `tools/r3d/models/ladder/legends.py` | 1212 | 882 | 372 | 3 | 30040 | b9203190f0f2ff60 |
| 65 | robo_rex | mega | `tools/r3d/models/ladder/legends.py` | 3348 | 2836 | 358 | 6 | 39204 | beacaf36a18e5099 |
| 66 | thunder_soaker | bouncer | `tools/r3d/models/ladder/legends.py` | 1940 | 1784 | 600 | 2 | 23116 | c31a473a726b4a3f |
| 67 | blizzard_blaster | freeze | `tools/r3d/models/ladder/storm.py` | 1696 | 1424 | 480 | 4 | 34016 | 0d7a8f977b794254 |
| 68 | turbo_tornado | vortex | `tools/r3d/models/ladder/storm.py` | 2864 | 2618 | 492 | 2 | 29736 | 89df126a0d25085f |
| 69 | inferno | wide | `tools/r3d/models/ladder/storm.py` | 3856 | 3044 | 568 | 3 | 36500 | 514ff7b316177b84 |
| 70 | rainbow_rocket | volley | `tools/r3d/models/ladder/storm.py` | 2496 | 2376 | 536 | 4 | 29064 | c3d4f3a3fb34dcf1 |
| 71 | iceberg_cannon | lobber | `tools/r3d/models/ladder/storm.py` | 1514 | 1128 | 372 | 1 | 23880 | 2906a08e4fbc4bb9 |
| 72 | sandstorm_blower | wave | `tools/r3d/models/ladder/storm.py` | 3004 | 2824 | 506 | 2 | 26700 | 5688cade1ee97e50 |
| 73 | oasis_soaker | rain | `tools/r3d/models/ladder/storm.py` | 3198 | 2004 | 576 | 2 | 32940 | 4d33db6aa1579718 |
| 74 | aurora_blaster | boomerang | `tools/r3d/models/ladder/storm.py` | 3260 | 2208 | 596 | 2 | 29504 | dfe683ee4acfbd65 |
| 75 | volcano_blaster | geyser | `tools/r3d/models/ladder/storm.py` | 2174 | 1830 | 596 | 1 | 27464 | 4351c7df860c62b6 |
| 76 | meteor_blaster | mega | `tools/r3d/models/ladder/storm.py` | 3354 | 2948 | 594 | 3 | 37036 | 4468bb4161bcf509 |
| 77 | rocket_ship_soaker | seeker | `tools/r3d/models/ladder/storm.py` | 2894 | 1906 | 464 | 4 | 34928 | a26af1e1fbb5d290 |
| 78 | saucer_spinner | bola | `tools/r3d/models/ladder/cosmos.py` | 2284 | 2188 | 456 | 4 | 27192 | 7c6f5c4cb91cec43 |
| 79 | hover_suck_blaster | vortex | `tools/r3d/models/ladder/cosmos.py` | 3270 | 2976 | 508 | 3 | 30512 | 96b132e260fd3f1e |
| 80 | galaxy_blaster | cluster | `tools/r3d/models/ladder/cosmos.py` | 3742 | 2644 | 436 | 4 | 34908 | 6689223d68aed39e |
| 81 | ferris_flinger | rapid | `tools/r3d/models/ladder/cosmos.py` | 3808 | 2794 | 436 | 2 | 32524 | d765f0f1e67bc61d |
| 82 | alphorn_avalanche | roller | `tools/r3d/models/ladder/cosmos.py` | 2414 | 2326 | 496 | 1 | 24388 | adefbb0124ef2d43 |
| 83 | honey_hive_hurler | sticky | `tools/r3d/models/ladder/cosmos.py` | 3076 | 2530 | 418 | 3 | 27728 | 7000e982b9643720 |
| 84 | jumbo_squirt | wave | `tools/r3d/models/ladder/cosmos.py` | 2596 | 1794 | 492 | 4 | 31076 | eab953321b4bf917 |
| 85 | summit_storm | rain | `tools/r3d/models/ladder/cosmos.py` | 1696 | 1492 | 456 | 4 | 29108 | eb397d6261383fea |
| 86 | tower_of_showers | volley | `tools/r3d/models/ladder/cosmos.py` | 3090 | 2000 | 520 | 5 | 42516 | a31f8b80545ceed5 |
| 87 | black_hole_blaster | vortex | `tools/r3d/models/ladder/cosmos.py` | 3396 | 2596 | 552 | 4 | 36168 | 35fc788c7988dd3e |
| 88 | supernova | mega | `tools/r3d/models/ladder/cosmos.py` | 2550 | 2196 | 384 | 4 | 27068 | b5e61304170284bd |
| 89 | omega_soaker | triple | `tools/r3d/models/ladder/cosmos.py` | 3760 | 2628 | 596 | 5 | 41356 | d408ba63545ad22b |
| 90 | macaron_blaster | volley | `tools/r3d/models/ladder/cosmos.py` | 3840 | 3504 | 564 | 3 | 37108 | 92fb9ae994d40aa3 |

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
