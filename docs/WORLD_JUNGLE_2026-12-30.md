# The Jungle in 3D (2026-12-31, branch `w_jungle`)

The fifteenth place on the journey (`jungle`), built to `docs/WORLDS_TEMPLATE_2026-12-30.md`. Nothing here has been played by the owner, tried on a real phone or by a real finger, or heard.

## The stage (`src/r3d/worlds/jungle/`)

A sunny clearing before a stepped temple, morning light coming through the canopy. One mesh drawn from the back forward; every picture is painted on a canvas at load, so nothing is downloaded but the code. The middle is kept pale (old slabs, light moss, mist behind) and the dark leaves keep to the edges, so a body always reads on a phone.

| Part | File | What it is |
|---|---|---|
| Temple | `jungleGeometry.ts`, `jungleStones.ts` | three real steps with their flat tops, a stair that comes out over them, a shrine with a warm light in its door and a smiling sun over it; carved bands and moss |
| Causeway | `jungleGeometry.ts`, `jungleStones.ts` | old slabs with moss between, from the temple's stair to the eye |
| Waterfall | `jungleGeometry.ts`, `jungleLife.ts` | a cliff of boulders, water that runs down it, foam, a pool with lily pads |
| Leaves | `jungleLeaves.ts`, `junglePlants.ts` | two rows of woods in the mist, palms, a great tree with roots and a vine, split leaves, ferns, a banana plant, bird-of-paradise flowers, hibiscus, mushrooms, and fronds, vines and a flower garland hung from the top |
| Life | `jungleLife.ts`, `jungleLifeRules.ts` | fireflies at the edges, blue butterflies that fly up when water lands, and a pair of eyes that blinks from a bush and ducks when it is splashed near |
| Air and light | `jungleAir.data.ts`, `jungle.light.data.ts` | four long shafts of light, three beds of mist, leaf shade on the near moss, pollen, slow leaves |

Kill switch: `?junglestage=0` in a test-link build (the place then plays on its painted picture), or the `jungle` row in `STAGE_SWITCH`. Three older rows changed: the shared painted temple is taken out of `landmark.data.ts` (the stage has its own), the place's grade in `placeLook.data.ts` is less yellow (stone and moss went lemon), and the middle set piece in `setPieces.data.ts` is the gang's macaw instead of the toucan, because the caged singer here is a toucan.

## Grumbo's Vine Gang (`src/scenes/carnival/worlds/jungle.gang.ts`)

Ten bodies of their own; their mark is a twisted vine garland with one pink flower. Four of them share the first waves at the same weight.

| Who | Role | Rig | What it is |
|---|---|---|---|
| Dart Frog Dot | fodder | `ju_frog` | an electric-blue dart frog with orange hands |
| The Bunch | fodder, the bouncy crowd | `ju_nana` | three bananas on one stalk; the middle one shouts |
| Racket | flyer, the middle set piece | `ju_macaw` | a scarlet macaw |
| Zing | fodder | `ju_fruit` | a hot-pink dragon fruit with a mouth full of seeds |
| Hypno Hiss | sneak | `ju_snake` | a violet hooded cobra |
| Major Midas | carrier | `ju_beetle` | a rhinoceros beetle pushing a ball of gold |
| Pockets | thief, the star set piece | `ju_monkey` | an orange monkey with your coin |
| Old Blockhead | shooter | `ju_mask` | a sandstone block that fell off the temple, ferns and mushrooms on its head, a bamboo pea-shooter |
| Snowball | bruiser, 2 hits | `ju_tiger` | a white tiger cub |
| Creeping Kate | miniboss, the big surprise | `ju_curtain` | a vine curtain on its log, with flytrap hands |

The brief named a tribal mask. It is a carved temple stone instead, so that it is nobody's people or costume. Loot: the trophy and the crown; the treat set piece is a golden idol with a model of its own (`golden_idol`). Seven members' painted stand-ins are stills of their own bodies, so nothing wrong shows with `?creatures3d=0`; the other three keep the paintings the place already had. The six whose faces are on one side only stay turned to the camera (`sideways` in `jungle.pack.ts`).

## The villain (`tools/r3d/rig/grumbo_rig.py`)

Grumbo, 20 bones, seven clips (idle, attack, throw, hit, dizzy, defeat, gloat): a slate gorilla with a big pale face, amber eyes, an underbite, and vines round his brow, chest and arms, all kept clear of his face. He winds up with an angry banana over his head. His missile is his existing row in the ammo registry (the angry banana); nothing there changed. Switches: `?boss3d=0`, `?boss3dB=0`.

## Size

Everything is fetched where it is played (`placeStages.ts`, `packLoaders.ts`: one line each): the stage is 33 KB of code, the pack 4 KB. The headroom under the 8 MB cap was 370.6 KB on main before and is 369.9 KB after: this place's lines in the shared tables.

## Checks and frames

All seen in headless Chrome on this Mac, driven by the capture tools, sound off, no page errors, 60 frames a second there:

| File | What it shows |
|---|---|
| `reports/jungle-stage-gang.jpg` | 390x844: the gang, the stage in play, the vine curtain, the monkey on its rope, and last the switch off |
| `reports/jungle-desk.jpg` | 1280x720 and 820x1180 |
| `reports/jungle-boss-phone.jpg` | 390x844: idle, wind-up, throw, struck, laugh, dazed, the last blow, the fall |
| `reports/jungle-arrival.jpg` | 390x844: from the Desert's win through the curtain to Grumbo, the cage and the first wave |
| `reports/jungle-win-phone.jpg` | 390x844: the freed singer, the count, the map, the next place |

`hittable-log.mjs jungle --secs 60`: nine of the ten gang members, the trophy, the crown, two of the place's own set pieces and the shared piggy zeppelin; nobody from another place. The first picture of the gang was posed: its members were spawned and moved into view by hand. The daze was brought on by a debug command (his hurt picture held up), not by play.

Known and left: the fight's own ring and shield cover part of Grumbo's face at times, as they do every villain's; sideways, the temple's shrine is partly behind the wave counter; upright, the great tree is mostly out of the frame until the eye slides; Creeping Kate is teal on green and is read by her mouth, eyes and log.
