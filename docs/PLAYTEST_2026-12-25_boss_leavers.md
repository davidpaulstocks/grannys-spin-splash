# Playtest 25d: the five players tagged "left at the boss" (read 2026-12-25)

Method: each recording's last 25 s was tiled into one 20-frame sheet (150 px frames) from `storage.googleapis.com/poki-playtest-recordings/<id>.webm`, and its console log (`<id>.json`) was read around the boss. All five are upright phone recordings of the Garden.

**Main finding: the "leave, boss" tag misleads.** It is the label for the scene the player was in when they left. In all five, the boss (Baron Crow-Bar) was actually beaten, in about 5 to 10 s, by the **lent winged launcher** (log `lend 1 start`, then `lend 1 complete`). Chest, prize reveal and the cage finale then followed. Nobody left because the boss was too hard. Four left 5 to 10 s after the chest and prize, in the cage finale or on the map; the fifth left during the boss's own entrance.

| Player | Log timeline (s) | What the last frames show |
|---|---|---|
| 3b8c0f23 | boss 36, lend 38-42, chest 45-46, still-boss 50, left 57 | Boss dead, chest, prize flash. Screen goes dark: the caged singer glows gold with the sling hanging empty (pink "ready" launcher with red cross marks) and a pointing hand above it. |
| 52817c30 | boss 27, lend 29-36, chest 39-42, left 47 | Boss beaten; chest opens and "Bubble Blitz" prize reveal with rays over the chest; left about 5 s after chest complete, still on the reveal or the transition after it. |
| 72f458db | boss 26, lend 28, still-boss 29, left 37 | Recording ends as the boss arrives: orange entrance flash, winged launcher in Granny's hands, boss at the top with crows. Earlier it had a cluttered wave 3 (gnome, balloons, coins, "+1,378"). |
| a383875a | boss 38, lend 39-41, chest 44-46, left 52 | Opened the 0/25 band grid for 8 s (log 24 to 32) before play. At the end the boss is dead, the chest sits on the wall with rays and Granny's hands are faded. |
| 00a2454c | boss 6 (waves done by 6 s), lend 8-12, chest 15-16, left 23 | Fastest run: waves cleared in 6 s, boss dead by 15 s. Recording cuts off about the chest. |

**Per player**

**3b8c0f23.** Played wave 3 well and had the boss fall in about 6 s. The winged launcher flashed and went off by itself, and the player was mostly a spectator. After the chest the screen went dark and showed the cage with a hand pointing up, and nothing happened for about 5 s (`still boss`) before they left. They most likely did not know the cage was theirs to hit, or the dark screen read as "the game is over".

**52817c30.** Active throughout: hearts at 2 of 3, took a heart in wave 3, and chased coin balloons. The boss fell to the lent launcher. The last 5 s are the chest and the "Bubble Blitz" prize reveal, a big reward that bursts open, then the player left. This is a good moment to leave on: a win, a prize, and no pull to continue.

**72f458db.** The weakest play: a gnome and balloon clutter in wave 3. The boss entrance (orange flash, winged launcher, name plate) ends the recording. It is not clear they ever saw how to hurt the boss, as the log shows only `still boss`. The 10 s log gap suggests the player stopped doing anything while the lent launcher worked.

**a383875a.** Lost 8 s on the 0/25 band-grid screen before gig play (a menu or pause detour), then played waves 1 to 3 normally. The boss dropped in about 3 s to the lent launcher. They saw the chest and left about 6 s later at the cage or transition.

**00a2454c.** Speed-ran waves in 6 s, then watched the boss go. The log gives about 7 s from chest to leaving, and the video shows only a chest on the wall as the cut. Total session 23 s, the shortest of the five.

## Synthesis: probable causes

1. **The boss is a passive spectacle, so the win does not feel earned, and the end of the loop is a cliff (confidence: high for the pattern, medium for the cause).** The lent winged launcher kills the boss in 3 to 10 s with almost no input. There is a win, a chest, a prize, and then a dark cage screen with nothing obviously for the player to do. Four of five left within about 5 to 10 s of the chest. The tag "boss" in the funnel actually means "post-boss".
2. **The cage finale after the chest is unclear (confidence: medium).** In 3b8c0f23 the screen goes dark, the sling is shown crossed out or inactive, the gold-glowing cage sits at the top and a small pointing hand is the only cue. Nobody in the set threw at it in the final seconds.
3. **Reward-and-done moments and chaotic waves (confidence: medium to low).** The Bubble Blitz prize reveal is a natural stopping point. Wave 3 is visually busy (gnome, balloons, coins, thieves), and one player (72f458db) never visibly engaged with the boss.

## Three cheap fixes

1. **Make the boss need the player's own throws.** Let the lent launcher do about half the damage and be fired by the player (a single big "FIRE!" prompt), or end the lend after one volley. Keep the lent launcher as a theatrical power-up, not an auto-kill.
2. **Keep the screen bright and give the cage one clear, loud instruction.** After the chest, do not cut to dark: keep the Garden visible, restore the working sling, and have the cage swell and shake with an arrow and a pulsing "FREE HER!" label. Auto-complete it after about 3 s if there is no input, so a player is never left staring at a still screen (`still boss` 5 s+).
3. **Hand the prize straight on to the next goal.** After the Bubble Blitz or chest reveal, run into the next world's cage or the next launcher at once, with the new launcher's first shot offered as the next action. Relabel the funnel event so `leave/boss` splits into `boss`, `chest`, `prize` and `cage` states, because the current tag hides where players actually leave.

Notes: the recording video can end 0 to 10 s before the log's last event, so the final frames of some players (72f458db, 00a2454c) are missing. Nothing on Poki was changed.
