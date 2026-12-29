# Garden look, ground lane (2026-12-29)

Switch: `GROUND_ON` in `src/r3d/look/ground/ground.data.ts`, `?ground=0` in a test-link build. Everything is baked at load on 2D canvases (no download) and added to the stage's one geometry, so the draw count is unchanged.

- **Lawn** (`lawnBake.ts`, `noise.ts`): a 512 px tile with mown stripes whose edges wander, two grasses mixed by a tileable fractal noise, blade streaks, clover, damp spots and daisies; replaces the painted tile; scaled in world units, mipmapped. The lawn's depth geometry (`lawnShares.ts`) is untouched.
- **Decals** (`groundPlan.ts` `groundDecals`): a worn path toward the stepping stones, damp and clover patches, lying on the lawn before anything stands.
- **Sheet** (`lookAtlas*.ts`, `paint*.ts`): grass tufts, leaf clumps, trunk, limb, six flowers, stones, fallen leaves, twig, toadstools, pot, board grain, moss, patches. One shader kind (`KIND.look`, `uLook`) with the wind on the tips.
- **Placement** (`groundPlan.ts`, `groundRules.ts`): seeded; drifts of tufts, beds in three heights, stones, a mushroom ring, leaves and twigs; a lane in the middle (`LANE`) stays clear of all of it so the landing and the aim cues read.
- **Foliage** (`foliage.ts`, `crowns.ts`): the painted blob bushes, hedges and tree crowns of the stage are swapped for clustered leaf cards, lit warm at the upper left and cool in shade, ragged against the sky; trees behind the fence; a leafy hedge at its foot.
- **Cover** (`coverBake.ts`): the bush and tree creatures hide behind are painted leaf by leaf in place of the picture, same boxes.
- **Fence** (`fenceLook.ts`): boards lean (`roll`), wander and differ, one broken; dark gaps, grain, moss and weeds at the feet.
- **Contact shade**: a soft blob under everything that stands in front of the fence, away from the sun.
- **Colour**: `calmed()` greys and dims what is near the middle of the frame, not the edges.

Slow devices (`full` false) get about a third of the tufts, fewer flowers, clumps and decals. Hooks in shared files: `stageMesh.ts` (extras, swap, board lean), `stageMaterial.ts` (kind 11), `stageArt.ts` / `StageLayer.ts` (the baked textures), `CoverFlats.ts` (one line). Pictures: `reports/lg-before-*` and `reports/lg-r6-*`.
