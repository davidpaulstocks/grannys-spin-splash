# The Garden's first thirty seconds, and six smaller things (2026-12-29, branch `garden-first30`)

Every part has its numbers in one data file, a kill switch there, and a `?name=0` link in a build with test links (`src/systems/featureSwitch.ts`). The 3D parts (D, E, G) show only where the 3D stage runs. On this base that is test links only:
`?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden`

| Part                        | Switch in the data                            | Link                                                    | Data file                                              |
| --------------------------- | --------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------ |
| A. Three teaching creatures | `FIRST30_ON`                                  | `?first30=0`                                            | `src/scenes/carnival/first30/first30.data.ts`          |
| B. The quick Garden         | `GARDEN_QUICK` (off), `GARDENLEN_DEALT` (off) | `?garden=quick`, `?garden=long`, `?arm=gardenlen:quick` | `src/scenes/carnival/gardenlen/gardenLen.data.ts`      |
| C. Instant retry            | `INSTANT_ON`                                  | `?instant=0`                                            | `src/scenes/carnival/jeopardy/instant/instant.data.ts` |
| D. Paper-theatre cues       | `PAPER_ON`                                    | `?paper=0`                                              | `src/r3d/theatre/theatre.data.ts`                      |
| E. Time of day              | `LIGHT_ROWS_ON`                               | `?light=0`                                              | `src/r3d/light/lightRows.data.ts`                      |
| F. Rustle before a peek     | `RUSTLE_ON`                                   | `?rustle=0`                                             | `src/audio/garden/rustle.data.ts`                      |
| G. Quality tier             | `TIERS_ON`                                    | `?tier=0`; `?tier=full`, `reduced` or `flat` holds one  | `src/r3d/quality/quality.data.ts`                      |

## A. The first thirty seconds

Only for a first-ever player's first Garden, once a page session. No text.

1. **Peek.** A duck rises slowly out of the bush, after a rustle, and the hint hand pulls toward it. With no bush on the stage it rises where the hand already points. The first wave waits for it, 4.5 s at most.
2. **Far.** A duck on the back line, and the hand shows a longer pull. A short pull is not helped.
3. **Lead.** A gull paces slowly from side to side. A throw meant for it is sent to where it will be, not where it is.

While a lesson is out, a throw roughly toward it lands on it: within `cone` radians and at least `reach` of the way. Chains and level-up washes pass it by (`charge/packGuard`), so only a throw takes it. Each splash gives a ring, a few coins, a 55 ms hold and a chord that climbs with the step. A gold ring calls the eye when nobody has thrown for 2.6 s. A lesson nobody answers lets its creature go after 13 to 16 s. The lessons stand still while the villain or the cage has the stage.

`window.__first30()` says which step it is on. It adds no funnel event.

## B. The quick Garden

The long path less its last and biggest wave: crowd, crowd, golden parade, crowd, villain. In the balance model:

| Player | Long                       | Quick |
| ------ | -------------------------- | ----- |
| Casual | 142 s                      | 115 s |
| Child  | not modelled in this table | 122 s |

Three waves alone came to 87 s, under the 100 to 120 s wanted, so it has four. The crowd sizes are `GARDEN_WAVES` in `swarm.data.ts`; `quotaScale` counts only with the swarm off. **The calm Garden (`calmgarden`) changes those crowds and clocks, so the length has to be read again after that merge** (`tests/unit/gardenLen.test.ts` prints it).

**To compare them in a fit test:** set `GARDENLEN_DEALT = true`. Each player is dealt `long` (the control) or `quick`, 50/50, and it is saved.

| Reads              | Quick arm                  | Long arm                          |
| ------------------ | -------------------------- | --------------------------------- |
| Started the Garden | `gardenlen/quick/start`    | `place/garden/start` less that    |
| Finished it        | `gardenlen/quick/complete` | `place/garden/complete` less that |

Garden wave 5's own events also come from the long arm alone. Playtime itself cannot be split by arm on Poki's page. The two new names are sent only while dealt. To make room, `hold/ko` (every knock-out has its own `jeop` name already) and `hold/again` are no longer sent.

## C. Instant retry

A knock-out plays its splat, then the same wave starts again: hearts full, wall swept, three quarters of the wave's count (never under 4), a small "Again!" and a chord. In a boss fight the fight goes on with full hearts and the villain as he stood.

|                   | Now         | With the card (`?instant=0`) |
| ----------------- | ----------- | ---------------------------- |
| Knock-out to play | about 0.6 s | 2.1 to 5.6 s, no press       |

**What it costs:** the card carried the rewarded revive ("watch to go on"), so that advert is not offered while this is on. `INSTANT.cardAfterKos = 3` would bring the card back from the third knock-out in a place.

## D. Paper-theatre cues

