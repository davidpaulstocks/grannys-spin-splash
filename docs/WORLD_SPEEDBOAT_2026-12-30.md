# The Speedboat in 3D (31 December 2026)

The place `speedboat` on the journey (after the Beach, before the Pirate Ship), built to `docs/WORLDS_TEMPLATE_2026-12-30.md` on branch `w_speedboat`. Switch: `?speedboatstage=0` puts the painted deck and its old look back. No AI-made 3D, and no picture downloaded for the stage. Its code is lazy (`speedboat.pack.ts`, `speedboatStage.ts`: one `import()` line each).

## The stage (`src/r3d/worlds/speedboat/`)

- Granny stands at the stern of a speedboat flat out at golden hour: a teak deck, the white gunwale with its pink line, chrome grab rails, two bucket seats from behind, a dash with dials and a chart, the raked windscreen, water skis, a flag, a hatch, a coil of rope.
- Ahead: the low sun going down behind a coral suspension bridge whose tower lamps blink, a harbour town with lit windows on either side, a yacht.
- **The sea moves** (`boatRules.ts`, `boatSea.ts`): rows of waves come at her from the horizon and part along her sides, foam lines and harbour posts rush by, white water runs aft along both sides, her bow throws spray, a sheet of spray goes up over one side every three seconds. The wheel turns, the flag streams (`boatParts.ts`). A splash on the deck makes her buck.
- Every surface is painted on a canvas as the place loads (`boatBake.ts`, `boatPaint.ts`, `waterPaint.ts`, `farPaint.ts`). Light and air are its own rows.
- The scenery has no life ring, buoy or anchor, so nothing on it looks like one of the gang.
- Splashes on the deck throw drops of water (`groundBits.data.ts`), not grass. The shared billboard silhouette (a bridge) is taken out here: the stage has its own.

Worth knowing for the next place: `Cards.ts` here draws in **one pass** (`forceSinglePass`). Without it three.js draws a two-sided transparent mesh twice, back faces first, so every card wound the other way (all of her port side) came out over the ones in front of it. The Beach's own copy does not have the line.

## The gang (`src/scenes/carnival/worlds/speedboat.gang.ts`)

Mad Mine's Wake Wreckers. Their mark is his red lamp on the head and the V brow.

| member | name | what it is | role |
| --- | --- | --- | --- |
| `gang_sb_can` | Gallon Gus | red fuel can | bouncer |
| `gang_sb_ring` | Ring Leader | striped swim ring, the hole is his mouth | bouncer |
| `gang_sb_fish` | Flip Flash | flying fish | flyer |
| `gang_sb_dolph` | Skip Splash | dolphin in a life jacket | flyer |
| `gang_sb_corm` | Corky Swipe | cormorant with a coin | thief |
| `gang_sb_jet` | Jet Set Sid | jet-ski with a bag of loot | carries gold |
| `gang_sb_buoy` | Naughty Buoy | yellow channel buoy | sneak |
| `gang_sb_horn` | Honky Tonk | air horn | shooter |
| `gang_sb_anchor` | Hank the Anchor | iron anchor | 2 hits |
| `gang_sb_wave` | Big Swell | giant curling wave | giant |

Loot is the 3D trophy and crown. The set piece is the giant wave with dolphins and a golden anchor (`golden_anchor.glb`, a model of its own); the big surprises wear the gang's bodies. With the 3D off, four of the ten keep their old paintings and the six that had none have stills of their own models.

## The boss: Mad Mine (`mine_rig`)

A rusty sea mine on a coil of chain, lit detonator lamps for a crown, two iron fists. 16 bones, seven clips (idle, attack, throw, hit, dizzy, defeat, gloat). His missile is the existing shark-grin torpedo; his weak point is unchanged and sits on his grin, under his eyes.

## Checked (headless Chrome on the owner's Mac, sound off)

- 390x844: the stage, all ten of the gang, the golden anchor; the boss's entrance, idle, wind-up, throw, hit, laugh, daze and fall; the win, the freed singer, the map card and the arrival on the Pirate Ship; the arrival from the Beach. No console error from the game.
- 1280x720 and 820x1180: the stage and some of the gang.
- 60 fps on this Mac, at most 25 draws and 51,255 triangles. That says nothing about a phone.
- `hittable-log.mjs speedboat`, 60 s, twice on the final numbers: no other place's creature. Counted over both runs the commonest of the gang are the ring (28%) and the can (26%); in a single run either can reach about 38%, because whole waves are of one theme. The anchor does not come in the first minute (it is held to the third wave), and the giant only leads its own wave.
- `?speedboatstage=0`: the painted deck comes back with the painted stand-ins, no error. `?rigged=0` too.
- `tests/unit/worldSpeedboat.test.ts` (rows, rigs, clips, sizes, the boat's outline, the sums of the waves, foam and spray).

Sheets: `reports/speedboat-stage.jpg` (second frame: the switch off), `speedboat-wide.jpg`, `speedboat-tablet.jpg`, `speedboat-gang.jpg` (last frame: `?rigged=0`), `speedboat-boss.jpg`, `speedboat-win.jpg`, `speedboat-arrival.jpg`.

## Known, and not checked

- Not seen: a real phone, touch, sound, a person playing it, the cut-down stage of a weak phone.
- In his rolling move (the game's own, for every villain of his kind) Mad Mine goes right round while the aim ring stays upright, so for that second the ring is not on his grin.
- The giant wave of the set piece was seen small, on its way in, and as the gang's giant; not at its full size in the set piece.
- The picture tool waits for the word "dizzy" from a body of the older kind, so it times out on this one; his daze was caught by his painted twin's picture instead.
- The gang, boss, win and arrival sheets were taken before the last change to which of the gang come in the bouncy waves.
