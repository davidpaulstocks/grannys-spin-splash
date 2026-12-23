# Poki mobile playtest of the Carnival, 2026-12-23 (build 23a)

Version `572e37d2-f2ce-41b4-9206-a958e725ac22` (`granny-spin-splash-poki-2026-12-23a.zip`), ten phone recordings (upright, about 310x640), started 07:08 GMT, all ten present at 07:30. Read from each recording's data file (`<id>.json`) and from 24 frames of each video tiled into one sheet. Playtests are for seeing where players struggle, not for numbers: times below are for orientation only.

Reading notes: a phone recording ends in still frames 1-2 s before `resize <w> 1` (the player leaving); that was not read as a freeze. No `console.error` appeared in any of the ten. Frame sheets show only 24 moments each, so a short event between samples can be missed.

## Per-player timeline

| # | id | Video | What happened |
|---|----|-------|---------------|
| 0 | 05dba11a | 156 s | Cream blank until about 2 s, empty garden until about 4.5 s, then the cold open (scarecrow villain, cage). Played well: pulls, chains (chain/3 at 19 s, chain/5 at 30 s), waves 1-5, a long idle stretch around 43 s and 68 s. Boss "Baron Crow-Bar" from 77 s: about 70 s of pulling with the boss health bar barely moving, hearts lost, custard knock-out about 148 s, free revive offered, left about 157 s. Never saw a cage break, padlock or win moment. |
| 1 | 4ed4e893 | 21 s | Sling visible from frame 0 (cached load). Two or three pulls in the first 8 s (one chain), then the sling sat untouched for about 10 s while creatures flew past, left about 19 s. |
| 2 | 2d420084 | 137 s | Cream and empty garden for the first 5 s, teaching idle at 16 s, first touch 18 s. Waves 1-5, then the boss from about 97 s: nearly 45 s of fighting with the boss health bar almost full; the green retry button showed at about 105 s and 118 s; from about 120 s the sling is idle; left. |
| 3 | 9993e8e4 | 15 s | Cold open at 3 s, two pulls (chain/3, chain/5) at 5-9 s, idle from 10 s, left about 13 s. A pale vertical blue strip crosses the whole screen in one frame at 9 s. |
| 4 | 889127ae | 11 s | Two or three pulls in 0-4 s, then no pull for 6 s, left. The same pale vertical strip appears at 4-5 s. |
| 5 | b35235c0 | 46 s | Blank 2 s, empty garden to 5 s. Many short pulls from 10 s to 23 s: bombs burst beside the launcher, nothing reached the creatures. First hits about 30 s, a pink ogre guitarist (a big one) at 33 s, a splat on it at 37 s, then idle from 41 s, left about 45 s. |
| 6 | 6c13c4e9 | 29 s | Shot at the scarecrow during the cold open at 1-2 s, then idle 5-12 s, pulls at 14-19 s and 22-24 s, left about 27 s. |
| 7 | 10e18cb5 | 38 s | Blank 2 s. A clean early pull at 2-6 s, shots 6-10 s and 14-26 s. From about 29 s a big pink guitarist sits in the wall in a gold glow and the sling is idle for the last 10 s; left. |
| 8 | 99a06c04 | 36 s | Blank 3 s, empty garden to 6 s, villain name plate "Baron Crow-Bar" at 7 s, then no pull until about 20 s (14 s idle). Pulling 20-36 s, a big one arrives, left. A device resize happened at 35 s (384x628). |
| 9 | 90273818 | 27 s | Pulled from 4 s but every release was a short flick: bombs landed in a cluster around the launcher and nothing was hit in 20 s. Left about 23 s with no splat. |

## Ranked problems (what players struggled with)

1. **Pull distance is not understood.** Players 5 and 9 (and much of 1, 3, 4, 6) flicked the sling a short way; bombs burst a few centimetres in front of Granny and hit nothing. The only cue is the sling itself, and I saw no teaching hand in any sampled frame. A player who never lands a splat leaves within 10-25 s (players 1, 3, 4, 6, 9).
2. **Long, mostly idle opening.** Blank cream for 2-3 s and then an empty garden with no launcher for another 2-3 s on cold loads (players 0, 2, 5, 7, 8), then the scarecrow cold open; player 8 waited 14 s with the launcher visible before the first pull. Players who are not told what to do after the cold open sit still (1, 3, 4, 7 all stop pulling after a few shots).
3. **The boss fight is a grind.** The two players who reached the boss (0, 2) spent 45-70 s on it with the boss health bar hardly moving, hearts draining and no sense of progress; both ended in a knock-out/retry card and left. Nobody reached a cage break, padlock, win moment or the next world, so those were not tested by this batch.
4. **Big ones (ogre guitarist, villain) stand untouched.** Players 5, 7 and 8 saw a gold-glowing big one in the wall and did not shoot it; it is not obvious it is the target that matters.
5. **Visual oddity.** A translucent pale vertical strip across the full screen in single frames at 9 s (player 3) and 4-5 s (player 4); cause unknown (possibly the first-wave sweep or a flash); worth looking at.
6. **Hearts and damage are only met in the boss fight.** Players 0 and 2 lost hearts to boss bombs; nothing in the early waves explains hearts, so a first-time player cannot tell what "damage" is until the boss.
7. **Cold-open villain** read as a threat only as set dressing: the scarecrow shows, a cage appears in the corner, then the villain retreats and the player is thrown into wave 1 with no instruction. Player 6 shot at him during the cold open; nobody else reacted.

## What worked

- Once a player lands a good pull the game reads immediately: chains and splats (players 0, 1, 3, 7) and the hit effects are clear on a phone.
- The sling, hands and launcher read well and the art looks right; the HUD (hearts, top-left padlock/cage) is legible at phone size.
- Waves 1-5 and the first big ones kept player 0 busy for about 75 s; player 2 for about 95 s.
- No error in any console, no stall in frame-rate lines (the two gaps on players 2 and 7 are a few seconds), the funnel events fire in order.

## Recommended fixes

1. Teach the pull: a painted hand that pulls and releases to a target on the first wave, and make a short flick visibly fizzle (a "pull further" cue) so a weak shot is obviously weak; consider a minimum useful range.
2. Shorten the opening: no blank cream (show the title or the launcher at once), put the launcher up before the scarecrow, and start wave 1 with something large and close.
3. Re-time the boss fight: its health must visibly fall in the first 10 s, make the damage per hit larger or the health smaller for newcomers, show a health bar with chunky ticks, and give a clear moment of success before the end.
4. Point at the big ones: a ring or arrow that marks a big one as the thing to hit.
5. Find the vertical strip artefact in the wave sweep or flash code.
6. Introduce hearts earlier (one early visible hit on Granny with a heart popping) so the boss's damage is already understood.
7. Re-run a phone playtest after 1-3; this batch never reached the win moment, cage or next world, so those still need to be seen.

## Confidence

High that players do not understand pull distance and that the boss fight is too long (several recordings agree). Medium on the cold-open and big-one readings (few frames sampled). Low on the vertical strip's cause. The win moment, padlocks and the next world were not seen at all.
