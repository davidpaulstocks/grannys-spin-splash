# Garden diorama polish (2026-12-29)

Branch `dioramapolish`. Scope: the Garden diorama only (`?diorama=1&r3d=1`, `src/r3d/diorama/`). No gameplay, hit, aim or creature-rendering code was touched.

## What changed

1. **Hand-modelled props** (`tools/r3d/props/garden_props.py`, Blender, logged in `docs/R3D_ASSET_LOG.md`). A leafy bush and a tree (trunk, flare, two limbs, a canopy of about 120 leaf clumps) replace the code-painted cover; around them stand two more bushes at different depths, two lengths of hedge along the fence, a bird bath, a wheelbarrow with a plant in it, three stepping stones laid flat on the lawn (twice) and a hazy tree line behind the fence. Three-tone toon in the painted Garden's colours with an Ink shell outline, rendered from the eye's height; `pack_props.py` adds the painted leaf marks and writes two atlases and `propsAtlas.data.ts`. They are sprites of a modelled object (the stage is a paper-theatre of flats), not a mesh in the scene: this is what the stage can draw in one call.
2. **Depth and life**, all in the stage's one shader and one draw call (`stageMaterial.ts`, `stageProps.ts`, `stageMotion.ts`):
   - wind (a slow gust under a faster flutter) bends the top of the bushes, hedge, far trees, the painted grass blades and the flowers; the cover bush and tree lean a little in it (`CoverFlats`);
   - 70 new foreground grass blades, inked and swaying, thicker at the sides than in the middle where the launcher stands;
   - 70 specks of pollen and dust drifting up through the sunbeams and 10 leaves falling and turning (the shader moves them; they wrap round the stage and fade at the ends);
   - five soft sunbeams (was three) that breathe and drift;
   - two decks of slow, soft, toon-shaded clouds at different speeds over the painted sky;
   - the far tree line at two depths (parallax comes from the real perspective eye).
3. **Camera:** the aim-follow sway is a third larger and quicker (`EYE`: 0.07 to 0.11 across, 0.03 to 0.05 up, 420 to 330 ms, drift 9 s). New `PushIn.ts` / `pushRules.ts` (pure, unit-tested): the eye draws in a little when a boss arrives (7.5%), the camera shakes (3%) or a creature pops (1.2%, at most every 160 ms), summed to a limit of 9% and eased back over about 340 ms. It only moves the stage's eye; the play plane stays filled exactly as Phaser shows it.
4. **Hiding places:** the new bush and tree are the cover. Their leaf ellipses were re-measured on the new pictures (`occluder.data.ts`), the occluder code is unchanged and still passes its tests (one test's creature was moved to stay in the open now the tree is nearer the middle). On phones the tree moved in from the right edge (x 0.8 to 0.5 of the half width, smaller) so the rescued-bandleader column and the coin pills no longer cover it; on wide screens it is smaller (0.47 to 0.36 of the height) and a little nearer the middle.
5. **Cost:** stage triangles about 7,000 (limit 12,000), 1 draw call (2 with the creature-shadow mesh), stage frame work about 0.1 to 0.2 ms median on this Mac. `stageMesh.ts` was split (`stageBuilder.ts`, `stageGround.ts`) to stay under 300 lines. The extras (blades, specks, leaves, clouds, beams) are left out when the stage is not "sharp" (a slow or coarse-pointer device, or after the existing fps watch softens it), exactly as the beams were before; three props marked `extra` also drop. The fps watch (leave under 26 fps) is untouched. New art 98 KB (props) and 52 KB (cover, was 47 KB), both fetched only when the diorama plays; `npm run budget` still 6.47 MB initial, 1.53 MB headroom.

## Checked

Headless Chrome (DevTools, `.claude/chrome.lock`) at 414x896 and 1280x720 with `?diorama=1&r3d=1`: stage alone (canvas hidden) at two moments to see the motion, a 45 s mouse play-through of the Garden to the boss (emerge acts fired 8 times, no error), the cover ellipses drawn over the pictures, the boss push-in read out (0.054 easing to 0 in about 1.3 s). `npx tsc --noEmit`, `npx eslint src tests`, `npx vitest run` (462 files), `npm run build`, `npm run budget` all clean.

## Honest weak spots

- The props are rendered sprites standing in a paper-theatre, not meshes: they do not turn as the eye slides, only shift by depth. Fine at the sway used; a hard push-in shows them as cards.
- The bush and tree read as clean cartoon masses with painted leaf ticks. They are less textured than the old painted flats around them (the fence, the watering can). A Flow repaint pass over them was not tried (hand-made only was the brief).
- Not seen on a real phone, by touch, or with sound; the phone run was a desktop Chrome at phone size. The cost numbers are a fast Mac's, not a phone's: the cloud shader (4-octave noise over the top of the screen) is the one part worth measuring on a slow GPU first. It is off whenever the stage is not "sharp".
- The foreground blades are a little pale next to the painted ones; on the wide view they are mostly hidden behind the large painted blades.
- The far tree line shows only above the fence, which on a wide screen is a sliver; on tall screens it is clear.
- Specks are small and subtle at 1x; leaves are rare (10). Tune `MOTION` in `props.data.ts`.
- The push-in is triggered from the scene's state (boss object, camera shake flag, count of live creatures), not from game events, so a pop is detected only when the live count drops.
- The wide-screen tree still sits close to the coin pill at the top right; it no longer overlaps it by much but the HUD is fixed.
- Occluder acts (creatures coming out of and ducking behind the bush) were seen to start (8 emerges in a run) but I did not catch a frame of one mid-hide on the new art; the rules and ellipses are verified by tests and by overlay.
