# The whole Garden gang on skeletons (2026-12-30, branch `rigall`)

Owner: "I didn't see much 3D action from the characters. I expected creatures scuttling around, moving in 3D, rotating." Until now only the Baron's crows were rigged; the rest of the gang were stickers or static models with a procedural wobble.

**Link:** `?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden` (test-link builds). Kill switches: `RIGALL_ON` (`src/r3d/rigged/rigArt.data.ts`, `?rigall=0`), `BAKED_ON` (`baked/baked.data.ts`, `?baked=0`), `RIGGED_ON` (`?rigged=0`). Nothing here has been played on a real phone or seen by the owner.

## What is new
- **Ten rigs** authored in Blender by our own scripts (`tools/r3d/rig/`, kit `rigkit.py`, hashes in `docs/R3D_ASSET_LOG.md`): crowling, magpie, pip (pumpkin imp), slug, snail, mole, rat, wasp, gnome (`gnome_rig.glb`; the static `gnome.glb` is untouched) and sergeant. 7 to 8 bones, 1,170 to 1,860 triangles, 40 to 47 KB each, loaded on demand only (the initial download is unchanged: 6.55 MB, 1.45 MB under the cap). Clips: idle, walk (or fly), run, hit, dizzy, defeat, attack, and `pop` for the mole and rat. The gang's brow and neckerchief are modelled in the mesh.
- **Which rig a creature wears** is by its gang id (`RIG_OF_GANG`), so it survives the cast changing a picture; the crows still by picture. A creature whose rig has not arrived stays its sticker or model.
- **Two routes** (`src/r3d/rigged/`): the three biggest on the wall wear a real skinned skeleton (`RiggedSlot`); everyone else of a rig plays the same clips **baked into a bone texture** (`baked/`: `bakeRig` samples every clip at 24 fps into a float texture, one matrix a bone; `BakedBatch` is one instanced draw pair per rig with a shader that reads two clip rows and cross-fades). On a handheld (`LOW_POWER`) there are no skeleton bodies at all and each rig is baked, at most 8 of a kind.
- **Drama on top of the clips** (`rigPose.ts`, numbers in `DRAMA`): it arrives small from the depth with an overshoot; a real yaw turn to its travel direction (the stage's eased heading, boosted) with a lean into the turn, a nose dip and a squat; it faces the camera, swells and nods in while winding up a throw (shooters tell the stage through `aimSeam`); a hit rocks it, then it reels (`dizzy`); a hop squashes on the ground and stretches in the air (pip); flung, it turns whole turns about all three axes and grows as it comes at the eye; moles and rats pop up.
- `GangMarks` skips the flat brow and scarf stickers over a creature that is drawn modelled.

## Seen (headless Chrome, 390x844 at 2x, sound off)
Frame sheets from `tools/r3d/rig/gang-shot.mjs` (14 frames, 130 ms apart, one creature spawned in the open, hit at 45% and flung at 70%): `docs/rigall/skinned-sergeant.jpg`, `skinned-pip.jpg`, `baked-mole.jpg`, `baked-wasp.jpg`, `baked-sergeant.jpg`. The sergeant walks with a swinging stride, turns, lunges, then tumbles head over heels when flung; the mole stands, is hit, and spins away; the baked and skinned routes look the same. The first sheets also showed that on a phone a gang member is about 50 px tall (the sergeant is far larger), so the motion is legible mainly on the big ones; I did not change any creature's size.

## Cost
Headless Chrome on this Mac's Metal GPU with the CPU slowed 4x for the phone profile, not a phone GPU. The frame time sat on the 16.7 ms vsync in every arm, so it cannot tell them apart; the pool's own work per frame can: three skinned bodies 0.13 to 0.17 ms a frame; four baked bodies 0.06 ms a frame. Only four gang members are ever in the field at once in the Garden test (`TARGET_CAP`), so a crowd of 20 could not be staged: the baked route's 26-body capacity was checked by unit tests of its rows and clips and by the four-body run, not at 20.

## Not verified
A real phone's GPU (float vertex textures and `texelFetch` are WebGL2, which every target has, but not measured); touch; the owner's eye; every rig was looked at as flat stills in Blender, but only the sergeant, pip, mole, wasp, rat and snail (baked) were seen in the game, and magpie, gnome and slug in the game only in passing. Moving rigs to other places' casts is not done.
