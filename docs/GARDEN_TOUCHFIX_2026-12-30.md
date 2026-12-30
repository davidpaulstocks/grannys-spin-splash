# Garden touch fix (2026-12-30, branch `touchfix`)

Owner report (iPhone, portrait, Garden): "still awkward to play; especially hard to hit targets at the bottom of the screen; it requires a really delicate press."

Kill switch: `?touchfix=0` (test-link builds) or `TOUCHFIX_ON` in `src/scenes/carnival/touchfix/touchfix.data.ts`. Every change is gated by a finger being the pointer (`fixing()`), so a mouse is byte-for-byte as before.

## Harness (`tools/touchfix/`)

`thumb.mjs` plays the Garden in headless Chrome with real CDP touch events. The thumb is a closed-loop controller on the landing ring: 16 ms steps, at most 11 css px a step, tremor sd 0.9 px, clamped to the screen with a 30 px gesture band at the bottom, releases when the landing is within 0.55 target radius (then a lift slip). Tap mode contacts 25 css px BELOW the intended point plus noise. Targets are split by their on-screen y into bottom, middle and top thirds of the lawn (10 per cell per run, fresh page every 6 trials, 3 warm-up throws, jeopardy off, seed 7). A trial is a hit only when the intended creature's own `onHit` fires within 1.7 s. `summ.mjs <profile>` prints the table; raw rows are in `reports/touchfix-{before,after}-<profile>.json`. Profiles: phone414 (414x896 dpr 3), phone390 (390x844 dpr 3), tablet (820x1180).

## Diagnosis (why the bottom needs a delicate press)

1. The creature's circle is about 24 css px in radius on a 414 px phone, smaller than a thumb pad.
2. Angle came only from the sideways drag, normalised by a 492 logical px (about 280 css px) full pull. A wide shot at a near (bottom) creature needs about 245 css px of sideways travel, which is off the glass.
3. Power used `hypot(dx, dy)`, so the sideways drag that makes the angle also made the throw long: near and wide landings were impossible. Bottom targets timed out (6 to 7 of 10 never landed).
4. A finger tap threw a line through the tap point out to the far fence, so the near creature under the thumb was missed (the old tap hit 50 to 80%).
5. A tap lands about 25 css px under the creature the thumb meant.

## What changed (all in `src/scenes/carnival/touchfix/`, one-line hooks elsewhere)

