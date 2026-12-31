# Poki playtest, build 31d, mobile and tablet (2026-12-31)

Build `granny-spin-splash-poki-2026-12-31d.zip` (version `86ca473e-8040-4cef-9eec-972adc28e73b`). Ten recordings, 31 Dec 13:24 to 13:41. Seven upright phones, two tablets (`4f85` sideways at 640x360, `32a9` upright), all Carnival, all starting in the Garden with 3D on (`world3d, on, start`).

Read from each recording's data file and from frame sheets of all ten videos (12 to 72 frames each), both from `storage.europe-west4.rep.googleapis.com/poki-playtest-recordings/<id>`. The sheets were tiled into a canvas in the Playtests page and looked at there; none was saved to the repo.

This is a qualitative read: where players struggled or drifted off. No durations are compared with earlier batches.

## The five things asked about

- **Launcher and hands in play: fixed.** The 3D launcher with two gloved hands is on screen in every play frame of all ten recordings, in the Garden and in every later world (Disco, In the Car, Kitchen, Workshop, Toy Shop, Jungle, Under the Sea).
- **Worlds after the Garden: filmed correctly.** Eight later worlds across three recordings (`c43c` Disco, In the Car; `6478` Kitchen, Workshop, Toy Shop; `4cff` Disco, Jungle, Under the Sea). Every one shows its backdrop, targets, boss and launcher. No black or brown world.
- **Wheel and map flight on phones: they read well, but before the first throw they cost a slow phone 10 to 15 seconds.** See problem 3.
- **2D/3D swap: still there at the start of the Garden**, and a smaller launcher swap at the start of every world. See problem 4.
- **Slow gear / look lock:** no recording fell to 2D for slowness. Every slow phone logged `[light] on (... already light)` and stayed in 3D at 2 to 13 fps. The only `r3d, off, auto` was `c43c` at 140.6 s, after a lost WebGL context.

## Per player

Times are seconds from the recording's start. "Left" is `PLAYTEST: resize <w> 1` (the frame closing). fps is the last figure on each of Poki's `fps` lines.

| id | Device | Path | Left | fps | Notes |
|---|---|---|---|---|---|
| `5ece44da` | phone | Wheel and flight to 18 s, Garden wave 1, 4 shots, 1 hit | 33.5, mid-wave | 1 to 17, mostly 3 to 12 | Garden placed at 4.2, wave 1 at 19.7, first touch 22.1. Pulled (power 1/1/0). |
| `79ff3496` | phone | Wheel and flight to 13 s, Garden wave 1, chain of 5, first padlock burst | 24.3, as the padlock's gold rays played | 2 to 18 | Garden placed at -0.5, wave 1 at 15.0, first touch 16.1 (a tap). 233 skipped frames. |
| `4f8546d6` | tablet, sideways 640x360 | Garden wave 1, 2 shots | 11.3 | 0 to 14 | Left 3.2 s after the first throw. The launcher is half off the bottom edge. Flat garden until 4.0, 3D at 4.9. |
| `32a9c036` | tablet, upright | Garden wave 1 cleared, wave 2 begun | 27.2, 3.7 s into wave 2 | 5 to 25 | Tapped first, then pulled to full (power 1/0/5). `still` at 5.9. "FREE FERN!" banner at 23 s. |
| `e48fef81` | phone | Garden waves 1-4, boss from 37.2, one link, boss at about 4 of 8 | 49.6, 12 s into the boss, 3 hearts | 3 to 27 for 8 s, then 35 to 75 | `still, boss` at 49.1. Power 1/0/10, clamped 0.64. |
| `c43cdbc5` | phone | Garden (boss 36 s), wheel, flight, Disco (boss 32 s), pick of two launchers, wheel, flight, In the Car wave 1 | 142.4, 2 s after the picture broke | 4 to 30 early, 30 to 59 after | **WebGL context lost at 140.5** in In the Car. `exit, intent` at 42.7. Power 6/33/183. |
| `fb5c0aa1` | phone | Garden waves 1-4, boss from 39.5, two links, 2 hearts lost, 1 won back, boss at 1 of 8 | 83.8, mid-boss | 10 to 44 in the waves, **0 to 13 in the boss** | 1,516 skipped frames. First throw (a tap) was made on the flat 2D garden. |
| `e54eb937` | phone | Wheel and flight to 14 s, Garden wave 1, a few pulls | recording ends 24.5, no leave event | 0 to 24, then 1 to 3 | Garden placed at 2.8, wave 1 at 17.8, first touch 17.5. 178 skipped frames. |
| `6478d639` | phone | Garden (5 waves, boss 38 s), map card, Kitchen (boss 28 s), Workshop (boss 48 s, `jeo, low`), Toy Shop wave 1 | 261.2, 11 s into Toy Shop | 3 to 27 in the Garden, 16 to 39 after | No wheel: a map card and the journey's order. Commercial break asked at 238.3. Idle for about 16 s in the Workshop's waves (154 to 170). |
| `4cff4540` | phone | Flight, Garden (boss 34 s), Disco (boss 32 s), Jungle (boss 38 s, knocked out once, free revive), Under the Sea wave 1 | 285.8 | 16 to 89 | **Friends panel opened four times mid-play; each time the world started again.** Tapped throughout (power 9/2/1, clamped 0.02). Commercial break asked at 254.4. |

