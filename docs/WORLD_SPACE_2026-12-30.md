# The Space Station in 3D (31 December 2026)

The place `space`, twenty-fifth and last on the journey, after Antarctica. Built to `docs/WORLDS_TEMPLATE_2026-12-30.md` on branch `w_space`. Switch: `?spacestage=0` puts the painted station back. No AI-made 3D, and no picture downloaded for the stage.

## The stage (`src/r3d/worlds/space/`)

- A moon base at Earthrise: lilac moon dust with craters, a strip of deck plates running from the launcher to the hills with a light racing up its lamps, a pink-nosed rocket on her pad beside her gantry, white domes with lit windows, a great dish that sweeps the sky, desks of lit control screens, glowing crystals, and Captain Zorp's flag.
- The sky: a nebula from rose to teal, the Earth coming up over the hills, a ringed planet, twinkling stars, a shooting star every four and a half seconds, a turning wheel of a station going by, and rocks adrift. A rover crosses the far ground. Dust floats up and hardly comes down.
- A splash close by makes every lamp, crystal and screen flare and the rocks jump.
- Everything is painted on a canvas as the place loads (`spaceBake.ts`, `spacePaintSky.ts`, `spacePaintBase.ts`). The ground is still geometry (`spaceSet.ts`); all that stands or moves is two draws of cards (`spaceLife.ts`, `Cards.ts`: one painted over, one of lights, each a single pass).
- Splashes throw stardust (its row in `groundBits.data.ts`), never grass. The shared billboard rocket is taken out: the stage has its own.

## The gang (`src/scenes/carnival/worlds/space.gang.ts`)

Captain Zorp's Motley Crew. Their mark is his violet band with a lime three-eyed badge.

| member | name | what it is | role |
| --- | --- | --- | --- |
| `gang_sp_blob` | Gloop | one-eyed pink jelly | bouncer |
| `gang_sp_star` | Twinkle Toes | star in moon boots | bouncer |
| `gang_sp_ufo` | Wobbles | saucer and its pilot | flyer |
| `gang_sp_comet` | Zip | ice comet with a coin | thief |
| `gang_sp_cat` | Major Tomcat | cat in a goldfish-bowl helmet | carries gold |
| `gang_sp_robot` | Clunk | tea robot on one wheel | zigzags |
| `gang_sp_suit` | Major Nobody | space suit with nobody in it | sneak |
| `gang_sp_sat` | Bleep | satellite with a dish for a mouth | shooter |
| `gang_sp_meteor` | Crash | burning rock on two feet | 2 hits |
| `gang_sp_planet` | Big Grumpiter | gas giant with moons for fists | giant, 3 hits |

Loot is the 3D trophy and crown. The set piece is Wobbles grown large with Twinkle Toes and a golden planet (`golden_planet.glb`); the big surprise is a shooting star with a rainbow tail (`shooting_star.glb`); the bouncy crowd are crowns.

## The boss: Captain Zorp (`zorp_rig`)

The place had no villain, only its cast alien made large. It has one now: a green alien captain with three eyes, four tentacles, a violet coat with gold epaulettes and a pink cape. 20 bones, seven clips. His antennae go out sideways, so they clear the health plate. His weak point is his grin, under the eyes, so the aim ring never lies over them. He throws angry little ringed planets (`zorp` in `ammo/bossAmmo.data.ts`: corkscrew flight, rings of light behind it, a whirl as he throws, a warbling sound of its own). His still pictures and his missile's are taken of our own models (`tools/r3d/rig/zorp-pictures.py`), so he is the same person with the 3D off.

## Checked (headless Chrome on the owner's Mac, sound off)

- 390x844: the stage; all ten of the gang; the set piece, the golden planet and the big surprise; the boss idle, throwing, hit, dazed and falling; the cage opened and the singer's card; arriving from Antarctica (still a painted place), with Zorp's entrance; the round that follows. No console error.
- 1280x720 and 820x1180: the stage, some of the gang, the boss.
- 60 frames a second on this Mac, at most 24 draws and 49,169 triangles. That says nothing about a phone.
- `hittable-log.mjs space`, 40 s, twice: eight of the ten each time (Crash and the giant did not come up; both were spawned and seen), the trophy, the crown and the place's own star. No other place's creature. No member dominates: the commonest was Major Nobody in the first run (38 of 148 gang sightings) and Bleep in the second (25 of 145). The trophy is seen most (182 and 175), because loot is not shot by the tool.
- `?spacestage=0` and everything 3D off: the painted station, and every member and the boss as stills of their own bodies.
- `tests/unit/worldSpace.test.ts`. Four tests that named the Space Station as the place without a villain or a gang now cover every place, or use a place that does not exist.

Sheets: `reports/space-stage.jpg`, `space-gang.jpg`, `space-boss.jpg`, `space-surprises.jpg`, `space-win.jpg`, `space-arrival.jpg`, `space-wide.jpg`, `space-off.jpg`.

The place's code is two late chunks (`place-spaceStage` 28 KB, `place-space.pack` 4 KB), fetched where it is played. With its registry lines and its villain's rows in, the first download has 363.9 KB of headroom under the 8 MB cap (365.2 KB is what the Pirate Ship's page gives before it).

## Known, and not checked

- Not seen: a real phone, touch, sound (his throw has not been heard), a person playing it.
- Hits, the daze and the win were brought on by debug commands, and the big surprise's start condition was held open for the filming.
- In his closest lunge on a wide screen the tip of his middle brow goes behind the health plate, as every tall villain's does.
- The singer (Robo Rebel) is still the painted picture, as in every place whose singer has no model.
- Being the last place, winning it plays another, harder round here. There is no ending of its own.
- `public/sprites/ammo/alien.webp`, the old boss's orb, is no longer used by anything.
