# The Haunted House in 3D (31 December 2026)

The place `haunted`, 22nd on the journey, built to `docs/WORLDS_TEMPLATE_2026-12-30.md` on branch `w_haunted`. Switch: `?hauntedstage=0` puts the painted parlour back. No AI-made 3D, and no picture downloaded for the stage. Spooky-cute throughout: nothing jumps at the player, nobody has teeth without a joke.

## The stage (`src/r3d/worlds/haunted/`)

- A creaky hallway at midnight: leaning walls in striped lilac paper over teal panelling, a boarded ceiling, a wonky nine-step staircase, an arched window with a moon, a hill and a bare tree, a leaning grandfather clock, a fireplace, candle stands, a gramophone, a trunk, a red wing armchair, books, cobwebs and a pale chequered floor. A wide screen also gets a chandelier.
- **Two lights:** cool moonlight, which lies on the floor in the window's own panes, and warm pools from the fire and the candles. The floor is pale so that dark creatures (the cat, the spider) stand out.
- **What moves** (`hauntedLife.ts`, `hauntedLive.ts`, `hauntedNight.ts`): two clouds cross the moon and dim its pool on the floor; the pupils in the portraits follow the last splash, and blink; the pendulum swings, and now and then a small spook looks out from behind the clock; every flame flickers. Six candles float in the air: a splash near one puts it out and it lights itself again.
- Every surface is painted on a canvas as the place loads. Light, air, splash bits (dust and cobweb sparkles, not grass) and weather (mint and lilac motes) are its own rows.
- The scenery cards are drawn in one pass (`forceSinglePass`), so the left-hand ones do not cover what stands in front.

## The gang (`src/scenes/carnival/worlds/haunted.gang.ts`)

Baron Boo-Hoo's Midnight Boo Crew. Their mark is his purple bat bow tie with a green knot.

| member | name | what it is | role |
| --- | --- | --- | --- |
| `gang_ha_sheet` | Boo Boots | a bedsheet ghost in red boots | flyer |
| `gang_ha_pump` | Jack-o'-Grumble | a cross pumpkin | bouncer |
| `gang_ha_bat` | Flapjack | a bat | flyer |
| `gang_ha_spider` | Knit Wit | a spider in odd socks and a woolly hat | thief |
| `gang_ha_tea` | Poltertea | a haunted teacup with a green steam spook | carries gold |
| `gang_ha_hand` | Lord Knuckles | a skeleton hand in a fez | sneak |
| `gang_ha_cat` | Hiss Majesty | a black cat with its fur on end | sneak |
| `gang_ha_candle` | Three Wicks | a candelabra | shooter |
| `gang_ha_coat` | Hatty Rack | a coat-stand in its coat | 2 hits |
| `gang_ha_house` | Home Creepy Home | a small haunted house | giant |

Loot is the 3D trophy and crown. The set piece is a giant Boo Boots with Knit Wit on a swing and a golden sweet (`golden_sweet.glb`); the big surprises are those three, the bat and the giant pumpkin.

With the 3D off, eight of the ten wear stills of their own models. The pumpkin and the bat fall back to the game's older `pumpkin` and `bat` paintings, because the shared 'big one' and 'bouncy' rows use those pictures.

## The boss: Baron Boo-Hoo (`boohoo_rig`)

A big weepy ghost in a crooked brown top hat, with green eyes, two silly fangs, tears, a purple bat bow and a loose chain with a padlock. 20 bones, seven clips (idle, attack, throw, hit, dizzy, defeat, gloat). His missile is the existing `boohoo` row (a small wailing ghost). His weak spot was moved from his brow to his mouth, so that the aim ring leaves his eyes clear; his dazed eyes were made bigger and darker after the first capture, where the swirls could not be read at phone size.

## Checked (headless Chrome on the owner's Mac, sound off)

- 390x844: the stage, all ten of the gang, the set piece and four of the five big surprises; the boss's idle, wind-up, throw, hit, daze, gloat and fall; the win, the freed singer, the map card and the arrival on the next place. No console error from the game.
- 1280x720 and 820x1180: the stage with some of the gang.
- 60 fps on this Mac, at most 26 draws and about 66,000 triangles. That says nothing about a phone.
- `hittable-log.mjs haunted`, 40 s, once: seven of the gang, most often Boo Boots (42 sightings), then Flapjack 29, Poltertea 28, Hiss Majesty 26, Lord Knuckles 19, Jack-o'-Grumble 14 and Knit Wit 8. Three Wicks, Hatty Rack and the giant did not come up in the 40 s; all three were spawned and seen, and Three Wicks and Hatty Rack were also seen in the second wave. The trophy is seen most (178), because the tool does not shoot loot. No other place's creature.
- `?hauntedstage=0`: the painted parlour comes back, no error. `?rigged=0`: the stills stand in.
- `tests/unit/worldHaunted.test.ts` (rows, rigs, clips, sizes, the waves' sums).

The place's code is two late chunks (`place-hauntedStage`, `place-haunted.pack`), fetched where it is played. Its registry lines cost 0.7 KB of the first download (headroom under the 8 MB cap 363.9 KB with the Space Station, 363.2 KB with this place too).

The cast table had reached the 300-line limit, so six open-air worlds' rows moved into `src/r3d/creatures/cast.outdoor.data.ts`, one line in the table.

Sheets: `reports/haunted-stage.jpg` (second frame: the switch off), `haunted-gang.jpg` (last two: `?rigged=0`), `haunted-surprises.jpg`, `haunted-boss.jpg`, `haunted-win.jpg`, `haunted-wide.jpg`.

## Known, and not checked

- Not seen: a real phone, touch, sound, a person playing it, the arrival from the Castle, the bat as a big surprise.
- The set piece and the surprises were called by hand through the debug handles, not waited for.
- High on the stage the crown of his hat goes behind the health plate, as every tall villain's does; his eyes stay below it, except in a throw from the top corner, where his own missile and the plate crowd them for a moment.
- The older `pumpkin` painting is a pair of smiling pumpkins, not Jack-o'-Grumble. It shows only with the 3D off.
- A big surprise tumbles as it bounces, so the giant ghost shows its back for part of each turn.
- The moonlight is the brightest thing in the far half of the hall; a white ghost standing in it is told by its Ink line and its bow.
- `tests/unit/diorama`, `gang`, `grounded` and `worldKitchen` still use the Mountains as the place that is not 3D yet; they were left for its builder.
