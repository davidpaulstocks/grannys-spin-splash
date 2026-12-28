# The Garden's big moments (2026-12-29, branch `gardenmoments`)

Code: `src/scenes/carnival/moments/`. Every number is in `moments.data.ts`; the maths is in `momentRules.ts` (`tests/unit/gardenMoments.test.ts`).

**Switches.** `GARDEN_MOMENTS_ON` turns all of it off; `MOMENT_PARTS` turns off one part; `MOMENT_PLACES` lists the worlds (the Garden only). In a build with test links, `?moments=0` is off and `?moments=1` is on in every world. `window.__moments` has `state()`, `runner()` and `rainbow()`. No funnel event was added.

## What the Garden was like before

Read from bot runs filmed every 100 ms, upright 414x896 and sideways 1280x720:

- The first pop was the same small splash as every other pop.
- A chain of 50 and a chain of 5 looked much the same.
- A padlock, the thing a wave is for, broke as a coin-sized picture in the top-left corner.
- After that came several seconds of an empty lawn.
- The villain dropped in and stopped without touching the ground.
- After his fall there was a flat stretch, and the cage simply became a card.

## The moments now

| Moment | What happens | Where |
|---|---|---|
| **First pop** | A beat of slow motion, the camera leans in, two rings, a burst of water and stars, a chord. The first pop at the very edge of the screen is left to the next one. Once a session. | `MomentDirector` |
| **Chain callouts** | NICE! at 5, WOW! at 10, SUPER! at 20, AMAZING! at 35, SPLASHTASTIC! at 50. Each letter springs in, bigger and more colourful each step, with a run up the band's key. A mark comes back only after the chain has fallen below half of it. | `CallWord`, `CalloutLadder` |
| **The chain's rainbow** | At a chain of 15 (20 in a first player's opening; then every 30 more links, 24 s apart at least), once at least 5 creatures are out, a rainbow sweeps over the lawn from cloud to cloud and pops the creatures it passes, tough ones too: 14 at most, at half pay, adding at most 2 links. It popped 11, 14 and 14 in the last films. | `RainbowSplash` |
| **Padlock** | It leaps from the corner cage to the middle, strains, springs open with rays, stars and bells, and falls away. The padlock's own coins and launcher prize are unchanged. | `LockMoment` |
| **The chest runner** | A golden bunny with a treasure chest on its head hops across the empty lawn after the first padlock, then every 24 s of open play. Three splashes (two on a phone) make it drop the chest, which rattles and opens: JACKPOT!, a coin shower and a count-up. Missing it costs nothing. | `ChestRunner` |
| **Villain lands** | Two rings, rolling dust, a camera punch and a low boom as he touches down. | `FinaleMoments` |
| **Villain beaten** | Fireworks over the fence through the flat stretch before the chest. | `Fireworks` |
| **Cage bursts** | A wave of light, stars and bells under the singer's card; more fireworks around the freed singer. | `FinaleMoments` |

Sounds are synthesised or played by the band in its key (`momentSound.ts`). Shapes are baked once and pooled. A touch device gets roughly half the pieces; the camera lean is kept there because it draws nothing extra.

**Pay.** The chest runner adds gold (one clean pop a splash, 32 for the chest) and so do the rainbow's pops. Set `RUNNER.hitPay`, `RUNNER.chestPay` and `RAINBOW_SPLASH.payScale` to change it.

## Checked

Bot runs in headless Chrome after merging the new Garden balance and diorama from `main`, both sizes, right through to the Kitchen with no page error. Sheets: `reports/garden-moments-phone.jpg` and `reports/garden-moments-desk.jpg` (before above, after below, same seed).

## Weak spots

- **Not played by a person, not heard, not on a real phone.** Loudness and the frame rate of the bursts on a slow phone are unmeasured.
- The bot taps about once a second at a real target, so its chains are long. A new player will meet the rainbow later; `RAINBOW_SPLASH.firstAt` is the number to lower.
- A rainbow and a padlock can land together. It reads as one celebration but it is busy.
- A few creatures that leave un-popped make the first wave wait for its clock, so the lawn can still stand empty for about 3 s before the first padlock (wave code, not touched).
- The runner can cross a crowd late in its run and is then harder to pick out.
- The opening (the villain and his cage) and the change of world (a cross-fade through the map card) are as they were. The Kitchen's first frame is still a bare wall for a moment.
