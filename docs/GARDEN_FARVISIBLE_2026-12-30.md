# Far creatures stay visible (2026-12-30, branch `farvisible`)

Owner (iPhone portrait, 3D build): "Some of the creatures are very faint, like in mist, barely visible at the back of the garden." Since the near floor every target stands in the far half of the lawn, so everything that thins things with depth hits every target.

Kill switch: `?farvisible=0` (test-link builds) or `FARVISIBLE_ON` in `src/scenes/carnival/farvisible/farVisible.data.ts`. All numbers are in `FAR_VISIBLE` there; pure rules in `farVisibleRules.ts`.

## Causes found (and what each did)
1. **Arrival fade** (`r3d/stage/stage3d.data.ts` `ARRIVE.small`, `dramaRules.arrival`): every ordinary creature came in 30% solid, 0.42 size, and was not fully solid for about 1 s (the solid ramp ran 1.4x the 720 ms size ramp). With the spectacle's bunches every 0.5 s a creature was in this ghost phase at nearly every moment. Analytic solid at 0.15 s: 0.44 before, 0.90 now; fully solid at 0.32 s (was about 1 s).
2. **Small far size** (`r3d/diorama/dioramaRules.ts` `actorSize`, `DIORAMA ACTORS.far` 0.72 to 0.84): a creature at the far top of the lawn was drawn at 72 to 84% of its size. Now never under `minSize` 0.94 (hit circles were never tied to it).
3. **Pale halo on pale bodies** (`scenes/carnival/cast2/CastGlow.ts`, `RIM.glowColour` 0xffe6b0 at 0.42): the old fun things (cupcake, balloons, piggy bank, bananas...) got the gang's warm glow, pale on pale. They now get a deep green shade halo (`darkHalo`) instead; gang bodies keep the warm glow.
4. **Light shafts and mist** (`r3d/look/air/AirLayer.ts`, `look/air/air.data.ts` `SUN.beams`, `MIST.cards`): they are drawn under the creatures (render order 0.5 against 3 to 5), so they do not draw over a body, but the bright warm haze sits right behind the far lanes and flattens the background contrast. Beams now 0.7x and mist 0.45x (`beamGain`, `mistGain`).
5. Not changed, by design: **cover** (the bush and tree flats cover a creature standing behind them, and peekers hide behind leaves: `peek/`, `r3d/diorama/occluder.data.ts`). The moles "popping from mounds" are peekers behind leaves. This is the hide-and-splash mechanic, not a fade; a hittable creature that wanders behind the tree's canopy is still covered. Left for the owner's say.
Checked and not a cause: `ghostAlpha` only for the ghost behaviour (not in the Garden's pools), `m.show` only in set pieces, the peek has no alpha, the stage's depth haze (`hazeAt`, `uHaze`) only on props and ground, never on creatures, the `VolumeBake` glow (soft-light 0.5, mild).

## Numbers (headless Chrome, 414x896 at 2x, tools `tools/farvisible/`)
`frozen.mjs` holds creatures still in the far lane, screenshots with them and with them taken out, and measures over the body disc `diff` (mean colour distance from the lawn behind it, 0 to 441) and `cover` (share of pixels more than 30 away). Stable-position creatures only (the others moved between arms), 1.3 s after arrival:

| creature | diff before | after | cover before | after |
|---|---|---|---|---|
| cupcake | 57.3 | 70.2 | 0.74 | 0.81 |
| piggy bank | 18.8 | 36.6 | 0.21 | 0.54 |
| balloons | 63.3 | 67.3 | 0.76 | 0.90 |

At 0.15 s (cupcake 52 to 60, piggy bank 19 to 30) the 3D bodies also gain the arrival change (not measurable through the pinning, shown analytically above). The pip, mole and slug moved between arms and are not comparable one to one (diff 54 to 82 after).
`audit.mjs` plays the live Garden and measures every creature's core against a ring around it: far (depth share 0.5 or more) median contrast 27.4 before (p10 8.4) against 26.1 after (p10 10.3), all creatures 41.3 against 44.4, faint share (contrast under 25) 0.23 against 0.21, so this noisier whole-game measure, one 50 s run per arm, shows no clear change; trust the controlled table and the frames.
Frames: `reports/farvisible-sheet-frozen-before-after.jpg` (before left, after right; the mist and shafts are visibly thinner), `reports/farvisible-sheet-play-before-before-after-after.jpg`; raw numbers `reports/farvisible-*.json`.

## Checks
tsc clean, eslint src tests clean, vitest all pass (new `tests/unit/farVisible.test.ts`; `diorama` and `stageDrama` tests made aware of the floor and the new arrival row). No file over 300 lines (`Creatures3d.ts` untouched). No funnel names. LOW_POWER: nothing new drawn, the halo only changes a tint and alpha of the glow already in the pool, the air gain makes the same quads fainter.

## Not verified
A real phone; the owner's eye (are the shafts now too faint, is a 0.94 minimum size too large for the crowd); touch; the live-play audit did not show a measurable gain on the gang bodies, which were not the faintest; cover/peek hiding left alone; the light-shaft change applies to every world with an air layer, not only the Garden.
