# On the Train in 3D (2026-12-31, branch `w_train`)

The twelfth place on the journey, built to `docs/WORLDS_TEMPLATE_2026-12-30.md` and its lazy code rule. Nothing here has been played by the owner, tried on a real phone or by a real finger, or heard.

## The stage (`src/r3d/worlds/train/`)

An old dining carriage, seen across: its own geometry, one mesh drawn from the back forward, every picture painted on a canvas at load (no download).

| Part | File | What it is |
|---|---|---|
| Wall | `trainWall.ts`, `trainGeometry.ts` | a painted bay repeated edge to edge: a curtained window, panelling, a table laid for tea, a lamp on each pillar, a brass rack of luggage above. Upright shows two windows about the middle, sideways about five |
| Seats | `trainGeometry.ts` (`seatSide`) | winged seats in pink, blue and orange, in the round: the painted end's outline runs back to the wall |
| Floor | `trainThings.ts`, `trainBake.ts` | a trellis carpet with a wheel medallion, a newspaper, dropped tickets |
| Edges | `trainThings.ts` | trunks, a mail bag, a milk churn, hat boxes, a guard's lantern, an umbrella stand |
| Country | `trainCountry.ts`, `trainLife.ts` | three strips at their own speeds behind the glass (hills and sky, cottages and a church, hedges and telegraph poles with their wires), shifted by the camera like something far off |
| Light | `trainLife.ts` | the windows' sun on the carpet, crossed by the shadows of passing trees; lamps that glow, brightest in a tunnel (the first at 15 s, then every 34 s, about 3 s long) and flaring when a bomb bursts |

The moving country is drawn over the still stage with the window's own curtains and bars laid back on top, because on a lean device the still stage is one flat picture drawn first. A device with no life on it sees a still, painted view. The shared viaduct landmark was taken out for this place (`landmark.data.ts`): it stood inside the carriage.

Kill switch: `trainstage` in `STAGE_SWITCH`, or `?trainstage=0` in a test-link build (the place then plays on its painted picture).

## Black Cinder's Dining Car (`src/scenes/carnival/worlds/train.gang.ts`)

Ten rigs of their own (`tools/r3d/rig/tr_*.py`, shared kit `train_plan.py`). Their mark is a porter's red cap with a brass badge and the thick V brow.

| Member | Role | Rig | How it moves |
|---|---|---|---|
| Grab Bag | fodder | `tr_bag` | a carpet bag that hops, its brass mouth snapping, a sock for a tongue |
| Clipper | fodder | `tr_punch` | a ticket punch on its own two handles, biting |
| Coo-Coo | flyer | `tr_pigeon` | a stout station pigeon with a stolen ticket |
| Hot Air | sneak | `tr_puff` | a cross cloud of steam trailing the whistle it came out of |
| Golden Ticket | carrier (70 gold) | `tr_ticket` | sprints, folding along its tear line |
| Light Fingers | thief | `tr_mouse` | a mouse in a guard's coat with a watch as big as his head |
| Stop Light | the one shooter | `tr_lamp` | a red eye and a green one, a signal arm that chops |
| Hot Drop | bruiser, 2 hits | `tr_trolley` | a tea trolley ridden by its teapot; the lid jumps |
| Bumper | bruiser, 3 hits | `tr_buffer` | a sprung buffer that shoves its plate at you |
| The Left Luggage | mini-boss, 3 hits | `tr_stack` | three suitcases swaying, the middle one all teeth |

Loot is the 3D trophy and crown. The set pieces (steam puff, guard mouse, golden ticket) and the big surprise (the suitcases) use pictures these rigs wear, so all have bodies. The place's bouncy surprise is now the pigeon, not the jackdaw, for the same reason. The ticket, the buffer and the signal have their faces on one flat side and never turn it away (`sideways` in the pack).

## The villain (`tools/r3d/rig/cinder_rig.py`)

Black Cinder, 21 bones, modelled over his painting: a tank engine on two legs with a grin across his smokebox door, a cab behind, three wheels a side, gauntlets and a cow-catcher. He winds up with one fist high and fire coming out of his chimney, and hurls his coal (the `cinder` row that was already in the ammo table). Struck, his eyes slip inside the boiler and spirals come forward; soaked, the chimney flops over; beaten, he sits down behind his cow-catcher.

## Download

All of it is fetched only when the place is played: `train.pack.ts` and `trainStage.ts`, one import line each. First-download headroom 377.0 KB before, 376.5 KB after (rows only).

## Checks and frames

Seen in headless Chrome on this Mac, driven by the capture tools, sound off, no page errors:

| File | What it shows |
|---|---|
| `reports/train-world-phone.jpg` | 390x844: the stage as a wave opens, two moments of a wave with the gang, the mini-boss, and the painted fallback (`?trainstage=0`) |
| `reports/train-thief-phone.jpg` | 390x844: the guard mouse and the carpet bags on the run |
| `reports/train-world-desk.jpg` | 1280x720: the mini-boss, the signal, the tickets, the crown |
| `reports/train-boss-phone.jpg` | 390x844: landing, first throw, wind-up and throw, gloat (in a tunnel), struck, the last blow and count-up |
| `reports/train-win-phone.jpg` | 390x844: count-up and chest, cage, card, map, next place |

All ten members, the mini-boss and the villain were seen moving. `hittable-log.mjs train --secs 40`: seven of the gang, the trophy, the crown and the place's own set-piece star, nobody from another place. That is the first wave or two: the mouse, the signal, the buffer and the suitcases were spawned by hand.

Known and left: the green blades thrown up where a bomb lands come from the shared landing effect (`src/scenes/carnival/clarity/PlantPlay.ts`) and show on this carpet as in the other indoor worlds; with the switch off, or with no 3D, Clipper, Stop Light, Hot Drop and Bumper wear borrowed pictures (chatter teeth, a golden lamp, a tea tray, a spinning top); the next place (the saloon) is still painted on this branch.
