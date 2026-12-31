# The Beach in 3D (31 December 2026)

The place `beach` on the journey, built to `docs/WORLDS_TEMPLATE_2026-12-30.md` on branch `w_beach`. Switch: `?beachstage=0` puts the painted beach hut and its old look back. No AI-made 3D, and no picture downloaded for the stage.

## The stage (`src/r3d/worlds/beach/`)

- A bay at noon: pale rippled sand, a wet edge, a turquoise sea that goes dark blue at the horizon, a striped lighthouse on its rock, a wooden pier with a bandstand, a row of three striped beach huts, a lifeguard's lookout, palms, a striped windbreak, a sandcastle, a deckchair, an ice box, towels, footprints and shells.
- **The sea moves** (`shoreRules.ts`, `beachSea.ts`): five rows of waves roll in, break along the curved shore, and their foam runs up the sand and drains away. The sun glitters on the water, two sailing boats and the buoys bob. Two sandpipers run along the water's edge and flee a splash near them (`beachLife.ts`).
- Every surface is painted on a canvas as the place loads (`beachBake.ts`, `beachPaint.ts`, `seaPaint.ts`). Light and air are its own rows (`beach.light.data.ts`, `beachAir.data.ts`).
- The scenery's deckchair and sandcastle have no face and other colours than the gang's, so neither is taken for a target.
- The shared billboard silhouette (a lighthouse) is taken out here: the stage has its own.

Splashes and landings used to throw green grass blades wherever they fell. A place may now name its own bits in `src/r3d/worlds/groundBits.data.ts` (Beach: sand). The Desert's branch carries the same change, with its own row in the same file: keep both rows.

## The gang (`src/scenes/carnival/worlds/beach.gang.ts`)

Baron Fin's Deckchair Dodgers. Their mark is his striped beach towel at the neck.

| member | name | what it is | role |
| --- | --- | --- | --- |
| `gang_be_ball` | Beach Brawl | beach ball | bouncer |
| `gang_be_cone` | Brain Freeze | melting ice cream cone | bouncer |
| `gang_be_brolly` | Brolly Bully | parasol | flyer |
| `gang_be_towel` | Sunburn | flapping sun towel | flyer |
| `gang_be_pelican` | Bill Grabbit | pelican | thief |
| `gang_be_board` | Wipeout | surfboard | carries gold |
| `gang_be_chair` | Snap | deckchair that snaps shut | sneak |
| `gang_be_jelly` | Stinger | jellyfish | shooter |
| `gang_be_hermit` | Shell Shock | hermit crab in a pink shell | 2 hits |
| `gang_be_castle` | King of the Castle | sandcastle with bucket and spade | giant |

Loot is the 3D trophy and crown. The set piece is a giant Shell Shock with pelicans and a golden starfish (`golden_starfish.glb`, a model of its own); the big surprises wear the gang's bodies.

With the 3D off, seven of the ten keep their old paintings and the castle, surfboard and deckchair, which had none, have stills of their own models.

## The boss: Baron Fin (`fin_rig`)

A burly shark in orange trunks and an open shirt, his towel round his neck, his sunglasses pushed up on his brow so that both eyes show. 21 bones, seven clips (idle, attack, throw, hit, dizzy, defeat, gloat). His missile is the existing angry starfish; his weak point is unchanged and sits on his snout.

## Checked (headless Chrome on the owner's Mac, sound off)

- 390x844: the stage, all ten of the gang, the giant castle, the set piece and big surprises; the boss's entrance, idle, wind-up, throw, hit, daze and fall; the win, the freed singer, the map card and the arrival on the next place. No console error from the game.
- 1280x720 and 820x1180: the stage (and the ball on 1280x720).
- 60 fps on this Mac, at most 27 draws and 62,817 triangles. That says nothing about a phone.
- `hittable-log.mjs beach`, 40 s, twice: all nine of the gang that waves throw, the trophy and the place's own star. No other place's creature. The commonest gang member is Shell Shock with 39 and 47 of about 220 gang sightings; the trophy is seen most (about 130), because loot is not shot by the tool.
- `?beachstage=0`: the painted hut comes back, no error.
- `tests/unit/worldBeach.test.ts` (rows, rigs, clips, sizes, the waves' sums).

Sheets: `reports/beach-stage.jpg` (second frame: the switch off), `beach-wide.jpg`, `beach-gang.jpg`, `beach-surprises.jpg`, `beach-boss.jpg`, `beach-win.jpg`.

## Known, and not checked

- Not seen: a real phone, touch, sound, a person playing it, his gloat after a lost round in the game (only in Blender), the arrival from Dinosaur Valley.
- With the 3D off, Stinger's painting is pink (her body is purple) and the beach ball's is red, blue and white (its body is blue, yellow and cream).
- High on the stage, Baron Fin's fin goes behind the health plate, as every tall villain's hat does.
- The boss, win and gang sheets were taken just before the last change to the sand's colour (warmer); `beach-stage`, `beach-wide` and `beach-surprises` show the final sand.
- The picture tool waits for the word "dizzy" from a body of the older kind, so it times out on this one; his daze was caught by its painted twin's picture instead.
