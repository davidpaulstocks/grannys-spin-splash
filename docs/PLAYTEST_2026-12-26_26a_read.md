# Read of build 26a (version 79d2a8c6), 2026-12-26

Sources: Player Fit Tests page, Game Events (version filter 26a only), the eleven mobile playtest recordings (08:42-08:52 GMT) read from their data files, and tiled frames for 2 of them (7819d6d6 and 4f840341). Playtest is qualitative; the fit test is the number. All recordings are portrait phones (308-316 x 640). Incomplete: audio not read; frames read for only 2 of 11; features such as shooters, wall bounce, golden creature, mystery present, medal, conga line, rainbow rain, Encore friends and the 'LAST ONES' entrance have no events, so their use is not established (see B).

## A. Player Fit Test (completed, 500 plays, started 08:44)
- Average playtime **2m 01s** (25f 2m 03s, 25c 1m 46s). Pass/Fail column empty.
- Bars (heights in the SVG, 1.25 px a play, sum 500): under 1m 230, 1-2m 125, 2-3m 59, 3-4m 28, 4-5m 17, over 5m 41. (25f: 218, 134, 49, 31, 22, 46; 25c: 243, 127, 50, 23, 24, 33.)
- **Share at 3 min or more: 86/500 = 17.2%** (25f 19.8%, 25c 16.0%; bar 25%). Fail. Statistically level with 25f; a touch more left in the first minute (230 v 218).

Game Events, 26a only (672 plays on the loading event; share of plays that started each; left = Poki column):
- loading 94%; carnival run 93%; Garden 91%; wave-1 started 90%, completed 80%; chain/3 84%, chain/5 77%, chain/8 49% (9.8% left there); wave-2 72% (completed 82%); wave-3 60% (85%); **boss-1 started 51% (341), completed 81%** (25f: 54%, 73%), 4.4% left; chest 1 43% (287); **charge/hold 42% (283 of 672)**; still/boss 41%; **Kitchen started 39% (261), completed 54%**; kitchen wave-2 36% (11% leave there); Kitchen boss 25% (169), done 83%; chest 2 22%; Workshop 21% (143, done 57%); Workshop boss 15% (104), done 79%; later places 13% (86, done 66%, 21% left); world/2 38%, world/3 21%; `heart/got` 147, `heart/missed` 84, `rush/hit` 117, `jeo/low` 84, `jeo/gentle` 43 (6.4%), `pick/tap` 143 (21%), `pick/auto` 16, `exit/intent` 169 (25%, 86% completed), `leave/wave` 39 (64% of those that reached it left), `leave/boss` 16 (63%).
- Alive timer (share of plays): 15 s 72, 30 s 58, 45 s 47, 60 s 39, 90 s 27, 120 s 19, 150 s 15, 180 s 12, 240 s 8.3, 300 s 6.3, 480 s 2.2. Against 25f (71, 57, 38, 21, 15, 7 at 15/30/60/120/180/300): the same to 60 s, slightly worse after 2 min (19 v 21, 12 v 15). Alive/15 loses 6.2% in the next stretch, alive/60 3.8%.
- New events: **charge/hold fired in 42% of plays**, so the hold-to-charge blast is being found (whether it is understood is not shown). Boss completion rose 73 to 81%, the one clear improvement.

## B. Playtest of ten (eleven recordings read)
No console error, no loop-guard line, no freeze in any (data files scanned). Times are offsets from the first `carnival/run/start`. Frames show "Game tab in background" overlays where the player switched away.

| # | Id | Length | Path | Left in |
|---|---|---|---|---|
| 1 | a21ee91a | 199 s | Garden won 55 s, Kitchen won 104 s, Workshop won 191 s, a later place at 194; hold-charge used at 14 s; `jeo/low` 68 s, `jeo/gentle` 166 s | a later place, 5 s after arriving |
| 2 | b831f86a | 92 s | Garden won 60 s, Kitchen from 63 s; hold at 68 s; wave 2 at 78 | Kitchen wave (leave/lent at 91 s) |
| 3 | 3abfcb01 | 114 s | Garden won 70 s, Kitchen waves, hold at 82 s, hit twice | Kitchen wave (114 s) |
| 4 | 750b738b | 118 s | Garden won 79 s, Kitchen boss from 101 s | Kitchen boss (118 s) |
| 5 | 7819d6d6 | 107 s | waves done by 30 s, Garden boss from 30 s; never completed | Garden boss (frames: tab in background from about 34 s, boss near full health) |
| 6 | e114892e | 11 s | wave 1, chain 8 at 2 s | leave/lent at 11 s |
| 7 | 6fc75d7f | 10 s | wave 1, chain 8 at 5 s | wave 1 at 10 s |
| 8 | fca3a417 | 13 s | wave 1, chain 8 at 7 s | leave/lent at 13 s |
| 9 | eb8a88cc | 50 s | wave 2 at 14 s, hold at 15 s, boss from 31 s | boss/wave 3 replay at 49-50 s |
| 10 | 915c5b0c | 56 s | hold at 12 s, boss from 48 s | at the boss entrance (52 s) |
| 11 | 4f840341 | 41 s | hold at 13, boss from 34 s | at the boss entrance (41 s) |

- Lengths: 3 over 100 s (199, 118, 114 plus 107 and 92 close), four under 15 s or so (6, 7, 8 around 10-13 s), one lost at a Kitchen wave twice. Three won the Garden at 55-79 s (about 60-70 s in, later than 25f's 49-60 s), two also the Kitchen, one the Workshop.
- **Where they left: the boss entrance is the loss.** Five of eleven left within seconds of a Garden or Kitchen boss starting (4, 5, 9, 10, 11). Frames of #11: at 39-43 s the boss arrives with an orange edge pulse, the score HUD disappears and the player's sling sits idle until they leave; #5's frames show the player in the background tab with the boss barely hurt. Three more left in the first 13 s of wave 1 while actively chaining (6, 7, 8): the same bounce seen in 25f, not a confusion.
- Feature use, from events only (frames not read for these): hold-to-charge was used in 8 of 11 recordings (all but 6, 7, 8, which left before), so it is discovered. Chains of 8 in 8 of 11. Hearts lost and regained in #1, #2, #3 (`jeo/hit`). Golden creature, shooters' wall bounce, the mystery present, the medal, conga line, rainbow rain, the Encore friends and 'LAST ONES' have no events here, so nothing can be said; none shows in the two frame sets read. Nobody tapped the wrong thing visibly; no hesitation was seen in the frames read.
- Not seen: any player reacting to the villain at the start (all recordings are first touches within 2-4 s).

## Reading
1. 26a is flat against 25f on the fit test (17.2% v 19.8% at 3+; avg 2m01 v 2m03): within noise. The 5%-point gap to 25% persists.
2. One real gain: boss completion 81% (was 73%) and charge/hold taken by 42%.
3. The boss entrance, not the boss fight, is the exit: the HUD vanishes and the player has nothing to shoot for several seconds; five of eleven left there, and #5 switched tabs. 64% of those who reached a wave's leave event and 63% at the boss left.
4. The first 13 s still lose a quarter of recordings (6, 7, 8), engaged and chaining until the end.
5. The Workshop/later places hold people (Workshop done 57%, later 66%) but only 13-21% of plays get there.
