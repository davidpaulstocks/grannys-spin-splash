# Carnival performance and robustness pass, 2026-12-22

Branch `perf2`, from `main` at `dc1b3da`. The prototype is `?verb=carnival`.

## What this is and is not

- **Measured on:** the owner's Mac, in a headless Chrome (159) driven over DevTools, 1280x720 at 2x pixels, sound muted, a bot firing twelve shots a second at whatever can be hit (a child taps three to five times a second, so the bot is a heavy case). One run is a whole first world: five waves, the Great Gong, the boss, the cage finale, the FREE! wrap-up, the world change and the first seconds of the Kitchen, about 6,500 frames.
- **A slow phone was not available.** "x6" figures below are the Mac's CPU time multiplied by six, the usual stand-in for a low-end Android phone. They are estimates. Nothing here was measured on a phone, and nothing was seen by the owner.
- **CPU side only.** The figures are the time the game's thread spends in a frame (script, Phaser, the calls that hand work to the graphics chip). What the graphics chip then does (fill rate at a phone's 1.25x canvas, texture memory) is not in them.
- **The machine was busy.** Other helpers were building and testing at the same time (load average 12 to 30). Wall-clock timings were useless, so frame costs are read from Chrome's trace as thread CPU time, and "before" and "after" were run alternately, twice each. The run-to-run spread is given with each figure; differences smaller than the spread mean nothing.
- **The built-in browser pane was not used for timings.** It does not run frames by itself, so the game has to be stepped by hand, and stepped that way a texture bake costs ten to twenty times what it costs in a real frame loop (the 304 ms and 454 ms frames of the QA pass came from this). The pane is also shared by every helper: another helper navigated the tab in the middle of a run.

## How to measure it yourself

`window.__carnivalPerf()` exists in development and test-link builds (not in the build zipped for Poki). The first call starts measuring; nothing is timed, and nothing slowed, before it.

```js
__carnivalPerf(); // first call: start
__carnivalPerf(); // read-out since the last reset, printed and returned
__carnivalPerf({ reset: true }); // read-out, then start again
__carnivalPerf({ slowdown: 6 }); // each slow frame also shown scaled to a device six times slower
```

It returns: update and render time a frame (median, 95th percentile, worst, mean); every method of every part of the scene with its mean cost a frame and its worst frame (inclusive of what it calls); draw time by kind of object, with any single draw over 1 ms named by its picture; the forty worst frames, each with what the game was doing and the five costliest systems in it; what is on the display list (objects, visible, Graphics objects and the drawing commands they re-trace each frame, texts, tweens, textures); and every texture baked or canvas made since the reset, with how long it took and when. The timing wrappers themselves allocate, so garbage-collection pauses are more frequent while it is measuring than in play.

Files: `src/dev/carnivalPerf.ts`, `src/dev/perfStats.ts` (pure, unit-tested), `src/dev/perfCounts.ts`.

## What a frame costs

Steady play is cheap and was cheap before this pass. Nearly everything is already a baked picture or a pooled image: of about 720 objects in the scene, 2 are Graphics objects and neither holds a drawing command, so nothing is re-traced each frame. Effects come from fixed pools (110 droplets, 46 coins, 14 rings, 40 bombs in flight), and a phone already gets half the droplets. Without the measuring tool attached, twenty seconds of busy play triggered no garbage collection at all (under about 7 KB allocated a frame), so per-frame allocation was left alone.

The trouble was all in single slow frames: a thing made, drawn or decoded the first time it was needed, in the middle of play.

### Before and after, whole first world (CPU time on the Mac, ms a frame)

|                                                   | Before, run 1     | Before, run 2        | After, run 1 | After, run 2 |
| ------------------------------------------------- | ----------------- | -------------------- | ------------ | ------------ |
| Median frame                                      | 0.57              | 0.52                 | 0.55         | 0.43         |
| 95th percentile                                   | 1.75              | 1.50                 | 1.34         | 1.10         |
| 99th percentile                                   | 2.94              | 2.56                 | 2.56         | 1.92         |
| Worst frame                                       | 13.3              | 15.5                 | 12.8         | 13.4         |
| Frames over 16.7 ms at x6 (a dropped frame)       | 77                | 52                   | 52           | 33           |
| Frames over 33.4 ms at x6                         | 16                | 13                   | 9            | 8            |
| Frames over 50 ms at x6                           | 8                 | 4                    | 3            | 3            |
| Frames over 100 ms at x6                          | 0                 | 0                    | 0            | 0            |
| Text redraws in the run                           | 5,000             | 5,342                | 3,156        | about 3,100  |
| Textures baked during play                        | 13                | 13                   | 0            | 0            |
| Pictures decoded on the game's thread during play | 2 (18 and 9.6 ms) | 2 (11.4 and 11.1 ms) | 0            | 0            |

