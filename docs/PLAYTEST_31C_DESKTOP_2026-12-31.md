# Poki playtest, build 31c, desktop (2026-12-31)

Build `granny-spin-splash-poki-2026-12-31c.zip` (version `e05657b6-9d41-4d8c-9982-1c4f267916f7`). Ten recordings, 31 Dec 10:11 to 10:29, all sideways frames (640x360 to 1112x626), all Carnival, all starting in the Garden with 3D on (`world3d, on`). Nine report `device, desktop`, one `tablet` (`f1b2`, first input a touch).

Read from each recording's data file and from frame sheets of all ten videos (8 to 60 frames each), both from `storage.europe-west4.rep.googleapis.com/poki-playtest-recordings/<id>`. Frame sheets were looked at in the page and not saved.

This is a qualitative read: where players struggled or drifted off. No durations are compared with earlier batches.

## Correction (later the same day, branch `blackworld`)

- **Problem 1 is the recording, not the game.** Reproduced: the page shows every world correctly while Poki's recorder films black. On a computer the 3D stage and the launcher are separate canvases under and over the game's. The recorder (read in Poki's SDK script) lists the canvases it can see once, and lists them again only when one leaves the page. When the Garden's stage goes, the next one is still hidden, so from then on it films the game's see-through canvas alone: brown, then black. Players saw the world. The game now names its canvases to the recorder (`src/r3d/recordStack.ts`, `?recordstack=0`). The black frames say nothing about why `6bc9` or `84a2` left.
- **Problem 2 is real, and was on every device.** The launcher and hands were not drawn in play at all in build 31c, phones included: `R3dLayer.shown` had lost its getter (`441ed918`), so the 3D launcher was never drawn while the painted one was hidden for it. Fixed.
- Before and after: `reports/blackworld-before.jpg`, `reports/blackworld-after.jpg` (top row the page, bottom row what is filmed). Probe: `tools/blackworld/probe.mjs`.

## Per player

Times are seconds from the recording's start. fps is Poki's own figure.

| id | Path | Left | fps | Notes |
|---|---|---|---|---|
| `0b74140a` | Garden wave 1 only, 8 shots, chain of 5 | 27.4, mid-wave (`exit, intent` at 22.0) | 45 to 59 | Flagged `still` at 8.2. Shots at 15 s: 8, hits 5. The pull hint hand showed at 9 s and again at 27 s. |
| `c30daa28` | Garden wave 1, 3 shots | 6.5 | 69 to 75 | Left 2.8 s after the first throw. |
| `4b2474ac` | Garden wave 1, 7 shots | 20.1 | 40 to 53 | **Pressed Escape at 6.9 s**, 2.5 s after the first throw; sat on the pause panel for 13 s and left without resuming. |
| `cc6c7fea` | Garden waves 1-3, boss from 42.6, two links, boss at about 2 of 8 | 65.2 (tab hidden), back 70.7, gone 81.5 | 36 to 55 | 640x360. **A keyboard player**: 204 arrow-key presses in the first 28 s, then W/A/S/D, Ctrl and Space (32 to 40 s), then **62 Escape presses** from 49 s through the boss fight. 37 gameplayStart / 37 gameplayStop events. Still threw with the mouse (146 throws). |
| `f1b28821` | Garden wave 1, 3 taps | 10.9 | 28 | Tablet, 834x470. First touch 8.5 s into the recording, 14 s after loading finished. 134 skipped frames. |
| `83a7780d` | Garden wave 1, 6 shots, 2 hits | 13.2 | **4 throughout** | 834x470. 3D stayed on at 4 fps for the whole session. Large white discs cover a third of the screen from 6 s. 274 skipped frames. |
| `e7089ad2` | Garden wave 1, 45 shots in 15 s, 15 hits | tab hidden 14.6, back 47.6 for 0.4 s, gone | 59 to 60 | Clicking fast and hitting, then switched tab as the wave emptied (`leave, between`). |
| `2195f8c6` | Garden complete: waves 1-3, boss 22 s, 1 heart lost and won back, count-up 1,158, chest 1, Bubble Blitz | 65.5, 1.2 s after the chest closed | 70 to 75 | Left as the win moment began (`leave, boss`). 168 throws, 20 of the first 30 at full power. |
| `6bc9d594` | Garden (boss 28 s), wheel, flight, **Under the Sea on a black screen** (boss 28 s), wheel, flight, **Beach on a black screen** (boss 36 s), wheel, flight, In the Car | 162.2, 2 s after In the Car went black | 36 to 60 | Three bosses beaten, three launchers won. Never lost more than 2 hearts. |
| `84a29c70` | Garden (boss 38 s), map card, **Kitchen on a black screen** (boss 27 s), **Workshop on a black screen** | 179.8 | 21 to 32 in the Garden, 53 to 59 after | 834x470. Opened the Friends panel at 107.8 (6.6 s). The picture is frozen from 160 s to the end (20 s). 2,127 skipped frames, nearly all in the Garden. |

No console error, no warning and no `[loop guard]` line in any of the ten. No `r3d off` or `[light]` line in any. Nobody was knocked out.

## What the videos show

**1. Every world after the Garden is played on a black screen.** In both recordings that got past the Garden, the new world's painting is on screen for under a second as the villain is introduced, then turns dark brown and then black, and stays black for the whole world: `6bc9` Under the Sea 56.8 to 102 s (painting at 56.0 and 56.4), Beach 107 to 157 s, In the Car from 163 s (painting at 162.0); `84a2` Kitchen 84 to 145 s, Workshop 146.5 s to the end (painting at 145.0). Targets, coins, the HUD and the boss are drawn over the black; there is no ground, wall or horizon. Five worlds in five. The Garden itself is 3D from the first frame in all ten and does not change look.

**2. The launcher and Granny's hands are not on screen during play.** In the Garden and in the black worlds the only sign of the player is a teal ring with a small crosshair and a "x N" tag near the bottom middle. The launcher with two pink hands is visible only in the sub-second of 2D painting at a world's start (`6bc9` 162.0, `84a2` 82.6) and on the chest's prize (`2195` 65.0). It disappears with the painting. I cannot tell from the recordings whether that is intended for a mouse.

**3. Keyboard players have nothing to press, and Escape is a trap.** `cc6c` spent the first 11 s hammering the arrow keys, tried W/A/S/D, Ctrl and Space, and then pressed Escape 62 times through the boss fight; each press opened or closed the pause panel (frame 56.0 shows it over the boss), so the fight was stop-start for 16 s and the player left with the boss nearly beaten. `4b24` pressed Escape once 2.5 s after a first throw, got the pause panel (a play button, a loudspeaker, a pause mark and a people icon), did not press play for 13 s and left.

**4. The game opens on the wheel and a map flight before any play.** The wheel spins through other worlds' names (Under the Sea, Jungle, Castle) and lands on Garden, then the plane flies the map to "Garden" (`4b24` 0.5 and 2.5, `83a7` 0.3 to 4.5, `f1b2` 0.3 and 1.5, `c30d` 0.3 and 1.0, `cc6c` 0.5). The first wave starts 4 to 8 s after loading finished (`83a7` 11.7 s at 4 fps). Three of the four shortest sessions are in this group. The wheel and flight themselves read well where they follow a win: `6bc9` 54.0 to 55.6 (wheel settles on Under the Sea, plate, flight), 103 to 106, 158 to 161; names are legible at 1112 wide. `84a2` got a map card at 81.6 instead of the wheel.

**5. Slow machines keep the 3D Garden.** `83a7` ran at 4 fps for 13 s and `84a2` at 21 to 29 fps for the Garden's 96 s (it then ran at 53 to 59 on the black Kitchen). Neither logged a switch to 2D or to light mode. `84a2` reported `world3d-on, fps-30` at 38 s while Poki measured 21 to 25. In `83a7` the splash clouds do not clear: white discs sit over the targets at 6, 8, 10 and 12.5 s.

**6. Haze over the targets.** Every hit leaves a pale cloud, and a wave arrives in a wash of white or orange: `0b74` 23.0 and 27.3 (a row of pumpkins behind orange fog), `e708` 4.0, `2195` 34 to 38 (the whole screen turns yellow as the boss arrives), `cc6c` 44.0. Against the dense green Garden the targets are already hard to pick out.

**7. Where they left.** Three in the first wave within 3 to 9 s of a first throw (`c30d`, `f1b2`, `83a7`). `0b74` drifted: 8 shots in 27 s, `still` at 8 s, the hint hand twice. `e708` played hard and switched tab when the wave emptied. `2195` left a second after the chest, before the wheel. `6bc9` left 2 s into a third black world. `84a2` left after 20 s of a frozen picture.

**8. The frozen picture in `84a2`.** From 160.0 s to the end every frame is identical (Workshop, 19 on the wave counter, coins 28,138). The last game event is at 163.0; Poki's fps lines carry on at 59. No error. It may be the recorder and not the game; it cannot be told apart from here.

Aim and power: desktop players click. Power thirds are 0/0/0 in seven of ten (plain clicks, no pull). The three who pulled went to full power: `0b74` 0/0/4, `2195` 9/1/20, `84a2` 4/0/11; the MAX bar is on screen in their frames. Hits in the first 15 s run from 2 of 6 to 15 of 45. Bosses took 22 to 38 s and nobody lost to one.

SDK order: loading finished, then gameplayStart on the first throw, in all ten. Each chest gives stop, start 0.7 to 1.1 s later, stop 0.8 s after that, then start when the next world's first wave begins (`6bc9` 51.0 / 51.9 / 52.8 / 57.0; `84a2` 82.2 / 83.3 / 84.2 / 90.0): a one-second "play" in the middle of the win moment. `cc6c` has two stops in a row at 52.7 and 52.9 under the Escape presses. `4b24`'s leave shows no second stop (already stopped by the pause).

## Top problems, ranked

1. **Black worlds after the Garden** (`6bc9`, `84a2`; five worlds of five). The backdrop is hidden and nothing replaces it. Likely the look lock's swap under the curtain: the painting is taken away for a 3D world that is not there, or the 3D layer is cleared to opaque black over the painting. Fix: a world with no 3D build must keep its painting; add a check after the curtain that something other than the clear colour is drawn behind the targets, and fall back to the painting if not. Test with `?unlock=all` on every world, in the plain build.
2. **No launcher or hands in play on desktop.** If intended, the player still needs a body on screen: draw the launcher at the bottom centre in 3D worlds as the 2D intro frame does. If not intended, it is the same fault as 1 (the 2D layer hidden).
3. **Keyboard and Escape.** Make Space throw at the pointer, and let the arrow keys or W/A/S/D move the aim, so a keyboard player's first presses do something. Ignore Escape for the first 10 s of a first session and rate-limit it (one toggle a second); make the pause panel's play button take any key or click anywhere.
4. **Wheel and flight before the first throw.** On a first-ever launch go straight into the Garden; keep the wheel for after a win, where it works.
5. **No lower gear on slow desktops.** The under-26-fps watch did not act at 4 fps or at 21 to 29 fps. If the look lock now defers it to the next world, a first world at 4 fps never gets there: allow one early fall to 2D inside the first 5 s of the first world (before the first throw if possible), and report the fps bucket from the measured figure.
6. **Haze.** Halve the splash cloud's size and life, cap the clouds on screen, and drop the full-screen yellow wash at a boss's arrival.
7. **The second or two after a chest.** `2195` left there. Start the wheel as the chest closes, and remove the one-second gameplayStart/Stop pair in the win moment so Poki sees one stop and one start per world.

Also worth a look: the Friends panel opened by a stray click near the top-left cage during a wave (`84a2`, 6.6 s out of play); the map card in place of the wheel in `84a2`; the frozen last 20 s of `84a2`.
