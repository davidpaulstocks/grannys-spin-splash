# Read of build 25f (version a7881193), 2026-12-26

Sources: Player Fit Tests page, Game Events (version filter 25f), the ten mobile playtest recordings (23:31-23:35 GMT 25 Dec) read from their data files, and tiled frames for 6 of the 10 (recordings 2, 3, 6, 8, 9 and 1 only from data). Qualitative for the playtest; the fit test is the number.

## A. Player Fit Test (completed, 500 plays, started 23:26)
- Average playtime **2m 03s** (25c 1m 46s, 25b 1m 56s). The page's Pass/Fail column was empty.
- Bars (read from the SVG, heights sum to 500 for both): 25f under 1m 218, 1-2m 134, 2-3m 49, 3-4m 31, 4-5m 22, over 5m 46. 25c: 243, 127, 50, 23, 24, 33.
- **Share at 3 minutes or more: 99/500 = 19.8%** (25c 80/500 = 16.0%). Bar is 25%: still a fail, but the best average and best share so far; fewer leave in the first minute (218 against 243), more stay past 5 minutes (46 against 33).

Game Events, 25f only (613 plays; share of plays that started each; "left" is Poki's own column):
- loading finished 96%; carnival run 94% (576); Garden place 93% (570); wave-1 started 92% (562), completed 79%; chain/3 82%; chain/5 75%; wave-2 72% (443), done 83%; wave-3 60% (367), done 90%; **boss-1 started 54% (330), completed only 73%, 5.2% left**; chest 1 43% (263); **Kitchen started 38% (234)**, wave-2 35% with 9% leaving there; Kitchen boss 27% (164), done 80%; chest 2 23%; **Workshop 21% (129)**, Workshop boss 17% (102), done 85%; later places 14% (86, 16% left); Garden done 42% of plays (that is, about 56% of those who start the Garden finish it? Poki shows "completed 42%" of the place/garden event).
- Alive-timer events: 15 s 71%, 30 s 57%, 45 s 47%, 60 s 38%, 90 s 28%, 120 s 21%, 180 s 15%, 240 s 10%, 300 s 7%. Of those who reach each point, 6-9% leave in the next stretch at 15 s, 60 s and 300 s.
- `jeo/low` 97 plays, `jeo/gentle` 51 (8%), `heart/got` 148, `heart/missed` 111, `rush/hit` 117, `pick/tap` 127 (21%), `leave/boss` 19 (74% of those that reached it left there), `leave/wave` 23 (57%). `world/2` 228, `world/3` 124, `world/4` 84. KO/revive and the shooters have no event; the wall bounce is not tracked.
- Against 25c: the data was not filtered for it in this read, so no per-step comparison beyond the playtime chart. The headline shape matches earlier reads: about 1 in 5 reach the Garden boss's end of the funnel's early stages; the Kitchen is reached by 38%, the Workshop by 21%.

## B. Playtest of ten (mobile, all portrait 310-316 x 640)
No console error, loop-guard line or freeze in any of the ten (error scan across all data files: 0). `leave/<x>` is the game's own last-event name. Times are data-file offsets (the video starts about 5-8 s after the file's offset 0 on some recordings, so frames and data differ by that much).

| # | Id | Length | Path | Left in |
|---|---|---|---|---|
| 1 | 2030c36c | 190 s | Garden won at 49 s (boss start 25, chest 41), Kitchen won at 117 s (boss 91-117), Workshop started 119, boss 155, won 182, a later place at 185 | a later place, 5 s after arriving (`leave/open`) |
| 2 | 055296b7 | 22 s | wave 1 only | wave 1, at 22 s |
| 3 | f16a407b | 27 s | wave 1, chain 8 at 6 s, ended on a FREE FERN win animation in the frames | game's `leave/lent` at 27 s |
| 4 | d94edfbc | 31 s | waves 1-2 done (10, 24 s), wave 3 started 24 s | wave 3, 31 s |
| 5 | ee04ba32 | 61 s | Garden won at 51 s (boss at 31, a `exit/intent` at 42 s), Kitchen started 52 | between waves in the Kitchen at 61 s |
| 6 | 8128bdaf | 7 s | wave 1 | wave 1 at 7 s |
| 7 | f903ea9e | 8 s | wave 1 (first touch, nothing else) | wave 1 at 8 s |
| 8 | 8d8dad19 | 33 s | waves 1-3 done by 25 s, boss started 25 | boss at 33 s |
| 9 | 47432b97 | 103 s | waves done by 40 s, boss started 40, the boss never completed | boss, left at 94-103 s |
| 10 | d4f4c0b3 | 154 s | Garden won at 60 s, Kitchen won at 108 s, Workshop started 111 | a wave in the Workshop at 154 s |

