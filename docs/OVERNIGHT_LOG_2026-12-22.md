# Overnight log 2026-12-22/23
- 23:27 UTC: usage reset. Merged to main & pushed: cageaim, heartlock, multihit (+flash fix), whitebits (launcher white cleanup).
- Running helpers: v2adopt (v2 default, simpler hearts, cold-open retreat), win-moment, launcher-frames, bossammo (+no dark attack, attack variety), orch-strategy (Fable doc only), musicfix (music cut between worlds), feeldamage (felt damage).
- Owner feedback queued, not yet assigned: player projectile look (clumsy blue/pink/yellow balls), size/behaviour variety of creatures, gong too frequent (see messages 2026-12-22 evening).
- Pipeline (playtests) waits: merge helpers -> plain build default Carnival -> upload (07:00 UTC+ for Poki-visible actions) -> mobile test -> desktop test -> optimise -> PFT.
- 06:35 UTC 2026-12-23: main (pushed) has all helper work merged (v2adopt, win-moment, multihit, heartlock, cageaim, whitebits, musicfix, launcher-frames (24/78 states), bossammo, feeldamage, projlook, variety, orch1 phases 0-1, plaindefault, qa-plain). QA (docs/QA_PLAIN_2026-12-23.md): no blockers. Plain build = Carnival. Zip: _poki/granny-spin-splash-poki-2026-12-23a.zip.
- NEXT (after 07:00 UTC): upload as new version (never Add Game), Inspector SDK basics, MOBILE playtest of 10, read with detailed video watching, DESKTOP playtest of 10, optimise, upload, ONE PFT.

## Poki upload, 2026-12-23
Uploaded granny-spin-splash-poki-2026-12-23a.zip (SHA-256 49e0fa24...987a9e verified in page) as version 572e37d2-f2ce-41b4-9206-a958e725ac22 (Bug Fixes + Content Update). Inspector SDK Basics 6 of 6 ticked (init, loading finished, gameplayStart on first shot, stop and start on ESC pause/resume, strictly alternating). Note: the Inspector's fresh save began at place/later/start (not garden) and the funnel showed place/later/start, world/4/start and carnival/wave events. Mobile-only playtest of 10 (both orientations) started at 07:08 local on 2026-12-23.

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
- 07:10 UTC: version 572e37d2-f2ce-41b4-9206-a958e725ac22 (zip 2026-12-23a) uploaded, SDK Basics 6/6. MOBILE playtest of 10 started 07:08 UTC. Note: the Inspector's origin held the owner's old Show-game saves (showStars) so it resumed at world 4 (place/later); resume.ts reads save.showStars, so a fresh player starts in the Garden. Old-save players would resume later; fine for new players.
- NEXT: when the mobile playtest completes (check Playtests page), read JSON + videos -> docs/PLAYTEST_CARNIVAL_2026-12-23_mobile.md; then DESKTOP playtest.
- 10:20 UTC 2026-12-23: Poki desktop playtest of 10 started on version 572e37d2 (granny-spin-splash-poki-2026-12-23a.zip), Desktop only, orientation Both, New players only off, Use Game Thumbnail off. Not yet read.
- 07:45 UTC 2026-12-24: main cdbf8b31 = launchers (17 painted), lwire r4, prog1 R0-R3, afford1 (big buy card, hoard hidden before boss bar), legible1 (shield, danger arrows, redrawn stickers). lpay (arm pay, off) NOT merged. Plain zip _poki/granny-spin-splash-poki-2026-12-24a.zip built from cdbf8b31. NEXT: upload as new version (never Add Game), Inspector SDK Basics, mobile playtest of 10.