- Angle reference shortened for a finger (`angleFullCssPx` 125 css px): a sideways reach of about 125 css px gives the full aim cone.
- Pull length for a finger counts the pull down plus 0.3 of the sideways drag (`pullLength.ts`), so a wide shot at a near creature is a short pull.
- Hit circle, cue-pick snap and pad widened to at least a finger (`minHitCssPx` 33, snap 16/52, pad 26 css px; `fingerWiden.ts`).
- Finger taps near the lawn are thrown like a mouse click with an exact landing, lifted 14 css px off the thumb and drawn onto the nearest creature within 34 css px (`tapRules.ts`, `fingerTap.ts`). Deep taps (beyond 0.8 of the lawn's depth) keep the old tap lob, which reaches the fence and sky creatures.

## Results (30 throws per profile and mode, 10 per cell; hit rate, then "any" = something was hit, then timed out)

### phone414 (414x896, dpr 3)

| cell | before | after |
|---|---|---|
| pull/bottom | 1/10 (10%), 7 timed out | 5/10 (50%), 1 |
| pull/mid | 0/10 (0%), 3 | 3/10 (30%), 2 |
| pull/top | 5/10 (50%), 2 | 5/10 (50%), 5 |
| pull/all | 6/30 (20%), 12 timed out | 13/30 (43%), 8 |
| tap/bottom | 7/10 | 7/10 |
| tap/mid | 8/10 | 7/10 |
| tap/top | 5/10 | 5/10 |
| tap/all | 20/30 (67%) | 19/30 (63%) |

### phone390 (390x844, dpr 3)

| cell | before | after |
|---|---|---|
| pull/bottom | 3/10 (30%), 5 timed out | 5/10 (50%), 2 |
| pull/mid | 0/10 (0%), 3 | 4/10 (40%), 1 |
| pull/top | 5/10 (50%), 5 | 4/10 (40%), 3 |
| pull/all | 8/30 (27%), 13 | 13/30 (43%), 6 |
| tap/bottom | 10/10 | 10/10 |
| tap/mid | 4/10 | 8/10 |
| tap/top | 5/10 | 5/10 |
| tap/all | 19/30 (63%) | 23/30 (77%) |

### iPad (820x1180)

| cell | before | after |
|---|---|---|
| pull/bottom | 2/10 (20%), 7 timed out | 5/10 (50%), 2 |
| pull/mid | 1/10 (10%), 2 | 3/10 (30%), 3 |
| pull/top | 6/10 (60%), 4 | 6/10 (60%), 3 |
| pull/all | 9/30 (30%) | 14/30 (47%) |
| tap/all | 18/29 (62%) | 21/29 (72%) |

Earlier phone414 dpr 2 runs (profile `phone`, intermediate builds) showed the same shape: pull/bottom 20% to 70%, taps 80% to 90% at bottom and middle.

n = 10 per cell is noisy (one throw is 10 points); read the aggregate rows. Pulls (the sling, the scheme a finger uses) went from about 20 to 27% to 43% overall, bottom from 10 to 30% to 50%, and throws that never land fell from 12 or 13 of 30 to 6 or 8. Taps are roughly unchanged within noise (63 to 77%).

## Not fixed / not verified

- Top-third pulls did not improve (50%, 40%): many are fence peekers and creatures that move faster than the ring, and the landing is led by a model the thumb cannot track at 11 px a step. This is the remaining weak cell.
- Creatures standing below the lawn's play line (y above about 502 logical) are reachable only by the widened circle, not by a shorter pull.
- The harness thumb is an idealised controller, not a person. It is evidence the geometry no longer needs a precise gesture, not that a child's real thumb feels good. Nothing was tried on a real phone; no sound heard; the mouse is unchanged by construction (gated by `fixing()`), checked by unit tests and the whole suite (6480 passed), not by a desktop harness run.
- Frame evidence: no screenshots were saved by the final runs; the per-trial rows (target and landing positions, errors, timeouts) in `reports/touchfix-*.json` are the evidence. `tools/touchfix/thumbshot.mjs` is an untested variant that saves a ready and an impact frame for the first bottom throws.

---

# Round 2 (on the 3D main build: `r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1`)

Owner/coordinator ask: 43% pulls overall was far too low; find the ceiling, find why misses happen, aim for 75% on every band.

## Ceiling (perfect thumb: no tremor, no contact offset; `thumb.mjs --perfect 1`, 414 px phone, round-1 code)

Pulls 50 / 60 / 40% (bottom / mid / top), taps 100 / 50 / 50%. Even a perfect finger missed half, so the limit was the game, not the thumb. After the fixes below a perfect tap scores 90 / 90 / 90%.

## Why the remaining misses happened (read from per-trial traces: creature at throw, at landing, the ring at launch)

1. **A bomb that followed a creature was still skipped.** The cue-pick rule flies a bomb over any creature not near the landing it was thrown at, and that landing never moved. A creature that walked 100 to 300 logical px during the second-long flight was chased by the bomb and then flown over. (Landing was within 15 to 35 px of the creature yet no hit.)
2. **The chase was only given to a creature the landing was exactly on**, and its turn rate (0.9 rad/s) and stretch (25%) cannot follow a mover; a thumb holding a ring on a mover is always off.
3. **A near miss counted for nothing.** A bomb coming down a fingertip from a creature did nothing.
4. **The lightest pull landed 14 px above the play line (about y 460 to 500 logical)**, so creatures near Granny (y 545 to 590) could not be reached by a pull at all. This is the owner's "targets at the bottom" in its purest form.
5. Throw landing equals the ring at launch (checked in 12 trials), so the preview is honest; the ring under the thumb is occluded but tracks correctly.

## Changes (all behind `?touchfix=0`, all gated on a finger; a mouse takes the same paths as before: `fixing()` is false)

- `touchfix/chaseLand.ts`: a finger's chasing bomb keeps the chased creature as its landing every frame, so it is never flown over. A tap's bomb chases the creature the tap was drawn onto (`tapPick`); a pulled bomb chases the creature whose body (now or when it arrives) is within 40 css px of its landing (`pulledTarget`).
- `touchfix/homing.ts` (hook in `calmFlight.ts`): a finger's chase turns 3 times as fast and may stretch or cut its way 2.4 times as far.
- `touchfix/landCatch.ts` (hook on `live.onLand`): a bomb that touched nothing but came down within 22 css px of a creature's edge (44 for the one it chased) hits it.
- `touchfix/fingerWiden.ts` `fingerNearAbove` (hook in `slingRules.minReach`): the lightest finger pull lands 100 px below the play line, so a short pull reaches creatures at Granny's feet.
- Finger taps near the lawn keep the round-1 exact throw; deep taps keep the old lob.
- New tests: `tests/unit/touchfix.test.ts` (14), including that a mouse gets the plain floor and homing and that `?touchfix=0` restores the old numbers for a finger. Whole suite: 6640 passed. `tsc`, `eslint` clean; no file over 300 lines.

## Results (36 throws per mode per profile; closed-loop thumb with tremor sd 0.9 css px, contact point 25 css px below the aim for taps, finger clamped to the glass; target on the lawn)

A trial is excluded when its creature had left before the release ("gone": the thumb was too slow or the creature walked off; see caveats). Read "valid n" as well as the percentage; the strict counts including gone are in the second table.

| profile | cell | before (`touchfix=0`) | after |
|---|---|---|---|
| 414 | pull/bottom | 2/4 (50%) | 8/10 (80%) |
| 414 | pull/mid | 3/11 (27%) | 4/8 (50%) |
| 414 | pull/top | 6/6 (100%) | 7/9 (78%) |
| 414 | tap/bottom | 9/12 (75%) | 10/12 (83%) |
| 414 | tap/mid | 7/12 (58%) | 8/12 (67%) |
| 414 | tap/top | 6/12 (50%) | 11/12 (92%) |
| 390 | pull/bottom | 1/2 (50%) | 3/3 (100%) |
| 390 | pull/mid | 2/7 (29%) | 4/7 (57%) |
| 390 | pull/top | 6/6 (100%) | 5/7 (71%) |
| 390 | tap/bottom | 6/12 (50%) | 11/12 (92%) |
| 390 | tap/mid | 4/12 (33%) | 9/12 (75%) |
| 390 | tap/top | 6/11 (55%) | 11/12 (92%) |
| iPad | pull/bottom | 0/2 (0%) | 3/4 (75%) |
| iPad | pull/mid | 4/6 (67%) | 4/9 (44%) |
| iPad | pull/top | 6/6 (100%) | 7/8 (88%) |
| iPad | tap/bottom | 10/12 (83%) | 10/12 (83%) |
| iPad | tap/mid | 6/12 (50%) | 10/12 (83%) |
| iPad | tap/top | 6/12 (50%) | 10/11 (91%) |

Aggregates: taps 61 / 46 / 61% before to 81 / 86 / 86% after (414 / 390 / iPad); pulls 52 / 60 / 71% before (valid trials only; 2 to 4 valid bottom trials) to 70 / 71 / 67% after.

Strict counts (gone trials counted as misses; hit/12): 414 pull bottom 2 to 8, mid 3 to 4, top 6 to 7; 390 pull bottom 1 to 3, mid 2 to 4, top 6 to 5; iPad pull bottom 0 to 3, mid 4 to 4, top 6 to 7; taps as above (taps have no gone trials). In the before runs 8 to 10 of 12 bottom pulls were gone (the old build could not bring the ring to a bottom creature before it left); after, 2 (414), 9 (390) and 8 (iPad).

## Verdict against the 75% target

- Taps: met on every band at 390 and iPad, and on 414 except mid (67%, n 12).
- Pulls: bottom met (80% on 414, 100% on 390 n 3, 75% on iPad n 4); top 71 to 88%; **mid is not met (44 to 57%)**. n is small (3 to 10 valid) so each cell has a wide error bar (one throw is 10 to 33 points).
- Not reached: the harness thumb is slow (11 css px per 16 ms), so on the 390 and iPad profiles many pull trials end with the creature gone before release, which hides how a pull really does; I did not manage to separate "thumb too slow" from "game made the creature unreachable" for those. The honest summary is: taps are now good, bottom pulls are fixed, mid-band pulls and the slow-thumb cases are still weak.

## Probes and tools added

`tools/touchfix/ring.mjs` (where the ring lands for a given drag), `life.mjs` (how long creatures stay: most live 2 to 19 s; hit areas are uniformly r 57 logical in the 3D build), `summ.mjs` / `summ2.mjs` (tables), `thumb.mjs` options `--perfect 1`, per-trial `launch`, `tgAtThrow`, `tgAtLand`, `gone`, `trace`.

## Not verified

A real device or a real thumb; sound; the mouse (inert by construction and by the unit test, not run through a desktop harness); `LOW_POWER` frame cost of the added per-frame checks (each is a `fixing()` test and, for a chase, one lookup); that a finger bomb now homing harder reads as skill rather than as magic to a player.