Counts: 3 of 10 stayed over 100 s (190, 154, 103); three won the Garden (1, 5, 10) and two of those also won the Kitchen; four left in the first 22-33 s (2, 3, 6, 7 plus 4) and one at the Garden boss at 33 s (8).

### What frames show
- **Recording 2 (22 s) is the strange one**: from about 2 s the screen is a "FRIENDS 0/25" grid of caged singers (the band overview), with three empty rings at the top, and the player throws bombs at the grid for the next 20 s with nothing happening. This looks like a band/collection overlay (or the world-card screen) covering the play area with no obvious way out; the player never got to wave 1 beyond its first seconds. Worth checking what opens it and whether its close control is visible.
- **Recording 3 (27 s)** played actively (tapping, a x3 chain at 9 s, grey bats and a wave-clear), then the "FREE FERN!" win animation ran for about 8 s (frames at 14-20 s show the camera zoomed close on the fence with the caption); the player left during it, before any next screen. That is the win moment lasting long enough to lose someone.
- **Recording 6 (7 s)**: active from the first frame, several launches, a x2 chain at 1 s; then the camera zooms into the fence and the data shows leave at 7 s. Left within seconds in the middle of play; no sign of confusion in the frames, so likely just a bounce.
- **Recording 8 (33 s)**: played waves 1-3 well, x3 chain, a FREE FERN caption at about 12 s (a wave clear banner), the boss scarecrow arrived at 27 s and the camera zoomed to the fence at 30 s; left at 33 s at the boss's entrance.
- **Recording 9 (103 s)**: fought the pumpkin scarecrow boss from 46 s to 91 s with the red health bar falling from full to about a third, three hearts intact; at 91 s a white burst, then at 96 s the page shows "Game tab in background". So the player was engaged and was winning slowly, then switched tab. The boss fight took about 45 s without a kill.
- Recording 1 played the longest, three places and over three minutes, hearts lost 2-3 times (`heart/got`, `jeo/hit`); at 185 s arrived at a later place and left 5 s in.

### Questions from the brief
- **Charge blast (hold):** there is no event for it and no frame shows a held charge being understood; the pull-back sling is visible in every frame (the player is pulling and releasing), but I cannot say anyone used a hold-to-charge blast. Needs an event (`charge/hold`) to measure.
- **Hit by shooters:** `jeo/hit` appears at waves in recordings 1 (19, 75, 141 s) and 9 (29 s) and at the boss (168, 93 s); hearts are lost (`heart/got` is the win of a heart back; `jeo/low` once in recording 1) but nobody left because of it.
- **Noticing the villain at the start:** frames show the villain and caged singer top-left from 0 s; recordings 2, 6 and 7 left before anything else happened, so the start did not hold them either way. Nothing in the frames shows any player reacting to the villain.
- **Errors/freezes:** none.

## Reading
1. The first 8-30 s still lose four of ten (2, 3, 6, 7, with 4 at 31 s), but in two of them (3, 6) the player was engaged and acting right up to the end, so the cause is not confusion; recording 2 is a likely bug or a blocking overlay.
2. The Garden boss to the first win is the next loss: 8 left at its entrance, 9 sat on it 45 s without a kill. Poki's funnel agrees: only 73% of boss starts complete.
3. Players who pass the Garden mostly go on (Kitchen reached by 38% of fit-test plays, up from 14% on the early Dry Spell builds): the early-to-mid game is carrying people; the problem is the first half-minute and the boss.
4. Fit test is a fail on the share (19.8% against 25%) but the best of all builds: average 2m03s, over-5m group 46.

Not read: audio, desktop, the full 25c funnel comparison, 25f's other playtest rows beyond the ten.
