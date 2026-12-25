# Playtest read, build 25c (2026-12-25, ten recordings, 15:40-15:56 UTC)

Qualitative only: ten players, read for where and why they leave, not for numbers. All ten are phones (portrait video 310-352 px wide); all started in the Garden. Source: each recording's data file (storage.googleapis.com/poki-playtest-recordings/<id>.json) and, for the three earliest leavers, tiled video frames. "Last" is the last data-file offset in seconds (the list page's duration is a little different for two rows). No console error or loop guard line in any of the ten. Phone leave marker: `PLAYTEST: resize <w> 1` 4-5 s before the hidden event.

| # | Id | Page dur | Last | Places started / completed | Chest 1 | Boss | Hits on hearts | Left at (last event) |
|---|---|---|---|---|---|---|---|---|
| 1 | 86c139a3 | 6:26 | 386 s | Garden, Kitchen, Workshop, later x3 (5 complete) | 40 s | Garden 28 s, Kitchen 76 s, Workshop 144 s | 6 boss hits, hearts lost and regained | 367 s, heart got, in a later place (level 9) |
| 2 | 95ff0a05 | 4:22 | 288 s | Garden, Kitchen, Workshop, later (3 complete) | yes (prize 3 by 281 s) | Workshop boss done 285 s | 17 | 288 s, just into a later place |
| 3 | 3ebffcca | 4:44 | 285 s | 4 complete | yes | boss | 5 | 285 s, "leave/boss" mid boss; resize at 281 s |
| 4 | 73d7d90f | 3:17 | 200 s | Garden, Kitchen, Workshop, later (3 complete) | 39 s | Garden 29 s, Kitchen 68 s, Workshop 117 s | none | 200 s, mid boss in a later place; resize 196 s |
| 5 | dfa784d9 | 1:30 | 90 s | Garden done 47 s, Kitchen started 48 s | 39 s | Garden 24 s, Kitchen 78 s | none | 90 s mid Kitchen boss; resize 85 s |
| 6 | de2b7f4a | 0:42 | 42 s | Garden done 33 s, Kitchen started 36 s | 27 s | Garden 18 s | none | 42 s, 5 s into Kitchen (resize 37 s) |
| 7 | 11f9c5d1 | 0:31 | 36 s | Garden only | not reached | boss 20 s | none | 36 s, mid Garden boss (resize 31-32 s; page was resized at 31 s) |
| 8 | 302033e5 | 0:09 | 9 s | Garden wave 1 | no | no | none | 9 s, wave 1; resize 4 s |
| 9 | 4f1685e5 | 0:22 | 22 s | Garden wave 3 started 21 s | no | no | none | 22 s, start of wave 3 (no resize marker) |
| 10 | 3a975522 | 0:22 | 23 s | Garden wave 3 started 14 s | no | no | none | 23 s, wave 3; resize 21 s |

First throw is not an event; in the frames all three early leavers threw from the first second. Level-ups (`lvl/N`): players 1, 4 reached level 3 at 56-64 s and 6 at 149-202 s; player 5 level 3 at 23 s; players 9 and 10 level 2 by about 8 s (seen on screen). Nobody was shown "almost", fail or snatch events as measure lines in these ten (the villain's snatch is the opening scene).

## What the three earliest leavers saw (tiled frames)

- **#8 (9 s):** the opening shot: scarecrow villain with the caged frog, band-strip hand pointing, "FREE THE BAND!" text. They pulled the sling for the first few seconds, then by about 4 s the video collapses to a stretched frame (page resized to 1 px high): they left (switched tab/app or closed) during the first wave, with almost nothing resolved. No evidence they understood the cage; one shot is visible.
- **#9 (22 s):** a clear active player: aimed the sling repeatedly, killed wave 1 (8.5 s: gold ring and "level up" burst, coin figure jumps to about 1,700), got candy and balloon pickups, wave 2 and the start of wave 3 with a gnome and creatures. Left mid-wave 3 with three hearts full and no trouble. They were playing fine; nothing visibly blocked them. They never saw the boss.
- **#10 (23 s):** the same pattern: scarecrow snatch, pointing hand, "FREE THE BAND!", a +1,978 coin pop at 8.6 s, a sling-aim ring, a water-drop pickup and fast arrow chevrons (a swooper) at 16 s, left at 21 s mid-wave 3 (frame collapses). Hearts full.

In all three the cage and the pointing hand were on screen from the first second, and none shows shield, chest or the strip being used before leaving (they left before the boss).

## Five observations (confidence in brackets)

1. **Two thirds of the batch plays properly and keeps going; the leavers are an early cluster, not a middle one.** Five of ten stay 1.5 to 6.5 minutes and reach the Kitchen and Workshop; the other five leave in the Garden's first minute, three of them during waves 1 to 3 of the first place. (Medium-high; ten players, qualitative.)
2. **The early leavers were not stuck or failing.** Hearts were full, coins and level-ups were arriving and waves were being cleared (#9, #10). Per Poki's own reading, that is drifting away rather than stuck: the wave 1-3 stretch before the boss gives no new thing between about 8 s and 20 s. (Medium.)
3. **One player (#8) never got past the first wave.** Gone at 4 s, with the page collapsing. Likely an immediate bounce or an interruption, not a design signal. (Medium-low.)
4. **The long sessions end mid-boss or at a new place, not at an ending card.** #3, #4, #5 and #7 all leave during a boss fight (Garden or Kitchen or a later place) and #2 and #1 just after a place starts. Bosses are the stretch to read: #1 and #3 lost and regained hearts repeatedly (6 and 5 boss hits; #2 17 hits across the run) yet carried on, so jeopardy itself is not what ejects them. (Medium-low; the cause of leaving is inferred from the last event.)
5. **The first place is quick and clean for those who finish it** (Garden boss done in 33 to 47 s, chest around 27 to 40 s, "place complete" 33 to 47 s) and four of the six who finished it went straight into the Kitchen, so the Garden hand-over is working; #6 left 5 s into the Kitchen at 42 s, the one early loss after a win. (Medium.)

Not checked: shield behaviour, whether the chest and strip were understood (no frames of the long sessions were read, only the three shortest), and audio (recordings are silent).
