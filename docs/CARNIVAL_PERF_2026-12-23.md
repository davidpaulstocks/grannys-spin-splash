# Carnival performance pass, 2026-12-23

Branch `perf3`, from `main` at `d35cf97`, merged with `main` at `cd4ee2d`. The owner, after playing the merged build on his phone: "Feels a bit like performance has suffered, a bit slow to respond / it needs an optimisation pass."

## What this is and is not

- **Measured as a phone, on the owner's Mac.** Headless Chrome 159 driven over DevTools at 414 x 896 CSS px, device pixel ratio 3, touch and a coarse pointer, so the game takes its phone path: `LOW_POWER`, a 900 x 1947 canvas (1.25x), the sling. The CPU was throttled four times (`Emulation.setCPUThrottlingRate`) as a stand-in for a mid phone.
- **The Mac's own graphics chip (Metal), not SwiftShader.** The last pass used SwiftShader; at a phone-sized canvas it held the game to about 12 frames a second here, so every frame waited on software drawing and the game's own work could not be seen. With the real chip the game runs at 60 and its own thread is what limits. Nothing here measures a phone's graphics chip.
- **A bot plays with real touch drags:** press, five moves back, release, about 2.5 throws a second, aimed at live creatures and at the boss's weak point. So the sling's preview every frame, the release and the input path are all in the measurements. Phases (wave, boss, wrap-up, world change) are marked in the page.
- **The machine was very busy** (load average 14 to 78; other helpers building and running browsers). Wall-clock frame times move with that. Before and after were therefore run side by side at the same moment (pairs 1 and 2, traced) or back to back at similar load (pairs 3 and 4, untraced). Differences smaller than the spread between runs are reported as no difference.
- Not done: a real phone, a phone's graphics chip, sound by ear, Safari. The owner has not played this build.

## The headline: frames that were never drawn

`controls/SlingTeach.ts` (the wordless sling lesson of a first launch) put its tick on the scene's UPDATE event and never took it off. The Carnival restarts the same scene object for the next world, and the scene's emitter outlives the restart, so from the second world on the lesson's tick kept running with its pictures destroyed. Its idle timer never resets (its input listeners went with the old world), so it kept deciding to show the lesson, and each time the lesson's band was drawn it threw a TypeError. The loop guard catches the error, but a throw inside the scene's UPDATE ends the whole step: the scene's own update and the drawing of that frame are skipped. The game froze for 100 ms to nearly a second at a time, again and again, from the second world on; a release in that time threw nothing until frames came back (one took 318 ms to show its bomb).

This hits every first-time player: every Poki newcomer, and the owner's phone if it opened the plain build fresh. It is the most likely cause of "slow to respond". **Fixed:** the lesson puts itself away when its scene shuts down (one line in `SlingTeach`, with the reason beside it).

## Before and after

### Side by side (pairs 1 and 2: same moment, traced; the Garden, its boss and wrap-up, then several minutes of the Kitchen and its boss)

| CPU slowed 4x, phone canvas                            | Pair 1 before   | Pair 1 after   | Pair 2 before   | Pair 2 after   |
| ------------------------------------------------------ | --------------- | -------------- | --------------- | -------------- |
| Frames that threw before being drawn                   | 3,082           | 0              | 1,238           | 0              |
| Stalls over 100 ms (gap between drawn frames)          | 157             | 19             | 71              | 12             |
| Stalls over 50 ms                                      | 193             | 56             | 95              | 46             |
| 99th percentile gap between frames                     | 249 ms          | 29 ms          | 60 ms           | 35 ms          |
| Kitchen waves: stalls over 100 ms                      | 53 in 3,290 fr. | 5 in 4,152 fr. | 52 in 2,970 fr. | 1 in 4,080 fr. |
| Release to the bomb on screen: median / 95th / worst   | 13 / 19 / 318   | 10 / 16 / 22   | 12 / 18 / 90    | 11 / 17 / 23   |
| A frame's work (update and draw): median / 95th / 99th | 2.6 / 6.9 / 16  | 2.7 / 6.6 / 13 | 2.6 / 7.7 / 22  | 2.4 / 6.8 / 17 |

### Back to back after merging `main` (pairs 3 and 4: untraced, the whole Garden and the first 6 s of the Kitchen)

