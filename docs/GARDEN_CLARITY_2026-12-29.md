# The clear Garden: ten things that make a throw easier to read (2026-12-29)

Branch `garden-clarity`, cut from `main` at `ef6e8a10`. Built beside the calm Garden (`calmgarden`: longer
flights, fewer creatures, peeking), which it does not repeat. It plays in the Garden only. Everything is in new
folders
(`src/scenes/carnival/clarity/`, `src/r3d/diorama/cover/`) with one- to
few-line hooks in nine shared files.
Nothing here has been played by the owner, tried by touch on a real phone, or heard.

## The features

Every number is in `clarity.data.ts` (and `cover/cover.data.ts` for the wear). Each feature has a switch in
`CLARITY_FEATURES` and a test link; `?clarity=0` (or `CLARITY_ON = false`) turns all ten off.

| Link | What it does | Main tunables |
|---|---|---|
| `?aimpreview=0` | The dotted arc shows whole for the first 34% of the way and is gone by 60%, drawn 1.7 times as strong. From the 8th shot of the session it fades, from the 11th it is hidden. The lock brackets, the reticle and the ring on the lawn stay | `PREVIEW` |
| `?nearslow=0` | The last 0.3 s of a flight that will miss a creature by 48 px or less, or hit something golden, or hit the villain from a pull of 0.8 or more, runs at 0.4 speed, then eases back over 0.18 s. At most one in 6 s. It uses the scene's own `slowMs` / `slowScale`, never starts over another slow motion and lets go if one takes over | `NEAR_SLOW` |
| `?follow=0` | From a pull of 0.35 up, the stage's eye slides toward the landing place and leans in (up to 3% of its distance across, 4.5% nearer), waits 160 ms and goes home | `FOLLOW`, `EYE_MOST` |
| `?spot=0` | A soft pale-gold rim behind the creature locked on, else the nearest to the aim (kept until another is 60 px nearer); the others at 85% brightness. Off when the lock is on something that is not a creature, for the villain, and for a creature with a warning tint of its own | `SPOT` |
| `?coverbreak=0` | A bomb that comes down in the leaves of the bush or the tree soaks it; at 1, 3 and 5 soaks it loses a part (bush to 80, 60, 40% of its height; tree to 94, 87, 79%). They grow back when the wave changes | `COVER_WEAR` |
| `?leaves=0` | A bomb seen passing through the leaves shakes them; a landing in or beside them shakes them harder (the pooled leaves of `CoverFlats`); a landing on the lawn or in the flower beds throws up 5 blades or petals (3 on a slow phone) from a pool of 14 | `LEAVES`, `BEDS` |
| `?parallax=0` | As the sling is drawn the eye slides up to 2.2% against the aim and steps back 3%, so the layers move apart | `PARALLAX` |
| `?fencerun=0` | A golden pigeon: a bell and a peek at the end of the fence (0.9 s), then hops along the boards for 4.6 s. Any splash pays 4 pops; a throw that reaches the back line pays 8, with "x2". First after 12 s of open play, then every 28 s | `FENCE_RUN` |
| `?postprize=0` | The next launcher hangs on the fence on a round wooden plaque; its 12 pegs light gold with its price, its rim is the rarity's colour, and the coins fly to it. The HUD plate steps aside while it hangs there | `POST` |
| `?ledge=0` | A golden chest on a shelf on the fence from wave 2. A bomb touches it where the bomb is seen, so a lob through the shelf knocks it down at once; any other throw shakes it and the third touch brings it down. It falls, rattles, opens and pays 20 pops. Once a place a session. The running chest is unchanged | `LEDGE` |

Comfort: the eye's moves together never pass `EYE_MOST` (3.2% across, 1.4% up, 5% in or out), they are eased,
and `prefers-reduced-motion` turns both off. The play plane is registered under the eye, so aiming, the HUD and
the launcher do not move with it. In the flat Garden (no 3D stage) follow, parallax and the wearing cover do
nothing, the HUD plate shows the next launcher as before (`postPrize.live` is null without the stage), and the
shelf, rim and pigeon are ordinary pictures in the scene.

## Hooks in shared files

`btHook.ts` (attach), `surprise/attachSurprise.ts` (`withClarity` in the list of what water can hit),
`controls/PreviewLine.ts` (bead alpha), `shop/NextLauncherBar.ts` (feeds the plaque, steps aside),
`r3d/diorama/DioramaHost.ts` (adds `clarityEye.lean`), `r3d/diorama/Occluders.ts` (`wornCovers`),
`r3d/diorama/CoverFlats.ts` (registers its rustle), `r3d/creatures/Creatures3d.ts` (`worldPictures`: pictures
that stand in the garden are drawn under the creatures), `r3d/creatures/StickerQuads.ts` (a canvas painted
again, the plaque, is sent to the stage again).

