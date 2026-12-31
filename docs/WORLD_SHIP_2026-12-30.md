# The Pirate Ship in 3D (31 December 2026)

The place `ship`, nineteenth on the journey, after the Speedboat. Built to `docs/WORLDS_TEMPLATE_2026-12-30.md` on branch `w_ship`. Switch: `?shipstage=0` puts the painted sail and its old look back. No AI-made 3D, and no picture downloaded for the stage.

## The stage (`src/r3d/worlds/ship/`)

- The deck of a wooden ship at golden hour, seen from the wheel: long planks with their nails and knots, a curved rail to the bow, two masts and a bowsprit, a patched mainsail, bunting, rope ladders up to a crow's nest, a lantern, cannons, cannonballs, barrels, an open treasure chest, a hatch, a treasure chart, a coil of rope and a mop bucket.
- **The ship rolls, the deck does not** (`rollRules.ts`, `shipSea.ts`, `shipRig.ts`): the sea and the horizon lean and lift, and everything that hangs (sail, bunting, lantern, shrouds) swings with them, one roll in seven seconds as in the old rule (`deckRoll.ts`). The deck stays still so that an aim stays true.
- Seven swells come in from the horizon; an island and a galleon go by; gulls perch and fly; now and then a dolphin leaps (`shipLife.ts`).
- Every surface is painted on a canvas as the place loads (`shipBake.ts`, `shipPaint.ts`, `shipStores.ts`). Light and air are its own rows (`ship.light.data.ts`, `shipAir.data.ts`).
- Splashes and landings throw wood chips on the deck and drops of water (its row in `groundBits.data.ts`), never grass.
- The shared billboard mast is taken out here: the stage has its own.
- The scenery's chest and barrels have no face and are smaller and plainer than the gang's, so neither is taken for a target.

## The gang (`src/scenes/carnival/worlds/ship.gang.ts`)

Captain Cutlass's Bilge Rats. Their mark is his red spotted bandana.

| member | name | what it is | role |
| --- | --- | --- | --- |
| `gang_sh_ball` | Short Fuse | cannonball with a lit fuse | bouncer |
| `gang_sh_cat` | Able Seacat | ship's cat in a striped jersey | sneak |
| `gang_sh_flag` | Jolly Dodger | flapping skull flag | flyer |
| `gang_sh_sail` | Flapjack | torn sail on its yard | flyer |
| `gang_sh_net` | Tangle | fishing net full of fish | flyer |
| `gang_sh_crab` | Nipper Skipper | crab with a gold coin | thief |
| `gang_sh_wheel` | Hard-a-Lee | rolling ship's wheel | carries gold |
| `gang_sh_barrel` | Fizzy Keg | barrel of fizzy pop | 2 hits |
| `gang_sh_kraken` | Inky | baby kraken | shooter |
| `gang_sh_chest` | Davy Jaws | treasure chest that bites | giant, 3 hits |

Loot is the 3D trophy and crown. The set piece is the great net on a rope with skull flags and a golden compass (`golden_compass.glb`, a model of its own). The big surprise is the barrel ("ROLL OUT THE BARREL!"), and the bouncy crowd are the crabs.

With the 3D off, the crab, the sail, the net and the chest keep the place's old paintings; the other six have stills of their own models.

## The boss: Captain Cutlass (`cutlass_rig`)

A barrel-chested pirate in a red coat, with a tricorn hat, a black beard, an eye patch, a hook and a cutlass. 20 bones, seven clips (idle, attack, throw, hit, dizzy, defeat, gloat). When he is dazed his patch and his eye both give way to spirals. His missile is the anchor he already had.

His weak point moved up from -0.28 to -0.38, on to the skull on his hat, so that the aim ring never lies over his face. That row (`villains.later.data.ts`) is read with the 3D off as well.

## Checked (headless Chrome on the owner's Mac, sound off)

- 390x844: the stage; the ten of the gang; the set piece and the big surprises; the boss's entrance, idle, wind-up, throw, hit, laugh, daze and fall; the opened cage, the singer's card, the map card and the arrival Under the Sea; the arrival from the Speedboat (both on the code with those two worlds merged). No console error from the game.
- 1280x720 and 820x1180: the stage and some of the gang. The boss (standing and throwing) on 1280x720 only.
- 60 fps on this Mac when it is idle, at most 27 draws and 47,425 triangles. That says nothing about a phone.
- `hittable-log.mjs ship`, 40 s, twice: eight of the ten members in each run, nine between them (the giant comes later and was not thrown), the trophy, the place's own star and the piggy zeppelin every world shares. No other place's creature. The commonest member is Short Fuse, 47 of 176 and 44 of 166 gang sightings; the trophy is seen most (about 95), because loot is not shot by the tool.
- `?shipstage=0`: the painted sail comes back, no error. `?rigged=0&creatures3d=0`: every member has its own picture.
- `tests/unit/worldShip.test.ts` (rows, rigs, clips, sizes, the roll's sums, the deck's edge, the boss's weak point).

Sheets: `reports/ship-stage.jpg` (last frame: the switch off), `ship-wide.jpg`, `ship-gang.jpg`, `ship-surprises.jpg`, `ship-boss.jpg`, `ship-win.jpg`, `ship-arrival.jpg`.

The place's code is two late chunks (`place-shipStage` 32 KB, `place-ship.pack` 4 KB), fetched where it is played. Its registry lines cost 0.8 KB of the first download (headroom under the 8 MB cap 366.9 KB on `main` before, 366.1 KB after; 365.2 KB with the Castle merged).

## Known, and not checked

- On a slow machine the game's own quality watch swaps the 3D bodies for their pictures, on this place as on every other. It did so here while other work kept the Mac busy; the surprises were then filmed with `?tier=full`.
- Not seen: a real phone, touch, sound, a person playing it.
- The daze was brought on by a debug command, not by play. So were the big surprises: they wait for the player's first shot, which the picture tool never fires, so that one condition was held open for the filming.
- High on the stage, the top of Captain Cutlass's hat goes behind the health plate, as every tall villain's hat does, and his ring with it.
- With the 3D off, the chest and the crab have their old friendly painted faces, not the gang's scowl.
