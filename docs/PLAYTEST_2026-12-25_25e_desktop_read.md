# Playtest read, build 25e, desktop (2026-12-25, ten recordings, 18:12-18:26 UTC)

Qualitative only. Read from each recording's data file (game `measure` lines) plus tiled video frames for the four earliest leavers and the longest session. Compare with `PLAYTEST_2026-12-25_25d_read.md` (mobile, 25d). Only ten desktop recordings arrived (viewports 834x470 or 1030x578); `Last` is the last data-file offset in seconds. No console error or loop-guard line in any. Every recording ends with `leave/<x>/start` then `visibility change hidden` (the player closed or switched away).

| # | Id | Last | Garden path (starts, s) | Boss | Chest | Left in |
|---|---|---|---|---|---|---|
| 1 | bc8ec58b | 45 s | waves 1-3 done by 17; boss 17; padlock/cage finale, boss won 41 | yes (won) | 34 s, Bubble Blitz handed over | Garden complete, Kitchen start 45 s, left on the map (`leave/open`) |
| 2 | 4c3ec730 | 39 s | wave 1 at 1, wave 3 done 21, boss 21 | yes, won ~32 | 35 s, Bubble Blitz | boss area after chest (`leave/boss`, 39 s) |
| 3 | d4a0ad3b | 25 s | wave 3 done 20, boss 20 | yes | no | boss (25 s) |
| 4 | 6dd0b608 | 24 s | wave 3 at 19 | no | no | wave (tab hidden at 9 s, returned 9 s, hidden 24 s) |
| 5 | 0ca67463 | 20 s | wave 2 at 6 | no | no | wave 2 (20 s) |
| 6 | e1e6230c | 14 s | wave 2 at 6 | no | no | wave (14 s) |
| 7 | e8c4c147 | 7 s | wave 2 at 4 | no | no | wave 2 (7 s) |
| 8 | 47178c16 | 6 s | wave 2 at 4 | no | no | wave 2 (6 s) |
| 9 | 5b5a7f4a | 5 s | wave 2 at 3 | no | no | wave 2 (5 s) |
| 10 | 8c89dfad | 5 s | wave 1 at 3 | no | no | wave 1 (5 s) |

Fit test (25c, version 642d9e12, started 15:21 UTC): **Completed**, 500 plays, average **1m 46s**. The page showed no pass/fail text for it. Chart bars (heights proportional to plays, six buckets summing to 577 units; 500 plays = scale 0.867): 25c: 0-1m about 243, 1-2m about 127, 2-3m about 50, 3-4m about 23, 4-5m about 24, 5m+ about 33, so **about 16% at 3 minutes or more** (bar is 25%: fails). For reference 25b (same chart, first bars): 0-1m about 213, 1-2m 142, 2-3m 54, 3-4m 27, 4-5m 18, 5m+ 46, about **18%** at 3+ minutes (average 1m 56s).

## Frame reads
- **#10 (5 s) and #9 (5 s):** the recording opens inside Garden wave 1 with the Baron Crow-Bar and the cage on screen; "FREE THE BAND!" banner with the pointing hand and the band strip (grey creature row bottom right) visible; #9 is already hitting things (WOW! stickers, balloons) and still leaves at 5 s mid-wave. #10's last frames are a held "FREE THE BAND!" with a crowd of grey figures and little else happening.
- **#8 (6 s) and #7 (7 s):** wave 2 is in full swing: water drops (+29% / +30% / +15% boosts), COOL stickers, red balloons and hearts at three out of three; the player is actively playing and leaves anyway, mid-action.
- **#1 (45 s, longest):** boss fight with the health bar draining, WOW! and SUPER! stickers, boss falls (coins spill), Bubble Blitz celebration over rays at 36 s, **the cage finale then works as intended**: bright cage, padlock ring with the pointing hand at 37.7-39.4 s (the hand visibly targets the lock), singer "Frogzilla Fern" card with rays at 41 s, then the map card ("1/25" band counter) at 44.5 s, where the recording ends as the Kitchen starts.

## Five key observations (qualitative)
1. **Nine of ten leave inside the Garden's first 25 s, five of those at 5-7 s while actively hitting things.** Nothing frames them as stuck (no heart losses at all, stickers and boosts firing); it reads as arriving, being shown a lot, and drifting off almost at once. The 25d (mobile) batch showed the same early cluster at 14-16 s. (Medium-high; path data plus frames.)
2. **Only one of ten reached the cage finale and it worked well:** bright cage, locked padlock ring, pointing hand and the freed-singer card all read clearly, and the chest and Bubble Blitz celebration came first; the player was still there as the Kitchen began. But one case only, so nothing here says whether the auto-throw (3 s) was needed. (Medium on "works", low on "understood".)
3. **The new band strip (bottom right figures) and the padlock smash are visible in every frame sheet**, and "FREE THE BAND!" with the pointing hand is on screen in the first seconds of the shortest recordings; none of the four earliest leavers got near a padlock smash, shield or Encore, so those could not be judged. (Medium; 4 of 4 saw the banner, 0 of 4 reached the later features.)
4. **Two players reached the boss and left at it** (#2 right after the chest at 36-39 s, #3 at 25 s into the boss), the same boss-area leaving seen in 25d; #2 even took the blaster handover and left 3 s later. (Medium.)
5. **Durations are shorter than 25d's** (median about 20 s against about 50 s on mobile): desktop players in this draw gave the game less time, and the Fit Test's 16% at 3+ minutes (25c) is consistent with a big early loss rather than a late one. The ten recordings are short and from different draws, so this is not a trend. (Low.)

Not checked: audio (recordings are silent), Encore, shield and the Kitchen onward (nobody got there), and the 'lend' / 'band' events (none appeared in any log).
