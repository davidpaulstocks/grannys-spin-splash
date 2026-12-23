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

Proposed on 22 December: (1) on a returning player's launch, show the journey for a second and a half over the cold open, nothing to press; (2) the album on the pause screen. The Carnival now resumes at the place reached (`resume.ts`), and (1) is built as the welcome back below. (2) is not built.

## The road: progress in play, the road ahead, the welcome back

23 December, branch `mapprog`, code in `src/scenes/carnival/progress/`, on wherever `win` is on (every Carnival link, and a plain build). The owner, after playing: _"The map feature looks good between worlds, but could we make progression and peek ahead more obvious and tempting? Like Archero, where you see progress and have something to work towards."_

**What the best games do, and what was taken.** Goal-gradient research: effort rises as a goal comes into sight, a bar that starts above empty is pursued harder, and once a goal is reached motivation drops unless the next one is already showing ([Laws of UX](https://lawsofux.com/goal-gradient-effect/), [Yu-kai Chou](https://yukaichou.com/?p=51363)). Poki's own Stickman Hook shows, after every level, a bar to the next character ([Poki](https://poki.com/en/g/stickman-hook)). Super Mario World reveals the places ahead as silhouettes once nearby ones are cleared, so a child wonders what they are ([Game Developer](https://www.gamedeveloper.com/design/touring-super-mario-world-in-2014)); 3D Land keeps each world a single straight line ([Nintendo Life](https://www.nintendolife.com/news/2011/10/faq_your_super_mario_3d_land_questions)). Clash Royale's Trophy Road shows every reward and arena ahead of time, and Supercell's rule is that players "should always know how close [they] are to reaching [their] next goal" ([Clash Royale support](https://support.clashroyale.com/hc/en-us/articles/49484914645915-Trophy-Road)). Candy Crush's linear saga map is King's named retention driver, with friends visible on it ([King, via Speaker Deck](https://speakerdeck.com/player/715c82aad8b245e5b472344510b2c743)); Angry Birds puts the stars on the map ([Angry Birds wiki](https://angrybirds.fandom.com/wiki/Stars?oldid=5182)); Hill Climb Racing 2 puts the rewards on the road itself, bags every 200 to 250 m of new ground ([wiki](https://hillclimbracing2.fandom.com/wiki/Adventures)); Subway Surfers raises its multiplier one mission set at a time, so the next step is always in view ([AppGamer](https://www.appgamer.com/subway-surfers/strategy-guide/missions)); Archero's chapter is a run of stages with a boss at its end, finished in one go ([Game Developer](https://www.gamedeveloper.com/design/finding-the-fun-archero-part-2---progression)); Crossy Road's characters are the collection ([PocketGamer.biz](https://www.pocketgamer.biz/what-can-you-learn-from-crossy-road/)). Research with young children asks for short, visible milestones and warns against complex mechanics ([UCLan](https://clok.uclan.ac.uk/53308)). Taken: one road, always on screen; where you are on it; the next things as shadows; the next reward pinned to the place that gives it; a milestone every five places; the next goal shown the moment one is reached. Not taken: a streak counter (the owner's no), numbers to read, anything to press.

**One vocabulary, three places.** A place is a round paper badge: behind Granny its freed singer in colour (a gold star), the world being played its villain in colour (a gold ring), ahead of her the villains as ink shadows (the next with a padlock, the ones after fainter). Every fifth place is a gold record (a band of five singers), the last a crown. Granny's bus, pink and side-on, drives the road. Faces are drawn once per session from the loaded pictures onto small canvases, halving step by step (`progressArt.bakeFace`), because a 360 px picture shown at 40 px straight from the graphics chip shimmers.

**1. The rail, in play** (`ProgressRail.ts`). In the HUD strip between the coins and the hearts (`railLayout`: room kept for a seven-figure coin count and four hearts; it shrinks to 0.84 before dropping a place ahead; it clears the boss bar's name). Upright: the place before, five stones, the world's villain, the next two shadows (one at a narrow width); sideways one more. **The five stones are the waves**: the bus hops a stone each time a wave is cleared (`state.wavesCleared`), the stone turns gold with a pop, and while the villain is on his way or here the bus waits at the last stone and the villain's ring turns Heat Orange and rocks. It fades in when the cold open's villain turns to go (his face is the one in the ring), and steps aside at the end of a place. Never pressed. It is part of the cut-down HUD (`simple`, on for every Carnival player): with `?arm=simple:off` the chain meter and the wave dots are back at the top and the rail is not made.

**2. The road ahead, at the end of a place** (`RoadAhead.ts`, `aheadRows.ts`, beats in `roadBeats.ts`). At the stamp (1,280 ms) a strip of paper pops in where the singer was (upright beside the launcher the cage gave, sideways under the map card; `aheadPlace.ts`): the **whole journey**, start to crown, gold behind Granny; the place just won as its singer's badge; the bus driving its lane to the next place in time with the card's bus (1,450 to 2,400 ms); on arrival the next padlock pops and the villain comes out of the shadow in colour; the two places after it stay shadows and glint in turn; **the launcher the next world's first padlock gives** hangs on a gold tag over the next badge as a dark shape with a padlock; under the next gold record, five pips show how many singers that band has. Upright it is two rows (three badges about 60 px over the journey as a row of dots with a pink "you are here" that moves with the bus); sideways one row (four badges, the rest dots). **The moment is held 600 ms longer before the card is flown into**, so the road can be read: about 3.95 s in all (under the 4.5 s limit; the skip is unchanged). When a win completes a band of five, the singer's badge (with its gold record) pulses and `road/band/complete` is reported. The band shelf now does a **roll call**: the singers already freed hop in turn, left to right, as the new one lands (the visual half of `CARNIVAL_ORCHESTRA_STRATEGY.md` 5.4's roll-call; no sound added).

**3. The welcome back** (`WelcomeBack.ts`). Once a session, a returning player (a world freed, landing past the first world) gets, before the cold open: the map card of the hop into the place reached (the road behind in colour, the bus parked there, its villain waiting with the caged singer) and the road ahead beside it, the bus rolling onto the place; then the card is flown into and the road folds up toward the rail. About 1.4 s, a press or Space skips to a 300 ms flight; the world is held still meanwhile (a renewed hit-stop, so the cold open's clock waits). Its pictures go on the world's own loader (`queueWelcomeArt`), so they are in on its first frame. Reported as `road/welcome/start`.

**Events.** Two names (`src/systems/funnelRoad.ts`): `road/welcome/start` and `road/band/complete`. A plain build now names 119 of its 120 (`tests/unit/experimentsFactorial.test.ts`): the next helper who adds a name must take one away or raise the budget.

**How it was checked.** Headless Chrome over DevTools (the app's browser pane was full of other helpers' tabs), the game stepped by hand at 60 Hz on a virtual clock, sound off, at 414x896 with touch and at 1280x720 with a mouse; a world was played to its win with the scene's debug hooks (padlocks lit by setting the waves cleared and sprayed, the boss started and hurt, the cage sprayed). Frame sheets: `reports/mapprog-*.jpg`. **Nobody played it, nothing was heard, no phone was used.** Tests: `tests/unit/progressRoad.test.ts`.

**Not done, not checked.** The faces are the villains' and singers' full pictures fitted into a circle, not crops of their heads. The rail's place before shows a pencil shadow when that singer is not in the album (a test link that starts mid-journey). The launcher tag shows only when the next launcher's picture is already in (the win moment's prefetch fetches it 5 s into a world). The road ahead at the journey's last place has no next place to drive to: the bus waits beside the crown. A phone turned during the welcome back restarts the world without it (once a session).

## Code

| File                                                                                                                                                                  | What                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `win.data.ts`, `winRules.ts`                                                                                                                                          | Every number; the beats (`winFrame`), the skip, the stars, who stands in the row |
| `winLayout.ts`                                                                                                                                                        | Where everything stands, upright and sideways                                    |
| `journeyRules.ts`, `journeyCrops.data.ts`                                                                                                                             | The card: places, road, what is in colour; the windows the tool wrote            |
| `album.ts`                                                                                                                                                            | The saved band, and the rounds lost this session                                 |
| `WinMoment.ts`, `WinHero.ts`, `BandRow.ts`, `JourneyCard.ts`, `WinFx.ts`, `winArt.ts`                                                                                 | The views                                                                        |
| `winPrefetch.ts`, `winKeys.ts`, `winHost.ts`, `attachWin.ts`, `wrapUp.ts`, `winHold.ts`                                                                               | Fetching ahead, picture names, the scene's parts, the hooks                      |
| `winSynth.ts`, `winSound.ts`                                                                                                                                          | Shutter, stamp, tick, whoosh, the taunt (no downloads)                           |
| `loss/gloatRules.ts`, `loss/LossGloat.ts`, `loss/gloatHook.ts`                                                                                                        | The gloat                                                                        |
| `../progress/` (`progressRules.ts`, `aheadRows.ts`, `aheadPlace.ts`, `roadBeats.ts`, `progress.data.ts`)                                                              | The road's rules, plans, places and beats (pure, tested)                         |
| `../progress/` (`ProgressRail.ts`, `RoadAhead.ts`, `RoadBadge.ts`, `WelcomeBack.ts`, `progressArt.ts`, `progressPictures.ts`, `attachProgress.ts`, `progressHost.ts`) | The rail, the road ahead, the badges, the welcome back, their pictures and hooks |

Hooks outside the folder, each a line or two: `CarnivalScene.ts` (the wrap-up is made by `wrapUpFor`; no line added), `CarnivalBase.ts` (`queueWelcomeArt`), `announceReady.ts` (`attachProgress`), `WinMoment.ts` (`roadAtWin`), `JourneyCard.ts` (a depth and a `fade`), `CageFinale.ts` (`burstHoldMs`), `CarnivalBoss._giveUp` (`gloatTakes`), `BossDamage.quiet`, `announceReady.ts` (`attachWin`), `seamArm.ts`, `btFactors.ts` (`winOn`, appended), `types/save.ts` (`carnivalFreed`). Tests: `tests/unit/winMoment.test.ts` (29).

## Not done, not checked

- No sound was heard: the taunt, the shutter and the stamp are untested by ear, and the band's own "sting" is only the existing `cheer` and `full` accents. A band that grows across worlds in the music is `CARNIVAL_VERB_DESIGN.md` idea 8 and is not here.
- The retry was pressed once with a touch event; the win's skip was tested as a rule only.
- The gloat was triggered by setting the boss's clock; a debug-started boss also lit a padlock, which a real fight cannot.
- Twenty-three of the twenty-four villains have no laugh pose (a painted gloat each would be the next art job); the Space Station has no villain of its own, so the card for the hop into it shows the cage alone.
- The HUD's coin counter still counts up from 0 at every change of world (the HUD's own, not touched).
- `win` is not in the fit test's dealt factors (it would cost two event names a survival mark). To read it, compare a `win:off` build.
