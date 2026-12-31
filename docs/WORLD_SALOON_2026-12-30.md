# The Wild West in 3D (2026-12-30, branch `w_saloon`)

The thirteenth place on the journey (`saloon`), built to `docs/WORLDS_TEMPLATE_2026-12-30.md`. Nothing here has been played by the owner, tried on a real phone or by a real finger, or heard.

## The stage (`src/r3d/worlds/saloon/`)

A frontier street an hour before sundown. One mesh drawn from the back forward; every picture is painted on a canvas at load, so nothing is downloaded but the code.

| Part | File | What it is |
|---|---|---|
| Houses | `saloonTown.ts`, `saloonFronts.ts`, `saloonParts.ts` | solid houses with a side wall, a shingle roof, a taller false front, a boardwalk, an awning on posts and the shade they throw: the saloon in the middle, the store and the bank turned in either side; sideways also the livery barn and the hotel. No words: notes, a star, coins, a bed, a horseshoe on the signs |
| Desert | `saloonThings.ts` | table mountains, a water tower, a covered wagon (sideways), sage |
| Street | `saloonThings.ts`, `saloonBake.ts` | packed sand with wheel ruts, trough, hitching rail, barrels, cart wheel, hay, a saguaro, bunting |
| Life | `saloonLife.ts`, `saloonLifeRules.ts` | the swing doors are two real leaves on hinges that swing every few seconds, and at once when water lands near them; a pale tumbleweed hops across the far street |
| Air and light | `saloonAir.data.ts`, `saloon.light.data.ts` | a low sun from the left, long beams, dust and bits of straw |

Kill switch: `?saloonstage=0` in a test-link build (the place then plays on its painted barn), or the `saloon` row in `STAGE_SWITCH`. Two older rows changed: the shared painted water tower for this place is taken out of `landmark.data.ts` (the stage has its own), and the place's grade in `placeLook.data.ts` is less yellow (the sand went lemon).

## Black Bart's Bandana Bunch (`src/scenes/carnival/worlds/saloon.gang.ts`)

Ten rigs of their own (`tools/r3d/rig/sa_*.py`, shared kit `saloon_plan.py`). Their mark is his red spotted bandana and the V brow.

| Member | Role | Rig | How it moves |
|---|---|---|---|
| Beans Billy | fodder | `sa_can` | an angry tin of beans that hops, its lid flapping |
| Tumbleweed Ted | fodder | `sa_tumble` | a ball of twigs that rolls along |
| Buzzard | flyer | `sa_buzzard` | beats ragged wings, bald pink neck stretched out |
| Rattlesock | sneak | `sa_sock` | a rattlesnake made of an odd sock, a maraca for a rattle |
| Nugget | carrier (70 gold) | `sa_cart` | a runaway mine cart full of gold |
| Bandit Raccoon | thief | `sa_raccoon` | tiptoes with the loot |
| Prickly Pete | the one shooter | `sa_cactus` | a cactus with its hands up that rears back and spits |
| Deputy Star | bruiser, 2 hits | `sa_star` | a crooked sheriff's badge with a moustache and boots |
| Swingin' Doors | bruiser, 3 hits | `sa_doors` | the saloon's own doors, flapping at you |
| Honky-Tonk Hank | mini-boss, 3 hits | `sa_piano` | an upright piano whose keys are its teeth |

The singer of this place is an armadillo, so there is no armadillo in the gang. The star, doors, can, tumbleweed and cactus keep their faces to the camera (`sideways` in the pack): at a full turn the frames showed only their backs.

Loot is the 3D trophy and crown. Set pieces: the giant tumbleweed and the raccoon wear the gang's rigs, and `golden_horseshoe` has a still model of its own (`tools/r3d/models/c_golden_horseshoe.py`). The big surprise is the swing doors, a gang rig. The bouncy crowd was the painted magpie; it is now the tumbleweed, which has a body.

## The villain (`tools/r3d/rig/bart_rig.py`)

Black Bart, 23 bones, seven clips (idle, attack, throw, hit, dizzy, defeat, gloat): black hat, bandana mask, long coat, patched jeans, a sack of gold and a coil of rope. He winds up by whirling a lasso over his head, his mask dropping off a roar. His missile is his existing row in the ammo registry (the lucky horseshoe); nothing there changed. Switches: `?boss3d=0`, `?boss3dB=0`.

## Size

Everything is fetched where it is played (`placeStages.ts`, `packLoaders.ts`: one line each). The headroom under the 8 MB cap was 377.0 KB before and is 376.3 KB after. What is left there is this place's lines in the shared tables.

## Checks and frames

All seen in headless Chrome on this Mac, driven by the capture tools, sound off, no page errors, 60 frames a second there:

| File | What it shows |
|---|---|
| `reports/saloon-stage-gang.jpg` | 390x844: the stage in play, the gang, the set pieces |
| `reports/saloon-desk.jpg` | 1280x720: the wider street and the gang |
| `reports/saloon-boss-phone.jpg` | 390x844: landing, idle, wind-up, throw, struck, the last blow |
| `reports/saloon-win-phone.jpg` | 390x844: count-up, cage, burst, Dusty Ada's card, the map, the next place |

Also looked at: 820x1180, and `?saloonstage=0` on the painted barn. `hittable-log.mjs saloon --secs 40`: tumbleweed, can, star, sock and buzzard, the trophy and the place's own set piece; nobody from another place. That is the first wave; the others were spawned by hand for the frames.

The golden horseshoe was made thicker and more open after the frames were taken: its last shape was seen only in the model viewer.

Known and left: his face is small and shaded by the hat on a phone; the laugh was filmed but not looked at, and the daze was not caught (the tool timed out waiting for it), so that clip was seen only as a Blender still; upright, the store and the bank are half out of the frame; the scenery's own tumbleweed looks a little like Ted, only paler, smaller and without a face; the next place (the Desert) is still painted.
