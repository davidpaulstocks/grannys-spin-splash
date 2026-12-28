# The Garden's creatures in 3D (2026-12-29)

Branch `creatures3d` (roadmap slice S3), with `main` up to 01c0b077 merged in. Off unless asked for by the test link; not a dealt arm.

**Link:** `?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden` (test-link builds and the dev server). Without `diorama=1` it does nothing. Kill switch: `CREATURES3D_ON` in `src/r3d/creatures/creatures.data.ts`.

## What it is

- **Nine creatures modelled by hand** in Blender scripts (`tools/r3d/models/c_*.py`, kit `creature.py`): dust bunny, rubber duck, balloons, gnome on his swing, seagull, bumblebee, cat, ball of wool, sock puppet. Each is 1,274 to 1,494 triangles and 11 to 25 KB, with a calm face and a splashed face, and limbs that swing.
- **Drawn on the diorama's own stage** (`src/r3d/creatures/`), where the sticker is and as big, one batch per kind (body and Ink line: two draws). Each turns the way it travels and a little toward the aim, bobs, squashes and rocks back when hit, and tumbles away with the splashed face on the existing exit.
- **The rules are untouched.** The game's creature still moves, is aimed at, is hit and scores. Its picture is only left out of the drawing while its model stands in. No file in `src/scenes/` changed.
- **Behind the bush and the tree:** the cover is drawn on the stage between the creatures behind it and those in front. One that is behind is drawn 15% smaller, or its feet showed under the leaves.
- **Falling back to stickers:** a creature whose model does not load stays a sticker; a frame rate under 26 gives up the models first, for the session, and only then the stage's sharpness; a weak phone (the existing `sharpWanted` rule) never gets models, so nothing is added there.

## Checked

Headless Chrome on this Mac, Vite dev server, sound off, 1280x720 with a mouse and 414x896 with touch events, after merging `main`. Pictures: `reports/creatures3d-*.jpg` (models beside their paintings; a wave, a hit and one behind the bush at both sizes).

- Bunnies, ducks, balloons, gnome and seagull were seen in play. **The bumblebee, cat, ball of wool and sock puppet were only seen in the workbench** (`tools/r3d/creature-viewer.html`), never in a wave.
- A blocked model file left the bunnies as stickers and the rest in 3D. The step a slow device takes was called by hand and gave the stickers back; a really slow frame rate was not produced. Restarting the scene brought the models back.
- Stage cost with the CPU slowed 6 times, phone size: median 0.9 ms a frame against 0.1 without the models, 95th percentile 1.9 against 1.5, 59 frames a second both ways. This is the stage's own CPU time only; the graphics chip was not measured. Most seen in one frame: about 61,000 triangles and 10 draws (the stage alone: about 7,000 and 2).
- A weak phone (2 cores reported): no model fetched, same draws as without the flag.

## Honest weak spots

- **Not everyone is 3D.** Singers, the boss, minions, golden creatures, the big set-piece balloon and any creature without a model (pigeon, bananas, moths and others) are still flat, and always drawn over the 3D ones, even when they should be behind. With the cat and hedgehog singers out, the mix is plain to see.
- **Capable phones do more work than before** (iPhones and strong Androids). Only weak phones are spared. No real phone was tried.
- The bunny's fur is chunky combed locks, not the painting's soft fluff, and its hit colour is a strong pink.
- In a tight bunch, bodies and Ink lines crowd together; at phone size bunnies are roughly 50 px wide and mostly ears and eyes.
- Creatures take turns in depth by height on the wall, so two crossing can swap order in one frame.
- Effects that copy the creature's picture still show the sticker for that moment, and hidden pictures are still lit by `ActorDress`, which is wasted work.
- Not seen by the owner, not played by a person.
