# World flash (2026-12-30)

Owner on iPhone: when a new world loads it shows the old 2D version, then switches to the 3D one.

## Cause (seen, 390x844, CPU 4x, `tools/worldflash/rec.mjs`, sheets `reports/worldflash-before-*.jpg`)
First load is clean (the page's loading screen covers until the backstage stage is up). A change of world is
`CarnivalScene._advance` -> `scene.restart({ placeId })`: the old stage is destroyed, the new scene draws its
painted backdrop at once, and `DioramaHost` builds the next place's stage only now (`stageArt` async), so for about
0.45 s the painted flat Kitchen (pink tiles) with the chef sticker is on screen, then it fades into the 3D stage
(`StageGateClock` deliberately holds the painting until the stage has drawn).

## Fix
`src/worldflash/` : a plain-DOM paper card with the world's name (like the loading screen) is raised in
`betweenWorlds(go, nextId)` right before the restart, only when `dioramaWanted(next)` and `r3dAvailable()`
(a world with no 3D stage shows its painted backdrop as before). It fades away (320 ms) once the new stage
has been seen to start over and `stageShown.share` >= 0.98, after at least 350 ms and at most 1500 ms (then
whatever is ready is revealed). Never black (paper colour). No SDK calls touched, no funnel names added,
no wait added in front of the restart. Kill switch: `WORLDFLASH_ON` in `worldflash.data.ts`, `?worldflash=0`.

## Not covered
A phone turned mid-world restarts the same scene (stage rebuilt) and still shows the painting for that moment.
