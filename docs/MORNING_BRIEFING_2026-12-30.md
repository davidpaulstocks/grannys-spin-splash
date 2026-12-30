# Morning briefing, 30 Dec 2026

Main is at the latest push (see `git log`). Everything below was checked by tests and in headless browsers; **none of it has been played by you on a real phone or iPad, and no sound was heard.**

## Done overnight (all merged to main, tests 6,652 passing, budget 7.49 MB, 520 KB headroom)
- **Touch round 1 + 2** (`docs/GARDEN_TOUCHFIX_2026-12-30.md`): finger-sized hit circles, shorter aim reach, finger taps throw like a click, chasing bombs are never flown over their target, near-misses count. Harness (scripted thumb, not a real one): taps 81/86/86% (414 phone / 390 phone / iPad), pulls 70/71/67%. Mid-band pulls still only 44-57%; the 75%-everywhere target was **not** met. Kill switch `?touchfix=0`.
- **Characters** (`GARDEN_CAST2`, `GARDEN_RIGALL`): old/new mix removed (retired characters map to the gang), ten Blender-rigged gang members that walk, turn, wind up and tumble; crowds are baked for phones. Blending against the foliage was fixed but is **unmeasured**.
- **Stage drama** (`GARDEN_STAGE3D`): camera slides with aim, draws in on charge, kicks on hits, boss dolly, creatures fly in from the distance. Whether it feels good or nauseating is unknown.
- **Four more 3D worlds**, one shared mechanism (`WORLDS_TEMPLATE`, `WORLD_KITCHEN/WORKSHOP/TOYSHOP/FUNFAIR`): Kitchen, Workshop, Toy Shop, Funfair each with a stage, a ten-strong gang and a boss. Known thin spots: Workshop and Toy Shop waves look sparse, Toy Shop bunting missing upright, no Toy Shop singer model, pinata/zeppelin set pieces still appear.
- **3D shipping switch** (`SHIP3D`): 3D is now a dealt arm `world3d`, 50/50, in the plain Poki build. Devices without WebGL2, 3 GB or 4 cores play 2D. Under 26 fps for 3 s it switches itself off. **Decision for you: 50/50 or 100% 3D?**

## Poki
- Build **30a** (version 5c04ee9b): playtest of ten read (`PLAYTEST_30A_READ_2026-12-30.md`). 3D appeared and worked for the three players dealt it; clean SDK events, no errors. Players left in wave 1 after few finger hits, or at the wave-1 win. Qualitative only.
- Build **30b** (version 38d7b0a7, main c783107c): Inspector 7/7, pause by Escape verified (stop then start, no duplicates; the on-screen pause button was not confirmed). **Player Fit Test started 05:16 UTC**; at 07:13 it showed 212 of 500 plays, average 1m 36s (bar: over 3 min and 25% at 3 min+). Not complete, no verdict yet. Previous best average 2m 3s; 28a was 1m 48s.

## Open / next
- Read the 30b fit test when complete (`/playerfit`, then Game Events by `world3d/on|off`).
- Playtest asks: easier first finger hits near the thumb, wave-1 win flowing straight into wave 2 with a reward, shorter phone opening, smaller touch ring.
- Untested: phone frame cost of rigged/baked creatures, balance of non-Garden worlds, `Texture key already in use: gun_*` errors, +1 MB initial growth untraced, funnel names at the 115 ceiling, CLAUDE.md not yet updated for 25-30 Dec.
