# Near floor and the one-hit chest (2026-12-30, branch `depthchest`)

Owner, iPhone portrait, 3D build: "it still feels awkward to fire at targets close to me... targets are always at least about 50% deep into the garden" and "the treasure chest is still sat on an awkward plinth... you have to hit it 3 times... a chest as a reward that you hit once, something that moves across the screen, or appears for a short while with a countdown".

## A. The near floor
Kill switch: `?nearfloor=0` (test-link builds) or `NEAR_FLOOR_ON` in `src/scenes/carnival/nearfloor/nearFloor.data.ts`; the share is `NEAR_FLOOR_SHARE` 0.5.

- The share is of the **lawn** (0 its near edge by Granny, 1 the fence's foot, `lawnY`), the same measure the grounded walkers already stand on. It applies only while a place has a depth lawn (`setFloorLawn`, set by `attachGrounded`): the Garden and the four worlds that share the mechanism. Other places are untouched.
- Source of truth: `lanesOf` (`waves/crowdRules.ts`) lifts the lanes' near edge to the floor (`raiseFloor`), so spawns, bounces, sways, drifts, zigzags, dashes, orbits and the bounce flight all use it. A new optional `Bounds.enter` keeps the old edge for arcs and risers, which fly up from below the screen's play line (`behaviours.ts`) and are only *passing* through. Zigzag amplitude is capped to the lane so a shallow lane cannot make it dip under the floor.
- Grounded walkers: `rowOf` starts at the floor row and `groundedAt` clamps feet to it (`grounded/groundedRules.ts`, `rows.floorRoom` gives hoppers room for their arcs). The drawn creature, its hit circle (`CarnivalTarget.y`) and the 3D model all read that one y.
- `TargetField.spawn`: a creature placed `at` a point or `inside` is clamped/placed within the lanes (not bosses).
- Peekers (`peek/PeekDirector.ts`, fed `field.lanes.bottom` from `r3d/diorama/Occluders.ts`) no longer hide behind a bush nearer than the floor. This was the one remaining source: a mole at y 494 came out of a near bush.
- Not floored: bosses (they take the whole bounds on purpose), creatures rising from below / arcing (they pass the near part, never settle there), set-piece parades use the lanes (so they are floored), fliers are high anyway.

### Evidence (phone 414x896, Garden, `tools/nearfloor/audit.mjs`)
Samples every live target's y 4x a second for 40 to 50 s. Before (`?nearfloor=0`): walkers at y 553 and 534 (below the play line) and a mole at 493, floor line 516. After: floor y 346, 0 of 458 samples nearer than floor + 6 px; nearest walker 297 (depth share 0.29 of the play area, lawn row 0.5). Also `node near.mjs`-style polling for 45 s found nothing below the floor.

### Touch hit rate (`tools/touchfix/thumb.mjs phone414`, pull mode, all bands)
Run 1 (seed 7, 18 trials): before 9/11 (82%), after 5/9 (56%); tap before 11/12, after 12/14. Run 2 (seed 11, 30 trials, pull only): before 12/18 (67%), after 18/21 (86%). Both runs: before 21/29 (72%), after 23/30 (77%). The sample is small and the harness's "bottom third" band is now nearly empty by design (it skips); conclusion: no regression, no big gain measured. Raw rows: `reports/touchfix-nf*-phone414.json` (run 1 and 2 were with the first, shallower lane floor in run 1; run 2 was also before the lawn-based floor and the peek fix, so the final build was audited for positions, not re-run for hit rate).

## B. The one-hit chest
Kill switch: `?chestdash=0` (test links) or `CLARITY_FEATURES.chestdash` in `clarity/clarity.data.ts`: back to the three-hit standing chest (and `?chest=0` the older one).
- `clarity/ChestDash.ts`, `chestDash.data.ts`, `chestDashRules.ts` (pure, tested). No shelf. The chest slides across the lawn at row 0.7 (`lawnRow`; above the near floor), left to right or back, in `lifeMs` 7 s, bobbing, with a gold ring (baked once, `chest_timer_ring`) shrinking from 2.5 to 0.9 chest heights, flashing for the last 2 s; the arrow over it stays. **One hit opens it where it is** (`LedgeChest._popOpen`, the existing prize value, `_open`, unchanged); untouched at 7 s it fades and is gone (once per place, as before). Hit circle 1.05 chest heights (it moves).
- `LedgeChest.ts` stays under 300 lines: the cue (glow, arrow, pips) moved to `clarity/ChestCue.ts`; `crack(hits, need)` takes the hits needed.
- Seen: `reports/nearfloor-chest-sheet.jpg` (six frames at 414x896: chest sliding, ring shrinking, arrow, no plinth; one frame has it passing behind the bush, as other world pictures do). Driven by debug: one `hitAt` takes it to `open` and pays (360 at wave 1); 7.8 s untouched leaves it `gone`; no console errors.

## Checks
tsc clean, eslint src tests 0 errors, vitest 530 files 6660 tests pass (new: `nearFloor.test.ts`, `chestDash.test.ts`; updated `crowdRules`, `grounded`). No src file over 300 lines. No funnel names added. LOW_POWER: nothing new drawn per frame (one extra baked ring image while the chest is out).

## Not verified
A real phone or any touch beyond headless CDP; whether a 7 s window is long enough for a young player (`CHEST_DASH.lifeMs`); the chest being reachable by a finger while moving (hit circle 1.05 heights, harness not run on it); other worlds' feel (floor only where a lawn exists); a pull to the far half is longer, so a short delicate pull is gone but a long thumb pull is now the norm (the hit-rate run did not show harm).
