# Player Fit Test on build 14d, read 2026-12-15 (500 plays; Game Events for the version: 633 plays)

**Verdict: failed.** Average playtime 1m 29s (bar: 3 min). Playtime buckets (bar heights scaled to 500): under 1 min ~258, 1-2 min ~133, 2-3 min ~54, 3-4 min ~25, 4-5 min ~12, over 5 min ~17. So **about 11% at 3 minutes or more** (bar: 25%). 14c, tested a day before: 7.6%. Every fit test so far sits between 7% and 11%: barrel view, helpers, hit chains and the thumb stick moved it by a few points, not the 15 that are needed.

## Where players stop (Game Events, version 14d)
| Step | All | Desktop | Mobile |
|---|---|---|---|
| Loading left before finishing | 9.2% | 8.3% | 8.9% |
| Garden act 1 started | 82% | 77% | 86% |
| Garden show completed (of starters) | 67% | 69% | 63% |
| Leader rescued (plays) | 328 (52%) | 127 (52%) | 163 (50%) |
| Kitchen started (share of all plays) | 30% | 31% | 27% |
| Kitchen show completed / failed | 56% / 16% | 72% / 6.6% | **42% / 25%** |
| Kitchen act 3 completed / failed | 77% / 13% | 89% / 3% | **64% / 23%** |
| Sir Blowdry (boss) soaked, of those who met him | 57% | 78% | **33%** |
| Workshop started | 13% | 16% | 12% |
| Workshop show completed / failed | 53% / 36% | 74% / 29% | **31% / 44%** |
| Garden act 3 left (mid-act) | 8.9% | 5.6% | **12%** |

## Reading
1. **Two thirds of plays never see a second place**: 52% rescue the Garden's leader; only 30% start the Kitchen (about 57% of those who rescued). That is the hand-over (climax, end card, map) the playtests also showed. The climax skip (commit `60463b7`) is aimed at exactly this and was not in 14d.
2. **Phones hit a difficulty wall from the Kitchen on**: Kitchen completion 42% against 72% on desktop, failures 25% against 7%, and Sir Blowdry soaked 33% against 78%. This is a clear difficulty problem on touch (the playtest guide: stuck means difficulty), and phones are about half the audience. Desktop players in the Kitchen and Workshop are fine.
3. Loading loss is steady at about 9% on every device; start-up weight is the lever (not changed today).
4. Pressure MAX is reached by about 28-33% of plays; helpers start in the Kitchen as designed; no frame errors showed on the Errors page.

## Optimisations drawn from it
- Ease Kitchen and later shows for touch players: Sir Blowdry's and the small Dry-ling's health on a touch device, and the star's fill from the second place (built after this report, see BACKLOG).
- Keep the climax skip (already built) and measure it in the next fit test.
- Not done: start-up weight; the 9% who leave during load.
