# Combat-feel harness (WP-C9)

Measures whether a hit feels like a hit, in headless Chrome, with numbers. Method and targets: `docs/COMBAT_FEEL_2026-12-30.md` section 7 and appendix A.

## One command

```
node tools/combatfeel/run.mjs            # phone, 60 Hz hand-stepped
node tools/combatfeel/run.mjs --slow     # 66 ms a frame (slow-phone mode)
node tools/combatfeel/run.mjs --both     # both, one after the other
```

It starts a vite dev server from the checkout you run it in (free port, stopped by its own pid), starts its own headless Chrome
(390x844, device scale 2, touch, iPhone user agent, own temp profile, stopped by its own pid), steps the game by hand (`loop.sleep()`
then `loop.step()` with the page clocks on a hand clock, so it is not affected by machine speed), sends synthetic touches, and prints
the table as `[PASS] / [FAIL] / [n/a]` per row. About 70 s a run.

Options: `--seed=N` (default 1; seeds `Math.random` before the page loads), `--keep` (keep the ~1,500 frame JPGs in `reports/combatfeel-frames/<tag>/`),
`--nolock` (skip `.claude/chrome.lock`), `--strict` (exit 1 if any row FAILs; otherwise 0 unless the harness itself could not run, then 2),
`--extra="&arm=x:on"` (more URL parameters), `--place=kitchen`, `--tag=prefix`.

Run one at a time per machine: it takes `<repo>/.claude/chrome.lock` (a lock whose pid is dead is treated as stale) so two Chromes never run together.
Work in a checkout nobody is merging into: a merge reloads the dev server's page mid-run.

## Output

- Table on stdout. Machine-readable `reports/combatfeel-harness/<tag>/result.json` (`rows: [{row, target, now, status, note}]`) and `frames.json` (every frame, the log of every call to the effects, hit and sound objects).
- Frame sheets (`s1first_1.jpg` first throw, `s2tap_1.jpg` ordinary tap kill, `s4miss_1.jpg` miss, `s6weak.jpg` boss weak-point hit, `s6final.jpg` final blow) in the same folder.
- A row whose feature or scenario is missing reports `n/a` with the reason; it never throws. The capture's `errors` count is in the table header.

## Rows (thresholds are in `THRESH` at the top of `measure.py`)

| Row | PASS when |
|---|---|
| Impact frame, brightness at hit point (ordinary and boss) | mean luma in a 170 css px window rises +18 or more on the hit frame or the next, and is within 6 by 100 ms |
| Squash visible after a hit | the struck creature's squash is >= 0.05 for 50 ms or more (my reading of the table's "squash-visible frames"; edit `squash_ms`) |
| Reward after impact | first `fx.coins` / `fx.coinRain` / "+N" float comes 83 ms (5 frames at 60 Hz) or more after `hits._kill` |
| Kick | canvas transform moves 4 to 8 css px for 80 to 160 ms after a hit |
| Target hold | the struck creature moves under 4 px in the 75 ms after the hit (a creature gone at once is FAIL) |
| World not held | `state.freezeMs` is 0 in the 150 ms after a hit |
| Second bomb moves every frame | no frame in 150 ms where a bomb in flight stays on the same spot (n/a unless a second bomb is up) |
| Boss burst at the hit | `water.burst` within 24 logical px of `hits._hitBoss` |
| Slow phone (`--slow`) | flash shows on at least one frame, and no hold |
| Sound, Cost | n/a here: see below |

## Other tools (the same files the report kept as text)

- `cap.mjs <port|0> <tag> [url-extra] [lite] [--step-ms=N] [--seed=N]` the capture itself (tag starting `desk` = 1280x720 with a mouse).
- `measure.py <tag>` the table from a capture; `tl.py <tag> <scenario> [from_ms to_ms]` event timeline of one scenario; `local.py <tag>` the raw brightness jumps; `sheet.py` frame sheets. Set `CF_OUT` if the capture is not in `reports/combatfeel-frames`.
- `audio.mjs` renders the game's own hit sounds offline and saves samples; `audio_ana.py` analyses them (the Sound row).
- Cost: `__carnivalPerf()` at 4x CPU throttle in a test build (not wrapped here).

## Limits

These prove order, size and timing. They cannot prove it feels good: that is a thumb on a phone with the sound on. The brightness and hit-point maths assume the
phone profile's camera (`K`, `TOP`, `LEFT` in `measure.py`); the boss's health gates are stood down by hand in `cap.mjs` for the final blow (capture use only).
Scenario picking (which creature, where) depends on the game's own randomness, so the seed fixes the script's side, not the game's whole timeline.
