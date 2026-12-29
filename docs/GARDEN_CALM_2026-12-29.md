# The calm Garden (2026-12-29)

The owner, after playing: "There's way too much happening on the screen at all times. You don't see the projectile in flight for very long. There are big padlocks unlocking every second or two... you need to kind of like stretch out the busyness... Like Angry Birds, you want to be able to see them in flight for a little while before they hit things." Then: creatures "creeping out from... behind a bush, and then maybe hiding back", and "full power blasts splat on the back fence more visibly".

This covers the Garden (world one) only. Every other world plays as before.

## Switches

| What                                                                                       | Constant                                                               | Link (test-link builds only) |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | ---------------------------- |
| Slower flights, fewer creatures, padlock spacing, one big thing at a time, lighter effects | `GARDEN_CALM_ON` in `src/scenes/carnival/calm/calm.data.ts`            | `?calm=0`                    |
| Creatures hide behind cover and peek out                                                   | `GARDEN_PEEK_ON` in `src/scenes/carnival/peek/peek.data.ts`            | `?peek=0`                    |
| The fence splat                                                                            | `FENCE_SPLAT_ON` in `src/scenes/carnival/depthfire/fenceSplat.data.ts` | `?splat=0`                   |

The numbers to retune are in the same three files.

## What changed

1. **Flight.** Longer, higher arcs, the bomb drawn 1.35 times as large with a soft trail. It touches nothing on its way up and comes down on what it was aimed at, following it gently if it moves. The first throws of a session are capped at 0.8 s and throws at the villain at 0.85 s, so those stay forgiving.
2. **Creatures.** The waves' own spawner keeps at most 5 on the stage sideways and 4 upright, 2 beside the villain; one at a time in the first three waves and two in the last two, 1.4 to 1.9 s apart, at 62 to 75% of their old speed. The twelve-duck lesson pack is four, and waits for the stage to thin out. The balloon flock between waves is one, not three. A player who stands still is left alone 2.2 times longer before the creatures gather and the launcher fires by itself. Fewer creatures pay more gold each (x3), and a wave's third star allows one to get away.
3. **Padlocks.** Two, at the ends of waves 1 and 3, never mid-wave, at least 27 s apart by rule (the rule can let one go early only after it has waited 3 s for its turn). The burst is 0.6 of its size with 0.4 of the bits, and no camera kick.
4. **One big thing at a time** (`src/scenes/carnival/moments/busyBudget.ts`). A rainbow, runner, golden creature, surprise, gift, swooper, level-up, big word or padlock asks first; the answer is no while one is playing, for 5.5 s after it ends, and while a padlock is about to break. Splashes, confetti, spray and drops are about half; callouts are smaller and shorter, two at most.
5. **Hide and splash** (`src/scenes/carnival/peek/`). Three pieces of cover: the bush, the tree and a hedge farther back. A creature waits hidden, rustles the leaves and shows its ears for 0.55 s, comes out, stands in the open, and ducks back to come out somewhere else; after two or three turns it leaves. All of wave 1's creatures that can do it play it, 80% in wave 2, 65% later; time in the open goes 3.0, 2.7, 2.4, 2.1, 1.8 s by wave, and a bomb already on its way holds it there up to 1.7 s more. Hidden creatures cannot be hit or locked on to; a bomb that lands on the cover rustles it with a small plop. Players without the 3D stage get the same cover as flat pictures over the painted Garden.
6. **Fence splat.** A full pull that lands on the back line leaves a painted splat on the boards, half the view's shorter side across, in the blaster's water colour: slapped on with a bounce, a wider ring and more spray, drips running down, a small camera lean and a deep thump. It stays 3.2 s and fades over 1.3 s. Six at most (three on a slow phone, with two drips, not five, and no camera move). It is a small moment and does not use the budget.

## Measured

A driven player ("casual": a tap every 1.4 s with an aim error of 55 px, "child": 2.2 s and 90 px) played the whole Garden in headless Chrome, frame by frame, at 414x896 with touch events and at 1280x720 with a mouse. Before is the same harness on main (`ef6e8a10`), one run; after is two runs for casual, one for child. A driven player is not a person: real newcomers have always been slower.

