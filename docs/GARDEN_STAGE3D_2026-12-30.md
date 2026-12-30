# Garden stage, more three-dimensional (2026-12-30)

Owner: "I didn't see much 3D action... transform it into something dramatic and 3D." Branch `stage3d`, kill switch `?stage3d=0` in test-link builds or `STAGE3D_ON` in `src/r3d/stage/stage3d.data.ts`.

## What changed (all new code in `src/r3d/stage/`, one-line hooks elsewhere)
- **Eye drama** (`StageDrama.ts`, `dramaRules.ts`): the stage eye slides about 1.9x as far with the aim (0.5 more while pulling), dollies in a little and drops while a pull is charged, and kicks (springs, with a 7 Hz shake, off on LOW_POWER) on a release, a bomb landing, a pop, and the boss arriving, being hit and falling. The boss intro is framed as a slow dolly: pulled back and low, closing in over 2.2 s. Caps: slide 0.22 across, 0.12 up and down, dolly -0.34 to +0.22 of the eye distance.
- **Hit areas cannot move.** The stage camera is an off-axis frustum pinned to the play plane, so the eye can move freely without moving anything on that plane. `tests/unit/stageDrama.test.ts` projects the play plane through a real three.js camera for 600 random frames at 390x844, 820x1180, 1280x720 and 720x1558 (any kicks, charge, boss phase, caps) and requires every corner to stay put; a creature at any arrival depth must project to the same pixel as its 2D point. Phaser's camera, input and aim code are untouched.
- **Creatures fly in** from far away (depth back by 0.8 of their size, 0.42x scale, 30% solid; the boss 0.3x over 1.5 s) with a small overshoot, and swell up to 32% while diving at the player (`loomOf`, from 320 px/s down to 1000 px/s). Boss and cage finale get the eye framing and kicks above; cage-break 3D debris was NOT built.
- **Foreground silhouettes** (`foreground.ts`): dark bushes and hedge at the side edges, in front of the creatures (they sway in parallax as the eye slides). Not drawn on slow devices.
- The fence and lawn widen to reach past the bigger slide (`slideReach`), so no stage edge shows at the caps (checked with `__stage3d.hold` extreme frames: `reports/stage3d-s4-*-edges-sheet.jpg`; at the caps only a thin edge of lawn shows at the very top corner on the tallest phone at the extreme combined slide, which real play does not reach together).

## Frame sheets (`reports/`)
`stage3d-<arm>-<phone|tablet|desk>-<aim|pull|boss|spawn|edges>-sheet.jpg`; arm `base` is `?stage3d=0`, `s2`/`s3`/`s4` are the new code at later tunings. The tablet (820x1180) was not captured (the Chrome lock was held by other helpers for most of the session); the unit test covers its size and 720x1558.
Eye travel over a 2 s aim/pull/boss sequence, phone (px of eye position in stage units), base against new: aim x 70 -> 122, y 46 -> 154; pull z 69 -> 309; boss z 123 -> 426. Desktop boss z 69 -> 197. Fence parallax in the aim sequence moves visibly against the play layer in the sheets.

## Perf
Phone-mid profile (414x896, 2x, CPU 4x), `tools/r3d/perf-run.mjs`, 15 s boss fight, on against `?stage3d=0`: medians 33.3 / 33.3 / 33.4 ms in both arms across four paired runs (p95 33.5 to 66.7 ms, noise larger than any difference, the machine was shared with other helpers' Chrome runs). No measurable cost above 0.5 ms; this harness cannot resolve less than a vsync step. The new per-frame work is a spring step plus a few reads; one extra draw per foreground prop (two to four), none on slow devices; the shake is off on LOW_POWER. Not measured on a real phone.

## Checks
tsc clean; `eslint src tests` clean; vitest 518 files, 6481 tests pass; `npm run build && npm run budget` 1.45 MB headroom. No file over 300 lines.

## Unverified
Touch on a real phone; whether the shake or dolly feels nauseating to a person (the strengths are in `DRAMA`); no sound; cage-break debris not done; tablet frames not captured; the bomb landing splash was not enlarged (bombs already shrink with a trail; only the landing kick was added).
