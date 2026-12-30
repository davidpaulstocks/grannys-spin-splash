# Playtest read: build 30a (version 5c04ee9b), ten recordings, 2026-12-30

Qualitative only. Read from each recording's data file (Poki's storage host is `storage.europe-west4.rep.googleapis.com`, not `storage.googleapis.com`, which fails CORS from the app page) plus frame sheets of the three players on the 3D arm that played. Nothing on Poki was pressed or changed.

## Per player (in list order)

| # | Device | Arm | Path (seconds from start) | Last thing |
|---|---|---|---|---|
| 1 | desktop, landscape | 3D off | wave 1 only. 22 shots, 1 hit in the first 15 s (first hit 8.2 s) | left at 6 s, wave start, tab hidden |
| 2 | tablet, upright | 3D off | wave 1, "still" 7 s, `alive/15`, `alive/30`, bubble_blitz notch at 22 s | left at 45 s, resize 455 at 41 s, no wave 1 complete |
| 3 | desktop | 3D off | wave 1 complete at 45 s, wave 2 started, 3 of 3 hits early, big "charge/super" at 40 s | left at 51 s, just into wave 2 |
| 4 | desktop | **3D on** | wave 1, `alive/15`, `chain/5`, `alive/30`, `lvl/3` at 34 s, "still" at 41 s | left at 46 s |
| 5 | phone, upright | 3D off | wave 1, 3 of 4 hits, `alive/15` at 10 s | left at 19 s (resize 401 at 14 s) |
| 6 | desktop | 3D off | wave 1, 5 of 6 hits, `alive/15` | left at 21 s |
| 7 | phone, upright | **3D on** | wave 1, `chain/5`, `alive/30`, `charge/super`, `world3d-on/fps-30` at 48 s, wave 1 complete at 57 s, wave 2 start | left at 59 s, right after "FREE FERN!" |
| 8 | desktop | **3D on** | wave 1, many hits, `alive/15`, `exit/intent` at 23 s | left at 25 s; video frames show "Game tab in background" from about 24 s |
| 9 | phone, upright | `r3d/off/auto` (3D declined by the capability rule) | wave 1, `alive/15` missing | left at 15 s (resize 328 at 11 s) |
| 10 | phone, upright | 3D off | wave 1, `alive/15`, `alive/30` | left at 51 s on `leave/between` (resize 314 at 46 s) |

Arms: three got 3D on (4, 7, 8), six got 3D off, one got the automatic fallback to off (9, a phone). The phone that got 3D was player 7.

## Findings

- **SDK events are clean.** Every recording has a single gameplayStart and a single gameplayStop, with no duplicates and no start-stop-start. None had a pause. No `[loop guard]` line anywhere. The only error was `Cannot resume an interrupted AudioContext` (player 10, at the end).
- **The 3D arm worked.** Player 7's frames show the diorama: fence, trees, flowers in perspective with depth blur, orange target rings on the ground, a vertical water-tube gauge, a creature in a gold ring, three hearts, a padlock bar. The creatures appeared and were hit ("x2", "x5" chains, a "FREE FERN!" cage at the end). Players 4 and 8 (desktop 3D) show the same scene with crosshair and rings. In all three, hits registered and the chains grew, so touch (phone) and mouse hits both worked on 3D.
- **fps.** The recordings give no readable frame-rate numbers on phones, so no conclusion. Player 7 logged `world3d-on/fps-30` at 48 s, which means the 3D arm dropped to a 30 fps cap on that phone partway through. The picture still looked smooth in frame sheets.
- **Where they stopped.**
  - Players 1, 5, 6, 9 left 6 to 21 s in, in the first wave. Players 5 and 9 are phones and left in the first wave with few hits (2 of 4, 2 of 4). They drifted rather than got stuck.
  - Player 8 (3D) was playing well, then switched tabs. That is a lost player, not stuck.
  - Players 3 and 7 reached the end of wave 1 (win moment) and left right as wave 2 began or as "FREE FERN!" showed. The ending of the first wave is a drop-off point.
  - Player 2 (tablet) was in wave 1 at 45 s with "still" events. This looks like a slow first wave on a tablet.
  - Player 10 left during the between-wave screen.
  - Player 1 fired 22 shots for 1 hit. Their first hit took 8 s. That is a stuck player.
- The 3D arm itself did not make anyone leave sooner in a way I can see. Two of the three 3D players played about 25 s to 59 s.

## Ranked: what went wrong or looked bad

1. **The first wave takes too long to land a hit or to end.** Players 1, 2, 5, 9 had slow or poor first hits (first hit 2 to 8 s, 1 to 3 hits in the first 15 shots). Change: make the first 15 s easier still (bigger targets, a lock-on assist for a finger, first target close to where the thumb starts).
2. **Players leave at the wave-1 win (3, 7).** The "FREE FERN!" cage and the wave change gave a leave moment. Change: keep the cage, pour coins and a new toy at once, start wave 2 within a beat, no wait.
3. **Phones left within 20 s (5, 9).** These are the phones, one with 3D declined. Change: watch on a real phone, shorten the opening, give a bigger early reward.
4. **Tab switching in the middle of play (8).** The player was doing well. Nothing to fix in the game beyond making the first minute worth staying for.
5. **3D arm drops to 30 fps on a phone (7).** It still looked fine. Keep an eye on it. The capability rule (player 9 declined 3D) is doing its job.
6. **A single AudioContext error at the end of recording 10.** Harmless.
7. **A large white ring at the bottom of a touch screen** (player 7's finger ring): reads as a big bubble. Consider making it smaller and fainter.

## Do not conclude

Ten players: no numbers about retention or comparison of the 3D and 2D arms. Durations were not compared with earlier batches.
