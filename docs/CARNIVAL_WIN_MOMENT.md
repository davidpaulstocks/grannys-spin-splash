# The Carnival's end of a place: won, collected, and on to the next

22 to 23 December 2026, branch `win-moment`, factor `win` (on for every `?verb=carnival` link; `?arm=win:off` plays the old FREE! screen and "So close!" card). Two beats live here: what happens when a place is **won**, and what happens when the villain **wins a round**. Code in `src/scenes/carnival/win/`.

**How it was checked, and what that limits.** In the app's browser pane, sound off, the game stepped by hand at 60 Hz on a virtual clock, driven to the end of a place with the scene's debug hooks, at 414x896 (touch), 1280x720 and 820x1180. One retry was pressed with a real touch event through Phaser's input. **Nobody played it, nothing was heard, no phone was used.** Frame sheets are in `reports/win-moment-*.jpg`.

## What the owner said

> "This end of place moment feels cheap. 'Free' is confusing. Would it be better to feel like something won or earned or into a collection? And the snippet of the next world looks crap, barely any idea what it is. And have we killed the moving-on-the-map between places completely? Fine if so... But some way of using it to show game progression would be nice."

And, for the other side of the moment: when the player loses to the boss, a short, funny, annoying gloat that makes them want another go.

## Why each complaint was true

| Complaint                         | Cause                                                                                                                                                                                                                                                                                                |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "FREE!" is confusing              | It is a word, in English, and it names nothing the player now has. The singer bobbed over a sunburst and then was gone for good: nothing was kept                                                                                                                                                    |
| It feels cheap                    | One generic sunburst, a coin number as the headline, 4.6 s of a still card                                                                                                                                                                                                                           |
| The next world looks like nothing | The teaser was the next world's backdrop at 320x180, shown at 240 px. Every Carnival backdrop is deliberately an **empty wall** (a tiled wall, a pegboard, a blank canvas) so targets read against it. As a thumbnail an empty wall is a pink rectangle                                              |
| The map was dropped               | Rightly: in the Show, 39 to 44% of players who won a place left in the hand-over (end card, map, about 13 to 27 s without play), and the owner's map that waited for a press made it worse (`BREAKTHROUGH_STRATEGY.md` 1.1: "people leave at closure"; 1.4: "a seam is a moving shot, never a card") |

## The win moment

One continuous shot of about **3.3 seconds**, never waiting for a press, in three regions that each say one thing. Granny's launcher and the HUD stay on screen the whole time: the world changes behind her hands.

| When (ms)      | What is seen                                                                                                                                                         | What it says                                             |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 0              | The singer swells out of the burst cage to the middle over turning rays; confetti                                                                                    | "I got it"                                               |
| 240 to 480     | Three stars land over its head (one fewer for each round the villain won)                                                                                            | How well                                                 |
| 150 to 850     | The round's coins count up, small, under its feet                                                                                                                    | A score, not the headline                                |
| 0 to 380       | A **card of the painted map** slides in: a pencil drawing of this place and the next                                                                                 | Where we are                                             |
| 700            | A flashbulb: the singer becomes a **sticker** (white edge)                                                                                                           | A photo for the album                                    |
| 860 to 1,280   | The sticker flies to its place in **the band**, a paper shelf above the launcher, and lands with a stamp; the counter ticks (1/25 to 2/25)                           | It is mine, and there are 25                             |
| 950            | The **next villain** rises behind the next place on the card, the **next singer in a cage** under his arm, rattling                                                  | Who is next (the open question, inside the first second) |
| 1,280          | Colour floods the place just freed on the card                                                                                                                       | I did that                                               |
| 1,450 to 2,400 | **Granny's bus** drives the road to the next place, colouring it behind her                                                                                          | The journey                                              |
| 2,500 to 3,350 | The villain bolts off the top of the card; the card is **flown into**, toward the next place, and that world's real backdrop shows through until it fills the screen | We are there                                             |
| 3,350          | The next world's first frame, the same picture (its sky, the launcher, the HUD)                                                                                      | Play                                                     |

