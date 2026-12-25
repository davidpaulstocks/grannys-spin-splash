# Playtest read, build 25d (2026-12-25, ten mobile recordings, 16:07-16:16 UTC)

Qualitative only. Read from each recording's data file (storage.googleapis.com/poki-playtest-recordings/<id>.json), game `measure` lines only. **No video frames were tiled this time**, so nothing here says whether the band strip, cage, shield or chest were understood; it is path data. `Last` = last data-file offset in seconds. No console error or loop guard line in any of the ten. `resize <w> 1` is the phone leave marker (4-5 s before the hidden event). `leave/<x>/start` is the game's own event naming what the player was in at the last moment. Compare with `PLAYTEST_2026-12-25_25c_read.md`.

| # | Id | Last | Places started (complete at) | Boss starts | Chest 1 | Hits on hearts | Left in (game's `leave` event) |
|---|---|---|---|---|---|---|---|
| 1 | b75bda50 | 251 s | Garden (33), Kitchen (93), Workshop (156), later x2 (227 / 230 started) | 18, 66, 128 | 26 s | 13 | wave (250 s, in a later place) |
| 2 | 47012a6f | 195 s | Garden (39), Kitchen (113), Workshop 114 | 19, 76, 143 | 32 s | 18 (a KO and a revive at 179-181 s) | boss (Workshop, 195 s) |
| 3 | 3b8c0f23 | 57 s | Garden | 36 | 45 s | 0 | boss (Garden, 57 s; resize 52 s) |
| 4 | 00a2454c | 23 s | Garden | 6 (waves cleared by 6 s) | 15 s | 0 | boss (22 s; resize 20 s) |
| 5 | 52817c30 | 47 s | Garden | 27 | 39 s | 1 | boss (47 s; resize 43 s) |
| 6 | 04503be7 | 16 s | Garden | none | no | 0 | between waves (16 s; resize 12 s) |
| 7 | da4012da | 14 s | Garden, wave 1 done 8 s | none | no | 0 | wave 2 (14 s; resize 10 s) |
| 8 | 30f0c08e | 15 s | Garden, wave 1 done 9 s | none | no | 0 | wave 2 (15 s; resize 10 s) |
| 9 | 72f458db | 37 s | Garden, waves 1-3 done by 26 s | 26 | no | 0 | boss (37 s; resize 32 s) |
| 10 | a383875a | 52 s | Garden, waves 1-3 done by 37 s | 38 | 44 s | 0 | boss (52 s; resize 47 s) |

Fit test (Player Fit Tests page, test started 15:21 UTC on build 25c, version 642d9e12): **still Running** when read (about 17:00 UTC); the list showed 500 gameplays and an average playtime of 1m 46s, with no pass/fail yet. Its chart's bars for 25c were not read (the page's compare selectors were not touched). Earlier averages on the page: 25b 1m 56s, 24c 1m 46s, 24b 1m 53s, 21b 1m 39s, 19m 53s, 18c 1m 10s.

## Five observations (confidence)

1. **Seven of ten leave in the Garden's first minute, five of those within about 17 s of the start or during/after the boss's first appearance; the pattern is the same as 25c's early cluster.** Three leave at waves 1-2 (14-16 s: #6, #7, #8), five at the Garden boss (#3, #4, #5, #9, #10). (Medium; ten players, path data only.)
2. **The Garden boss is now the single biggest leaving point.** Five of ten have `leave/boss` as their last event in the Garden, most 5-20 s after the boss started or just after the chest; in 25c the same pattern showed only for #3-#5 and #7. Nobody in these five took a heart hit (0-1 hits), so they were not failing; this reads as drifting away at the boss, not being stuck. (Medium; cause inferred from last event, no frames read.)
3. **Two players get through the whole first three places and reach the 4th-5th (#1 to 251 s, #2 to 195 s), losing hearts repeatedly (13 and 18 hits) and carrying on, including a KO and a revive (#2).** Jeopardy is not what ejects them; both leave mid-wave or mid-boss in a later place. (Medium-high.)
4. **The first-place path is fast for those who stay**: boss start 18-38 s, chest 15-45 s, place complete 33-39 s for the two who finished it, with the Kitchen starting 4 s later. Only 2 of 10 finished the Garden in 25d against 6 of 10 in 25c, so the hand-over after the Garden is untested by most of this batch. (Medium; the 25c comparison is of two different ten-player draws, so not a trend.)
5. **#4 had cleared all three waves by 6 s and met the boss almost at once (and chest at 15 s), then left at 22 s**; waves are very quick for some players, so the boss can arrive before they feel anything build. Not enough to say more. (Low.)

Not checked: video frames (strip, cage/padlock, shield, chest understanding), audio (recordings are silent), and the fit test's final verdict or bars.
