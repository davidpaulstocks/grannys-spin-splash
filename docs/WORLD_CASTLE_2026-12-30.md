# The Castle in 3D (31 December 2026)

The place `castle`, 21st on the journey, built to `docs/WORLDS_TEMPLATE_2026-12-30.md` on branch `w_castle`. Switch: `?castlestage=0` puts the painted hall back. No AI-made 3D, and no picture downloaded for the stage.

## The stage (`src/r3d/worlds/castle/`)

- A great hall at dusk: flagstones, a crimson and gold carpet up to a throne on three steps, stone columns, suits of armour, a feast table, barrels, a rack of lances, candle stands, banners, bunting, a timber roof and (on a wide screen) a chandelier and a side gate with a portcullis.
- **Two lights:** warm from the torches and candles, cool from the tall stained-glass windows, which throw pale shafts through the air and coloured panes on the floor.
- **What moves** (`castleLife.ts`, `castleLive.ts`): every flame flickers on its own beat with its pool of light, the portcullis rises and drops, dust hangs in the shafts, swifts cross under the roof, and somebody's eyes open in an empty suit of armour. A splash near it makes it hide.
- Every surface is painted on a canvas as the place loads. Light and air are its own rows (`castle.light.data.ts`, `castleAir.data.ts`).
- The armour, the candle stands and the goblets on the table have no face and are drawn in the hall's quiet colours, so that they are not taken for targets.
- Splashes and landings throw stone dust (`src/r3d/worlds/groundBits.data.ts`), not grass.

## The gang (`src/scenes/carnival/worlds/castle.gang.ts`)

Sir Clank-a-lot's Rusty Round Table. Their mark is a torn scrap of his crimson and gold tabard at the neck.

| member | name | what it is | role |
| --- | --- | --- | --- |
| `gang_cs_helm` | Rattlebonce | an empty helmet with a plume | bouncer |
| `gang_cs_goblet` | Slosh | a brimming goblet | bouncer |
| `gang_cs_candle` | Wick | a melting candle in its holder | bouncer |
| `gang_cs_book` | Bad Spell | a flapping spellbook | flyer |
| `gang_cs_raven` | Snatchbeak | a raven in a stolen crown | thief |
| `gang_cs_mouse` | Sir Squeak | a mouse in armour | carries gold |
| `gang_cs_jester` | Motley | a court jester | sneak |
| `gang_cs_dragon` | Hiccup | a dragon hatchling | shooter |
| `gang_cs_gargoyle` | Grumblestone | a small stone gargoyle | 2 hits |
| `gang_cs_gate` | Old Gatehouse | a gatehouse whose drawbridge is its tongue | giant |

Loot is the 3D trophy and crown. The set piece is a giant Hiccup with Snatchbeak and a golden key (`golden_key.glb`); the big surprises are the giant Hiccup, the crown and a royal banner (`royal_banner.glb`) that flaps across the view.

- The set piece's dragon used to carry a painted shield. That would be a flat card in front of a modelled body, so the shield is gone and its two hits are the dragon's own (four in all).
- With the 3D off, all ten wear stills of their own models. The old raven and baby dragon paintings were a plain crow and a sweet, smiling dragon, so they have stills too.

## The boss: Sir Clank-a-lot (`clank_rig`)

A big suit of pale steel with a horned helmet whose lid never quite fits and claps as he moves, a mace in one hand and a great gauntlet on the other, which he punches off as his missile (the existing rocket gauntlet). 18 bones, seven clips (idle, attack, throw, hit, dizzy, defeat, gloat). The lid lifts in the wind-up, the throw and the daze, so his eyes show in each; it was found shut over them in the first frames and changed.

## Checked (headless Chrome on the owner's Mac, sound off)

- 390x844: the stage, all ten of the gang, the set piece and three big surprises; the boss's idle, wind-up, throw, hit, daze and fall; the win, the freed singer, the map card and the arrival on the next place; the arrival from Under the Sea with the snatch. No console error from the game.
- 1280x720 and 820x1180: the stage with some of the gang.
- 60 fps on this Mac, at most 22 draws and about 51,000 triangles on the phone size. That says nothing about a phone.
- `hittable-log.mjs castle`, 40 s, twice: eight of the gang (Grumblestone and the giant did not come up in 40 s; both were spawned and seen), the trophy, the crown and the place's own star. No other place's creature. The commonest gang member was Motley in the first run (38 sightings) and Hiccup in the second (33); the trophy is seen most (159 and 188), because loot is not shot by the tool.
- `?castlestage=0`: the painted hall comes back, no error. `?rigged=0`: the stills stand in.
- `tests/unit/worldCastle.test.ts` (rows, rigs, clips, sizes, the waves' sums).

Sheets: `reports/castle-stage.jpg` (last frame: the switch off), `castle-wide.jpg`, `castle-gang.jpg` (last two frames: `?rigged=0`), `castle-surprises.jpg`, `castle-boss.jpg`, `castle-win.jpg`, `castle-arrival.jpg`.

## Known, and not checked

- Not seen: a real phone, touch, sound, a person playing it, his gloat after a lost round in the game (only in Blender).
- His missile is still the painted gauntlet, greyer than the one on his arm.
- The surprises were called by hand through the debug handles, not waited for.
- High on the stage, his horns go behind the health plate, as every tall villain's hat does.
- The royal banner is pink and yellow, as its painting is; the gang's tabard is crimson and gold.
- The aim ring sits on his helmet and brow; his eyes stay in view, but it is close when he is small and far away.
- In four unit tests the Castle was the example of a place that is not 3D yet; they now use the Mountains.
