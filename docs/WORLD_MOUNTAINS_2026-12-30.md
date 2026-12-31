# The Mountains in 3D (31 December 2026)

The place `mountains`, 23rd on the journey, built to `docs/WORLDS_TEMPLATE_2026-12-30.md` on branch `w_mountains`. Switch: `?mountainsstage=0` puts the painted cliff back. No AI-made 3D, and no picture downloaded for the stage.

## The stage (`src/r3d/worlds/mountains/`)

- A high meadow on a crisp morning: fresh grass with a few thin patches of last snow, a stream winding down from the rim, a trodden path to a timber chalet, a small snowy hut farther off, pines, boulders, a rail fence, a signpost with nothing to read, a log trough, a wood pile, edelweiss and alpine flowers, and plain bunting from the chalet's gable.
- **Behind it:** the valley's forest, four peaks that are real faceted bodies (sharp ridges, sunlit and shaded rock, snow that lies lower in the bowls), and a far blue range.
- **What moves** (`mtLife.ts`): cabins ride the cable-car line there and back between two pylons, clouds drift with their shadows on the grass, smoke rises from the chalet, the stream glints, and butterflies leave when a splash lands near them.
- Every surface is painted on a canvas as the place loads. Light and air are its own rows (`mountains.light.data.ts`, `mountainsAir.data.ts`).
- Splashes and landings throw chips of snow and rock (`groundBits.data.ts`), not grass. The stage's own peaks replace the old card peaks of `landmark.data.ts`.

## The gang (`src/scenes/carnival/worlds/mountains.gang.ts`)

Grizzle's Avalanche Club. Their mark is a scrap of his red and white scarf.

| member | name | what it is | role |
| --- | --- | --- | --- |
| `gang_mt_cheese` | Wheely Whiff | a cheese wheel with a slice for a mouth | bouncer |
| `gang_mt_boot` | Trudge | a hiking boot, laces for arms | bouncer |
| `gang_mt_goat` | Buttercup | a mountain goat | bouncer |
| `gang_mt_glider` | Gusty | a hang glider pilot | flyer |
| `gang_mt_eagle` | Snatch | an eagle | thief |
| `gang_mt_marmot` | Whistle | a marmot | carries gold |
| `gang_mt_clock` | Tick Nock | a cuckoo clock | sneak |
| `gang_mt_horn` | Alp Blaster | a yodel horn | shooter |
| `gang_mt_bernard` | Big Bernard | a St Bernard with his barrel | 2 hits |
| `gang_mt_peak` | Mount Grumble | a walking mountain with a flag on top | giant |

Loot is the 3D trophy and crown. The set piece is a rain cloud (`fluffy_cloud.glb`) with a giant Buttercup and a golden cowbell (`golden_cowbell.glb`); the big surprises are those three, Whistle, and Gusty flying across the view. With the 3D off, all ten wear stills of their own models.

## The boss: Grizzle (`grizzle_rig`)

A white-furred yeti with blue hands and face, a heavy brow, icicles in his beard and a red and white scarf. 21 bones, seven clips (idle, attack, throw, hit, dizzy, defeat, gloat). His missile is the existing angry snowball. His weak point moved from his brow to his beard (`villains.later.data.ts`), because the aim ring sat over his eyes.

## Checked (headless Chrome on the owner's Mac, sound off)

- 390x844: the stage, all ten of the gang, the set piece and all five big surprises; the boss's entrance, idle, wind-up, throw, hit, daze and fall; the win, Gruff Gus's card, the map card, the arrival in Antarctica, and the arrival from the Haunted House with the snatch. No console error from the game.
- 820x1180 and 1280x720: the stage with some of the gang.
- 60 fps on this Mac, at most 23 draws and about 51,000 triangles. That says nothing about a phone.
- `hittable-log.mjs mountains`, 50 s: three runs finished (a fourth stopped on a Chrome session error before it counted anything). Seven of the gang came up in each (Tick Nock, Big Bernard and the giant did not in 50 s; all three were spawned and seen), with the trophy, the shared piggy zeppelin and the place's own set piece. No other place's creature. The commonest member was Alp Blaster in two runs (62 of 248 and 59 of 233 gang sightings, about 25%) and Gusty in the other (46 of 242). The trophy is seen most (133 to 143), because the tool does not shoot loot.
- `?mountainsstage=0`: the painted cliff comes back, no error. `?rigged=0`: the stills stand in.
- `tests/unit/worldMountains.test.ts` (rows, rigs, clips, sizes, the stream, the peaks, the rope, the cabins, the smoke).
- Four unit tests used the Mountains as their place that is not 3D yet. They now use the made-up ids `nowhere` and `elsewhere`, so no later world can break them.

Sheets: `reports/mountains-stage.jpg` (last frame: the switch off), `mountains-wide.jpg`, `mountains-gang.jpg` (last two frames: `?rigged=0`), `mountains-surprises.jpg`, `mountains-boss.jpg`, `mountains-win.jpg`, `mountains-arrival.jpg`. The win sheet was filmed before a last touch to the far valley's green.

The place's code is two late chunks (`place-mountainsStage` 30 KB, `place-mountains.pack` 4 KB), fetched where it is played. Its registry rows cost about 0.9 KB of the first download, as every world's do (headroom under the 8 MB cap 364.3 KB after).

## Known, and not checked

- Not seen: a real phone, touch, sound, a person playing it, his gloat after a lost round in the game (only in Blender).
- The daze and the surprises were called by hand through the debug handles, not waited for.
- His missile is still the painted snowball, a flat picture beside a modelled body.
- At the top of his bounce the tip of his fur goes behind the health plate; his brow and eyes stay clear.
- The sweep of the big surprises tumbles them, so the goat and the marmot are sometimes seen from the side or upside down.
- Cheese and boot open most waves, as the early list asks, so the first wave is mostly those two.
