# One bomb a throw in the Garden (2026-12-29)

The owner: "It doesn't feel like you're skillfully hitting the targets. There are loads of projectiles that blast out when you fire, and they kind of obscure you hitting the target", "you end up like losing track of what's going on with the projectile, because it hits one and then it goes to another", and "missing a kind of nice weighty shot, you know, the kind of catapult feeling ... you can see the impact hit at the correct depth where the creature is that you're aiming for".

Branch `onebomb`, not merged. Built and measured by Claude with driven players; **not played by the owner, not tried on a real phone, and no sound has been heard.**

## What changed

| | Before | Now (Garden only) |
|---|---|---|
| A throw | what the blaster does: volleys, fans, clusters, bounces, rollers (goal_getter had 5 to 7 balls up at once) | one bomb, whatever the blaster. Its skin, colour and a size (1, 1.08 or 1.18) stay its own |
| A hit | hopped or splashed on to other creatures | ends the bomb; only the creature it landed on reacts |
| Next throw | could leave while the last was still travelling | waits until the last is down |
| A miss | often caught something on the way | touches nothing: a splash and ripples on the lawn where it lands, leaves shake if it lands behind a bush, no pay |
| Chain | creatures hit by one bomb | **hits in a row**: "xN" beside the launcher, lost on a miss. Callouts at 3, 5, 8, 12, 18; the rainbow at 6, later 10 |
| Release | ray fan, bubbles, pouch water | the band snaps, the launcher jolts back 9 px and the camera leans in 1.4% over 130 ms |
| Flight | even pace | leaves fast, slows with distance (same time in the air), soft pale glow round the bomb, trail 0.18 s at most, one shadow running to its row |
| Impact | rings across half the screen, stars, bubbles over the face | one small splash, at most 4 coins and 2 numbers, the number above the head. 50 ms hold on a hit, none on a miss |
| Depth | all creature shadows lay on the nearest row in the 3D stage | shadow, ring, bomb and splash all use one row (`rowAt`); splashes shrink with distance |
| Sound (unheard) | | whoosh pitched by the pull, a low knock on release, a thump that is lower and softer far away and quieter on a miss; the existing voice cap still applies |

Pictures (rows are before and after; times are ms after the throw):
`reports/garden-onebomb-phone-rainbow_rocket.jpg`, `reports/garden-onebomb-phone-popcorn_popper.jpg` (414x896, touch events), `reports/garden-onebomb-desk-mega_cannon.jpg`, `reports/garden-onebomb-desk-goal_getter.jpg` (1280x720, mouse events).

## Faults found and fixed on the way

- **A followed creature changed the row the bomb landed on.** The landing is now on the creature's own row: 534.5 against 533.7 on a phone, 450.7 against 449.7 on desktop (px).
- **A click on empty lawn was turned toward a creature standing somewhere along the same line**, at another depth, so it landed up to 280 px from the crosshair. It now goes where it points (`straightTo`): in the 13 misses logged to the end, the bomb came down within 1 px across of the click.
- **A peeking creature that stands still was aimed at as if it walked**, after any change of blaster (the change cleared every hold). `PeekDirector` now says it stands every frame.
- **Each pooled bomb could shake the leaves only once a session.** Fixed, and this one applies outside the switch too.

## Measured (driven players, whole Garden, 3D stage on)

Before is `?onebomb=0` on the same code. Ranges are over the seeds run (2 or 3 each). "Casual" and "child" are scripted players, not people.

| | Hit share | Gold | Longest run | Hearts lost | Villain down, s |
|---|---|---|---|---|---|
| Phone casual, before | .80 to .85 | 31.0k to 34.5k | 70 to 93 | 0 to 1 | 228 to 233 |
| Phone casual, now | .85 | 28.7k to 34.8k | 23 | 3 to 5 | 234 to 246 |
| Desktop casual, before | .87 to .93 | 17.6k to 17.8k | 71 to 80 | 2 to 3 | 240 to 249 |
| Desktop casual, now | .85 to .86 | 17.9k to 21.5k | 22 to 47 | 3 to 6 | 255 to 259 |
| Phone child, before | .65 to .77 | 14.2k to 16.4k | | 3 to 4 | 255 to 265 |
| Phone child, now* | .73 to .77 | 18.7k to 23.8k | 10 to 16 | 3 to 6 | 227 to 251 |
| Desktop child, before | .84 to .85 | 9.9k to 11.8k | | 2 to 3 | |
| Desktop child, now* | .70 to .77 | 7.1k to 8.8k | 19 | 1 to 3 | 257 to 258 |

\* The child rows were run before the last pay change (3 for both; now 2.8 upright and 4 sideways). By proportion that is about 17k to 22k on a phone and 9.5k to 11.7k on desktop; they were not run again.

- Never more than one bomb in the air. Median flight 0.82 to 0.87 s on a phone and 0.78 s on desktop, about as before.
- **More hearts are lost than before**, most of all by the casual player on a phone (0 to 1, now 3 to 5), because one bomb no longer clears several divers. The dives were already eased for this (`ONE_DIVES`: 55% as many, 1.5 times as far apart, 1.2 times slower).
- **Frame cost, a phone at 6x CPU slowdown, three runs each:** without the 3D stage, 7.3 ms a frame now against 7.1 before (6.9 to 8.0 against 6.6 to 7.8). With the stage running, 9.1 and 9.3 against 9.2. In some runs the stage switched itself off as too slow, with and without this change; those were 8.8 now against 6.9 and 7.9. No clear difference. Processor only, not a phone's graphics chip.

## Pay

With pay left alone the Garden paid about 45% of what it did. Every hit is therefore worth **2.8 times upright and 4 times sideways** (`ONE.pay`), times the blaster's own bonus: 1, 1.1 or 1.2 by weight, plus 5% a stage. The golden frenzy (hits pay 4 times) and a gift (the next hit pays 3 times) pay instead of blasting. The driven players use the blasters the Garden gives them; a late blaster's pay was not measured separately.

## Switches

- `ONEBOMB_ON` in `src/scenes/carnival/onebomb/onebomb.data.ts`: the kill switch. `?onebomb=0` turns it off in a test-link build.
- `ONEBOMB_PLACES`: only `garden`. Another world joins by its id, and needs depth firing there first.
- Everything else is in that file and `onebomb.weight.data.ts`. **To make hitting harder, lower `ONE.aimPx`** (52 upright, 30 sideways): how near a creature a throw must be aimed to follow it.

## Worth knowing

- The hit share is still high. A throw aimed within `aimPx` of a creature gently follows it, because the bomb is most of a second in the air.
- A click on empty lawn lands on the row for that height, so the ring can lie well below the crosshair when it is high on the screen. The ring is the truth.
- The charge blast and its lesson are off in the Garden, as a charged throw is also one bomb.
- A tap or pull (not a click) still gets the usual turn toward a creature near its line.

## Not verified

Touch on a real phone; any sound; the feel, by a person; the other 24 worlds (switched off there, covered only by the unit tests); a late blaster's pay; the peek fix has no unit test of its own (seen in the logs only).
