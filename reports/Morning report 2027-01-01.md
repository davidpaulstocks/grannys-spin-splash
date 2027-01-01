# Morning report, 2027-01-01

## Built and merged on 31 December (all on `main`, latest `54e6973b`)
- Big Win: the world's blaster is bought with gold; BUY and the wheel now wait for a press (idle fallbacks 5 s / 4 s).
- Wheel: player pulls, power gauge, MAX pays small real coins; landing stays pre-decided.
- Cage smash-out made large; map painted in colour with a readable flight; old bus picture replaced by the jet.
- Economy: gold earned per world lands just above the blaster's price; old huge banks cut once.
- Boss duel "splat it back" (return, open window, one shield, lunge, curve, juice, lesson), dealt as arm `duel` (everyone on for now).
- Mystery badges removed; blocked shots look and sound different from hits.
- Desktop first 20 s: hand clicks one creature; idle hand returns after 6 s (free shots built but OFF: owner's rule "a throw is always the player's own").

## On Poki
- Build 31e uploaded (version `cf982cc9`), Inspector SDK Basics 7 of 7.
- **Player Fit Test on 31e: FAILED.** 500 plays, average 1m 28s (30b 1m 46s), about 11% at 3+ min (bar 25%). Buckets: <1 min ~272, 1-2 ~138, 2-3 ~37, 3-4 ~13, 4-5 ~10, 5+ ~30.
- Mobile playtest (10): three players went far (4 to 10 worlds, 4:45 to 9:24, duels/bosses won); seven left inside the first Garden minute.
- Desktop playtest (10): all ten stayed in the first Garden, nobody passed the first boss (0:00 to 0:41). Frames: players idle with the hint hand, coins 0 for 3-5 s, boss at 23-28 s. Fixed in repo (`deskfirst`), not uploaded.

## Funnel (Game Events, 31e, 633 plays)
98% finished loading, 94% started the Garden, 88% wave 1 (72% completed it), 62% started wave 2, only ~22% started wave 3, 38% started the Garden boss (73% completed, 6% failed), only 25% started a later world (57% completed one, 19% left there). 43% alive at 30 s, 26% at 60 s, 17% at 90 s, 13% at 120 s, 7.7% at 180 s.

## Reading
- The loss is **the Garden's run-up to the boss**: wave 2 to wave 3 loses most players, and only 38% ever reach the boss. Players who get through to worlds stay for minutes.
- Phones: some of the ten never passed the first minute; desktop was worse.
- Not read: per-world Kitchen/Workshop, duel and blaster counts (page 3+ of the event list).

## Proposed next (not built, no upload until the owner's word)
1. First-ever Garden: wave 1 then straight to the boss (skip waves 2-4 the first time), so the duel/BUY/wheel/map arrives inside ~45 s.
2. Read Game Events pages 3-4 for duel/blaster counts.
3. Decide on free assisted shots for idle desktop players (switch exists, off).
4. Upload the repo build only after the owner has tested the link.

Nothing else was uploaded. Add Game not pressed; no Poki settings changed.