|                                                      | Pair 3 before  | Pair 3 after    | Pair 4 before  | Pair 4 after   |
| ---------------------------------------------------- | -------------- | --------------- | -------------- | -------------- |
| Frames that threw before being drawn                 | 45             | 0               | 58             | 0              |
| A frame's work: median / 95th / 99th, ms             | 2.5 / 6.8 / 13 | 2.0 / 4.2 / 7.8 | 2.6 / 5.5 / 10 | 2.7 / 6.0 / 12 |
| Stalls over 100 ms                                   | 5              | 1               | 2              | 4              |
| Release to the bomb on screen: median / 95th / worst | 14 / 18 / 23   | 15 / 17 / 23    | 15 / 18 / 287  | 14 / 17 / 18   |
| The very first shot: its handler / to the screen     | 9 / 16         | 8 / 16          | 8 / 18         | 8 / 13         |

Read honestly: **after the first world** the change is large and repeats in every pair (no frame lost, stalls cut by about nine tenths, no more long waits after a release). **In the first world** a frame's typical work is the same within the noise of this machine (pair 3 favours the new build, pair 4 the old; traced thread time in the Garden, pair 1: 2.96 / 6.37 / 13.7 ms before, 3.32 / 6.58 / 15.9 after). The pieces changed are measurably cheaper on their own (below), but at 4x they were about a tenth of a frame's work, which the spread between runs hides.

**Input latency** (target under 50 ms at 4x): release to the first frame showing the bomb is 10 to 15 ms at the median and 16 to 19 ms at the 95th percentile, before and after; the release's own handler is 1 to 2.5 ms (8 to 25 ms for the very first shot, which starts the music and Poki's gameplay). The only long waits were the lesson's lost frames.

### The pieces changed, measured on their own

