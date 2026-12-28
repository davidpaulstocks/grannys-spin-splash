# Structural experiments: three candidates for the week of 2026-12-28

Written Mon 2026-12-28 for the structural lane. Objective: Poki's Player Fit Test (average over 3 min, 25% of players at 3 min or more). Nothing here is built. Sources: the 25f and 26a reads, `AUDIENCE_2026-12-28.md`, `UPLIFT_2026-12-25.md`, `UPLIFT2_2026-12-25.md`, `PFT_PASS_PLAN_2026-12-24.md`, `reports/PFT diagnosis 2026-12-14.md`, `SNAKE_ISLAND_POKI_STATUS_2026-12-27.md`, the Snake Island repo's `FUN-LAB-REPORT.md` section 10.4, `ROADMAP_3D_2026-12-28.md` sections 0 and 4, and the code under `src/scenes/carnival/`. Effect sizes are my judgement, not measurements.

## 0. One page

**Diagnosis.** The Carnival is a shooting gallery: creatures fly across, indifferent to the player. Nothing gets worse when the player stops, nothing can be lost (the free retry's own comment in `jeopardy/Jeopardy.ts`: "Nothing else is lost"), and everything arrives by itself (padlocks pop on a timer, launchers are handed over, the first chain of 8 comes at second 2). A game in which no second differs from the last in what is at stake produces exactly the curve we have: a constant leave rate that no feature bends.

**The three candidates, ranked by expected effect on the share alive at 60 s and 180 s.**

| Rank | Arm | One line | 60 s | 180 s | Build | Chance it beats control by the win line |
|---|---|---|---|---|---|---|
| 1 | `hold` | **Hold the line.** What you miss comes back at you; the pace finds your edge; a knock-out restarts the place | +3 to +6 | +2 to +4 | 0.75 Opus-day (v0, tonight) | about 25% |
| 2 | `run` | **One run.** The session is a run with a best to beat: growth is lost on a knock-out, restart is instant, ceremonies shrink to a beat | 0 to +2 | +3 to +6 | 2 Opus-days | about 25%, only on top of `hold` |
| 3 | `earn` | **Nothing for free.** The Garden is a climb from small: fewer creatures, chain size earned, one chosen launcher, nothing handed over | +2 to +6 | 0 to +2 | 1 Opus-day | about 20% |

Points are of all plays, on the per-arm `alive` marks (base today: about 39% at 60 s, 12 to 15% at 180 s).

**Honest odds.** That one of these alone passes the fit test: about 10%. That `hold` plus `run` at 100% on Thursday or Saturday passes: about 15 to 20%. The gap is 5 to 10 points at 3 minutes and about a minute of average; seventeen fit tests across four game shapes have never been above 2m03 and 19.8%.

**Not chosen, and why** (section 5): a longer first show without a boss; a "next surprise" countdown; removing the win ceremonies; a denser first minute; a rival as a separate system.

## 1. Why players leave at a steady rate

**1.1 The curve.** 26a's alive marks (share of plays): 72, 58, 47, 39, 27, 19, 15, 12 at 15, 30, 45, 60, 90, 120, 150, 180 s. As a leave rate per second among those still there: 1.4% (15 to 45 s), 1.2% (45 to 120 s), 0.8% (120 to 180 s), 0.5 to 0.6% after. To have 25% at 180 s from 72% at 15 s the rate must average 0.64% a second; it averages 1.09%. **The whole curve has to drop by about 40%**; no single moment holds the missing players. The funnel says the same: every stage of 10 to 15 s (wave 1, wave 2, wave 3, boss, Kitchen wave 2, Kitchen boss) loses 10 to 15% of those who reach it.

**1.2 What a constant rate means.** A constant rate is what a memoryless process gives: the chance of leaving in the next ten seconds does not depend on what the player has done or holds. In games that keep people the rate falls quickly with time, because something accumulates that leaving would forfeit, or because the next few seconds hold a contest whose outcome the player cares about. Here:

| Possible cause | Evidence | Verdict |
|---|---|---|
| Nothing to lose, too passive | Free retry loses nothing; world one cannot knock out; under 13% of plays ever reach one heart; a wave's padlock pops whether or not the wave was cleared. Trend across 21b, 24b, 24c: each step toward "handed to you, cannot fail" lost more players in the first minute (37%, 51%, 62% gone) | **Main cause** |
| The peak is given away at second 2 | Playtests: chain of 8 at 2 to 7 s in every recording; a level-up at 4 s; three of eleven then left at 10 to 13 s while chaining | Strong for the first 15 s |
| No long-term goal visible | Tested many times: goal plates, gold bar, friend trail, 25 friends strip, medals. Used, flat | Not the cause, or not enough alone |
| Slow "next thing" | Tested: surprises (conga 2%, golden 16%, gift 17%), time milestones, countdown cue. Flat | Not the cause |
| Repetitive loop | True (same verb in every place), but Workshop and later places hold better than the Garden, so sameness is not what empties the first minute | Secondary; matters after 2 min |
| Dead time (boss entrance, ceremonies) | 26b made the entrance live and scored 1m40 and 14.8%. The Garden-to-Kitchen seam loses about 4 of 43 points over 10 to 15 s, no faster than play | Not the cause |
| Not the game at all (traffic, device, frame) | `AUDIENCE_2026-12-28.md`: 71% phones; desktop loses 16% at the 15 s mark against 5.3% on phones; source and country hidden | Real for desktop's first 15 s; cannot explain a constant rate to 180 s |

**1.3 What would hold a Poki player for 3 minutes.** Poki's long-session games with a simple verb are of three kinds: fail-and-retry levels (Level Devil, Drive Mad, Stickman Hook), runs with a death and a best (Subway Surfers, the .io games, Snake Island), and accumulation with choices (Monkey Mart). All three give the player (a) a contest that can be lost in the next few seconds, (b) a state that grows and is theirs, and (c) a number of their own to beat. The Carnival gives none: it is closest to a toddler's activity toy, tuned for the four-to-eight-year-old the owner has since said is not Poki's audience. Snake Island, which passes at about 3 minutes, has all three (you die, you grow, waves count up).

**1.4 A caution about Snake Island's one big jump.** Its 30 Sep V1 to V2 same-day jump (1m59 to 2m46; first-minute leavers 228 to 147) coincides with `EXP_DESKTOP_CLICK_TO_PLAY`: desktop players steered by cursor and never pressed, and Poki's play clock freezes 60 s after the last press. That jump was mostly measurement, not design. It does not transfer: Carnival players press constantly. What transfers is the shape, not that number.

**1.5 The genre point.** A fixed turret has two natural shapes. A **gallery** (targets pass by) is memoryless by construction. A **defence** (targets come at you: Space Invaders, Missile Command, Plants vs Zombies) is not: every unpopped target is a growing threat, the state is worse each second you slack and better each second you act, and escalation is free. Candidate 1 turns the gallery into a defence with the smallest change that does it honestly.

## 2. Candidate 1: `hold` (Hold the line)

**Mechanic (v0, the version for tonight).** Three rules, all inside the existing verb and the existing "splash everything" rule (a hit is never punished; only ignoring something costs).

1. **What you miss comes back at you.** An ordinary creature that leaves the wall unsplashed may turn into a **dive**: half a second later it comes back in from the side it left, as itself with the red ring and angry badge, and flies at Granny's hands with the landing ring, arrow and tick the bombs already have. Splash it in the air and it pops for double pay and counts in the chain; a pop in the last 0.4 s is the existing "Phew!". If it lands, one heart goes. Only kinds plain, baddie and thief dive; never a treat, singer, golden creature, gift, set piece, blocker or boss.
2. **The pace finds your edge.** A session scalar `pace` starts at 1.0, rises 0.06 for each wave cleared without losing a heart, falls 0.15 on each heart lost, and stays within 0.85 to 1.6. It scales only the dives: the share of escapers that dive, the gap between dives and their flight time. A strong player is pressed harder; a struggling one gets air. Nobody coasts and nobody drowns.
3. **A knock-out costs the place.** With `hold` on there is no gentle mode and no heart cap in world one. Zero hearts: the knock-out card as today but the green retry presses itself after 1.5 s (not 5 s), and the retry **restarts the current place from its first wave** with full hearts, `pace` at 0.9, launcher, level and gold kept. A knock-out during a boss keeps today's behaviour (the boss as he stood). The rewarded revive stays as built (once a world, after 60 s of play) and is the way to keep the place.

With `hold` on, the timed attacks of `shooters/` and `rush/` are held off, so there is one legible source of danger during waves: the ones you let through. Boss bombs are unchanged.

**Why this differs from RUSH, which tested neutral.** RUSH threw one bomb every 7 to 9 s on a timer, capped at two hearts and never a knock-out in world one; the player did nothing to cause it and lost nothing. Here the danger is caused by the player's own misses, scales to their skill, is about three times as frequent for a slack player, and its end state costs 30 to 60 s of progress.

**Dive tiers (start values; all in `hold.data.ts`).**

| World | No dive before | Dives in the air at most | Gap between dives, s | Flight, s (phone) | Share of escapers that dive |
|---|---|---|---|---|---|
| 1 Garden | 10 s of the session, and never in wave 1 of a first-ever session | 1 | 3.5 | 2.6 | 0.5 |
| 2 Kitchen | 4 s of the place | 2 | 2.5 | 2.2 | 0.65 |
| 3 and later | 4 s | 3 | 2.0 | 1.9 | 0.8 |

Gap and flight are divided by `pace`, share is multiplied by it (capped at 1). The landing warning is never shorter than 1.2 s. The session's first dive is taught the way the first angry bomb is (`ShooterTeach`): a hand taps at it and it lands beside her, costing nothing.

**Arm and kill switch.** Factor `hold`, arms `off` (control, today's game) and `on`. `HOLD_ON` in `src/scenes/carnival/hold/hold.data.ts`: `false` deals nobody in and sends no tagged mark. Dealt 50/50 once a session, session-only, exactly as `rush/rushArm.ts` does; `?arm=hold:on|off` forces it where test links work.

**Code areas.** New folder `src/scenes/carnival/hold/` (`hold.data.ts`, `holdRules.ts` pure, `holdArm.ts`, `holdFunnel.ts`, `HoldDirector.ts`, `attachHold.ts`). Hooks, one line each:

| File | Lines now | Hook |
|---|---|---|
| `btHook.ts` | 78 | `attachHold(scene)` after `attachShooters` |
| `CarnivalLosses.ts` | 108 | in `escaped(t)`: `noteEscaper(t)` |
| `shooters/attachShooters.ts` (41), `rush/attachRush.ts` | small | return early when `holdOn()` |
| `jeopardy/Jeopardy.ts` | **297, full** | in `_retry()`, one line that asks `holdRetry()` first; no other edit. If it cannot be done in one line net, stop and report |
| `CarnivalScene.ts`, `CarnivalBase.ts` | **300, 298, full** | none. The place restart reuses the `scene.restart({ placeId, gold })` call the scene already makes, from inside `hold/` as `sceneGuards.ts` does |
| `shooters/ShooterVolley.ts` (208), `BossMissiles.ts` (**297, full**) | | read only: the dive is thrown through the pool the angry bombs use, with the creature's own texture; no edit to `BossMissiles.ts` |

Also full and not to be edited: `CarnivalHits.ts` 298, `CarnivalTarget.ts` 299, `waveDirector.ts` 299, `CarnivalBoss.ts` 299, `BossDamage.ts` 299.

**Metric.** Per-arm survival marks `hold-on|off/alive-30|60|120|180/start` (eight names), plus `hold/dive/start` (first dive seen), `hold/hit/start` (first heart lost to a dive), `hold/ko/start`, `hold/again/start` (first shot after a place restart). Twelve names; the name budget test (`MAX_EVENT_NAMES` 120) must still pass.

**Reading it.** About 300 plays an arm. The 95% margin on the difference is about plus or minus 8 points at 60 s and plus or minus 6 at 180 s, so only a clear move counts.

| Result (on minus off) | Decision |
|---|---|
| alive-180 at +4 or more, alive-60 not under -2 | **Win.** `hold` becomes the base; `run` is dealt on top |
| alive-60 at +5 or more, alive-180 within 3 either way | **Promising.** Keep as the base for `run`, whose job is to turn first-minute holding into a tail |
| alive-180 at -4 or less, or alive-60 at -5 or less | **Kill.** Off. `run` is re-scoped without the place restart |
| anything else | **Level.** Off by default; `run` is still tested once with `hold` forced on inside its arm |

Also read: `hold/again` over `hold/ko` (target 60% or more restart and shoot again; under 40% means the restart is too harsh and v1 restarts the wave, not the place).

**Risks.** (1) Knocked-out players leave: 21b had 10% of plays knocked out and 13% at 3 minutes; watched by `hold/again`. (2) Phones (71% of plays): dives must be readable upright; tune at 414x896 first. (3) Too many things aimed at Granny at once with boss bombs: dives never start during a boss, cage, pick, level-up wash or the opening. (4) The owner's "nothing punished for being hit" rule is kept, but this is a harder game than he has approved for small children; it is dealt to half, and it is his call before any 100% night.

**v1, only if v0 is a win or promising (1 more day).** Creatures of a wave's last bunch descend toward the play line in ranks instead of crossing (a new behaviour beside `setpiece/` in `behaviours.ts`, which has room at 282 lines); a streak flame beside the hearts counts waves held without a heart lost and multiplies gold.

### 2.1 Brief for the `hold` v0 builder (Opus; paste as written)

> **Intent.** Turn the Carnival's waves from a gallery into a defence, behind a dealt arm, for tonight's fit test: creatures the player misses come back at Granny, a pace scalar keeps every player near their limit, and a knock-out restarts the place.
>
> **Read (these and nothing else).** `docs/STRUCTURAL_EXPERIMENTS_2026-12-28.md` sections 1.5 and 2; `docs/CARNIVAL_RULES.md`; in `src/scenes/carnival/`: `rush/rushArm.ts`, `rush/rushRules.ts`, `rush/rushFunnel.ts`, `rush/attachRush.ts` (the pattern for a session-dealt arm and its tagged marks); `shooters/` whole (the thrown thing, its teaching hand, its tiers, `shooterCalm.ts`); `jeopardy/jeopardy.data.ts`, `jeopardy/knockoutRules.ts`, `jeopardy/Jeopardy.ts` lines 220 to 260 only; `CarnivalLosses.ts`; `TargetField.ts` lines 110 to 165; `btHook.ts`; `sceneGuards.ts`; `playArea.ts`; `src/systems/funnelBreakthrough.ts`; `src/dev/pftGatePlayer.ts`, `src/dev/pftGateRules.ts` and the header of `tools/pft-gate.mjs`. From CLAUDE.md read only the paragraphs dated 2026-12-22 and 2026-12-23 on the Carnival.
>
> **Build.** Worktree by hand: `git worktree add .claude/worktrees/hold -b hold main`. New folder `src/scenes/carnival/hold/`:
> - `hold.data.ts`: `HOLD_ON = true`, `HOLD_FACTOR = 'hold'`, the tier table of section 2, the pace numbers (start 1.0, +0.06 a clean wave, -0.15 a heart, clamp 0.85 to 1.6, 0.9 after a restart), `KO_RETRY_MS = 1500`, `MIN_WARNING_S = 1.2`, `DIVE_PAY = 2`.
> - `holdRules.ts` (pure, unit-tested): which escapers may dive (kinds plain, baddie, thief; not a host, boss, treat, singer, golden, gift or set piece), `mayDive(state, nowS, tier, pace, rng)`, `stepPace`, the tier for a world, the first-session grace, and a small balance model like `shooterRules`'s.
> - `holdArm.ts` and `holdFunnel.ts`: copies of the rush pair in shape. Marks: `hold-on|off/alive-30|60|120|180/start`, `hold/dive/start`, `hold/hit/start`, `hold/ko/start`, `hold/again/start`, each at most once a session. Feed the alive marks from the session clock the way `rushAlive` was fed.
> - `HoldDirector.ts`: takes escapers from `noteEscaper(t)`, holds the dive budget, and throws each dive through the same pool and looks `ShooterVolley` uses (landing ring, arrow, tick, loom and slam), showing the creature's own texture with the angry ring and badge; a splash in the air pops it for `DIVE_PAY` times its gold through the existing hit path and counts in the chain; a landing goes to Jeopardy's own hit. Calm and clear on the same signals as the shooters (`setShooterCalm` registry). The session's first dive is the taught near miss.
> - `attachHold.ts`: built once from `btHook.ts`; absent when hearts are off or the arm is off. With the arm on, `attachShooters` and `attachRush` return early, gentle mode never switches on and world one's heart cap is lifted (read through one exported `holdOn()`; put the check where the cap and `GENTLE` are read, one line each).
> - Knock-out: with the arm on the card's own retry presses itself at `KO_RETRY_MS`; outside a boss the retry restarts the place (`scene.restart({ placeId: same, gold })` as `sceneGuards.ts` does, cold open skipped or shortened by the existing repeat rule), hearts full, pace 0.9; during a boss it stays as today. `Jeopardy.ts` is at 297 lines: one line in `_retry()` that defers to `holdRetry()`; nothing else there.
> - Debug: `window.__holdDebug` in test-link builds (`state()`, `dive()`, `pace(n)`).
>
> **Target numbers** (gate player, `node tools/pft-gate.mjs --seconds 240`, both `--only touch` and `--only mouse`, profiles casual and child, seeds 12345, 2 and 3, page opened with `?arm=hold:on` and again with `?arm=hold:off`; add an `--arm` pass-through to the script if it has none, and teach the gate player to shoot a dive when one is in the air with the same reaction time it uses for creatures):
>
> | Measure | Target |
> |---|---|
> | First dive on screen, fresh save | 12 to 20 s; none before 10 s |
> | First heart lost, casual / child | 25 to 45 s / 15 to 30 s |
> | Hearts lost a minute of waves, casual, Garden / Kitchen | 1.5 to 2.5 / 2.5 to 3.5 |
> | Knock-out, casual | none in the Garden in at least 2 of 3 seeds; at least one by 180 s in at least 1 of 3 |
> | Knock-out, child | at least one by 90 s in at least 2 of 3 seeds |
> | "Phew!" (a dive popped in its last 0.4 s) by 45 s, casual | in at least 2 of 3 seeds |
> | Garden boss starts, casual with no knock-out | no more than 5 s later than with the arm off |
> | Arm off | byte-for-byte today's behaviour: the gate's numbers within run-to-run spread of `reports/pft-gate-baseline.json` |
> | Frame cost with dives in the air (`__carnivalPerf()`) | within 0.5 ms of arm off at 414x896 |
> | New event names | 12; the name-budget test passes |
>
> **Check.** `npm run test`, `npm run lint`, `npm run build && npm run budget`. Unit tests for `holdRules` (every kind rule, the grace, the budget, the pace clamp, the warning floor) and for the arm (forced on, forced off, dealt, kill switch). Then, holding `.claude/chrome.lock`, one headless Chrome: at 414x896 with touch events and 1280x720 with a mouse, `?verb=carnival&arm=hold:on` from a fresh save; save tiled half-scale frame sheets to `reports/hold-phone.jpg` and `reports/hold-desk.jpg` showing a dive with its warning, a dive popped, a heart lost, the knock-out card and the place restarted. Save the gate JSON as `reports/pft-gate-hold-on.json` and `-off.json`. Commit on the branch.
>
> **Eyes on.** The owner will look at three things: whether it is obvious, without a word, that the diving creature is the one that just got away; whether a dive can be read and shot on an upright phone with a thumb; whether the restart feels like "again!" and not like a punishment screen.
>
> **Limits.** Work only in your worktree. Do not touch: aim, hit, chain or economy code; `CarnivalScene.ts`, `CarnivalBase.ts`, `CarnivalHits.ts`, `CarnivalTarget.ts`, `waveDirector.ts`, `BossMissiles.ts`, `CarnivalBoss.ts`, `BossDamage.ts`; `poki.ts`; `SaveManager.ts`; CLAUDE.md. `Jeopardy.ts`: one line. No Poki site, no push, no merge, no installs. No file over 300 lines, no `any`, numbers in `hold.data.ts`. One headless Chrome at a time, the lock file, and kill the Chrome you started (only that one). If a target cannot be met by tuning `hold.data.ts`, stop and report the measured number; do not widen the target. Stop after 3 failed attempts at the same problem. Timebox: 6 hours; at 5 hours report whatever state is on the branch.
>
> **Report format (exactly this, 20 lines at most).** 1. Done / not done, one line per build item. 2. The target table: target, measured, pass or fail. 3. Files added (paths only) and every existing file edited with its line count after. 4. What you saw on screen yourself, and what you did not see or could not check. 5. Calls you made that the lead may want to reverse. 6. What is wrong or uncertain. 7. The branch and last commit. No code, no narrative.

**Gate before upload (lead).** All target rows pass or are within one step of tuning; arm-off parity holds; the frame sheets show the three "eyes on" items. Then merge, plain `npm run build`, upload, Inspector, fit test. If the gate is not met by 23:00 GMT there is no structural test tonight (section 6).

## 3. Candidate 2: `run` (One run)

**Mechanic.** The session becomes a run with a number to beat.
1. **A run strip** replaces the wave meter: a short track of friend faces filled as places are freed in this run, a flag at the best run so far, and the run's clock. One element in, one out.
2. **Growth is at stake.** The session level (the stacked power-ups of `level/`) belongs to the run: a knock-out ends the run and the level starts again from 1. Launchers owned are kept (each run starts stronger than the first).
3. **Run over, again.** Knock-out: a 2 s card with friends freed, the best, and a NEW BEST stamp when earned, then a restart at the Garden by itself: no cold open, the Garden cut to two waves from the second run, `pace` starting at 1.15.
4. **While the run lives nothing stops.** The win moment is cut to its sticker flash and a 1.2 s map card; the count-up plays over the next place's first wave.
5. **Escalation by run clock**, not by place: `pace` gains 0.04 every 10 s of live play on top of `hold`'s rule.

**Arm and kill switch.** Factor `run`, arms `off`, `on`; `RUN_ON` in `src/scenes/carnival/run/run.data.ts`. It includes `hold`'s rules (without knock-outs a run never ends), so it is dealt on a base where `hold` is on for everyone, or forces `hold` on inside its own arm if `hold` was level.

**Code areas.** New `src/scenes/carnival/run/`. Hooks: `hold/` (the retry seam built in v0, so `Jeopardy.ts` is not touched again), `level/levelState.ts` (a reset), `win/win.data.ts` and `win/winHold.ts` (timings read through `runOn()`), `waves/placePace.ts` (the two-wave Garden on later runs), `waves/WaveMeter.ts` (hidden while the strip shows), `resume.ts` (a run starts at the Garden; the saved journey is not changed). The best run needs one save field: `SaveManager.ts` is a protected file, so the lead adds the field; until then the best is session-only.

**Metric.** `run-on|off/alive-60|120|180|300/start`; `run/over/start`, `run/again/start` (a shot in the next run), `run/best/start`. **Win:** alive-180 at +4 or more over its control; **also wanted:** `run/again` at 60% or more of `run/over`, and alive-300 up (the average needs the tail). **Kill:** alive-180 at -4 or less, or `run/again` under 40%.

**Build.** 2 Opus-days (Tue and Wed). **Risks:** losing the level stings more than a place restart and may empty the 60 to 120 s band; the journey of 25 places and the launcher prizes read differently inside a run (the strip must not fight the friends trail: the trail leaves the play screen in this arm); the owner's fondness for the win moment.

## 4. Candidate 3: `earn` (Nothing for free)

**Mechanic.** The Garden's first minute is a climb from small, for the arm only.
1. The opening wall is 6 creatures in bunches of 3 (today 10 to 15 in bunches of 5); wave quotas scale to match.
2. The chain's size is earned: 3 links at the start, one more at each padlock (today 5 to 7 from the first shot). No MEGA stamp before the player's own chain of 5.
3. The first level-up comes no sooner than 12 s (today about 4 s).
4. No launcher is handed over or lent in the Garden. At the first padlock a **pick of two** (the existing `pick/`); the next launcher is the chest's at the villain's fall.
5. A padlock pops only when its wave's quota was met before the wave's clock; otherwise the last bunch flies once more (about 6 s).
6. No golden creature, conga, rainbow rain or mystery gift before 45 s.

**Why.** Two things in the record point here: the 21b, 24b, 24c trend (more given, more first-minute loss), and the only launcher that ever changed behaviour being one the player chose. It also puts the peak at second 30 to 40, not second 2.

**Arm and kill switch.** Factor `earn`, arms `off`, `on`; `EARN_ON` in `src/scenes/carnival/earn/earn.data.ts`. Independent of `hold`.

**Code areas.** New `src/scenes/carnival/earn/` holding `earnOn()` and the numbers; then one read each in `waves/swarm.data.ts` consumers (`openingSwarm.ts`), `first10/first10Rules.ts`, `chain/` (cap), `level/levelRules.ts` (first level time), `lend/` and `shop/handover` (off in world one), `earned/earnedRules.ts` (the padlock condition), `surprise/surpriseRules.ts`, `pulse/pulseRules.ts`, `golden/`. Many files, one line each; none of the full files.

**Metric.** `earn-on|off/alive-15|30|60|180/start`. **Win:** alive-60 at +5 or more and alive-180 not under -2. **Kill:** alive-30 at -5 or less (a duller start losing the samplers faster).

**Build.** 1 Opus-day. **Risks:** the first 10 s are quieter, which is exactly what FIRST10 and SWARM were built against (though neither moved the first minute: under-1-minute counts 243, 218, 230, 272 across 25c to 26b); desktop already loses 16% at 15 s.

## 5. Considered and not chosen

| Idea | Why not this week |
|---|---|
| (a) A longer first show, no boss until two friends are freed, a trail of 25 | Loss is even across stages, and the boss stage now completes at 74 to 81%. Swapping it for two more waves swaps one 10 to 15% loss for another. The trail of friends shipped in 26a (`pulse/FriendTrail`) and was flat. Expected +0 to 1 |
| (b) An always-on "next surprise in N seconds" countdown | Shipped in 26a (time milestones, mystery gifts, `CountdownCue`): flat. Curiosity is not what is missing |
| (d) Remove the win moment, chest and count-up | The seam loses about 4 of 43 points at about the same rate per second as play, so removing it moves the loss into the next wave. It is folded into `run` as a rule (rule 4), where it serves the run |
| A denser first minute | SWARM and FIRST10 did this; the first-minute count did not move |
| (e) A rival granny or a race as its own system | A second scoring system and new art. The contest it would add is what `hold` adds with parts that exist; if `hold` wins, a rival is the dressing for v1 |
| A commitment gate before `gameplayStart` | Selection, not retention, and whether a fit-test play is counted from `gameplayStart` is not verified. Belongs to the audience lane; conversion to play is 94% against a web-fit category average near 70%, so there is room if that lane wants it |
| Limited bombs, numbered puzzle levels | A different game (aim once, think); 3 or more days and a new verb. The option to raise if `hold` and `run` both fail |

## 6. Slots, Mon 28 Dec to Sat 2 Jan

One fit test a night, started 19:00 to 00:30 GMT, read after 07:00; no Poki actions 01:00 to 07:00; never Add Game. The structural lane has first call; the 3D lane's arms (`depth`, `r3d`) take the nights marked. One named factor a night. An arm that misses its gate by 23:00 does not go up: the fallback runs, or nothing does (an unread build teaches nothing).

| Night | Fit test | Fallback | Daytime build |
|---|---|---|---|
| Mon 28 | **`hold` v0 dealt 50/50** on 26b's base | `depth` if S1 has passed its acceptance; else no test | Opus A: `hold` v0 (brief 2.1) |
| Tue 29 | **`earn` dealt 50/50** (on `hold` if Monday read as win or promising, else on the plain base) | `depth` | Opus A starts `run`; Opus B (or Sonnet for the switches, Opus for the gate) builds `earn` in the morning |
| Wed 30 | **`run` dealt 50/50** | `depth` if not yet tested, else `r3d` after G1 | Opus A finishes `run` by 18:00 |
| Thu 31 | **Winners at 100%**: first pass attempt. New Year's Eve traffic: read with care | the best single arm at 100% | `hold` v1 (ranks, streak) if `hold` won |
| Fri 1 | **3D lane's night**: `r3d` if G1 passed, else `depth` | `run` if it slipped from Wednesday | fixes from Thursday's read |
| Sat 2 | **Winners at 100%**, second attempt, with whatever Wednesday to Friday proved | next single factor | none new |

Each morning the lead reads the night's test in ten lines against the decision table of its arm and sets the base. If Monday's `hold` is a kill, Wednesday's `run` is re-scoped that morning (no place restart, the run ends only at a boss lost) and may slip to Friday, with `depth` on Wednesday. If two 100% nights show no arm above 20% at 3 minutes, the roadmap's rule applies: stop adding, and raise the limited-bombs option with the owner.

**Usage.** The structural lane's share is 30% of the week: about 4 Opus-days of building (`hold` 0.75, `earn` 1, `run` 2, v1 or fixes 0.5) and one Sonnet read a morning.

## 7. What the audience study changed here

Read after drafting (`AUDIENCE_2026-12-28.md`). Three adjustments: (1) 71% of plays are phones and 13% tablets, so `hold` is tuned and gated at 414x896 with touch first, and its per-arm read is taken for Mobile before All. (2) Desktop's extra loss is at 15 s and at "still / wave" (a mouse that has stopped): that is a first-touch and frame problem for the audience lane, not a structural one, and no candidate here is aimed at it. (3) The study confirms the steady 5 to 7% a mark and has no audience fact (source, country, new or returning) that explains it, so the structural reading in section 1 stands unchallenged but also unconfirmed from outside the game.

## 8. For the owner

One decision is his before Thursday's 100% night, not before tonight's dealt half: `hold` makes the Garden losable (a knock-out restarts the place) for players who were built a game that could not be lost. The record says that is the direction that kept people (21b), and it keeps "nothing is punished for being hit". If he says no, Thursday runs `earn` and `run` without the place restart.
