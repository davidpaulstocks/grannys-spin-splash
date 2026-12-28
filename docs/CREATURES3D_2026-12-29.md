# The Garden's creatures in 3D (2026-12-29; second round)

Branch `creatures3d` (roadmap slice S3). Off unless asked for by the test link; not a dealt arm.

**Link:** `?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden` (test-link builds and the dev server). Without `diorama=1` it does nothing. Kill switch: `CREATURES3D_ON` in `src/r3d/creatures/creatures.data.ts`.

## What it is

- **Twenty-five models, all from hand-written Blender scripts** (`tools/r3d/models/c_*.py`; kits `creature.py`, `singer.py`, `crow.py`), after the game's own pictures. Nine from round one, sixteen new:
  - **eight singers**: the Garden's frog, then Kitchen, Jungle, Funfair, Disco, Beach, Castle and Haunted House, each playing its instrument, with a glad face and a weeping one in chains;
  - **the villain, Baron Crow-Bar**, with four faces and stances: idle, wind-up (arms thrown up), hurt (spiral eyes), beaten (tears, hat on the ground);
  - his **crow** and his **crow with the cage**, the **pigeon**, **bananas**, **moths**, the **balloon dog** and the **parade balloon**.
  - The **golden creatures** are the same models in gold; they need no files.
- **Size:** 8 to 43 KB each, 591 KB for all 25. Ordinary creatures are up to 1,500 triangles; the singers, the villain, the caged crow and the moths, which come one or two at a time, up to 3,600.
- **Who is what** is read from the picture's texture key (`pictures.ts`), so a wind-up or a sad face arrives when the game changes the picture. Nothing in `src/scenes/` changed; aiming, hits and scores never see a model.
- **One draw order.** Everyone in the field stands in one line of depth slots on the stage: models, the bush and the tree, the singers' halos, the villain's glow, and any creature that has no model, which is laid there as its picture. So a sticker is no longer drawn over a body it stands behind. Long lines are drawn up toward the eye so that the last stays inside the lens (a crowd of twenty used to lose the bush).
- **Pictures above the field** (the singer in the cage, the band's shelf, a golden creature) are the models too, as a turn of eight pictures baked once on the stage's renderer (`Portraits.ts`), so they sit in the scene's own order over the cage's back and under its bars. A half-size copy is used where they are small.
- **Bunches:** to the eye only, those behind another are up to 14% smaller, a little cooler and up to 9% of their size aside, and the Ink line thins from seven bodies up.
- **The bunny's fur** is smaller, flatter tufts in even greys, and its hit pink is paler.
- **Falling back:** a model that does not load leaves its creature as a sticker, still in the right order; a frame rate under 26 gives up all models first; a weak phone never fetches any.

## Checked

Headless Chrome on this Mac, Vite dev server, sound off, 1280x720 with a mouse and 414x896 with touch events. Pictures: `reports/creatures3d-r2-models.jpg`, `-garden-1280.jpg`, `-boss-1280.jpg`, `-414.jpg`.

- **The boss fight was played to the end at both sizes** with real clicks and taps on his weak point: all four stances, the ring on his face, the crows round him, the win and the change to the Kitchen, with no error. It was started by the debug hook, not by clearing the waves.
- **Every Garden creature was seen among a live wave**, the bumblebee, cat, wool and sock puppet too. Those four, the pigeon, bananas, moths, balloon dog, parade and golden creature were **called in by the debug hook** and some held in place for the picture; they did not come by themselves.
- Of the later singers only the Kitchen's cat was seen in the game. The other six were seen in the workbench only.
- A blocked model left its creature as a sticker; the step a slow device takes gave every sticker back; a restart brought the models back. A phone reporting two cores fetched no model and drew what it did without the flag.
- **Cost**, in a boss fight: 60 frames a second with and without, on this Mac and with the CPU slowed four times at phone size. The stage's own CPU time a frame, median, slowed: 1.3 ms against 0.1. Most in one frame: 87,000 triangles and 32 draws (the stage alone: 7,000 and 2). The graphics chip's time was not measured.

## Honest weak spots

- **No real phone was tried**, and no person has played it. Capable phones do clearly more work than before.
- **The singers' and villain's faces are broader than the paintings.** Baron Crow-Bar is chunkier and brighter than his sticker, and his coat's rags are plain points.
- Shown small (the shelf, the corner cage) a baked singer is dark behind the bars and hard to tell from another.
- The moths are five small bodies and read as a brown cluster at phone size.
- Everything else Phaser draws still lies over the models: thrown pumpkins, coins, rings, splashes, the runner's chest. The pumpkins and the chest are still flat pictures.
- The other places' villains and creatures are still stickers, and there is no 3D outside the Garden, so the look changes as you leave it.
- All 25 files are fetched on arriving in the Garden, the later singers with them.
- Two creatures crossing can swap order in one frame, as order goes by height on the wall.
- `ActorDress` still lights the hidden pictures, which is wasted work.
