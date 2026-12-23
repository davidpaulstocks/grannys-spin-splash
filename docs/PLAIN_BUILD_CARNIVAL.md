# The plain build is the Carnival (2026-12-23)

A plain `npm run build` (no `VITE_TEST_LINKS`), the one zipped for Poki, now plays the Carnival for everyone.

## What a plain build does

- **Launch:** `CARNIVAL_ENABLED` (`src/carnivalFlag.ts`). A first-ever launch goes into the Garden's cold open; a returning player resumes at their next world (`resume.ts`). `carnivalOn` in `src/systems/testSave.ts` decides the flow; with links off it is always true.
- **Older flows** (Concert, Restore, Show, Map, gig game) exist only in test-link builds, by name: `?verb=concert`, `?verb=restore`, `?dry=0`, `?show=`, `?venue=`, `?map=1`, `?listen`.
- **No test links, arms or hooks.** `pageSearch()` is empty, so `?arm=`, `?place=`, `?unlock=`, `?guns=`, `?verb=` do nothing. Every `window.__*` hook goes through `setDebugHook` (`src/utils/debugHook.ts`), inert unless dev or test links. Arms for real players: hearts, chain, prize, simple, win, open, tempo ON; fuse off. A fit test deals them.
- **Poki events** (`src/poki.ts` start/stop are idempotent: strictly alternating): `gameplayStart` on the first player shot of a stretch (`carnivalPlay.ts`; the idle lure's own shot and a held game, knock-out or gloat, do not count); `gameplayStop` at pause (ESC or a hidden tab, `CarnivalPause.ts`), knock-out, the villain's gloat, the creature freed, and the win. A commercial break only between worlds after a win (`betweenWorlds` in `resume.ts`, through `AdManager`: none before the first world is finished; never on a retry or mid-fight). The rewarded revive is the knock-out's gold clapperboard button.
- **Funnel** (`funnelPlace.ts`, 18 names): `place/<garden|kitchen|workshop|later>/start|complete|fail` (a lost boss is the fail), and for the first world `garden/wave-1..5/start`, `garden/boss-1/start`.

## Verified

Unit tests (`tests/unit/plainBuild.test.ts` and updated arm tests), tsc, eslint, full vitest, build, budget (7.62 MB, 389 KB headroom). `dist/` contains none of the `__*` hooks. Built page driven in headless Chrome over DevTools with real mouse events and a stub Poki SDK: fresh profile at 1280x720 and 414x896 lands in the Garden with the sling; `?verb=concert&arm=...&place=kitchen&unlock=all&guns=all` changed nothing; the Garden played through waves 1 to 5 and the boss in about 80 s, then the win, commercial break, and the Kitchen started. Event order seen: init, gameLoadingFinished, gameplayStart (first move), gameplayStop/Start around the boss gloat, gameplayStop at the win, place/garden/complete, commercialBreak, place/kitchen/start, gameplayStart.

## Not verified

Touch on a real phone; sound; the real Poki SDK and a real ad; a touch pause button (there is none, ESC or a hidden tab only); the knock-out and rewarded revive in the built page; the hint hand at 414x896 (not seen in the one frame taken); mute during a real ad.
