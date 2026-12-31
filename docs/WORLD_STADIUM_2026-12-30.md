# The Football Stadium in 3D (2026-12-30, branch `w_stadium`)

The ninth place on the journey, built to `docs/WORLDS_TEMPLATE_2026-12-30.md`. Nothing here has been played by the owner, tried on a real phone or by a real finger, or heard.

## The stage (`src/r3d/worlds/stadium/`)

Its own geometry (the Kitchen's and Toy Shop's way), one mesh drawn from the back forward, with every picture baked on a canvas at load: no download.

| Part | File | What it is |
|---|---|---|
| Pitch | `stadiumPitch.ts` | mown stripes, goal line, both boxes, the D, a goal with modelled posts and a net, a ring of advertising boards with no words on them (star, drop, note, ball, boot) |
| Stands | `stadiumStands.ts` | two tiers bent round the goal; the nearest rows are modelled fans (body, head, hair or cap) in many skins and team colours, the far rows are painted strips |
| Lamps, bunting, screen | `stadiumProps.ts`, `stadiumBake.ts` | two floodlight towers, bunting over the goal, an evening sky with a low sun |
| Pitch side | `stadiumThings.ts` | dugout, water bottles, cones, television camera, kit bag |
| Life | `stadiumLife.ts` | cameras flash and a few fans jump up; a splash on the pitch sets them all off |
| Air and light | `stadiumAir.data.ts`, `stadiumLight.data.ts` | warm sun from the left, white lamp beams, ticker tape |

**Download** (since replaced by the rule for every world, docs/LAZY_WORLDS_2026-12-30.md). The set's code (`stadiumSet.ts` and what it uses, 18 KB) is imported when the place is played, from `stadiumStage.ts`'s `art()`; `tools/budget-check.ts` has a line for that chunk. Counted at start-up it had cost 17 KB more. What is left in the first download is 6 KB of rows (gang, rigs, light, switch): headroom 347.2 KB before, 341.2 KB after. The other places' stages are still counted at start-up and could move the same way. A set that fails to load leaves the painted backdrop (the shared rule for failed art; not tried here).

Kill switch: `STADIUM_STAGE_ON`, or `?stadiumstage=0` in a test-link build (the place then plays on its painted picture). The environment's old pylon landmark for this place was taken out of `landmark.data.ts`: the stage has its own towers and the two overlapped.

## Referee Red-Card's Crew (`src/scenes/carnival/worlds/stadium.gang.ts`)

Ten rigs of their own (`tools/r3d/rig/st_*.py`, shared kit `a_stadium.py`), all with the thick V brow; those with a neck wear the pink and blue team scarf with a gold star.

| Member | Role | Rig | How it moves |
|---|---|---|---|
| Own Goal | fodder | `st_ball` | an angry football that hops, and at a run rolls right over |
| Sly Cub | fodder | `st_fox` | a fox on its hind legs with a stolen pie |
| Scarf Snake | flyer | `st_scarf` | eight bones in a chain, so the wave runs down its length; snaps its jaws |
| Corner Flag | sneak | `st_flag` | hops on its spike with a clod of turf; its cloth ripples and it whips |
| Golden Boot | carrier (70 gold) | `st_boot` | its toe is its mouth and claps on every step |
| Ticket Tout | thief | `st_tout` | a weasel in a long coat creeping with a fan of tickets |
| Pea Whistle | the one shooter | `st_whistle` | flaps its cord, rears back, spits |
| Boom Drum | bruiser, 2 hits | `st_drum` | beats its own skin as it walks |
| Spike the Keeper | bruiser, 3 hits | `st_keeper` | a hedgehog in goal, arms wide, shuffling side to side |
| Number One | mini-boss, 3 hits | `st_hand` | the giant foam hand: wags its finger, pokes, swoons |

Loot is the 3D trophy and crown. The set pieces and big surprises use pictures that already had rows for this place: the foam hand, the hedgehog and the scarf wear the gang's rigs, and `golden_football` has its own still model (`tools/r3d/models/c_golden_football.py`). `GROUNDED_PLACES` and `DEPTHFIRE_PLACES` include the place; the motion classes are in `stadium.motion.ts` and spread into `CLASS_OF` in one line, because `grounded.data.ts` is close to 300 lines.

## The villain (`tools/r3d/rig/referee_rig.py`)

Referee Red-Card, 19 bones, modelled over his painting: striped shirt, cap, waxed moustache (two halves that move on their own), a whistle in his grin, a red card in his fist. He **kicks** his missile: the wind-up draws his leg right back and blows the whistle, the throw swings it through. Beaten, the grin slides into the skull and a dizzy face slides out, the whistle drops on its cord, and he ends sitting on the grass. The missile is his existing row in the ammo registry (the angry football); nothing there changed. Switches: `?boss3d=0`, `?boss3dB=0`, as for Jack and Grimm.

The flag, whistle, drum, keeper, hand and scarf shuffle along facing the camera (`STADIUM_SIDEWAYS`, the crab's rule): their faces are on one flat side, and at a full turn the frames showed only a pole, a drum's hoop or the back of a whistle.

## Checks and frames

All seen in headless Chrome on this Mac, driven by the capture tools, sound off:

| File | What it shows |
|---|---|
| `reports/stadium-world-phone.jpg` | 390x844: the stage as wave one opens, two moments of a wave with the gang, the villain |
| `reports/stadium-world-desk.jpg` | desktop: the gang and the villain |
| `reports/stadium-boss-phone.jpg` | 390x844: landing, idle, wind-up and kick, struck, the last blow and count-up |
| `reports/stadium-win-phone.jpg` | 390x844: last blow, count-up and chest, cage, card, map, next place |

`hittable-log.mjs stadium --secs 40`: ball, fox, boot, whistle and scarf from the gang, the trophy, the crown and the place's own set-piece star; nobody from another place. That is wave one only: the others were spawned by hand for the frames.

Known and left: with the switch off (or on a device with no 3D) Own Goal wears the painted `ball`, which is a bowling ball: a painted football is wanted; from behind or far to the side the football is a plain ball with no face; the villain's face is small under his cap on a phone; the next place (cricket) is still painted.
