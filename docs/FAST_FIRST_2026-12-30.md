# Fast first, and the big fire from the first moment (2026-12-30)

Branch `fastfirst`, not merged. Seen by Claude in headless Chrome (touch events, 390x844, sound off); not played by the owner, not tried on a real phone, nothing heard.

## What the owner felt, and what it was

"The weapon fired in the kitchen is much more satisfying than the one fired in the garden because it's much faster and more direct ... start with that one as the initial weapon, and then you get used to one that is slower and has more curve."

The launchers are not the difference. A new player starts with the Shark Soaker (ladder place 1, a plain bomb on a sling; `DEFAULT_GUN_ID`), and the padlock prizes then hand over the Bubble Blitz, The Squirter, the Slime Slinger ... in ladder order (`prize/prizeRules.ts`). The Kitchen blaster in the owner's picture is the pink Bubble Blitz. In the Kitchen a bomb flies by its payload's own flight (`launchers/flight/flight.data.ts`: bomb 240 ms, rapid 200 ms, a lift of 3 to 4.5% of the way). In the Garden every throw is the **calm, weighty flight** (`calm/calm.data.ts` arcs, `onebomb/` pace and slow-mo): 0.7 to 1.2 s in the air on a lift of 26 to 42% of the way, fast off the pouch and slow at the end, and a further slow-motion dip before a hit. So the Garden's first blaster was the slowest, curviest throw in the game.

## What changed (`src/scenes/carnival/fastfirst/`)

A launcher's **directness** by its place on the ladder (`DIRECT_BY_RANK` 1, 0.75, 0.5, 0.25, then 0): the Garden's arcs are blended toward a fast flat flight (`FAST_ARCS`, about 0.25 s to mid-field, a 5% lift), the weighty pace (`PACE`, 0.34) is cut by up to 85% and the slow-mo dip by up to 60%. A launcher past the table, or one not on the ladder, flies the Garden exactly as before. The blend is read where the arcs, flight time, lift, lead (the aim leads by the same flight time) and previewed arc are all taken (`depthFireRules.arcs()`), so the lead and the shot agree and accuracy holds. Set by `CarnivalFire.useWater` when a launcher is equipped (`setDirectness`). The sling's pull-to-range curve (`depthFor`), tap-first's exact tap throw and touch ease are untouched. Kill switch `FASTFIRST_ON`, `?fastfirst=0` in a test-link build. No new funnel names.

Flight to mid-field (a "throw", depth 0.5, 600 px), by ladder place, Garden, before and after:

| Place | Launcher | Flight s before | Flight s after | Lift px before | Lift px after | Pace lean before | after | Hit slow-mo speed before | after |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Shark Soaker (start) | 0.92 | 0.25 | 252 | 30 | 1.34 | 1.05 | 0.50 | 0.80 |
| 2 | Bubble Blitz (first prize) | 0.92 | 0.42 | 252 | 86 | 1.34 | 1.12 | 0.50 | 0.72 |
| 3 | The Squirter | 0.92 | 0.58 | 252 | 141 | 1.34 | 1.20 | 0.50 | 0.65 |
| 4 | Slime Slinger | 0.92 | 0.75 | 252 | 197 | 1.34 | 1.27 | 0.50 | 0.57 |
| 5+ | Penguin Popper onward | 0.92 | 0.92 | 252 | 252 | 1.34 | 1.34 | 0.50 | 0.50 |

(The ladder steps, one per prize, so each launcher is a little slower and curvier than the one before and by the fifth the weighty Garden throw is back. The Kitchen and later worlds without depth firing keep their payload flights.) Frame sheet: `reports/fastfirst-frames-390x844.jpg` (rows: off throw 1, off throw 2, on throw 1, on throw 2; frames about 80 ms apart): the first bomb lands within four frames with the switch on and is still climbing at frame six with it off.

## The big fire from the first moment

The mechanic is the charged blast: pull the pouch down and **hold at full**; a ring fills, the bomb is huge and lands with a chain (`superbomb/`, `bigcharge/`; in the worlds without the one-bomb Garden it is `charge/`). It already worked in the Garden from the first pull and with every launcher (measured: hold, build, ready in 1.7 s at 390x844 with the starting launcher, a charged bomb fired), but nothing taught it there (the charge lesson is off in the one-bomb Garden, and the pull lesson waits 20 s). New (`src/scenes/carnival/bigfire/`, one line in `attachSuper`): the charge lesson's painted hand drags the pouch down, holds while the ring fills and lets go (`ChargeDemo`, reused), twice, to a player who has thrown at least three taps, is still throwing (not idle: the tap lesson owns idle) and has been in play 9 s, never while a pull is held or a boss is out; up to three showings; the first charged bomb counts as a full blast in the save (`chargeBlasts`), so the Garden hand and the Kitchen's lesson both end. A tap is still a plain throw. Kill switch `BIGFIRE_ON`, `?bigfire=0`. The ghost column of the Kitchen's pack lesson is not drawn where there is no pack.

## Not seen / open

A real phone, the sound, the owner's play; the mouse's drag-back version of the hand (the hand is the sling's gesture); the hand's pull is short when the launcher stands low (about 44 px); the balance bot (shorter flights make hits easier, so the Garden may pay a little more at the start); the toy shop and funfair depth worlds also read directness but their players are past rank 4.
