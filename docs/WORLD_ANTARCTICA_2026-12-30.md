# Antarctica in 3D (31 December 2026)

The place `antarctica`, 24th on the journey, built to `docs/WORLDS_TEMPLATE_2026-12-30.md` (with its "Lazy code" section) on branch `w_antarctica`. Switch: `?antarcticastage=0` puts the painted backdrop back. No AI-made 3D, and no picture downloaded for the stage.

## The stage (`src/r3d/worlds/antarctica/`)

- An ice shelf at dusk: a glittering ice floor with drifts, cracks and a fishing hole, faceted icebergs on a dark sea past its edge, an igloo, a red research hut on stilts with a navy flag (a gold snowflake), crates, barrels, a loaded sledge, a signpost and a lamp.
- **Two lights:** cool blue from the sky, warm from the hut's windows and the igloo's door, which lie on the ice.
- **Reflections** are drawn, not rendered: the hut, the igloo and everything nearer than the icebergs stand a second time, upside down and faint, in the ice. There is no extra render pass.
- **What moves** (`iceSky.ts`, `iceLife.ts`): the aurora, falling snow, glints on the sea and the floor, the flag, smoke from the chimney, and small wild penguins that belly-slide across the back and leave tracks; a splash near them makes them hurry.
- Every surface is painted on a canvas as the place loads (0.7 of the size on a touch phone). The scenery cards draw in one pass.
- **Against white and blue:** the gang wear navy caps, navy brows and dark outlines, and the floor behind them is paler and quieter than they are.
- Splashes and landings throw snow (`src/r3d/worlds/groundBits.data.ts`), not grass.

## The gang (`src/scenes/carnival/worlds/antarctica.gang.ts`)

Admiral Fang's Frozen Fleet. Their mark is his navy cap and his V-shaped brow.

| member | name | what it is | role |
| --- | --- | --- | --- |
| `gang_an_penguin` | Private Waddle | a penguin | bouncer |
| `gang_an_snow` | Chilly Bouncer | a snowball with a carrot nose | bouncer |
| `gang_an_flake` | No Two Alike | a snowflake | flyer |
| `gang_an_krill` | The Krill Seekers | a krill and its two small ones | flyer |
| `gang_an_skua` | Swipe | a skua | thief |
| `gang_an_husky` | Mush | a sledge dog with packs | carries gold |
| `gang_an_seal` | Slippery Pup | a seal pup with a coin on its nose | sneak |
| `gang_an_icicle` | Drip Dagger | an icicle | shooter |
| `gang_an_walrus` | Bosun Blubber | a walrus in a barrel | 2 hits |
| `gang_an_berg` | The Tip | an iceberg with a flag and a penguin on top | giant |

Loot is the 3D trophy and crown. The set piece is a giant iceberg with the seal pup; the big surprises are the iceberg, the seal pup, the snowball, a golden fish (`golden_fish.glb`) and a snow globe (`snow_globe.glb`) that slides across the view.

With the 3D off, all ten wear stills of their own models.

## The boss: Admiral Fang (`fang_rig`)

A leopard seal in a navy cap, epaulettes, scarf and medals. 18 bones, seven clips (idle, attack, throw, hit, dizzy, defeat, gloat). When he is dazed his brows lift, his cap tips back and his eyes turn into spirals. His missile is the existing penguin.

## Checked (headless Chrome on the owner's Mac, sound off)

- 390x844: the stage; the cold open with the snatch; all ten of the gang; the set piece and its seal; the snow globe, the iceberg and the golden fish as big surprises; the boss's idle, wind-up, throw, hit, laugh, daze and fall; the win, the freed singer, the map card and, after merging the Space Station, the arrival there with both places in 3D. No console error from the game.
- 1280x720 and 820x1180: the stage with some of the gang.
- 60 fps on this Mac, at most 23 draws and about 47,500 triangles on the phone size. That says nothing about a phone.
- `hittable-log.mjs antarctica`, 40 s, twice: seven of the gang (Drip Dagger, Bosun Blubber and the giant did not come up in 40 s; all three were spawned and seen), the trophy, the crown and the place's own star. No other place's creature. The commonest gang member was Slippery Pup in the first run (44 sightings) and No Two Alike in the second (31); the trophy is seen most (166 and 172), because loot is not shot by the tool.
- `?antarcticastage=0`: the painted backdrop comes back, no error. `?rigged=0`: the stills stand in.
- `tests/unit/worldAntarctica.test.ts` (rows, rigs, clips, sizes, the waves' sums, the stage's rules).

Sheets: `reports/antarctica-stage.jpg` (last frame: the switch off), `antarctica-wide.jpg`, `antarctica-gang.jpg` (last frame: `?rigged=0`), `antarctica-surprises.jpg`, `antarctica-boss.jpg` (last frame: dazed), `antarctica-win.jpg`, `antarctica-arrival.jpg`.

## Known, and not checked

- Not seen: a real phone, touch, sound, a person playing it, the arrival from the Mountains, his gloat after a lost round in the game (only in Blender).
- His missile is still a painted penguin.
- The surprises were called by hand through the debug handles, with their call-off held back so that they could be filmed; the snowball as a big surprise was called but is not in any frame.
- High on the stage, the top of his cap goes behind the health plate; his face does not.
- The aim ring sits on his mouth, and on one eye while he reels from a hit; his face can still be read.
- To keep `src/r3d/creatures/cast.data.ts` under 300 lines at the merge, the Toy Shop's rows moved, unchanged, to `cast.toyshop.data.ts`; the Toy Shop was not looked at again on screen (the tests pass).
