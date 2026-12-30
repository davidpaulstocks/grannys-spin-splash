# Playtest of build 30d, read 2026-12-30 (qualitative)

Build `granny-spin-splash-poki-2026-12-30d.zip`, version c6de9844-7d8e-4ec6-96e5-d16f3524d9f1. Ten recordings, 30 Dec 13:14 to 13:23. Read from all ten data files (first four characters of the recording id below) and from 12-frame sheets of five videos (a233, a29a, 6a3e, d37a, 535d). No console error or loop-guard line in any. fps = Poki's first figure per second, averaged. Not compared with earlier batches.

## Per player
| id | device | fps | ends | path |
|---|---|---|---|---|
| 4109 | desktop Intel UHD | 44 | 8 s | first move/tap at about 0, wave 1 at 3 s, left at 8 s in wave 1 |
| 67c6 | phone Adreno 610 | 18 (min 4) | 38 s | `r3d/late`, first tap, wave 1 at 4 s, chain 5, `still`, wave 1 done at 13 s, waves 2, 3 done, wave 4 at 29 s, `alive/30` with gardenlen-long, tapfirst-on; left in wave 4 |
| a29a | desktop Intel UHD | 41 (min 5) | 147 s | tap at 2 s, wave 1 at 4 s, `alive/30` with gardenlen-quick at 31 s, boss at 29 s, chest and prize at 63 s, boss done 67 s, Kitchen at 69 s, left (tab in background) at 86 s in Kitchen wave 2 |
| 6a3e | phone Mali-G71 | 4 | 39 s | `r3d/off/auto` at about 0, first throw by pull at 6 s, wave 1 at 9 s, `still`, tapfirst-on, left in wave 1 |
| 0cf6 | desktop NVIDIA | 92 | 26 s | wave 1 at 1 s, `still` at once, chain 5, `alive/15` at 13 s, left at 26 s in wave 1 |
| d37a | tablet Mali-G57 | 2 | 125 s | `r3d/late` then `r3d/off/auto` at 3 s, wave 1 at 40 s (!), no chain, no hit, sat until 125 s |
| a233 | phone Mali-G52 | 4 | 40 s | first touch at 6 s, `r3d/off/auto` at 11 s, wave 1 at 21 s, chain 5, `alive/15` with tapfirst-off, wave 1 done at 37 s, left as wave 2 began |
| a749 | phone Mali-G52 MC2 | 22 | 29 s | `r3d/late`, `r3d/off/auto` at 9 s, wave 1 at 8 s, wave 1 done at 19 s, `alive/15` with tapfirst-on, left in wave 2 |
| 35c5 | desktop NVIDIA | 140 | 42 s | first tap at 4 s, `alive/30` with gardenlen-long at 21 s, wave 1 done at 37 s, `world3d-on` at 36 s, left as wave 2 began |
| 535d | desktop AMD | 27 | 45 s | `r3d/late`, mouse idle, first throw only at 28 s, `alive/30` with gardenlen-quick at 42 s, left in wave 1 |

## 1. Quick vs long Garden arm, tapfirst on vs off (qualitative)
Marks seen: gardenlen-long on 67c6 and 35c5, gardenlen-quick on a29a and 535d; tapfirst-on on 67c6 and a749 and 6a3e, tapfirst-off on a233 only. Ten players cannot separate the arms. What can be said: the two quick-arm players who reached `alive/30` did it at 31 s and 42 s; the long-arm players at 21 s and 33 s; all four still left within a wave or two. Quick arm does not look like the reason anyone stayed or left. The only player to get through the whole Garden (a29a, quick) had a decent machine and an engaged first minute, not a different arm. Tapfirst: a pull is still the first throw on two of the three phones that never tapped (6a3e, d37a); players with tapfirst-on threw by tap at 0 s. No visible difference in how they played.

## 2. Where they leave: drifted, not stuck, with one real stall
Nobody died, nobody hit a bug. Nine of ten left mid-wave or as the next wave began, 8 to 45 s in. The exception is d37a: the 3D never drew (2 fps, black for 7 s), wave 1 did not start until 40 s, and the frames show an almost unchanged picture for 40 s; that is stuck on performance, not difficulty. a29a is the engaged one: boss, chest, prize and the Kitchen, then the tab went to the background at 86 s (Poki shows "Game tab in background").

## 3. What it looks like to real players
- In the 3D garden the player sees a lot of fog and dust with small, dim creatures (535d: a dark, murky lawn; the creatures and the water ring are small and low in contrast; mouse sat idle for about 20 s before the first throw).
- On phones the first 6 s of the 3D run are a bare garden with no creatures and no HUD (a233: a blank 3D lawn then black, then the 2D game at 9 s); it reads as the game not having started.
- The 2D fallback on phones (6a3e) is bright, clear and well drawn (cage, padlock row, tank, hearts), but at 4 fps and with only a bush and a few small creatures on screen it looks stalled.
- a29a on desktop looks good: gold lock-on rings, the boss, balloons, hearts and a big combo number are readable. At 76 s the Kitchen's 3D showed a black void behind the action (the 3D lane has no kitchen backdrop in that frame).
- The Garden's first wave is pumpkins and a bush; a first creature that is bigger and brighter would help on small screens.

## 4. Phone and tablet frame rate, r3d
Phones: 18 (Adreno 610), 4 and 4 (two Mali-G52 and G71), 22 (Mali-G52 MC2); tablet 2. Four of the five touch devices lost the 3D by themselves (`r3d/off/auto` at 0 to 11 s, after `r3d/late`); 67c6, the best phone, kept 3D. After 3D went off, fps stayed at 4 or below on two of those, so the fallback itself is too heavy for them. Desktops: 44, 41, 92, 140, 27 (AMD, with `r3d/late`). Only one desktop lost nothing; none was switched off.

## Ranked fix list
1. Low-end Mali phones and tablets: 4 of 5 touch players ran at 2 to 4 fps even after 3D switched off, and the tablet took 40 s to start wave 1. Find what dominates the 2D path on Mali-G52/G71/G57 (canvas scale, baked textures, audio decoding at start) and cut it; the real problem is below the 3D question.
2. The first 6 to 10 s on a phone show an empty 3D garden or black with no HUD (a233, d37a). Show the HUD and a first creature at once, or hold the loading screen until wave 1 can start.
3. First wave must have something big and bright to hit within 2 s; mouse players who do not move (535d, first throw at 28 s) see nothing happen. Idle-time cue for desktop as for phones.
4. The 3D lawn is murky on some GPUs (535d): lift exposure, thin the fog, raise contrast on creatures and the aim ring.
5. Kitchen 3D showed a black background (a29a at 76 s); check the Kitchen world has its backdrop on the 3D path.
6. The one long session left into the background right after reaching Kitchen wave 2; the Garden-to-Kitchen hand-over (chest, prize, travel) is where the best player drifted, so make it shorter or skippable.
7. `still/wave` fired within 1 to 7 s in six of ten; check that it is not firing before the player has had a creature to hit.
