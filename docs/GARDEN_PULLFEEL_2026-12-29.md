# Garden pull feel (2026-12-29)

Owner, phone play of the Garden (`?verb=carnival&arm=depthfire:on&arm=depth:on`): the touch "doesn't seem very sensitive" pulling back and forth; the indicated depth should visibly move with the pull; "pretty hard to pull it just enough to hit the targets close to you"; the bomb curves left to right too much (he likes a little, wants a loop along the aim line).

## Where the loss was
1. **Near cliff.** The lightest pull that throws lands 48 px above the play line, and the pull activates at 5% of the screen's shorter side. Between "nothing" and the nearest creature row (y 454 in the 414x896 Garden) there were about 3 css px of finger travel, and nothing nearer than 468 could be reached except by snap.
2. **Curve.** `u = power^0.8` has infinite slope at 0: the near rows are the most twitchy part of the pull.
3. **First-shot floor.** The first three shots have a power floor of 0.55, so every light pull was the same mid-depth throw (seen live: power 0.55 for pulls from 80 to 180 css px).
4. **Depth cue.** The only cue was the ring on the lawn, which covers 122 logical px for the whole pull range. The depth line below now moves about 250 px.
5. **Lateral bend.** `calmFlight.chaseStep` turns the bomb toward its (foreseen) creature at 0.9 rad/s, so a bomb aimed at a moving creature bends sideways in flight; the vertical arc lift is only up and over.

## Changes (kill switch `PULLFEEL_ON` in `src/scenes/carnival/pullfeel/pullfeel.data.ts`; `?pullfeel=0` in test builds; only while depth firing is live, so other places are untouched)
- Full pull 0.43 -> 0.36 of the shorter side, dead zone 0.05 -> 0.03.
- Depth curve exponent 0.8 -> 1.3; lightest landing 48 -> 14 px above the play line; first-shot floor 0.55 -> 0.12.
- A creature in the near band (260 px above the line) is snapped to 12 px wider.
- A **depth line** (`DepthLine.ts`, one baked image): a soft blue bar across the garden at exactly the landing depth (`span.nearY - u * span`), live every frame, brighter and thicker with the pull. The ring is unchanged and still on the lawn at the landing depth.
- Flight follows its creature at 0.2 rad/s, not 0.9.

## Measured (pure rules in `tests/unit/pullFeel.test.ts`, portrait 414x896: muzzle 808, play line 516, back line 126)
Finger travel (css px) for a straight-up pull to land at or beyond a row:

| row y | before | after |
|---|---|---|
| 454 (nearest) | 24 | 41 |
| 400 | 42 | 63 |
| 350 | 63 | 81 |
| 303 | 84 | 97 |
| 262 | 105 | 110 |
| 200 | 137 | 128 |
| 130 (back line) | 176 | 149 |

The pull now throws from about 12 css px (was 21), so the nearest row has about 29 css px of travel to place it in (was about 3). The back line needs 149 px instead of 176. Landing px per css px is 2 to 3 on both sides; the gain is range of travel and no cliff, not raw gain. Live reading (browser pane, mouse events): depth line at y 478 for power 0.12 and 227 for 0.81 (the ring moves about 122 px over the same range).

Sideways drift from the aim line for a bomb aimed 70 px off a creature: 61.7 px before, 31.4 px after (test `bends far less sideways`).

## The one model (pull -> ring -> flight)
`pullFrom` (power) -> `DepthFire.range` (`near + (far - near) * power^curve`, `near` from `minReach`) -> `planLaunch` end point `lp.end` -> **the ring, the depth line, the shadow and the bolt's `way` all read that one end point** (`depthAt(lp.end.y)`; `DepthFire.launch` aims the bolt along `b.angle` for `aimedDistance`). The only per-frame departure is the calm chase, now capped at 0.2 rad/s, so the bomb ends where the ring was unless its creature moved.

## Not verified
Real phone and touch (mouse events only, rAF throttled in the pane, the pane paused on stray clicks so the four-level screenshots at 25/50/75/100% were not captured; one level was seen); no sound; the chase change is not seen in play, only in the pure test; the balance bot was not re-run.
