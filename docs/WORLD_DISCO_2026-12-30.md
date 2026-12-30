# The Disco as a 3D world (2026-12-30, branch `w_disco`)

The sixth place on the journey, built on `docs/WORLDS_TEMPLATE_2026-12-30.md`: one row in each shared table, everything else in its own files. Not played by the owner, not on a real phone, not heard.

## The stage (`src/r3d/worlds/disco/`, switch `?discostage=0`)

Drawn in code at load; nothing is downloaded. One geometry through the Garden's builder and material.

| Piece | Where |
|---|---|
| Magenta curtain with a lit skirting, a dance floor of glass tiles (same floor numbers as the Garden, so depth fire lands), a wall of speakers where the Garden's fence stands | `discoStage.ts`, `discoBake.ts` |
| DJ booth with a star, jukebox, speaker tower, star of bulbs on a stand, bar table, records, crate, amp, a chrome light rig with lamps, a string of paper stars | `discoProps.ts` |
| Four coloured beams from the rig to the floor (`KIND.ray`), pink glow, floor haze, glitter | `DISCO_BEAMS`, `DISCO_AIR` in `disco.data.ts` |
| A real, turning mirror ball on a cord; flecks of light it throws (not on a light phone); floor tiles that light on the band's beat, and all flash when a bomb lands | `discoLife.ts`, `discoRules.ts` (pure, tested) |

The ball, flecks and tiles draw under the creatures (orders 0.9 to 2.3, a body is 3). The painted flat mirror-ball landmark row was taken out: behind the speakers it only showed as a pale scrap.

## The gang (`src/scenes/carnival/worlds/disco/gang.disco.data.ts`): Count Glitterball's Glitter Gang

Ten rigged models of our own (`tools/r3d/rig/d_*.py`, shared kit `disco_kit.py`), all with his hot pink bow tie and gold star. Each member's 2D picture is a still of its own model (`rig-pictures.py`), so the flat and the 3D version agree.

| Member | Body | Role | Hits |
|---|---|---|---|
| Lava Lout | lava lamp, hops | fodder | 1 |
| Scratch | a record on legs | fodder | 1 |
| Strobe Moth | moth with a bulb tail | flyer | 1 |
| Tangle | a cassette flying on its own tape | flyer | 1 |
| Strutter | peacock with a fan of lamps | sneak | 1 |
| Hiss | microphone cobra | shooter (the only one) | 2 |
| Lounge Lizard | white suit | thief | 1 |
| Skate Shark | roller boot | carrier | 2 |
| Boomer | boombox | bruiser | 3 |
| King Groove | orange gorilla with a golden afro and headphones | miniboss | 3 |

Loot is the modelled cup and crown. Set piece: a giant Strutter (star), Tangle (costar), the crown (critter). Surprises: those three, the cup, the Toy Shop's modelled spinning top, and King Groove himself, so every big surprise of the place has a model. Skeleton rows are in `src/r3d/rigged/rigs.disco.data.ts` and join the shared tables by a spread.

## The boss

`glitter_rig` (`tools/r3d/rig/glitter_rig.py`): 4,966 triangles, 18 bones, 116 KB, the seven boss clips. His head is a mirror ball (it spins twice as he winds up), a cape in three bones, one hand always free to throw. It replaces the painted poses through `BOSS_RIG_B` (`?boss3d=0` and `?boss3dB=0` give the painting back). He throws his own painted disco-ball bat, already in the ammo registry (`glitter`).

## Rebuild

```
export BLENDER=/opt/homebrew/bin/blender
for r in d_lava d_vinyl d_moth d_tape d_mic d_lizard d_skate d_peacock d_boombox d_gorilla; do node tools/r3d/rig/build-rig.mjs $r; done
node tools/r3d/rig/build-boss-b.mjs glitter_rig
python3 tools/r3d/rig/rig-pictures.py d_lava=disco_lava ...
```

Hashes: `docs/R3D_ASSET_LOG.md`.

## Checks and frames

- Hittable log, 40 s of real play: only the gang, the cup and crown, the place's own set piece and the shared pinata. (King Groove and the Lounge Lizard did not come up in that run.)
- Boss capture by the combat-feel harness at 390x844, hand-stepped: arrives, idles, winds up (the ball spins), throws his bat, reels from a hit, falls, the chest, the cage, FREE card. No page error.
- Frames: `reports/disco-stage.jpg`, `reports/disco-wave-phone.jpg`, `reports/disco-boss-phone.jpg`, `reports/disco-win-phone.jpg`. The desk shape (1280x720) was looked at for the stage, the gang and the boss.
- Drawing: up to 24 draw calls and 40,000 triangles on the stage canvas in the phone frames, 60 frames a second on this Mac (no phone measured).
- The first download grew by about 20 KB of code (327.5 KB under the cap; it was about 347). Rigs, pictures and the painted stage are not in it.

## Not seen, and open

- A real phone, touch, sound, the owner's play; the low-power version (seven lit tiles, no flecks, 0.7 size art); the tile light against a band that is really playing.
- The modelled cup and crown read as bronze, not gold, under this room's violet light: that is the shared light row and loot material, left alone.
- The big spinning top did not start when asked for by hand (another surprise was still out), so it was not seen here.
- `disco-wave-phone.jpg` was taken before King Groove's coat went from purple to orange (he sank into the room) and before the tile lights were fixed.
- The bodies are small on a phone against a busy room; the string of stars was dimmed so it does not read as something to hit.
