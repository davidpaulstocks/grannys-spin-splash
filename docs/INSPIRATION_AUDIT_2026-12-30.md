# Inspiration audit (2026-12-30)

Owner: "Look at all the instructions and opportunities and inspiration I gave you from those Instagram links and see where else we could push the look, feel and behaviour of the game ... it still feels very basic, considering the opportunity to transform the game visually in 3D."

Read: `RESEARCH_3D_INSTAGRAM_2026-12-27.md` (posts 1-5), `..._POST6_`, `..._POST7_`, `RESEARCH_RICHNESS_POST9_`, `STRATEGY_3D_`, `ROADMAP_3D_2026-12-28.md`, `RESEARCH_3D_ENGINES_`, `GARDEN_LOOK_BRIEF_2026-12-29.md`, `R3D_ASSET_LOG.md`. **Evidence method:** each row below was checked by searching `src/r3d`, `src/scenes/carnival`, `tools/r3d` and `public/r3d` (named files), not by looking at every effect on screen; "built" means code exists and is on in the 3D link, and I have not verified how strong each looks to a player. The Garden is the only place with the full look (air, grade, ground, life); stages also exist for the Kitchen, Toy Shop, Workshop and Funfair (`stagePlaces.data.ts`); the other 20 places have none.

Marks: **B** built, **P** partly built, **N** never built, **X** deliberately skipped by the roadmap (not counted as a miss).

## Audit