- **The HUD's gold counter**, one change of its number: 0.21 ms before, 0.008 ms after on the Mac; 0.89 ms before, 0.017 ms after slowed four times. It changed up to 22 times a second while coins arrived.
- **Whole run, sampled, per frame at 4x** (runs made apart, so only the direction is safe): text redraws 0.34 ms before, 0.07 ms after; drawing of traced shapes (Graphics) 0.16 ms before, 0.07 ms after (that run also traced the swoopers' rings cheaply, a change later undone, below); all drawing 0.71 ms before, 0.53 ms after.
- **Spikes moved out of play** (4x): the boss's heat frame and missile bits were baked in the frame the boss's approach began (66 ms); the heat rumble's second of noise was made at the first rumble (12 ms); a launcher won at a padlock baked its six bomb textures in the frame it landed (25 to 30 ms), and the next world baked the first blaster's set again because only two blasters' sets were kept; the fonts were set up again at the start of every world (24 ms). All of these now happen a texture a frame in the warm-up (frames of 2 to 12 ms at 4x) or not at all.

## The costs, ranked (before this pass, 4x, sampled over a whole first world and the change to the second)

1. **The leaked sling lesson** (above): from the second world, thousands of frames not drawn. Fixed.
2. **Text redrawn on the HUD:** the gold counter and the chain number were Phaser Texts, and a Text with letter spacing is measured and drawn one character at a time, then sent to the graphics chip: 1.75 s of the run's 2.25 s of text redraws. Fixed: `ui/GlyphRow.ts`, a row of baked glyph pictures in exactly the Text's style and layout (`glyphRowRules.ts`, unit-tested); a change swaps pictures. Seen side by side on screen: the counter looks the same (pixel difference at JPEG noise level).
3. **Shapes traced again every frame:** Phaser re-traces a Graphics arc as a hundred points every frame it is on screen; the cage's target ring and each swooper's fill ring were 1.0 s of the run. Partly fixed: the cage's opaque drain arc is traced with 36 points (`cheapShapes.strokeArc`, as the light show's rings already were). The see-through ink circle under it and the swoopers' rings keep Phaser's own arcs: traced with fewer points their joins showed through the transparency as visible spokes (checked on screen), so they were left as they look.
4. **Garbage collection:** the starts of incremental marking took 180 to 240 ms at 4x (almost all in the browser's own "external prologue"), and tasks of 110 to 530 ms at 4x ran with no script in them. Not fixed. The likeliest cause is Web Audio node churn: in 40 s of play the game made 4,200 audio nodes (1,262 buffer sources, 1,870 gains, 605 oscillators, 227 panners, 226 filters) and 4,190 connections; every note is a new source and gain, and a doubled seat makes two. Each node is an object the browser's collector must trace. Changing it means a voice pool in the music engine (shared by every mode) or fewer doubled notes on phones; both change the sound, which needs someone to listen.
5. **The change of world:** one task of 200 to 375 ms at 4x (the old world's 700 objects destroyed, the next world built in about 105 ms, a collection), seen as a stall of 0.1 to 1 s. Not fixed: the cure is keeping the HUD, the effect pools and the blaster alive across worlds instead of restarting the scene, which goes through `CarnivalScene` and `CarnivalBase` (both at the 300-line limit). Keeping four blasters' bomb textures removed one re-bake from it.
6. **The win moment:** 120 to 180 ms at 4x in the frame it opens: the map card and the band's shelves are baked at the size the layout gives in that frame (sending the card to the graphics chip alone took 50 to 66 ms) and a render texture is made for the pencil map. Not fixed: the card's size depends on the launcher in hand, which a padlock prize can change just before. A nine-slice card (one small baked corner set, stretched) would remove the bake.
7. **The boss's arrival:** building the boss (`CarnivalBoss`, its name plate a letter-spaced Text) 58 to 100 ms at 4x. Its heat and missile bits (66 ms) were moved to the warm-up; the rest was not changed.
8. **Floating words:** each new word ("+12", "x3", "SPLASH!") is a Text redrawn (about 0.9 ms at 4x); a chain kill lands several in one frame, and after this pass they are the largest share (28%) of the frames over 16.7 ms in the Garden's waves. Not changed; next step: `GlyphRow` for the numeric ones.
9. **The sling's preview while pulling** (`planLaunch`, the lock-on brackets, the band): about 0.2 ms a frame at 4x while a finger is down. Not changed.
10. **A launcher won at a padlock:** its bomb textures are now baked ahead; rebuilding the blaster picture in Granny's hands (`BarrelRig`) still costs 18 ms at 4x in that frame.

Smaller, also measured: the display list holds about 750 objects of which 650 to 700 are hidden, and Phaser walks them all every frame (about 0.07 ms); the band's mix rebuilds a few arrays and checks every seat's level every frame (about 0.12 ms); in a test-link build the arm switches read the address every frame (about 0.03 ms; a plain build returns at once).

## What was changed

- `controls/SlingTeach.ts`: puts itself away when its scene shuts down.
- `ui/GlyphRow.ts`, `ui/glyphRowRules.ts` (new): a number shown as baked glyph pictures; `CarnivalHud` uses it for the gold counter and the chain. The glyphs are baked a few at a time by the warm-up and kept for the session (textures outlive a world).
- `CageFx.ts`: the drain arc traced with 36 points.
- `ammo/ammoArt.ts`, `ammo/ammoSound.ts`, `warm/warmUp.ts`: the heat frame, the halo, the mark and the missile bits are warm-up jobs, one texture each; the heat noise is made in the warm-up when the sound is running; the fonts are set up once a page, not once a world.
- `projlook/bakeLook.ts`, `prize/prizeArt.ts`, `warm/warmRun.ts` (new): a blaster's bomb bakes as six one-texture jobs (`lookBakes`); when the next launchers' pictures are fetched their bombs are baked a texture a frame (`runWarm`, the warm-up's queue for any job list); four blasters' sets are kept, not two.
- `tests/unit/carnivalPerf3.test.ts`: the glyph layout and the cheap arc.

Not built: a frame-time governor that lowers the canvas's resolution on a weak phone. `RENDER_SCALE` is fixed at load and every baked texture's scale and every text's resolution are derived from it; more to the point, the case it is for (a phone whose graphics chip cannot keep up) cannot be produced on this Mac, whose chip never limits, so it could be neither tuned nor checked. A phone already gets 1.25x. Poki's own frame-rate figures from a fit test would say whether it is needed.

## How it was measured

Scripts in the session's scratch folder (not in the repo): a static server for an unminified `VITE_TEST_LINKS=1` build (so a profile names functions), a driver that launches headless Chrome with `--use-angle=metal`, phone emulation, touch and the 4x throttle, stubs Poki, and injects a page script that marks phases with `console.timeStamp`, records each frame's update-and-draw time and the gap since the last drawn frame, counts steps that never reached the draw (`prestep` without `postrender`), and times each release to the first drawn frame with a bomb. Traces (`Tracing.start` with `disabled-by-default-v8.cpu_profiler` for samples) gave thread time per frame, long tasks and collections, and attributed slow frames to functions. **Mind the memory:** two traced browsers at once with CPU samples took the Mac out of memory (macOS showed Chrome processes of 31 to 35 GB); run one browser at a time with `--js-flags=--max-old-space-size=1024`, trace short windows only, close the browser after each run and check `ps -axo rss,command | grep -i chrome`. `window.__carnivalPerf()` (the last pass's read-out) still works in test-link builds.