## For the merge with `calmgarden`

- The two files both branches change, `btHook.ts` and `Occluders.ts`, merged without conflict against the calm
  branch's working files as they were at the time of writing (`git merge-file`).
- **Cover and peeking.** `wornCovers` shrinks the covers before the peek director is handed them, so creatures
  duck behind the smaller bush by itself, and its `hedge` wears as a bush. To make hiding places run out, filter
  the two `coverFor(this._covers, ...)` calls in `peek/PeekDirector.ts`:
  `this._covers.filter((c) => canHide(c.id))`, with `canHide` from `src/r3d/diorama/cover/CoverState`.
  It is false at the last stage only and always true with the feature off.
- **Busy budget.** The pigeon asks `clarityGate.may()` before it sets off and calls `clarityGate.began()`. Wire
  it in `attachClarity`: `clarityGate.may = () => mayStart('runner'); clarityGate.began = () => bigStarted('runner');`
  (from `moments/busyBudget`). It already stays away while a runner, golden or surprise is out.
- **Flight time.** Nothing here depends on it: the slow motion measures the time left, and the chest test uses the
  arcs themselves. If both branches slow flights, `NEAR_SLOW.lastMs` may be better shorter.
- With calm's fewer creatures and one lock a wave, `COVER_WEAR.soaks` and `FENCE_RUN.gapMs` are the two to retune.

## Measured

Headless Chrome on this Mac in real time, 40 s each of scripted pulls on the Garden's waves, 3D stage, launcher
and creatures on. Another helper was using the machine, so the ms move by about half from run to run.

| | 1280x720 off (`?clarity=0`) | on | 414x896 at 2x off | on |
|---|---|---|---|---|
| Clarity's own code, ms a frame (median / p95) | | under 0.1 / 0.1 | | under 0.1 / 0.1 |
| Diorama, ms (median / p95) | 0.9 / 1.4 | 0.4 to 0.8 / 1.4 to 1.6 | 0.8 / 1.3 | 0.4 / 0.7 |
| Launcher, ms (median / p95) | 0.4 / 0.7 | 0.2 to 0.3 / 0.6 | 0.4 / 0.7 | 0.2 / 0.4 |
| Whole frame, ms (median / p95) | 3.4 / 4.7 | 1.6 to 3.0 / 4.1 to 4.7 | 3.2 / 4.7 | 1.6 / 3.7 |
| Diorama draw calls, at its end / most | 20 / 24 | 23 / 32 | 20 / 24 | 22 / 30 |
| Triangles, most | 70k | 70k | 71k | 62k |

No cost in time can be told from the noise. **Draw calls:** each picture that stands in the garden is one: the
rim, the plaque, and until it is knocked down the shelf and the chest. The desktop stays at the 32 of
`GARDEN_QA`; **the phone's most, 30, is over the 26 recorded there** (its usual figure is not). The plaque and its
launcher were made one picture, and the empty shelf goes with its chest, to get there from 33. `?ledge=0` saves two
more. The calm Garden's fewer creatures should lower it further.

`tsc`, `eslint`, the 300-line check, all unit tests (34 new in `gardenClarity.test.ts` and `gardenCover.test.ts`,
among them that a lob can reach the chest either way up, from the running game's own geometry), the build and the budget
(6.34 MB, 1.66 MB under) pass. No funnel name was added.

## Seen, and not seen

Seen by Claude in headless Chrome, sound off, at 1280x720 with a mouse and 414x896 with synthetic touch events
(`reports/garden-clarity-desk.jpg`, `reports/garden-clarity-phone.jpg`): the short arc and its absence later, the rim
and the dimming (also read from the tints), the plaque filling, the pigeon crossing and paid double, the covers
at each stage (the later stages set by the debug hook; ordinary play reached the tree's first), leaves, the chest
shaken, knocked down by a lob and opened. In 40 s of scripted play the slow motion came 1 to 4 times, always for a
near miss; a slowed golden or villain hit was counted once, not watched.

**Not verified:** a real phone or finger; how the camera's lean, the parallax and the slow motion FEEL (they were read
as numbers and stills, not watched moving at full speed); any sound (it reuses the moments' bells, squeak, patter,
rattle and jackpot); a slow phone's frame rate; the boss fight with these on; the merged game with `calmgarden`; the
economy of the pigeon and the chest (4 or 8, and 20 pops) against a whole journey.

`window.__clarity` (dev builds): `state()`, `runner()`, `chest()`, `cover.state.soak('bush')`.

