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