|                                            | Phone before              | Phone after                        | Desktop before      | Desktop after                  |
| ------------------------------------------ | ------------------------- | ---------------------------------- | ------------------- | ------------------------------ |
| Median flight, casual                      | 0.28 s                    | 1.00 to 1.02 s                     | 0.28 s              | 0.87 to 0.88 s                 |
| Flights, p10 to p90                        | 0.15 to 0.48 s            | 0.48 to 1.35 s                     | 0.03 to 0.43 s      | 0.10 to 1.13 s                 |
| Creatures out, wave 1 (median / p95 / max) | 5 / 9 / 12                | 1 to 2 / 2 to 3 / 3                | 5 / 10 / 11         | 2 / 3 / 3 to 4                 |
| Wave 2                                     | 9 / 11 / 11               | 2 to 3 / 5 to 6 / 5 to 6           | 12 / 15 / 15        | 2 to 3 / 6 / 6 to 7            |
| Wave 3 (golden parade)                     | 4 / 8 / 9                 | 3 to 5 / 5 to 8 / 5 to 8           | 6 / 8 / 8           | 3 / 5 / 5                      |
| Waves 4 and 5                              | 5 to 6 / 8 to 9 / 9 to 10 | 2 to 3 / 4 / 4                     | 3 / 6 to 7 / 7 to 8 | 2 / 4 to 5 / 4 to 5            |
| Padlocks break at                          | 13.4 and 30.9 s           | 32.1 and 87.5; 36.9 and 87.2 s     | 14.2 and 39.7 s     | 38.8 and 96.9; 38.9 and 96.0 s |
| Villain arrives                            | 64 s                      | 189 to 190 s                       | 97 s                | 203 to 212 s                   |
| Villain down                               | 84 s                      | 214 to 217 s                       | 124 s               | 231 to 238 s                   |
| Hearts lost (over the run)                 | 3                         | 3 and 3                            | 4                   | 1 and 1                        |
| Share of throws that hit                   | 0.83                      | 0.73 and 0.67                      | 0.90                | 0.83 and 0.83                  |
| A creature's time in the open              | no hiding                 | median 2.2 to 2.5 s, longest 3.4 s | no hiding           | median 2.5 s, longest 3.4 s    |

Child: phone villain down 235 s (102 before), hearts lost 4 (4 before), hit share 0.65 (0.89 before); desktop 244 s, 4 hearts, hit share 0.47 (no run before to compare). A sharp player on the phone: 172 s, no hearts lost.

- **A throw hits less often than it did.** Creatures hide, and a longer flight gives them time to move. No wave was left unfinished for it and hearts lost did not rise, but it is the number to watch when a person plays.

- Creatures counted are all those on screen, singers, swoopers and set pieces included. **The targets were 3 to 5 sideways and 2 to 4 upright: the typical figure meets them, the peaks in waves 2 and 3 do not.** Those are the lesson pack, a swooper crossing, and the golden parade.
- Tap flights are measured from release to landing or first touch. The short tail (p10) on desktop is a click on something close to the launcher.
- Time in the open is counted only for creatures that were not splashed first.
- Big moments: about 21 in a run, median gap start to start about 10 s. The one pair closer than the rule (0.6 s) is the coin milestone followed by its own gift.

## The paper model

`paceTimeline` and `gardenBalance.test.ts` now read the calm waves (they still described the crowded ones). On paper: first padlock 32 to 44 s, the villain at 138 to 194 s, the whole place 154 s (expert), 186 s (casual), 204 s (child), 225 s (sloppy thumb). The hurt chances in it are assumptions, unchanged, and so are its hearts and knock-out columns; `docs/GARDEN_BALANCE_2026-12-29.md` has the tables from before. Two limits in `placePace.test.ts` were raised for the Garden: the villain by 150 s driven and 170 s slow (125 and 140), and something new at least every 36 s (30).

## Download

The cover picture (`public/r3d/diorama/garden_cover.webp`, 53 KB) used to be test-link only; it is now fetched by every player of the Garden, so `tools/budget-check.ts` counts it. Initial download 6.39 MB, 1.61 MB under the cap.

## Not verified

- Nobody has played it: not the owner, not on a real phone, not with a real finger (touch events were synthesised).
- Nobody has heard it: the new thump and plop, and the ducking.
- Frame rate on a slow phone was not measured. The `LOW_POWER` cuts are unit-tested, not seen.
- Whether players find it calm or slow. The Garden is about two and a half times as long as it was, which is a real risk with players who leave early.

## Pictures

`reports/garden-calm-phone.jpg`, `reports/garden-calm-phone-3d.jpg`, `reports/garden-calm-desk.jpg`, `reports/garden-calm-desk-3d.jpg`: a creature hidden, warning, coming out, in the open and ducking, then two full pulls at the fence (in the desktop sets the first one met a creature on its way, so only the second leaves a splat). The warning before a creature comes out from behind the desktop's tree is small and easy to miss.