A third "before" run, made earlier in the day, had 118 frames over 16.7 ms at x6, 15 over 33.4, 5 over 50 and one over 100 (17.4 ms on the Mac: the Great Gong's first appearance). The honest summary: roughly a third fewer dropped frames at x6 and roughly half as many long ones, with the spread between runs as wide as the table shows. The worst single frame did not improve: it moved from the Great Gong's arrival to the end of the round (below).

### Per moment (worst frame, CPU ms on the Mac; x6 in brackets)

| Moment                      | Before (two runs)                          | After (two runs)                | What it was                                                                                                                        |
| --------------------------- | ------------------------------------------ | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| A busy wave                 | 13.3, 15.5 (80 to 93)                      | 9.4, 9.8 (56 to 59)             | First-use bakes (target marks, swooper), the Great Gong's arrival, words drawn two or three times a hit                            |
| Great Gong arrives          | up to 17.4 (105)                           | no longer a spike               | A 1024 px stand-in baked although the painted gong was in; its ring and the swooper shapes baked on arrival                        |
| Great Gong strike           | 2 to 3 (12 to 18)                          | the same                        | Was never a problem                                                                                                                |
| Boss arrives                | 1.4 to 3.9 (8 to 23)                       | 1.1 to 1.9 (7 to 11)            | Emote bakes; the name card's text is still made here                                                                               |
| Boss fight, missiles        | 3.6, 4.8 (22 to 29)                        | 2.5, 4.4 (15 to 26)             | Words on each hit                                                                                                                  |
| Boss defeat drama           | 3.1, 3.7 (19 to 22)                        | 2.4, 2.6 (14 to 16)             |                                                                                                                                    |
| Cage finale                 | 7.5, 9.9 (45 to 59)                        | 6.2, 13.4 (37 to 80)            | Not improved; within the spread                                                                                                    |
| Round end (FREE! appears)   | 5.8, 6.2 then a 21 ms task                 | 8.5, 12.8 (51 to 77)            | **Not fixed.** The wrap-up's texts are made in this frame and Poki's `gameplayStop` takes about 11 ms of it in a development build |
| Wave clear and intro        | under 3 (18)                               | under 3                         | Stamp bake moved to the warm-up                                                                                                    |
| Lock-on                     | not seen as a spike                        | the same                        | The bot fires by tap; the sling's lock-on ring was not exercised                                                                   |
| World change, the build     | a 19 to 29 ms task (115 to 170)            | a 21 to 26 ms task (125 to 160) | **Not fixed**, see below                                                                                                           |
| World change, next backdrop | 10 to 18 ms decode in wave one (60 to 110) | off the game's thread           |                                                                                                                                    |

At x6 the median frame is about 3 ms and the 95th percentile 7 to 8 ms of a 16.7 ms frame, so the Carnival holds its frame rate on the CPU side except in the single frames above.

## What was changed

1. **Warm-up** (`src/scenes/carnival/warm/`): shapes that were baked the first time they appeared (target marks, the swooper's aura and arrow, the Great Gong's ring, the boss's emotes, the wave stamp, the FREE! rays and arrow) are baked a few a frame, 3 ms a frame at most, starting twenty frames after a world is built. The water's noise and spray chain and every size of the type scale are set up there too, so the first shot and the first banner do not pay for them. Textures are shared by every world, so only the first world has work to do. `WarmQueue` is pure and unit-tested; a job that throws is dropped and the thing still bakes itself on first use.
2. **Great Gong** (`greatGongArt.ts`): the stand-in picture (a 512 px square, 1024 px of canvas on a sharp screen, about 4 MB of texture) was baked every time, even with the painted gong loaded. It is now baked only when the painted one is missing.
3. **Words** (`words/WordStage.ts`, `words/wordSize.ts`, `utils/textOnce.ts`): a floating word was drawn to its canvas and sent to the graphics chip two or three times a hit (once to measure it, once for its colour, once more when summed into another). Profiling showed that drawing and sending is 83% of what a word costs and two thirds of what a hit costs. Now a word's size is remembered by its shape ("+12" and "+47" share one), words and colour are set in one redraw, and a free text that already shows the wanted word in the wanted colour is reused without being drawn at all (sixteen texts are kept, made as first needed). The banner's words and colour are also one redraw. Mean cost of a floating word at x6 fell from about 2.5 ms to about 0.8 ms.
4. **Pictures decoded off the game's thread** (`utils/decodeAhead.ts`): the next world's backdrop, fetched 2.5 s into a world, was decoded on the game's thread in the middle of wave one. It is now fetched and decoded with `createImageBitmap`; the loader's way remains the fallback where that is missing or fails. The painted gong takes the same route. Seen: the Kitchen's backdrop drawn from a decoded bitmap, the right way up.
5. **World build**: the word stage no longer makes nine texts with every world, and the band's seating (about 4.5 ms) runs in the task after the build, not in it.
6. **Phones**: confetti is halved on a phone, as droplets already were.

## What was not fixed

- **The world change is still one long task**: about 20 to 28 ms on the Mac, 120 to 170 ms at x6, while the backdrop is already showing and nothing is moving. Per build (profiled over three changes): texts about 5 ms, the effect pools and the HUD about 5 ms, the band about 4.5 ms (now moved out), the rest spread thin. Getting under one frame would mean keeping the HUD and pools alive across worlds instead of restarting the scene, which touches `CarnivalBase` and `CarnivalScene` (both at the 300-line limit and being edited by others). The QA pass's 454 ms was a hand-stepped figure and is not what a real frame loop pays.
- **The round's end** (8 to 13 ms on the Mac, 50 to 80 ms at x6): the FREE! wrap-up builds its texts in that frame and Poki's `gameplayStop` runs in it. Building the wrap-up ahead needs a line in `CarnivalScene`. Poki's call cannot be moved without risking the order of its start and stop events.
- **The HUD's counters** are still redrawn as text: the gold counter up to 22 times a second while it counts, the chain number on every hit. Each is small (0.2 ms on the Mac) but they are now most of the remaining 3,100 redraws. A row of digit pictures would remove them; the hearts work is in the HUD now, so it was left.
- **The cage finale** did not improve and was not profiled on its own.
- **Garbage collection** at a world change (two collections of 12 to 18 ms on the Mac) runs in idle time between frames; it was not reduced.

## Robustness

| Case                          | How it was tried                                                                                               | Result                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An error thrown in a frame    | A handler that throws, and the effects' update made to throw, 30 frames each, mid-boss                         | The loop guard (`systems/loopGuard.ts`) wraps the whole game's frame, so the Carnival is covered: every later frame came, three errors were reported and no more.                                                                                                                                                                                                                                                               |
| Tab hidden and shown mid-boss | Another tab brought forward for 5 s in headless Chrome, then back                                              | Frames stop while hidden and the fight is where it was left; the first frame back is 17 ms, with no jump. **Fixed:** the band played on in a hidden tab; the sound is now suspended while hidden and resumed after (`sceneGuards.ts`). Not heard.                                                                                                                                                                               |
| Phone turned mid-boss         | Emulated phone, sideways to upright during the fight                                                           | **Was broken:** the scene lays out once, so the boss stood off the left edge, the blaster off-centre and the play area in a band (bounds stayed -139 to 1419 by 70 to 490). **Fixed:** the world starts again the new way up with the gold held (`restartOnTurn`); during a round's wrap-up the restart waits until play is back, so a win is not replayed. The cost: a turn mid-fight restarts that world from its first wave. |
| Window resized, same way up   | Not restarted (by design: a desktop window being dragged)                                                      | Edge-pinned things keep their old places until the next world. Left.                                                                                                                                                                                                                                                                                                                                                            |
| Missing pictures              | The gong, both Garden and Kitchen backdrops, two targets, every blaster rear view and every bandleader blocked | Built and played through the boss into the Kitchen with stand-ins, no console error. The cage is empty and the blaster absent, as expected.                                                                                                                                                                                                                                                                                     |
| Tap spam                      | 300 shots in one frame and 60 pointer presses                                                                  | Bombs in flight stay at the cap of 40; no error; frames carry on.                                                                                                                                                                                                                                                                                                                                                               |
| Sound suspended               | The audio context suspended mid-boss                                                                           | 90 frames in 1.5 s, play carries on silently.                                                                                                                                                                                                                                                                                                                                                                                   |
| Pause                         | The Carnival has no pause screen or ESC                                                                        | Nothing to test. If one is added, Poki needs `gameplayStop` on it.                                                                                                                                                                                                                                                                                                                                                              |

## Could not be measured

- Any real phone, and so the graphics chip's side of a frame, texture memory, and how long a phone takes to send a canvas to the chip (likely the biggest unknown: a phone is often slower at that than x6).
- Sound: nothing was heard. The band's start one task later and the hidden-tab suspend were checked by state, not by ear.
- Safari and iOS: `createImageBitmap` from a fetched picture is used where the browser has it; only Chrome was run.
- Touch: the bot fires through the game's own tap path, not through real touches; the sling and lock-on controls were not driven.
- The owner has not played this build.

## Tests

`tests/unit/carnivalPerf.test.ts` (18 tests): the read-out's arithmetic, the warm-up queue, word sizes by shape, one redraw for words and colour, the loader check before a decoded picture is added, the turn and hidden-tab rules, the font strings.
