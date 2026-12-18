# What actually happens in the playtest videos (build 15c, watched 2026-12-18)

Method: for each recording, 12 frames tiled into one picture (Poki's recording video at storage.googleapis.com/poki-playtest-recordings/<id>.webm), read next to its data file. Seven recordings watched closely: desktop e7af (55 s), 86ad (82 s), f6bb (74 s), b62d (133 s); phone 5066 (36 s), ffcc (25 s), f210 (49 s), 8dd6 (99 s), dff5 (253 s). All 15c.

## What happens, recording by recording
- **e7af / 86ad (desktop, never scored).** The Garden show runs for the whole visit, the coin counter stays 0, the stars stay empty, the instruments stay pale sketches. The painted hand hops between instruments (and to the FIRE button). The water bar, which is the show's clock, drains to red. The player never presses. Cause: water flows only on the trigger since 14 Dec; moving the mouse, which is all a newcomer does, produces nothing.
- **ffcc (phone, 25 s).** Plays correctly with the thumb stick: first water at 4 s, first coin at 13-19 s, an instrument glowing gold at 19 s; leaves at 25 s, right before the first star.
- **f210 (phone, 49 s).** An 8 s start gate (a green PLAY pill with a speaker icon sits over the instruments for the first 4+ s), first aim at 8 s, first coin at 16 s, then **20 s spent on one instrument** (the star only moves when more of the band plays), first star at 30 s, second act at 40 s, gone at 48 s. The first minute is dominated by charging one slow instrument.
- **5066 (phone, 36 s).** Flawless: first coin 9 s, three stars by 24 s, Splash Frenzy at 28 s, FULL BAND FINISH at 30 s; the picture then freezes (the player left) on the best moment of the game.
- **f6bb (desktop, 74 s).** Wins at 33 s (4,629 coins, the frog leader Frogzilla Fern appears with a NEW tag), then **a blank white page with a tiny loading bar (40 s)**, the map (41-47 s), **a Bubble Blitz BUY popup at 48 s that they close**, then 20 s of **walking away from the next place across the whole map** (the compass button appears), never pressing PLAY; leaves at 74 s.
- **dff5 (phone, 253 s).** Wins the Garden at 39 s with 2,790 coins; **two minutes in menus**: the Grannies picker (five locked silhouettes: "20 / 40 / 70 / 100 stars"), the Blasters screen (the next blaster, 3,700, unaffordable with 3,160 coins), and the map, never pressing PLAY. The Kitchen's show begins at 161 s.
- **8dd6 (phone, 99 s).** Kitchen: 2 of 3 stars and +2,914 coins, then the end card, a BUY popup (Bubble Blitz), then a loading bar and gone: **a two-star run is treated as failing from the third place on ("Almost!")**.
- **b62d (desktop, 133 s, the best).** Garden, Bubble Blitz reveal with its skip button, Kitchen (a "GO!" count-in, a laundry blocker, the gold climax shower, three stars), Workshop with the new blaster; leaves at the Workshop's three-star end card.

## The problems, ranked by how many players they touch
1. **Stop signs at every payoff** (7 of 9 recordings): the game's best moment is followed by an end card, a loading bar, a map and a BUY popup, each of which asks for a decision; players leave at that point (5066 at the finish, f6bb on the map, b62d at the end card, 8dd6 at the popup).
2. **The map and menus are toys that outcompete PLAY** (f6bb 20 s walking, dff5 two minutes in pickers): a stranger explores instead of pressing the one button. The pickers (Grannies, Blasters) show things they cannot have (locked silhouettes, an unaffordable 3,700 blaster).
3. **A dead or slow first 20 s** (4 of 9: e7af and 86ad never score, f210 and ffcc take 16-19 s to the first coin) with a start gate and a pale sketch wall that looks like an un-started game.
4. **A 30 s show that needs three stars to pass from the third place** (8dd6): a 2-star Kitchen is a "fail".
5. **Seams that look broken**: a nearly blank white page with a tiny bar after every show and after every map (40 s and 99 s frames).
6. **Clutter on phones**: stick, FIRE, pause and an instrument count all at once in show one.

## What is working (keep it)
The Garden show itself is delightful on screen: players who fire get coins in 5-10 s and 3 stars in about 25 s; the Frenzy and the "FULL BAND FINISH" read well; the gold climax, reveal with a skip and the helper frog all land; no frame errors in nine recordings except one WebKit case. The problem is not the toy, it is that **the product around it hands the player a stop sign every 35 seconds**.
