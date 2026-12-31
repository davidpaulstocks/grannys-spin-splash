# The Desert in 3D (place 14, `desert`)

Built 2026-12-31 on branch `w_desert` from main `4b5c54da`, to `docs/WORLDS_TEMPLATE_2026-12-30.md`. Not played by a person, not heard, not on a real phone.

## The stage (`src/r3d/worlds/desert/`, switch `?desertstage=0`)

A camp at an oasis as the sun goes down. Nothing is downloaded: the sky, the sand and one sheet of things are painted on canvases at load.

| What | Where | How |
|---|---|---|
| Rock arch, sun behind it | `desertCamp.ts` | solid, with a throat that shows as the eye slides; the sun hangs in its mouth |
| Tent | `desertCamp.ts` | solid walls and a swooping striped roof, a painted lamplit doorway, a pennant |
| Ruin | `desertCamp.ts` | round carved columns, one broken, a beam |
| Dunes, pyramids, camel track | `desertLand.ts` | dunes with winding crests, gold on the sun's side and rose in the shade; prints that lead to the arch |
| Oasis, stone head, pots, camp, lanterns, signpost | `desertOasis.ts`, `desertThings.ts` | painted cut-outs |
| Life | `desertLife.ts`, `desertLifeRules.ts` | a caravan of three crosses behind the arch, before the dunes; hot air wavers there; rings spread on the pool, more when water lands near it |

The caravan's depth (-2.19) lies between the sky's (-2.2) and the arch's (-2.05) on purpose: `StageSplit` cuts the stage there. A unit test holds it.

Light: `desert.light.data.ts` (coral and violet) and the place's row in `placeLook.data.ts`, made less yellow. The old painted pyramid landmark is left out.

**Sand, not grass.** Three shared effects threw green blades on every ground. `src/r3d/worlds/groundBits.data.ts` now says what a landing or a splash throws up, by place; a place with no row still throws grass. The Wild West, the Car and the other indoor places have no row yet: one line each.

## The gang: the Sandy Bunch (`desert.gang.ts`, `desert.rigs.data.ts`)

Ten rigs, a broad collar of turquoise, coral and gold beads on each. Early weights are 8, 8, 8, 7.

| Member | Role | Rig | What it is |
|---|---|---|---|
| Scuttle | fodder | `de_scarab` | scarab with a crest of spikes |
| Slice | fodder | `de_melon` | hopping slice of watermelon, all teeth |
| Rug Rat | flyer | `de_rug` | flying carpet |
| Dizzy Dust | sneak | `de_devil` | terracotta sand devil |
| Lookout Lou | thief | `de_meerkat` | meerkat with your coin |
| Cleocatra | carrier | `de_cat` | night-blue stone cat |
| Basket Case | shooter | `de_cobra` | cobra in a hopping basket |
| Loo Roll Larry | bruiser, 2 hits | `de_mummy` | mummy with a loo-roll head |
| Tut-Tut | bruiser, 3 hits | `de_tomb` | a gold tomb whose lid is his jaw |
| The Great Grump | miniboss | `de_pyramid` | a pyramid whose top half is a mouth |

Six of them (melon, tomb, pyramid, rug, mummy, scarab) keep their faces to the camera (`sideways`). Every member has its own correct still for play without 3D. Loot is the 3D trophy and crown. Set pieces: the sand devil and the carpet wear the gang's rigs; `golden_lamp` has a still model of its own. The big surprise is the melon, the bouncy crowd the meerkats.

## The villain (`tools/r3d/rig/sultan_rig.py`)

The Sting Sultan: a fat scorpion with a big face, a small crown set back so it hides nothing, claws and a sting. 23 bones, seven clips. His missile is his existing row in the ammo registry (the blob of green goo). Switches: `?boss3d=0`, `?boss3dB=0`.

## Size

First-download headroom 371.9 KB before, 370.6 KB after, both built and measured here. The stage's code (29 KB), the pack (4 KB), the rigs and the stills are fetched only where they are played.

## Checks and frames

Headless Chrome on this Mac, driven by the capture tools, sound off, 60 frames a second there, no page errors in the runs:

| File | What it shows |
|---|---|
| `reports/desert-stage-gang.jpg` | 390x844: the stage, the gang, the set pieces, the miniboss, the villain, the switch off |
| `reports/desert-desk.jpg` | 1280x720 (820x1180 was also looked at) |
| `reports/desert-boss-phone.jpg` | 390x844: idle, wind-up, throw, a hit, dazed, the last blow, the fall (taken before the arch and the ripples were last adjusted) |
| `reports/desert-win-arrival.jpg` | 390x844: the win and the way on to the Jungle; the arrival from the Wild West through the curtain |

`hittable-log.mjs desert --secs 40`: nine of the gang, the trophy, the shared pinata and the place's own set pieces; nobody from another place.

## Known

- A golden lamp seen flying is half hidden by the shared puffs of its own trail.
- The aim ring sits over the Sultan's face while he is dazed, so his spiral eyes are hard to see on a phone.
- Upright, the stone head and the tea things are cut by the left edge when the eye slides right.
- In the middle distance the sand's ripples can look a little like planks.
- The next place (the Jungle) was still painted on this branch.