No `[loop guard]` line in any of the ten. Errors: `canvas.webglcontextlost` once (`c43c`); `Cannot resume an interrupted AudioContext` four times (`4cff`, each as the frame came back). Every phone warned `KHR_parallel_shader_compile extension not supported` at start-up (harmless).

## What the videos show

**1. Leaving the Friends panel restarts the world (`4cff`, four times in four).** The panel ("FRIENDS 1 / 25", a grid of cages) opens in the middle of play: 102.2 (Disco, boss just arriving), 169.4 (Jungle waves), 209.1 (Jungle, the boss down and his chest on the path, frames 207.0 and 208.0), 276.1 (Under the Sea wave 1). About five seconds later the game calls gameplayStart and in the same tenth of a second the frame collapses (`resize 352 1`), the picture squeezes into stripes (107.6, 108.2, 211.0), the frame comes back at 384x707 and then 384x789, and the game ends the run and starts the world again from its introduction (109.0 Disco's curtain and villain; 212.0 Jungle's intro with the painted launcher). The third time cost the most: the Jungle's boss was already beaten at 208; after the restart the player fought him again from full health, was knocked out at 230.9, took the free revive and won at 253.5. The fourth restart was followed by leaving 9 s later.
Two separate things are in this. What collapses the frame I cannot tell from the recording (the player may be using the phone's back gesture to get out of the panel, or Poki's own top-left control sits where the panel's back arrow is). The restart is the game's: a 352x1 frame is wider than tall, so the frame coming back upright reads as the phone being turned, and a turn restarts the world.

**2. The frame rate falls apart in the Garden's boss fight on weaker phones.** `fb5c` played the waves at 20 to 44 fps; from the boss's arrival (39.5) it ran at 7 to 13, then 0 to 4 from 60 s to the end (60:0, 61:4, 62:3, 69:2, 72:2, 88:3). The player got Baron Crow-Bar down to his last heart at about 2 fps, the hint hand came up over the launcher (72.0, 77.5, 83.0) and they left. `6478` fought the same boss at 17 to 26 fps. `e48f`, on a fast phone (58 to 75 fps), simply stopped throwing 12 s in (`still, boss`) with the boss half down and three hearts. No one fell to a lower gear: `world3d-on, fps-lt20` was reported at 56.7 (`fb5c`) and 61.2 (`6478`) and nothing changed.

**3. Where the wheel opens the game, a slow phone waits 10 to 15 seconds before anything can be thrown.** Four phones opened on the wheel: it spins through other worlds' names (Mountains, On the Train, Under the Sea, Wild West, Castle, Toy Shop, Desert), lands on Garden with a burst, then the plane flies a pale map to "Garden". From the Garden being placed to wave 1: `5ece` 15.5 s (frames 5.0 to 16.4 are all wheel and map), `79ff` 15.5 s (0.3 to 12.1), `e54e` 15.0 s (4.6 to 13.3), `c43c` 7.4 s. These phones were at 2 to 12 fps while it ran. Three of the four then played one wave or less. The recordings that opened straight on the Garden reached wave 1 in 4 to 7 s (`e48f`, `fb5c`, `32a9`, `4f85`). After a win the same wheel and flight take about 4 s and read clearly at phone size (`c43c` 66.0 Jungle passing, 67.0 Disco, 68.0 flight; 123.5 Antarctica passing, 125.0 flight, 126.0 "In the Car"). `6478` got a pencil map card (88.0) and the journey's fixed order instead of the wheel.

**4. The look still changes under the player in the first seconds.** Recordings that open on the Garden show the pale flat 2D garden first and the dense 3D garden one to five seconds later, with the HUD and launcher already up: `e48f` flat to 2.0, 3D at 2.5; `4f85` flat with launcher and hint hand at 4.0, 3D at 4.9; `fb5c` flat at 0.1 and 0.5, 3D at 1.0 to 2.0, **flat again at 2.5**, 3D from 3.0, and its first throw was made during this. The launcher changes with it: a small painted one with patterned sleeves, then the larger 3D one with white gloves and pink cuffs (`fb5c` 2.0 against 2.5). In the wheel recordings the flat garden shows for 3 to 4 s before the wheel covers it (`5ece` 0.5 and 2.8, `e54e` 0.3 to 3.2). The same launcher swap happens in the first second or two of every later world (`c43c` 128.0 bare orange hands, 130.0 gloves; `4cff` 150.0 and 212.0; `6478` 141.1). No world went from 3D back to 2D mid-play apart from `fb5c`'s flicker.

**5. A lost WebGL context ends a three-world session.** `c43c`, 8 s into In the Car: the screen washes yellow (135.0), the targets scatter and the picture stops changing (136.0 to 137.2, identical). The log has `canvas.webglcontextlost`, `WebGL Context lost. Renderer disabled`, `[context] lost`, `r3d, off, auto` at 140.5 to 140.6. The player left 1.9 s later. Nothing in the log shows the picture coming back.

**6. Quiet, dim stretches in the Workshop.** `6478` 154 to 170 s: the coin count does not move (56,227 in five frames), the launcher is idle, the wave is a scatter of small trophies and crowns on a brown wall with the bottom half of the screen empty brown floor, and yellow down-arrows point at targets. The player came back and beat the boss, losing two hearts. The Kitchen, Disco, Jungle, Toy Shop and Under the Sea are bright and readable.

**7. Small.** The sideways tablet (`4f85`) shows the launcher cut off by the bottom edge, about half visible. After "FREE FERN!" in the Garden's second wave the view jumps to a different part of the garden (`32a9` 24.0 against 24.5); that player left 3 s later. A full-screen white burst at `4cff` 57.3 as the Garden's boss falls. The yellow wash at a boss's arrival is still there (`fb5c` 39.0, `c43c` 28.5).

Not a fault: the last few frames of most phone videos are identical, and `32a9` 28.8 shows "tab in background"; that is the frame closing.

## Aim, pull and power

Both ways of throwing work on a phone and both were used. First throw: tap in four (`79ff`, `32a9`, `fb5c`, `4cff`), pull in six. Pullers still go to the top of the range: power thirds low/mid/high `fb5c` 0/2/21, `e48f` 1/0/10, `6478` 4/14/57, `c43c` 6/33/183 by its second world, clamped share 0.44 to 0.67, and half or more of shots in the far lane. The MAX bar is in their frames (`e54e` 16.2 to 22.0, `fb5c` 6.0, 33.5, 44.5). The tapper `4cff` (clamped 0.02) had the best hit rates (28 of 40 and 28 of 35 in a world's first 15 s) and the longest session. No viewport resize under a pull in this batch.

First 15 seconds on the slow phones are thin: 2 to 5 shots and 1 or 2 hits (`5ece` 4/1, `79ff` 2/1, `e48f` 2/2, `32a9` 5/2), with the first hit 4.6 to 7.9 s after the first throw in three of them.

Wave 1 took 7 to 21 s where it was cleared. Bosses took 28 to 48 s and nobody lost to one outright; hearts lost were 0 to 2 a fight, with one knock-out (`4cff`, on the replayed Jungle boss).

## Where they left

- First wave, within 3 to 12 s of a first throw, on phones at 2 to 12 fps: `5ece`, `79ff`, `4f85`, and probably `e54e` (no leave event).
- Seconds into wave 2: `32a9`.
- In the Garden's boss: `e48f` (stopped throwing), `fb5c` (2 fps, one heart from winning).
- At a technical break: `c43c` (context lost), `4cff` (fourth world restart).
- `6478` 11 s into a fourth world, 23 s after a commercial break was asked for.

## SDK order

Loading finished, then gameplayStart on the first throw, in all ten; a stop at every leave that has a leave event. No two starts or stops in a row anywhere. The one-second start/stop pair inside the win moment is still there (`c43c` stop 64.5, start 65.9, stop 66.7, start 74.1; `6478` 85.1 / 89.4 / 89.7 / 95.5; `4cff` 62.5 / 63.0 / 63.8 / 69.0). `commercialBreak` was asked once each in the two longest sessions, after the third world, between a stop and a start. The knock-out gives stop 230.9, start 231.5.

## Top problems, ranked, with fixes

1. **World restarts when the frame collapses and returns (`4cff` 107.5, 172.4, 211.6, 280.6).** Ignore any resize where either side is under about 200 px, and restart a world on a turn only when the orientation has really changed between two full-size frames and has held for half a second. Then find what collapses the frame on leaving Friends: test the panel's back arrow and the phone's back gesture in Poki's mobile preview. Also stop the Friends button being hit by play: no panel from a tap while a wave or boss is live, or move it off the play field's top edge into the pause panel.
2. **Garden boss at 0 to 13 fps (`fb5c`, `6478`).** There is no gear below light mode with 3D on. When the measured rate holds under about 15 fps for 3 s in a boss fight, cut the fight's extras at once (balloons, crows, splash clouds, the yellow wash, rings) and halve the 3D render scale; and let the look lock fall to 2D at the next wave break, not only at the next world.
3. **Wheel and flight before the first throw (`5ece`, `79ff`, `e54e`, `c43c`).** On a first-ever launch go straight into the Garden; keep the wheel for after a win, where it takes 4 s and works. If the opening wheel stays as an arm, cap it at 3 s of real time, not of frames.
4. **Flat garden first, 3D second, with the HUD up (`e48f`, `4f85`, `fb5c`).** Hold the loading picture until the 3D Garden has drawn its first frame, or decide 2D for that world; never draw the painted garden and painted launcher as a stand-in. The same for the painted launcher in the first second of each later world: keep it hidden behind the curtain until the 3D one is ready.
5. **Lost WebGL context (`c43c`).** On `webglcontextlost` call `preventDefault`, cover the screen with the loading picture, and on `webglcontextrestored` rebuild and restart the current wave; if it is not restored in 3 s, reload the world in 2D. Check the hand-over between worlds frees the previous world's 3D textures and buffers: this was the third world on that phone.
6. **Pulls at maximum, far lane.** Unchanged from earlier batches: make a short pull the normal shot and keep tap-to-throw for good on phones; the tappers are the players who stay.
7. **Workshop reads dim and empty (`6478` 154 to 170).** Lift the wall's brightness, bring targets lower and larger, and do not leave a wave of small pickups alone on screen for more than a few seconds.

Also worth a look: the launcher half off the bottom on a sideways 640x360 tablet; the view jump after "FREE FERN!"; the one-second gameplayStart/Stop pair in the win moment; `Cannot resume an interrupted AudioContext` when the frame returns.