| Idea (source) | Mark | Evidence |
|---|---|---|
| Instancing: many bodies in one draw (post 4, 7, 9) | B | `InstancedMesh` in `CreatureBatch`, `ProjectileBatch`, `Bomb3d`, `BakedBatch` |
| meshoptimizer: small models (posts 1, 3) | B | meshopt decoder in `models/loadModel.ts`, `readModel.ts`; models are 12-40 KB each (`R3D_ASSET_LOG.md`) |
| Blender to glTF pipeline (posts 4, 5) | P | launcher models are Blender scripts (`tools/r3d/models/*.py`, `build-models.mjs`) run headless; Blender MCP itself never used; creatures are our own relief/shape builds, not Blender models |
| Plan first, hardest-five list, perf target with before/after (post 4) | B | roadmap gates G0/G1, `reports/r3d-perf-*` harness |
| Skeletal animation (ozz-animation, post 1/3) | P | our own skinned bodies for the gang (`src/r3d/rigged`, `tools/r3d/rig`); ozz not used; only the gang is rigged, the other ~140 creatures are rigid models posed in code |
| Noise for procedural ground (FastNoise, posts 1/3, 9 "procedural noise") | P | `look/ground/noise.ts`, `lawnBake.ts`, paper grain in `paint/` ; Garden only |
| Colour grade (post 7 "color grade", 9 "ACES last") | P | Garden `GRADE` + sky bands in `look/air/air.data.ts`; no per-world grade for the other 24; no tone-mapping flag anywhere (0 hits) |
| Depth fog / haze / layered mist (post 6 shaft-depth, 9 "volumetric fog") | B | `look/air` haze layers and four sun beams (Garden); `worlds/airSpec.ts` per stage place |
| Light shafts through leaves (post 9) | B | `SUN.beams` in `air.data.ts` |
| Soft shadows (blob) and baked contact shade (posts 7, 9) | B | `paint/groundShadow.ts`, Launcher3d, creature shadows |
| Rim light and two-step toon ramp with Ink outline (roadmap rule) | B | `toon.ts`, `creatureMaterial.ts`, inverted-hull ink in `CreatureBatch` |
| Parallax depth layers (post 6 shaft-depth, roadmap S1) | B | diorama stage layers, `StageLayer`, `CoverFlats` |
| Camera low over the shoulder (post 6 hedge-camera) | B | `CamRig.ts`, `diorama/stageLens.ts`, barrel-view rig |
| Camera sway with aim, push-in on a boss (roadmap) | B | `CamRig`, `PushIn.ts`, `look/air/cameraLife.ts`, `stage/StageDrama.ts` |
| Creatures come in from far (post 6 paper-forest popping up ahead) | B | `ARRIVE` in `stage/stage3d.data.ts`, `loomOf`, boss looms |
| Ambient motion: drift, dust, sparks, sleeping cat (post 9, roadmap) | P | `look/life/*` (Drift, Ambient, Sparks, SleepingCat): Garden and a little of the Kitchen only |
| Juice: hit-stop, shake, flash (own brief) | B | `scenes/carnival/juice`, `charge/BlastFx`, `CarnivalFx`, `SingerHit` |
| Particles for splash (Effekseer, post 1/3) | P | own pool (`ProjectileBatch`, `impactPool`, `waterParticle/splashVFX`); Effekseer not used and need not be |
| Plasma exhaust / trails (post 7) | P | projectile trails (`projectile.data.ts` `trail`), flame/rainbow kit shots; no glow on them |
| Fake bloom: additive glow sprites on coins, gold, water, weak point (post 9, ordered checklist item 6) | P | glow sprites exist on the Garden (halos in `Creatures3d._halo`, `Sparks`); not a systematic "everything bright glows" pass, nothing on the other worlds |
| Real bloom pass (post 7, 9) | X | skipped by roadmap rule (no post-processing); half-res optional, never tried |
| Motion blur (post 7, 9) | X (streaks N) | blur skipped; **speed streaks / smear on the bomb never built** (post 9 checklist item 9): `streak` hits are the wood sheen only |
| Season / time-of-day shift (post 6 season-shift) | N | no `season`, no sky that changes over a run or between places |
| Water colour that warns (shoal-depth), lake-wake, river route (post 6) | N/P | a wake/ripple only in `worlds/kitchen/kitchenLife.ts`; nothing in a water world (Under the Sea, Speedboat, Beach have no stage yet) |
| Landmark visible after three turns (dome-approach, post 6) | N | no per-world landmark silhouette on the far layer |
| Paper-grain noise on cut-outs (post 9 #1) | B | `paint/paint.data.ts`, `paintShader.ts` (grain) |
| Normal maps, roughness maps, PBR, shadow maps, displacement, planar reflection, high-poly, SSAO (posts 7, 9) | X | roadmap rule 2; `shadowMap` and `toneMapping` have zero hits on purpose |
| Greebles / hero detail (post 7) | N | launchers are 1,200-3,400 tris, bosses are 9k at most; no added panel/vent detail on the hero objects |
| Clear coat / painted highlight stripe on the launcher (post 9 #7, faked) | N | no highlight stripe pass on `Launcher3d` materials |
| Jolt physics (posts 1, 3, 4 "physics") | N | not installed; bombs fly on a closed-form arc (`bombPath.ts`); ricochet, bouncing creatures, knocked props would need it; the Garden's `joltRoll` is a hand-made sway, not Jolt |
| Fixed-timestep car-feel, 4 camera views (post 4) | N | one camera; no multi-view; fine for the genre |
| Cinematic slow tour camera (post 4 prompt 6) | N | no world-intro fly-through, no boss-defeat orbit, no finale tour (`CamRig` pushes and sways only) |
| Procedural sound (post 4) | B | the synthesised instruments (`audio/orchestra/synth`) |
| Material Maker textures (posts 1/3) | P | procedural ground/foliage bakes in `look/ground` fill the same role; no external tool |
| Wicked Engine, Terrain3D, godot_voxel, Recast, Unreal/Unity plugins, Audio2Face, ACE-Step (posts 1-5) | X | engine-bound or not shippable on Poki; see `STRATEGY_3D` |
| Per-creature behaviour, "smart NPC crowds" (post 1/3) | P | `creatureLife.ts` gives each body a bob, look-at-aim and flinch; the rigged gang has clips; **no group behaviour** (herds, a creature looking at its neighbour, reactions to a chain), no per-species idle |

**Where the owner's feeling comes from (my reading):** the build has the cheap framing pieces (depth, haze, sun, grade, ink outline, instancing) but they exist in **one place**: the Garden. 20 places have no stage at all and 4 have a stage with a thin look. And the *behaviour* side of the inspiration (crowds that react, a camera that performs, weather/time, landmarks) is mostly unbuilt.

## Unbuilt, ranked by visual impact per cost on a phone

Cost is the frame and download cost on a weak phone (`LOW_POWER` and the throttled-Chrome proxy only; real phone untested).

| Rank | Idea | Impact | Cost | Why this place |
|---|---|---|---|---|
| 1 | **A grade and sky-fog row for every place** (uniform values per place, as the Garden's `GRADE`/`SKY_BANDS`) plus an ACES-like tone flag on the overlay | very high: gives all 25 worlds an identity at a glance, the strongest lever in post 9 | very low (uniforms, 0 KB) | the shader work is done; it is data |
| 2 | **Glow everywhere that should glow**: one additive glow sprite per coin, gold, weak point, padlock flash, water burst (post 9 fake bloom) | high: reads as "premium" at once | low (instanced additive sprites) | no pass, so safe on `LOW_POWER` with fewer sprites |
| 3 | **Speed streaks and a smear frame on the bomb and the big chain hits** (post 9 #9, instead of motion blur) | high for feel | very low | `Bomb3d` already instanced |
| 4 | **Group reactions in the crowd**: neighbours turn to the hit one, flinch in a wave, cheer when the chain pays; per-species idles (`creatureLife`/`creaturePose`) | high: the "smart NPC crowd" idea; makes the world feel alive not placed | low-medium (CPU, no new art) | uses poses that exist |
| 5 | **Camera performs**: a short world-intro fly-in, a gloat dolly on the boss, an orbit on the cage break, a pull-back on the Frenzy (post 4 cinematic key) | high at the moments that matter (entrance, win) | medium (staging, must never move the play plane under a finger) | `CamRig`/`StageDrama` exist |
| 6 | **Time/season/weather shift**: the sky grade drifts over a show or between places; leaves in the Garden, snow in Antarctica, rain on the Haunted House (post 6 season-shift) | medium-high | low (grade uniforms plus a particle row) | reuses #1 |
| 7 | **A landmark silhouette per place on the far layer** (dome-approach) | medium: every world recognisable from the first frame (the owner said the world thumbnails were not) | low (one painted cut-out each, on demand) | uses existing layers |
| 8 | **Painted highlight stripe / clear-coat fake on launchers and the boss** | medium | very low | `toon.ts` ramp step |
| 9 | **Ambient life in every stage place** (drift, dust, a sleeping character per world) | medium | low per place | `look/life` pattern |
| 10 | **Water wake/ripples and colour warning** in water worlds | medium, only for 4-5 worlds | low-medium | needs stages first |
| 11 | **Hero detail on the bosses only** (greebles: extra pieces) | medium, bosses only | medium (modelling) | 25 bosses |
| 12 | Half-resolution real bloom, optional | medium | medium and a phone risk; behind the frame-rate kill switch | after 1-3 |
| 13 | Jolt physics for ricochet / knocked props | medium, a new verb | high (1-2 MB wasm, rewrite of hit paths) | only if a design needs it |
| X | PBR, shadow maps, reflections, motion blur, normal maps | skip | | already decided |

## 24-hour work packages (disjoint files, so helpers do not conflict)

Each is one worktree, one branch, kill switch + `?name=0` in test builds, nothing traced per frame, `LOW_POWER` gets a cheaper variant, no gameplay number touched, evidence frames at 414x896 and 1280x720 with the owner's link.

| Package | Owns (only these) | Does |
|---|---|---|
| **V1 Lighting and post** | `src/r3d/look/air/*`, `src/r3d/worlds/airSpec.ts`, `air.data.ts`, new `src/r3d/look/glow/*` | rank 1 (grade + fog row per place, tone flag), rank 2 (glow sprites), rank 6's grade drift (the uniform half) |
| **V2 Materials and stylisation** | `src/r3d/toon.ts`, `src/r3d/paint/*`, `creatureMaterial.ts`, launcher material code in `src/r3d/launcher/Launcher3d.ts` (material only) | rank 8 (highlight stripe), grain per world, boss hero detail (rank 11) for the Garden's boss only first |
| **V3 Creature animation and behaviour** | `src/r3d/creatures/creatureLife.ts`, `creaturePose.ts`, `crowd.ts`, `src/r3d/rigged/*` clip data | rank 4 (group reactions, per-species idle, chain cheer) |
| **V4 Camera and FX** | `src/r3d/CamRig.ts`, `camRules.ts`, `src/r3d/stage/*`, `src/r3d/bomb/*`, `src/r3d/projectiles/*`, `src/scenes/carnival/juice/*` | rank 3 (streaks and smear), rank 5 (intro fly-in, gloat dolly, orbit on cage break, Frenzy pull-back) |
| **V5 Environment life** | `src/r3d/look/life/*`, `src/r3d/worlds/<place>/*` except `airSpec.ts`, new landmark art loader | rank 7 (landmark per place), rank 9 (ambient per place), rank 6's particle half (leaves, snow, rain), rank 10 later |

Merge order: V1 and V2 first (data and material only), then V3, V4, V5. V1 touches only look/air; V5 must not edit it (it reads the grade). The Scarecrow fix of today (`PendingBodies`, `DioramaHost` deferral) belongs under V3/V4 review: V3 should not re-add a sticker fallback for a villain.

**Not verified:** every "built" mark is from the code, not from watching it; none of this was seen on a real phone; the ranking is judgement, not a fit-test result. The roadmap's own estimate stands: 3D feel alone is worth about 0 to 3 points at the 3-minute mark.
