# Dinosaur Valley in 3D (2026-12-30, branch `w_dino`)

The sixteenth place on the journey (`dino`), built to `docs/WORLDS_TEMPLATE_2026-12-30.md`. Nothing here has been played by the owner, tried on a real phone or by a real finger, or heard.

## The stage (`src/r3d/worlds/dino/`)

A valley on a long warm evening. One mesh drawn from the back forward; every picture is painted on a canvas at load, so nothing is downloaded but the code.

| Part | File | What it is |
|---|---|---|
| Volcano | `dinoVolcano.ts` | a real cone with gullies that catch the sun on one side, a broken lip, light in its throat and three runs of lava. Upright it stands in the middle, under the bar at the top; sideways it is right of centre |
| River and footprints | `dinoGround.ts` | a river of lava in its crust, lit from inside, from the mountain's foot out to the side of the valley; a trail of three-toed prints as long as a gang member, going away up the middle |
| Tree ferns, ribs | `dinoGrowth.ts` | leaning trunks with nine to twelve fronds that reach out all round, each a bent card that sways; five pairs of ribs standing half out of the ground |
| Things | `dinoPlants.ts`, `dinoThings.ts`, `dinoBake.ts` | nest of eggs, cycad, low fern, horsetails, pink blooms, mossy rocks, two old bones, the far canopy and the cliffs |
| Life | `dinoLife.ts`, `dinoRules.ts` | the mountain breathes slow puffs, plates of crust sail down the river, the middle egg knocks every few seconds (and at once when water lands near the nest), dragonflies as long as an arm go by |
| Air and light | `dinoAir.data.ts`, `dino.light.data.ts` | a low sun from the left, long beams, steam low over the ferns, sparks and spores |

Kill switch: `?dinostage=0` in a test-link build (the place then plays on its painted backdrop), or the `dino` row in `STAGE_SWITCH`. One older row changed: the shared painted volcano for this place is taken out of `landmark.data.ts` (the stage has its own).

## The gang (`src/scenes/carnival/worlds/dino.gang.ts`)

Ten rigs of their own (`tools/r3d/rig/di_*.py`, shared kit `dino_plan.py`). Their mark is a red spotted hide pinned with a bone, which the boss wears too, and the V brow.

| Member | Role | Rig | How it moves |
|---|---|---|---|
| Hatch | fodder | `di_egg` | a hatchling that hops along still in its egg, half the shell for a hat |
| Curly | fodder | `di_ammo` | an ammonite whose shell spins on its axle as it goes |
| Swoop | flyer | `di_ptero` | a small pterodactyl beating ragged wings |
| Bonehead | sneak | `di_skull` | a fossil skull on little bone feet, its jaw chattering |
| Fiddlehead | sneak | `di_fern` | a curled fern that walks on its roots |
| Nippy | thief | `di_raptor` | a quick orange raptor with a coin |
| Tuft | carrier (70 gold) | `di_mammoth` | a woolly mammoth the size of a dog with a basket of loot |
| Blip | the one shooter | `di_lava` | a blob of lava in its own crust that rears back and spits |
| Bump | bruiser, 2 hits | `di_trike` | a baby triceratops |
| Big Bertha | mini-boss, 3 hits | `di_long` | a long-neck in a wreath of ferns |

The singer of this place is a T-rex, and so is the villain, so there is none in the gang. All but Swoop, Nippy and Tuft keep their faces to the camera (`sideways` in the pack). With the 3D bodies off, each member has a picture of itself: six are stills of our own models (`rig-pictures.py`), four are the place's older paintings.

Loot is the 3D trophy and crown. Set pieces: the pterodactyl, the egg and the two raptors that come out of it wear the gang's rigs; `amber_gem` has a still model of its own (`tools/r3d/models/c_amber_gem.py`). The big surprise is the giant fern and the bouncy crowd are the eggs, both gang rigs (the crowd was a painted shell with no body).

## The villain (`tools/r3d/rig/rumble_rig.py`)

Rex Rumble, 23 bones, seven clips (idle, attack, throw, hit, dizzy, defeat, gloat). He stands facing the player with a head as wide as his body, big yellow eyes under heavy brows and no hat, so his face reads at phone size. He winds up with a roar and a raised foot, throws with a stamp and a whip of the head, and his eyes turn to spirals when he is dazed. His missile is his existing row in the ammo registry (the dinosaur bone); nothing there changed. Switches: `?boss3d=0`, `?boss3dB=0`.

## Size

Everything is fetched where it is played (`placeStages.ts`, `packLoaders.ts`: one line each). The headroom under the 8 MB cap was 371.9 KB before and is 371.2 KB after (370.6 and 369.9 with the Desert merged): what is left there is this place's lines in the shared tables. The stage's code is 25 KB and the pack 4 KB.

## Checks and frames

All seen in headless Chrome on this Mac, driven by the capture tools, sound off, no page errors, 60 frames a second there:

| File | What it shows |
|---|---|
| `reports/dino-stage-gang.jpg` | 390x844 and 820x1180: the stage, the gang, the mini-boss |
| `reports/dino-desk.jpg` | 1280x720: the wider valley and the gang |
| `reports/dino-boss-phone.jpg` | 390x844: landing, idle, throw, struck, dazed, beaten |
| `reports/dino-win-phone.jpg` | 390x844: the singer freed, the map, and the arrival from the Jungle through the curtain, up to the first wave |

Also looked at: `?dinostage=0` on the painted backdrop. `hittable-log.mjs dino --secs 40`, three members level at the top (skull, egg, ammonite, then the pterodactyl), the trophy and the place's own set piece; nobody from another place. The first run had the fern on screen four times as often as anyone: a member that sways never leaves by itself, so the early pools now hold only those that cross.

Known and left: the ring that marks his weak point lies over one of his eyes (its place is the painted villain's, which still has to be right with the 3D off). His daze was filmed by holding his hurt pose with a debug hook, not reached in a fight. The plume is faint on a phone, where the bar at the top covers most of its climb. The next place (the Beach) was still painted on this branch.
