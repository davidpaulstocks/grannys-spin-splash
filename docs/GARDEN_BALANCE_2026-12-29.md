# Garden balance, 2026-12-29

Goal: the Garden (world 1) should hold a casual player for 2.5 to 3.5 minutes (so playing it fully crosses Poki's 3-minute line), with a first pop under 3 s, a reward every 20 to 25 s, no real tension in wave 1, some from wave 3 and the boss, and about 85% of casual players beating it on their first or second attempt. Fast good players about 1.5 to 2 minutes.

## How it was measured (and its limits)

No browser or phone was driven. The repo's pure models were used: `paceTimeline` (waves, padlocks, set pieces, boss start), `fightBoss` (the boss fight, expected damage, aimed bombs) and `afterBossS` (cage and win card), with a different wave-clear lag per profile (the time from a wave's last throw to its last creature splashed). Profiles: sloppy thumb (14 s lag, 2.2 s a throw, 40% accuracy), child (10 s, CHILD_LOB), casual phone (8 s, CASUAL_LOB), casual puller (6.5 s), keen (4 s, SKILLED), expert (2.2 s). Hearts lost and knock-outs are NOT in the game's models: they are `aimed bombs x an assumed chance a bomb hurts` (0.50 / 0.35 / 0.22 / 0.15 / 0.05 / 0.02), a knock-out being 3 hearts in one fight with no heart balloons. Treat them as estimates. The HOLD arm's dives (50% of sessions) add heart losses in the waves that the model does not count. "Finish by T" assumes a profile mix (20/20/35/15/8/2%) and a uniform plus or minus 25% spread; it is the share who would have finished by T if they stayed, not a retention figure. Lesson already in CLAUDE.md applies: real newcomers are slower than any driven profile, so real times should be longer than these, not shorter. The test `tests/unit/gardenBalance.test.ts` holds these numbers.

## Before and after (seconds from the Garden's first frame)

First pop is about 2 s in all profiles, before and after (the cold open throws the opening bunches at once); not changed.

| Profile | First padlock | Boss arrives | Boss fight | Whole place incl. win card | Aimed bombs / est. hearts lost / est. KO chance |
|---|---|---|---|---|---|
| sloppy thumb | 16.6 to **28.6** | 42.5 to **121.0** | 24.4 to **26.6** | 72 to **153** | 0 to 5 / 0 to 2.5 / 0 to 50% |
| child | 13.4 to **26.0** | 39.4 to **118.5** | 20.1 to **23.6** | 64 to **147** | 0 to 5 / 0 to 1.75 / 0 to 24% |
| casual phone | 11.4 to **24.0** | 37.4 to **115.6** | 13.4 to **15.8** | 56 to **136** | 0 to 3 / 0 to 0.66 / 0 to 1% |
| casual puller | 9.9 to **22.5** | 35.9 to **112.6** | 15.3 to **18.3** | 56 to **136** | 0 to 4 / 0 to 0.60 / 0 to 1% |
| keen | 7.4 to **20.0** | 31.1 to **105.4** | 8.3 to **11.3** | 44 to **122** | 0 to 3 / 0 to 0.15 / 0% |
| expert | 5.6 to **18.2** | 29.3 to **101.8** | 8.3 to **11.3** | 42 to **118** | 0 to 3 / 0 to 0.06 / 0% |

Population: finish by 60 s 53% to 0%, by 120 s 100% to 22%, by 180 s 100% to 96%. Mean hearts lost 0 to 1.2; knock-outs per attempt 0 to about 15%; beating the Garden on the first attempt 100% to 85%, within two 100% to 98% (target 85% within two: met with room, so the Garden can be a little harder in the boss if the real data is gentler than the assumed hurt chances).

## What changed (every number is the Garden's own; the kill switch is `GARDEN_BALANCE_ON` in `src/scenes/carnival/waves/swarm.data.ts`, false gives the old game; previous values are in comments)

1. **Five waves, not three** (`OPENING_PACES[0]` in `placePace.data.ts`): slots 1 to 5 (slot 3 stays the golden parade), padlocks after waves 1 and 3 (was 1 and 2 of three), a 26 s wave clock of its own (`PlacePace.timeoutMs`, new optional field; the Kitchen and Workshop keep 14 s).
2. **Bigger waves** (`GARDEN_WAVES` in `swarm.data.ts`, read by `swarmFlow`): 50 / 60 / (parade) / 75 / 85 creatures sideways, 40 / 45 / 55 / 65 upright (was 20 / 20 / 25 and 15 / 15 / 20). Multiples of five so bunches stay whole.
3. **Boss**: 0.8 of his hit points (was 0.65, still below the Kitchen's 12; `NEWCOMER_BOSS_HP`), his hits count 1/0.85 (was 1/0.7, `BOSS_PACE.hpScale`), and from his second phase he aims one bomb per throw at Granny (was none; `WORLD_TIERS[0]`, which keeps the slow first aimed throw and the 3.5 s grace).
4. **A knock-out is possible in the Garden** (`KEEP_LAST_HEART_UP_TO` 0, was 1). Gentle mode still turns on after the first knock-out (3 hits in 20 s or one KO in world one), the retry presses itself, and heart balloons still come.
5. Tests that asserted the old Garden numbers were updated and say so in comments (placePace, rubberBand, bossGrace, jeopardyRules, holdRules, fixLeaks, waveFlow, openingSwarm unchanged).

Not changed: the HOLD arm's Garden tier (`hold.data.ts`: first dive 16 s into the session, one in the air, gap 5 s, flight 3.3 s, share 0.65), star/padlock launcher prizes, payouts, hearts (3), other worlds, funnel event names.

## What data alone could not do (proposals)

- **Casual total is 2.3 minutes on paper, not 2.5 to 3.5.** Waves are bound by the 26 s clock and the spawn gap cap, so more creatures stop adding time; real players (slower than any profile here, per the earlier fit-test lesson) should land around 2.5 to 3, but this is unproven. If a playtest shows under 2.5 minutes, the lever that adds time cleanly is a sixth wave slot or a longer parade, which needs a mechanic change (`lockAfter` is a fixed pair, waves are five slots).
- **Padlock cadence is 20 to 25 s for the first lock, then about 30 s to the second (wave 3's clear), then the boss at about 110 s**, with a set piece, the parade/big moment and wave-clear stamps in between, but no padlock in the final 50 s of waves 4 and 5. A third wave-clear padlock (say after wave 4) means `lockAfter` becoming a triple and the cage showing four locks: a mechanic change. Cheaper: a mid-wave "level-up" or launcher teaser at the start of wave 4.
- **The model has no hearts, dives or thieves.** A small bot built on the headless scene (`__carnivalScene`) that plays the real Garden with an aim error and idle gaps would measure real heart losses and the real knock-out rate; this was not built here.
- **Real boss tension for casual players** (fight 16 s): lengthening it further means touching the rubber band (`rubberBand.data.ts`, whose tests pin hitsToBeat 12) and is left for when playtests show the fight is too short.
- Wave 1 cannot be failed (no loss condition in waves), so it is "nearly impossible to fail" by construction; the HOLD dives only start 16 s into the session.
