# Playtest 15a (mixed devices), 2026-12-15, read from the data files

Ten recordings on build 15a (14d plus lazy-loaded granny poses). Frames were not watched for this batch; paths come from each recording's console log.

| Player | Length | Path |
|---|---|---|
| 88e3 | 67 s | Won the Garden (24 s), map, **bought the first blaster** (38 s), Kitchen acts 1 and 2, met Sir Blowdry (61 s), left |
| b3fb | 65 s | Won the Garden, bought the first blaster, **won the Kitchen in 62 s** (soaked Sir Blowdry in 4 s) |
| ccda (phone, 384x654) | 52 s | Won the Garden, bought a blaster, started the Kitchen, left |
| 23a5 | 61 s | Won the Garden in 21 s, bought a blaster, back on the map, left at 31 s of map time |
| 7cf5 | 47 s | Won the Garden (30 s), on the map at 36 s, left **without buying** |
| d502 | 30 s | Won the Garden (22 s), map at 27 s, left without buying |
| ee5a | 45 s | Slow first act (34 s for act 1), left 1 s after finishing it |
| ca39 (phone, 344 wide) | 14 s | Fired once, left in act 1 |
| ec8d | 11 s | Fired, left in act 1 |
| 82fd | 1 s | Left on load |

## What stands out
- Seven of ten won the Garden's three acts (4 to 15 s each), so the trigger-only water is learned. No `[loop guard]` error.
- **Four bought their first blaster on the map** (the popup works), and three of those went on to start the Kitchen; one won it.
- Players leave in three places: the first seconds (3 of 10: a phone at 14 s, a desktop at 11 s, one at 1 s), the map before play is pressed (2 of 10, no purchase made) and in the Kitchen's second act or at Sir Blowdry.
- The phones that left early (344 and 384 px wide) are small frames; both left within 14 to 52 s.
- Not yet learned: why the two map leavers did not buy (they may have had too few coins) and what the first-seconds leavers saw. Worth watching those four recordings (7cf5, d502, ec8d, ca39) when frame reading is cheap.