- A thin darker rim inside the cut edge of painted flats and props, read from a blurred mip of the same picture.
- Scenery leans on its stick by up to 0.3% of the view's height, each piece in its own time.
- A splashed creature rocks like card (up to 0.16 rad), and flutters as it flies off.

All of it is shader or pose arithmetic. It is off on the light setting and in the reduced tier (the rock stays; it costs nothing). The rim is very faint, because the paintings already have dark outlines: raise `PAPER.rim` to see more.

## E. Time of day

One row a world. `near` lights the launcher and creatures; `stage` lights the diorama (sun, sky, haze, ground shadow, sunbeams).

| World    | Time                     |
| -------- | ------------------------ |
| Garden   | golden hour              |
| Kitchen  | morning                  |
| Workshop | afternoon, one warm bulb |
| Toy Shop | noon                     |
| Funfair  | dusk                     |
| Disco    | night                    |

**To add a world:** add a row to `LIGHT_ROWS` under the place's id. Start from the row nearest in time. Keep every multiplier between 0.2 and 1.6 (the test checks), `ray: [0, 0, 0]`-like values low rather than zero, and `near.key` pointing from the scene toward the light. A world with no row gets the Garden's. When a second world gets a stage, `StageLayer` and `CoverFlats` must ask for that place instead of `DIORAMA_PLACE`.

The rows also change the 3D launcher's light in the other worlds wherever `r3d=1` is on.

## F. Rustle

Uneven breaths of leaf noise, duller and softer the farther the cover (`COVER_EAR`: bush, tree, hedge), panned to its side. It uses one voice of the Garden's budget at the lowest priority.

- **For peek code:** `rustleBeforePeek(coverId, peekInMs)` from `src/audio/garden/rustleSound.ts` sounds `RUSTLE_SOUND.leadMs` (550) before the face shows.
- `CoverFlats.rustle()` already plays through the same sound, and calmgarden's `PeekDirector` calls that at its tell, so after the merge it is wired. **Do not call both.**

## G. Quality tier

The first closed window of the existing watch (2 s of grace, then 3 s) is the probe.

| Measured        | Tier    | What is drawn                                                                                                          |
| --------------- | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| 26 fps and over | full    | everything                                                                                                             |
| 14 to 26        | reduced | the stage in one draw, fewer pixels, no extra flats, blades, specks, leaves, beams, rim or lean; creatures as stickers |
| under 14        | flat    | the painted Garden, no stage                                                                                           |

A session only steps down. The answer is kept in `sessionStorage` (`gss_tier`), so a new tab starts again at full. Later slow windows still step down one at a time, as before, and are remembered too.

A device that goes flat in mid-game keeps the stage's own still picture behind the play, so nothing jumps; the painted Garden shows from the next load.

## What was measured

Headless Chrome on the owner's Mac (its graphics chip, sound off), 414x896 with touch and 1280x720 with a mouse, on this branch without calmgarden or garden-clarity. Pictures: `reports/garden-first30-phone.jpg`, `-desk.jpg`, `-light.jpg`, `-tiers.jpg`.

- **Lessons:** 18 of 18 throws aimed 25, 45 and 70 px off landed first time. A scripted player was through all three in about 8 s (mouse) and 10 s (touch). In one other run a creature knocked flying by the player's last throw took the third lesson before it was thrown at.
- **Knock-out to play:** 612 to 618 ms in a wave, 590 ms in a boss fight.
- **Tier:** frames held to 50 ms gave reduced, 95 ms gave flat, a normal run gave full. Flat was remembered over a reload.
- **Errors in the page:** none in any run.

Cost, everything on against everything off, median of 9 s, two runs each:

|                                     | Stage draws | Stage ms | Launcher draws | Scene update ms |
| ----------------------------------- | ----------- | -------- | -------------- | --------------- |
| Phone size, processor slowed 4x, on | 11 to 13    | 1.0, 1.3 | 12             | 4.0, 5.6        |
| Same, off                           | 13          | 1.0, 1.4 | 12             | 4.2, 6.1        |
| Desktop, on                         | 12          | 0.4, 0.9 | 11             | 1.4, 3.1        |
| Same, off                           | 12          | 0.4, 0.8 | 11             | 1.3, 3.1        |

No draw call is added and the difference is inside the noise. The reduced tier draws the stage in 1 call of about 3,600 triangles (12 calls and about 46,000 with everything).

## Not checked

- A real phone, a real finger, a human player, and any sound: nobody has heard the rustle.
- The graphics-chip cost of the rim (one more texture read on a cut edge) and of the light on a phone. The slowdown above slows only the processor.
- The quick Garden played through: only its first wave was started on screen. Its length is a model.
- Together with calmgarden and garden-clarity. Read these three after the merge: the quick Garden's length, the lessons beside calmgarden's first wave (one creature at a time) and its peeking creatures, and the rustle at a real peek.