**A press** from 300 ms on skips to a 450 ms flight (the stamp, the counter and the album are done at once). Space does the same.

**The band** is the collection. Freed singers stand in colour and bob; the one just won lands among them; the next waits as a shadow in a rattling cage; the ones after it are shadows you can half recognise. Upright it is one shelf of six and the counter; sideways it is two shelves either side of the launcher (freed on the left, to come on the right). It is saved for good (`SaveData.carnivalFreed`: the stars each singer was won with).

**The card** is the map as progress without the map as a stop. Twenty-four pictures were cut from the owner's painted tall map, one for each hop (`tools/cut-journey.py`: `public/sprites/map/journey_<n>.webp`, 960x600, and `journey_<n>_p.webp`, the same window as a pencil drawing; 2.15 MB in all, about 100 KB a world, fetched behind the play). What has been freed is in colour; everything else is the pencil drawing; the bus rubs the pencil out as it passes. The landmark is the teaser: a cottage with a smoking chimney says "kitchen" in a way a tiled wall never could.

**The seam is one frame.** The moment's pictures and the next world's own are fetched and decoded off the game's thread from 5 s into a world (`winPrefetch.ts`), so the next world's art gate has nothing to wait for. Measured in the pane: the frame after the last frame of the flight is the next world, built and in play (`reports/win-moment-world-change-frames.jpg`). Before, the gate always waited on one small file (the next-but-one world's thumbnail), which showed as a bare backdrop for several frames at every change of world.

**The burst is shorter too.** The cage's burst was held for 3.6 s before FREE!; the moment is the celebration, so it now takes over after 1.4 s (`winHold.ts`). From the last padlock breaking to the next world: about 4.8 s, against 8.2 s and a wait at the art gate before.

**The seam thief sits out** while `win` is on (he can still be asked for with `?arm=seam:on`): the next villain with the next singer is the open question now, as `CARNIVAL_VERB_DESIGN.md` idea 10 planned.

### Where things stand, and why

Upright, top to bottom: the card, the singer (left of centre when a launcher is being held up beside it), the band on its shelf, Granny's launcher. Sideways: the card on the left, the singer in the middle, the band either side of the launcher. `winLayout.ts` is pure and tested at 720x1558, 720x1280, 1040x1280, 1280x720 and 1560x720: nothing overlaps, leaves the screen or covers the launcher.

The launcher the cage gives (`prize`, another helper's beat) is held up at its own fixed spot and flies to her hands at 2.7 to 3.2 s; the layout leaves that spot free on a phone and the moment ends after it lands. On a short upright screen (16:9 phones, tablets) its spot touches the card's lower right corner: two numbers in `prizeRules.PRIZE_SHOW` (`side`, `lift`) would move it to the free ground beside the launcher.

## The villain's gloat

A boss "gave up and left" after 42 s: the banner said "It got away!", a "So close!" card held for five seconds, the last wave was replayed and **the padlocks the player had broken were put back**. Under `win` he does not leave.

| When (ms)    | What                                                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| 0            | The world holds still and darkens; he comes to the middle and swells to 1.4 times his size, in his laughing pose where he has one    |
| 320 to 1,770 | "Nyah nyah nyah-nyah nyah" (synthesised, sol mi la sol mi): one bounce and a lean for each note, laugh marks either side of his head |
| throughout   | The caged singer cowers, the cage shakes and tears fall; his health bar stays up: the dare                                           |
| 250          | **One green retry** under him with a bar that runs down                                                                              |
| 350 on       | A press on it, or anywhere, starts the rematch                                                                                       |
| 3,000        | The rematch starts by itself                                                                                                         |

**The rematch finishes the job.** The fight goes on from his health as it stood, less a head start of 12% of his full health (at least one hit; he always keeps one, so the last hit is the player's). His patience starts again. Padlocks are untouched because the round never ended. Each gloat costs a star at the win.

**A knock-out** (hearts gone) keeps its own card, its green retry and its gold rewarded revive exactly as they are; the villain taunts the same way behind it, a little smaller.

Decided: no padlock clangs back (it would undo the player's work), and no per-villain gag (it needs a painting each). Only one villain has a painted laugh; the other twenty-three gloat in their idle pose, which already sneers.

## What it costs, and the risk

The fit tests say players leave at closure. This moment is a closure. What is done about it: it is under 3.5 s against 4.6 s plus a wait; the middle of the screen never holds still; the next villain is on screen inside the first second; nothing waits for a press and everything can be skipped; the launcher never leaves the player's hands. **Whether that is enough is not known.** The number to read is the share of first-world winners who fire a shot in the second world (the Show managed 56%).

## A "my journey" surface

Proposed, not built: the band shelf is the journey, so it should be seen again without adding a step. (1) On a returning player's launch, let the shelf slide in for a second and a half over the cold open and tuck away: nothing to press, and a new player (an empty album) sees nothing. (2) Put the album (all 25, and later the launchers) on the pause screen. Neither is worth building until the Carnival resumes at the place the player had reached: today a launch always starts at the Garden, which is the first thing to fix for a returning player and is the owner's call.

## Code

| File                                                                                    | What                                                                             |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `win.data.ts`, `winRules.ts`                                                            | Every number; the beats (`winFrame`), the skip, the stars, who stands in the row |
| `winLayout.ts`                                                                          | Where everything stands, upright and sideways                                    |
| `journeyRules.ts`, `journeyCrops.data.ts`                                               | The card: places, road, what is in colour; the windows the tool wrote            |
| `album.ts`                                                                              | The saved band, and the rounds lost this session                                 |
| `WinMoment.ts`, `WinHero.ts`, `BandRow.ts`, `JourneyCard.ts`, `WinFx.ts`, `winArt.ts`   | The views                                                                        |
| `winPrefetch.ts`, `winKeys.ts`, `winHost.ts`, `attachWin.ts`, `wrapUp.ts`, `winHold.ts` | Fetching ahead, picture names, the scene's parts, the hooks                      |
| `winSynth.ts`, `winSound.ts`                                                            | Shutter, stamp, tick, whoosh, the taunt (no downloads)                           |
| `loss/gloatRules.ts`, `loss/LossGloat.ts`, `loss/gloatHook.ts`                          | The gloat                                                                        |

Hooks outside the folder, each a line or two: `CarnivalScene.ts` (the wrap-up is made by `wrapUpFor`; no line added), `CageFinale.ts` (`burstHoldMs`), `CarnivalBoss._giveUp` (`gloatTakes`), `BossDamage.quiet`, `announceReady.ts` (`attachWin`), `seamArm.ts`, `btFactors.ts` (`winOn`, appended), `types/save.ts` (`carnivalFreed`). Tests: `tests/unit/winMoment.test.ts` (29).

## Not done, not checked

- No sound was heard: the taunt, the shutter and the stamp are untested by ear, and the band's own "sting" is only the existing `cheer` and `full` accents. A band that grows across worlds in the music is `CARNIVAL_VERB_DESIGN.md` idea 8 and is not here.
- The retry was pressed once with a touch event; the win's skip was tested as a rule only.
- The gloat was triggered by setting the boss's clock; a debug-started boss also lit a padlock, which a real fight cannot.
- Twenty-three of the twenty-four villains have no laugh pose (a painted gloat each would be the next art job); the Space Station has no villain of its own, so the card for the hop into it shows the cage alone.
- The HUD's coin counter still counts up from 0 at every change of world (the HUD's own, not touched).
- `win` is not in the fit test's dealt factors (it would cost two event names a survival mark). To read it, compare a `win:off` build.
