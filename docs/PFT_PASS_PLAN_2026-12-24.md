# The plan to pass the next Player Fit Test (written 2026-12-24, after build 24b failed)

Bar: average playtime over 3 minutes **and** 25% of players at 3 minutes or more. Build 24b: 1m 53s, 11.2%. Source numbers: `docs/PFT_2026-12-24_24b_read.md`. Code read at main `3699174e` (and `armson`, which only switches the `pay` and `eng` arms on). Two models were run from the game's own pure rules while writing this (a throwaway vitest file, removed): `paceTimeline()` for the first four worlds and `fightBoss()` for the first three bosses. Nothing in `src/` was changed. Nothing here was seen on a screen or played.

## 0. The short version

1. **The first three minutes are mostly two boss fights that an ordinary player cannot win in time.** By the game's own paper model (`skill/bossFightModel.ts`), the Garden's villain takes a decent drag-back player 12 s, a tap-spammer 36 s, a casual puller 39 s, and a casual player who lobs (one throw every 1.2 s, 65% on him) **155 s**; his patience is 42 s (`BOSS_GIVE_UP_MS`). The Kitchen's: 16 / 45 / 51 / 197 s. Outside his 1.7 s open window a quick lob does a fifth of its damage (`GUARD.tink` 0.2), so the bar hardly moves. This is where 43% of boss starters go, and it is the same wall again in world two.
2. **Three minutes today is "inside the Kitchen's boss fight".** Workshop starts are 12% of plays and players at 3 minutes are 11%: the same people. To have 25 to 30% at 3:00 we need about 60% to finish the Garden and about 45% to finish the Kitchen, with each world still about 65 to 80 s long. We do not need a faster game; we need the stalls taken out and the time given back as new things.
3. **Only 11% ever get a second launcher** although the economy scripts three by 40 s. The launcher ladder is the game's long goal and its source of variety (each launcher now throws differently, `pay` and `eng`), and the players past five minutes are the ones who got several. The ladder is not reaching players.
4. **The average is the harder bar.** A model of the survival curve (section 1.4) says that even with 30% alive at 3:00, the average lands at about 2:50 to 3:05 unless those players then stay four more minutes. Worlds four to eight therefore matter as much as the first minute.

Three big bets: **(A) every boss in the first three worlds is a short, sure, loud win; (B) a new toy is put in the player's hands about every 30 seconds without asking, with one lent "wow" launcher in world two and one goal bar; (C) there is never nothing to shoot, on desktop above all.** Then one cliffhanger across the world seam at about 2:30, the measurement fixes, and a simulated gate before any upload.

Confidence (section 9): about 65% that the next test reaches 18% or more at 3 minutes and 2m 20s or more; about 30% that it passes both bars outright.

## 0.1 The owner's steer (2026-12-24, after reading the numbers), and how the plan takes it

His words in short: players may be bored because no exciting launcher comes fast enough; the Garden should be a FAST, high-accomplishment, feel-good taster so players feel progress and get hooked; then the climb gets harder from world two. This becomes the central bet, **"The Garden is the taster"**, and it changes three things in the sections below (where they disagree, this section wins):

1. **The lent top launcher comes in the Garden, at the boss, not in the Kitchen.** As the villain lands (about 0:35) a gift drops into Granny's hands by itself (no balloon to hit, nothing to tap): a top-tier-looking launcher with a screen-filling payload (vortex or wave), a ring counting 12 s round it. The player beats the first boss with it, loudly, in 10 to 15 s. The sure win is then the launcher's doing, something the player sees and feels, not a hidden hand; the rubber band of bet A stays underneath as the net (a player who throws nothing useful still wins by 22 s). At his fall the lent launcher flies to the far end of the goal bar as a lit silhouette with its padlock count: it is now the thing to want.
2. **The Garden ends at about 1:00 to 1:10 for a typical player (inside his 60 to 90 s) with: three waves cleared, a jackpot, two launchers of their own handed over (0:13 and at the win), a boss beaten with the big one, a singer freed, a sticker and the map.** No knock-out is possible in it.
3. **The climb starts in world two and is visible.** Kitchen: the player is back on their own launcher (the contrast is the hook: the second and third of their own are now wanted, and the bar to the next one is on screen all the time); the villain aims at Granny from his first phase, hearts can be lost and a knock-out is possible; his weak point is open but his fight is capped at 30 s, not 22. Workshop: a real guard window (3 s open in each cycle), bombs faster, cap 34 s. World four: the full guard, patience back (60 s), four waves. Jeopardy therefore rises one notch a world (world 1 none, world 2 hearts, world 3 timing, world 4 both and a boss who can get away), so it never goes slack and never arrives all at once.

**Sequence against 3:00 and 4:00:**

| Clock | Beat |
|---|---|
| 0:00 to 0:35 | Garden: cold open, three short waves, launcher 2 handed over at 0:13, the parade jackpot |
| 0:35 to 0:50 | boss 1 with the **lent top launcher**; he falls |
| 0:50 to 1:05 | cage, singer freed, launcher 3 handed over as the lent one flies to the bar's end; map card shows the next villain |
| 1:05 to 1:55 | Kitchen, three waves: own launchers, set piece, pinata, launcher 4 at about 1:40; first hearts at risk |
| 1:55 to 2:25 | boss 2 (aimed bombs, cap 30 s); launcher 5 on his fall |
| 2:25 to 2:35 | win card; the Workshop's villain steals the hoard chest (the cliffhanger) |
| 2:35 to 3:10 | Workshop waves 1 and 2; the chest is burst at about 2:55 to 3:10 and **the lent launcher is inside it for a second 12 s visit**: at 3:00 the player is either a hit away from it or holding it |
| 3:10 to 4:00 | Workshop wave 3, boss 3 (first guard window), win at about 3:55 |
| 4:00 to 4:10 | world four opens; **the first rare launcher is won for keeps on its first padlock at about 4:20**, so 4:00 also sits just before a prize |

So the "wow" is at 0:35 (well inside two minutes), it is taken away at 0:50, it is seen on the bar from then on, it comes back at about 3:00, and a rare one is kept at about 4:20. Changes to the packages: **P4 LEND** now triggers at boss 1's landing (hook in `BossShow.ts` or through `CarnivalExtras.ts`, not `CarnivalBoss.ts`) and again from the seam chest (with P7); acceptance: lent within 1 s of boss 1's landing, boss 1 beaten inside the 12 s by the casual profile in 9 of 10 seeded runs, owned launcher back at the win. **P1 BOSS** keeps world 1 as written, and uses caps of 30 / 34 s and the aimed-bomb tiers above for worlds 2 and 3 (world 2 aims from phase 1: `WORLD_TIERS` `[1, 1, 1]` stays as it is today; item 12's "rarer hearts in world 2" is dropped except the heart balloon at one heart). The row "1:10 to 1:24 the gift" in table 1.3 moves to 0:35, and the Kitchen opens straight into its first wave.

Risk of this ordering: the Kitchen's first wave may feel like a come-down after the big launcher. Two covers: launcher 3 (handed over at the win) is chosen to be the most different-feeling of the common ones (triple or bouncer), and the Kitchen's set piece is in its first wave.

## 1. A model of the session

### 1.1 Where a new player's first three minutes go today (build 24b)

Times from the world's first frame. "Driven" is `paceTimeline()` (a player who splashes everything at once); "typical" stretches it by what the recordings and the funnel show.

| Phase | Driven | Typical survivor | What happens | Share of all plays still there at its end |
|---|---|---|---|---|
| Load | n/a | 5 to 8 s before frame 0 | HTML bar | 95% |
| Cold open | 0 to 2.3 s | 0 to 3 s | villain menaces, cage flung to the corner | 91% reach wave 1 (desktop 83%) |
| Wave 1 | 2.3 to 7 s | 3 to 13 s | padlock 0 pops at 7 s; the buy card rises at 7 to 18 s and is mostly not tapped | 85% |
| Wave 2 | 9 to 18 s | 13 to 27 s | padlock 1 at 12 to 18 s | 71% |
| Wave 3 | 21 to 30 s | 27 to 45 s | the parade at +3.2 s, held up to 13 s; wave times out at 22 s | |
| Calm + boss landing | 30 to 33.5 s | 45 to 52 s | wall must stand empty 1 s (up to 6 s), then a 2.4 s landing | 51% meet the boss |
| Boss 1 | 12 s (skilled) | **40 to 70 s** (model: 36 to 155 s; gives up at 42 s, gloat, retry) | guard closed most of the time | ~29% beat him |
| Cage, win card, ad | about 8 s | 8 to 15 s | one hit on the cage (auto at 8 s), 3.3 s card, commercial break | 28% start the Kitchen |
| **Garden total** | **about 55 s** | **about 100 to 115 s** | | |
| Kitchen waves (4) | 1.6 to 37 s | about 55 s | | |
| Kitchen boss | 16 s (skilled) | **45 to 80 s** (model: 45 to 197 s) | | ~12% beat him |
| **Workshop starts** | about 2:05 | **about 3:30 to 4:00** | | 12% |

Read against Poki's histogram: alive at 1:00 is 49% (the boss is reached by 51%), at 2:00 22% (Kitchen starts 28%), at 3:00 11% (Workshop starts 12%). The model fits.

Of a surviving player's first 180 seconds, about **95 to 110 are spent in two boss fights**, about 55 in waves, about 15 in ceremonies. The waves are where players are happy (1.8% and 2.8% leave in waves 1 and 2); the game spends more than half of the measured window somewhere else.

### 1.2 What the funnel says each second is worth

| Step (24b) | Lost | Our target | Why reachable |
|---|---|---|---|
| Load to wave 1 | 9% (desktop 17%) | 7% | desktop first-shot fix; the rest is traffic we cannot fix |
| Wave 1 to 2 | 7% | 6% | already good |
| Wave 2 to 3 | 16% | 8% | first toy handed over inside wave 2; no card to read |
| Wave 3 to boss | **27%** | 8% | no parade hold, no calm, boss arrives over the stragglers |
| Boss to boss beaten | **43%** | 10% | bet A |
| Garden win to Kitchen | 5% | 5% | works; keep |
| Kitchen start to Kitchen won | ~56% | 25% | lent launcher, shorter round, sure boss |
| Workshop start to won | ~50% | 25% | cliffhanger, new toys, sure boss |

Multiply the targets: 0.93 x 0.94 x 0.92 x 0.92 x 0.90 = **67% free the Garden's singer at about 1:00**; x 0.95 x 0.75 = **48% win the Kitchen at about 2:20**; the Workshop is then at its second wave at 3:00, about 80% of its starters still in: **about 36 to 38% at 3:00** if every target is met. Halve the improvements and it is about 22 to 24%. That is the honest range: the bar sits in the middle of it.

### 1.3 The time budget we want (typical player, not a driven one)

| Clock | Beat | New thing | Open loop held |
|---|---|---|---|
| 0:00 to 0:03 | cold open (as now) | the villain, the caged singer | free the singer |
| 0:03 to 0:13 | wave 1, hint hand | first chain | padlock 1 of 3 |
| 0:13 | padlock 0 pops, **launcher 2 handed over** (no card) | a launcher that throws differently | bar restarts toward launcher 3 |
| 0:13 to 0:25 | wave 2 in formations | chains of 3 to 5 | padlock 2 of 3 |
| 0:25 to 0:35 | wave 3 **is** the golden parade (short, 8 s cap), villain's shadow over it | jackpot | |
| 0:33 to 0:36 | villain lands over the last balloons; **launcher 3 handed over as he lands** | "this one is for him" | his bar |
| 0:36 to 0:55 | boss 1: always open, bar falls on every hit, cannot knock out, ends by itself by 22 s | first boss win | |
| 0:55 to 1:05 | cage (auto after 2.5 s), win card (3.3 s), next villain shown with the next singer | sticker in the band, the map | next creature |
| 1:05 to 1:10 | Kitchen cold open (short) | new place, new villain, new cast | |
| **1:10 to 1:24** | **the gift: a top launcher lent for 12 s** | the "wow" (world-two surprise before 1:30) | its silhouette goes to the end of the goal bar |
| 1:24 to 1:55 | Kitchen waves 2 and 3 with the set piece and the pinata; **launcher 4 at about 1:40** | first big reward by 2:00 | |
| 1:55 to 2:20 | boss 2 (guard open, at most 28 s) | launcher 5 on his fall | |
| 2:20 to 2:32 | win card; **the Workshop's villain snatches the Kitchen's hoard chest and flies off with it** | cliffhanger | get the chest back |
| 2:32 to 3:10 | Workshop waves 1 and 2; the thief with the chest is on the wall from wave 1 and **bursts at about 2:55 to 3:10** | jackpot, launcher 6 | **at 3:00 the player is one or two hits from a jackpot** |
| 3:10 to 4:05 | Workshop wave 3, boss 3 (first with a real guard window, still capped at 32 s), win | lent launcher's second visit at about 3:20 | |
| 4:05 on | world four: four waves, first new verb (real guard, bombs that matter), a launcher every 45 to 60 s | | keep-forever copy of the lent launcher at world five |

Rules behind the table:

- A world is 65 to 80 s. We are not compressing content; we take roughly 60 s of stall out of the first two worlds and spend 25 s of it on new beats.
- Never more than 15 s without something new (launcher, moment, set piece, boss, lent launcher).
- Never more than 1.2 s with nothing to shoot.
- At 2:50 to 3:10 and at 3:50 to 4:10 the player is inside an open loop that is about to pay (goal-gradient). World ends are the natural exits; do not let one fall on 3:00.
- Nothing in the first three worlds has to be read, tapped as a menu, or waited for.

### 1.4 Why the average is the harder bar

Mean playtime is the area under the survival curve. With the targets met about half-way (alive at 1:00 60%, 2:00 40%, 3:00 28%): the first three minutes contribute about 95 to 100 s. The rest must come from the tail: 0.28 x (mean extra time of those alive at 3:00). On 24b the 56 players past 3 minutes stayed about 4 more minutes on average (11 in 3 to 4, 12 in 4 to 5, 33 past 5). 0.28 x 240 s = 67 s, total about 2:45. To clear 3:00 the tail must be both bigger (30%+) and no shallower than today. So worlds four to eight must not be left as they are (five plain waves, boss at 50 to 61 s driven, guard at 1.5 s, HP rising): section 3 items 8 and 9.

## 2. The big bets

### Bet A. Every boss of the first three worlds is a short, sure, loud win

**What.** (1) Worlds 1 and 2: the weak point is always open (no guard, no "tink"); world 3: open 3 s of every cycle; the real guard starts at world 4. (2) A rubber band, pure and capped: every hit does at least `maxHp / N` (N = 12, 14, 16 for worlds 1 to 3) and from a fight age of 12 s damage is multiplied by `1 + (age - 12 s) / 8 s`, so the fight ends for anyone who keeps throwing by about 22 / 28 / 32 s. A skilled player still wins in 10 to 14 s; the band only lifts those behind. (3) No give-up and no gloat in worlds 1 to 3 (`BOSS_GIVE_UP_MS` becomes per world: none, none, none, then 42 s). (4) World 1's boss never aims at Granny (`WORLD_TIERS[0].aimed` to `[0, 0, 0]`): 30 plays (5.5%) were knocked out in world 1. His bombs still fly and can be shot down. World 2 aims from phase 2 only. (5) The bar drops in visible chunks with a number on every hit, and his "nearly beaten" look (`FINISH.share`) starts at 40%.

**Files.** `src/scenes/carnival/skill/skill.data.ts` (`GUARD.openMsFirst`, `SKILL_HP_SCALE`), `skill/reloadRules.ts` (`openMsFor`: "always" for the first two), `skill/shotRules.ts` (`bossHitFor`: floor per hit), new `bosses/rubberBand.ts` + `bosses/rubberBand.data.ts` (pure), `BossDamage.ts` (248 lines: apply the band where damage is applied; **not** `CarnivalBoss.ts`, which is at 299, except replacing the `BOSS_GIVE_UP_MS` constant by a call, line-neutral), `boss.data.ts`, `bosses/placeBosses.data.ts` (`NEWCOMER_BOSS_HP`), `jeopardy/jeopardy.data.ts` (`WORLD_TIERS`, `BOSS_GRACE`), `jeopardy/mercy/mercy.data.ts` (`FINISH.share`), `skill/bossFightModel.ts` (teach the model the band), `bossBarRules.ts` / `BossBarTrail.ts` (chunks). Tests: `tests/unit/bossFightModel*.test.ts`, new `rubberBand.test.ts`.

**Difficulty** M. **Risk** low to medium: a boss that cannot be lost can feel hollow to the 6% who are already hooked; the guard and patience come back at world 4, and the skilled time is unchanged. The owner's 2026-12-23 note ("the boss looks about to die, then you die") points the same way.

**Expected effect.** Boss 1 beaten by 85 to 90% of starters, not 57%: +15 to 17 points of all plays into the Kitchen (28% to about 45% even before the other bets). Boss 2 likewise. It also moves the Kitchen's end from about 3:40 to about 2:20, which is what puts a second world's worth of players past 3:00. Largest single lever.

**Headless check.** Pure: `fightBoss(place, profile)` for five profiles (skilled, tap-spam, casual-pull, casual-lob at 1.2 s and 65%, child-lob at 1.8 s and 50%). Gate: Garden casual-lob at most 22 s, child-lob at most 28 s, skilled at least 8 s; Kitchen at most 28 / 34 s; Workshop at most 32 / 38 s; hearts lost in world 1's fight = 0. In Chrome: `__carnival.startBoss()` with the scripted player (`src/dev/carnivalRenderPlayer.ts`) throwing every 1.5 s at his body: beaten inside the cap at 1280x720 and 414x896.

### Bet B. A new toy about every 30 seconds, handed over, plus one lent "wow" and one goal bar

**What.** (1) **Hand-over, never a card, for the first six launchers.** The moment the bar fills the launcher bursts out and is in Granny's hands (the unlock moment, at most 1.5 s, spawning never pauses). The big buy card (`shop/cta/`) does not show before launcher 7; ten of ten playtesters saw it and two tapped it, and two left within 3 s of it rising. This repeats the gig game's lesson of 2026-12-07 (nobody pressed; handing over worked). (2) **A schedule held by the economy, not hoped for:** launcher 2 at about 0:13, 3 as boss 1 lands, 4 at about 1:40, 5 on boss 2's fall, 6 at the Workshop jackpot, then one every 45 to 60 s to launcher 12. `PACE.scriptedS` says 17 / 27 / 40 s today, yet only 11% reached a second: the first job of this package is to reproduce that with a casual scripted player and find the cause (suspects, in order: `BUY.minGapMs` 30 s; the card's `ignoreMs` 8 s plus the bar's own wait; nothing being earned during a 60 s boss fight; `PORTRAIT_PRICE` 2.4 against real phone income; the padlock top-up being paid only "after a shot of the player's own this round", commit `52a7a674`). (3) **Order the first six launchers for contrast**, not price: each must throw visibly differently from the last (single, triple, bouncer, rain, piercer, wave), using the `pay` payloads now on. That is the cheapest cure for "one pull, one pop, forever". (4) **The lent launcher** (the taste): 2 s into the Kitchen's first wave a gift balloon drifts in (it pops by itself after 4 s if not hit); for 12 s Granny holds a top-tier launcher with a screen-clearing payload (vortex or wave), a ring counting down round it; then it flies to the far end of the goal bar as a silhouette. It visits again at about 3:20 (a different one) and is won for keeps at world five. No rewarded ad is attached in the first three worlds (a prompt is a pause and a thing to read; the knock-out card keeps the only one). `coldopen/LentBlaster.ts` already does the lending but is switched off when `prize` is on. (5) **One goal bar**: the next launcher's picture fills with coins (exists: `shop/NextLauncherBar.ts`), the three padlocks sit on the cage (exists), and the lent launcher's silhouette sits beyond. Remove the tick sticker (`progress/tickSticker.ts`: shown to all ten, understood by none).

**Files.** `shop/shop.data.ts` (`BUY`), `shop/shopRules.ts` (`buyDue`), `shop/launcherEconomy.data.ts` (`PACE`, `MILESTONE`), `shop/launcherEconomy.ts` (`simulateJourney`, `ownedAfter`), `shop/cta/cta.data.ts`, `shop/cta/ctaRules.ts`, `shop/cta/buildBuyCta.ts` (from launcher 7), `shop/afford/affordSession.ts`, `unlock/unlock.data.ts`, `unlock/UnlockMoment.ts` (length, no pause), `launchers/catalog.data.ts` (the order of the first six), `progress/tickSticker.ts`. The lent launcher: new folder `lend/` (`LendMoment.ts`, `lendRules.ts`, `lend.data.ts`, `GiftBalloon.ts`), reusing `coldopen/LentBlaster.ts` for the swap of rig and power, one hook line in `CarnivalExtras.ts`. Tests: `launcherEconomy*.test.ts`, new `lendRules.test.ts`.

**Difficulty** M (hand-over and schedule) + M (lend). **Risk** medium: the unlock moment has many parts (`unlock/` is 25 files) and must not stall play; a launcher mid-boss must not reset the pull. The ladder is 78 long, so six in three minutes does not exhaust it (one a minute afterwards is over an hour).

**Expected effect.** Wave 2 to 3 loss from 16% toward 8% (a new toy arrives exactly where four of ten playtesters left "with nothing visibly wrong"); Kitchen survival from 44% toward 70% with the lent launcher and two hand-overs inside it; and the tail: every player past five minutes on 24b had three or more launchers. I cannot separate cause from correlation there; the mechanism (variety plus a visible next goal) is the one Poki's guide names.

**Headless check.** Pure: `simulateJourney('casual')` and `('child')` must own 2 by 15 s, 3 by 40 s, 4 by 105 s, 5 by 145 s, 6 by 190 s (child: 4 by 130 s). In Chrome with the scripted casual player on a fresh save, both ways up: read `prize`/hand-over times from the console's `measure` lines; assert no card is on screen before launcher 7, that targets alive never reads 0 for over 1.2 s across an unlock, and that the lent launcher starts between 66 and 80 s and ends 12 s later with the owned launcher back.

### Bet C. Never nothing to shoot; desktop first

**What.** (1) **The calm before the boss is removed in every world**: `BOSS_APPROACH.calmMs` 0 and `maxMs` 2,500; he lands over whatever is left (his landing's thud flings the stragglers, which pays). (2) **Between waves**: the wash already takes about 1 s; a flock of three coin balloons crosses during it so the wall is never empty (`MAX_EMPTY_MS` 350 becomes true between waves too, not only inside them). (3) **The idle ladder is brought forward**: at 2 s of stillness (not 3) a fat, slow, golden target drifts to where the crosshair or thumb last was; at 4 s (not 6.5) the lure fires; `LURE_COOLDOWN_MS` 40 s to 12 s. 58% of plays went still for 3 s and 15 to 26% of those left then. (4) **Waves end by wall time on slow phones**: a wave's timeout and the gaps are clocked in real ms, capped per frame, so a 6 fps phone does not see a 10 s empty garden (playtest 24a, players 4 and 8). (5) **Desktop**: the first mouse movement over the game makes the launcher throw one demonstration shot at what the cursor is on (`automaticShot`, which does not tell Poki play began), with a pulsing mouse-button picture at the cursor until the first click; Space throws at the cursor (many web players press it first); holding the button already repeats, so teach it with the same picture held down after the third click; the canvas takes focus on load. Auto-fire stays off (the owner chose click and drag-back on 2026-12-23), but note section 8: if desktop is still worse after this, it is the next thing to ask him. (6) **The win is play, not a film**: the cage's final lock breaks by itself after 2.5 s (not 8), and the coin rain of the win can be splashed while the card plays.

**Files.** `waves/waveThemes.data.ts` (`BOSS_APPROACH`, `WAVE_BEATS`), `waves/WaveFlow.ts`, `waves/waveBetween.ts`, `waveDirector.ts` (299 lines: only constants and calls swapped; anything new goes in a new `waves/fillFlock.ts`), `waves/BossShadow.ts`, `idle/idle.data.ts`, `idle/idleRules.ts`, `idle/IdleShow.ts`, `idle/attractRules.ts`, `controls/MouseControl.ts`, `controls/mouseRules.ts`, `controls/cursor/`, `FirstHand.ts`, `carnivalPlay.ts`, `carnival.data.ts` (`CAGE.finalAutoMs`), `src/main.ts` (focus). Tests: `idleRules.test.ts`, `mouseRules.test.ts`, `waveRules.test.ts`.

**Difficulty** M. **Risk** low; the one care is that demonstration and lure shots never count as the player's input for Poki (already the rule in `carnivalPlay.ts`).

**Expected effect.** Wave 3 to boss loss from 27% toward 10% together with section 3 item 1 (+10 points of all plays at the boss). Desktop: wave 1 reached by 83% toward 88%, and its idle-leavers (a quarter of idlers) cut; desktop is 24% of plays, so every 10 points of desktop survival is 2.4 points overall.

**Headless check.** A stillness probe in the scripted player: sample `__carnival.state().targets` every 100 ms for 240 s with a casual player; gate: longest run of 0 hittable targets at most 1.2 s (excluding the cold open, the win card and the world load), and boss start at most 1.5 s after the last wave's clear. Idle test: stop the player's input for 5 s in wave 2: a lure target appears by 2.1 s and a shot by 4.2 s. Desktop: dispatch only `mousemove` on a fresh profile: one demonstration shot within 600 ms, no `gameplayStart` in the SDK stub's log until a real click.

## 3. Smaller changes (each with files, size, risk, effect, check)

| # | Change | Files | Size | Risk | Effect and reasoning | Headless check |
|---|---|---|---|---|---|---|
| 1 | **Garden round reshaped**: wave 3 is the parade itself (5 balloons plus a few fillers, 8 s cap, `MOMENT_HOLD_MS.parade` 13 s to 6 s), villain's shadow looms during it. Wave timeout 22 s to 14 s in worlds 1 to 3 | `waves/placePace.data.ts`, `bigmoment/bigMoment.data.ts`, `bigmoment/bigMomentRules.ts`, `waves/waveRules.ts`, `waves/paceTimeline.ts` | S | low | wave 3 is where "sameness" is named; it becomes the first jackpot. Boss reached at 0:33 to 0:40 typical | `paceTimeline('garden')`: boss start at most 27 s driven, and at most 40 s with `DRIVEN.clearLagMs` 6,000 (a slow player); `PACE_TARGETS.bossStartMs` 45 s to 30 s |
| 2 | **Kitchen and Workshop rounds**: three waves plus the boss's (`slots [1,2,5]` with the set piece in 1 and the big moment in 2), not four; quota 0.7 | `waves/placePace.data.ts`, `setpiece/setPieces.data.ts` | S | low | the Kitchen is "a second long climb"; it becomes about 45 s of waves with three new things | timeline: Kitchen boss at most 30 s driven, at most 45 s slow; nothing-new gap at most 15 s |
| 3 | **Worlds 4 to 8 paced as the first three were**: four slots (`[1,2,3,5]`), quota 0.8, padlock after waves 1 and 3; plain five from world 9 | `waves/placePace.data.ts`, `waves/placePace.ts` | S | low | the average needs the 3-minute survivors to stay 4+ more minutes; toyshop's boss is at 50 to 61 s driven today | timeline for toyshop to disco: boss at most 42 s driven |
| 4 | **Bosses of worlds 4 to 8 capped by the rubber band at 40 s** for a casual puller (the band's N and start per world in one table) and patience 42 s to 60 s | `bosses/rubberBand.data.ts` (bet A's file) | S | low | same wall later would cut the tail | `fightBoss` worlds 4 to 8: casual-pull at most 40 s, casual-lob at most 55 s |
| 5 | **The seam cliffhanger**: as the Kitchen's win card ends, the Workshop's villain swoops through it, grabs the hoard chest and flies off; in the Workshop he hangs on the wall from wave 1 as a slow multi-hit target (6 splashes, the cap) and bursts into the jackpot. Same from Workshop to world 4 | `seam/` (the seam thief exists and sits out under `win`), `progress/hoard/hoardSeam.ts`, `win/cardSeam.ts`, `win/WinMoment.ts` (one hook) | M to L | medium (the win flow is intricate). Fallback if it slips: the chest simply rides in on the first wave of the next world as a pinata | turns the natural exit at about 2:25 into an open loop that pays at about 3:00 | scripted run to 200 s: the chest is on the wall at the Workshop's first frame and is burst between 170 and 195 s by the casual player |
| 6 | **First commercial break after world two, not world one** | `resume.ts` (`betweenWorlds`), `AdManager` threshold | S | low; fewer ads in a test session is of no account for a fit test | with the Garden at about 60 s, a break at 1:00 would stand between the first win and the lent launcher. On 24b only 5% left there, so the gain is small but free | unit test on the gate; SDK stub log shows no `commercialBreak` before `place/kitchen/complete` |
| 7 | **Kitchen memory and context loss**: make sure `release/releaseWorlds.ts` frees the last world's backdrop, boss, cast and unowned launchers **before** the next world's fetch; on `webglcontextlost` show a cover and restart the world at its current wave | `release/releaseWorlds.ts`, `win/winPrefetch.ts`, `sceneGuards.ts` | M | medium | the only playtester who reached the Kitchen lost the renderer there; 4 plays in the fit test | Chrome: count live textures (`game.textures.getTextureKeys().length`) after three world changes: no growth beyond one world's set; fire a fake `webglcontextlost` |
| 8 | **Frame-rate slide on phones** (35 to 8 fps in 13 s; 48 to 12 through the Garden): profile a 3-minute scripted run with CPU throttled 6x, find what accumulates (pool growth, tweens, bakes), and make the light mode (`lightFx()`) engage after 2 s under 28 fps | `fxBudget.ts`, `fxPool.ts`, `impact/`, `juice/`, `src/dev/carnivalPerf.ts` | M | low | four of ten playtest phones were in slow motion; fit-test devices are better (median 60) but the slow tail leaves first | `__carnivalPerf()` at 30 s and 180 s: object counts within 10% of each other; frame work not rising |
| 9 | **Robustness**: `roundRect` fallback (a plain path), quiet handling of "Cannot resume an interrupted AudioContext", `textures.exists` before every add on a rebuild | `rig/band/paintStrip.ts`, `rig/band/paintTies.ts` (or one `src/utils/roundRect.ts`), `src/audio/AudioBus.ts`, `carnivalLoad.ts` | S | none | about 2% of plays | unit test with a context lacking `roundRect`; turn test in Chrome shows no "Texture key already in use" |
| 10 | **A turned phone keeps its wave** (verify `turn/turnResume.ts` covers the first world's waves and the boss's health; two of ten playtesters turned and left on the restart) | `turn/turnRules.ts`, `turn/turnResume.ts` | S | low | sideways phones are common (2 of 10 began sideways) | Chrome: resize 414x896 to 896x414 in wave 2 and mid-boss: same wave, boss health kept, under 700 ms of cover |
| 11 | **Chains on a phone**: only 21% of phones reach a chain of five. Formations in waves 1 and 2 arrive as tight rows of three to five so one splash ripples (the cap upright is 5) | `waves/formations.ts`, `waves/formationRules.ts`, `chain/` data | S | low | the chain is the verb's skill and its loudest feedback; more players should see it in the first 20 s | scripted casual player: chain of 5 or more inside 25 s in 8 of 10 seeded runs |
| 12 | **Heart loss is rarer before world 3**: with bet A world 1 cannot knock out; world 2 gives the heart balloon whenever at one heart | `jeopardy/HeartSpawner.ts`, `jeopardy/jeopardy.data.ts` | S | low | 9.8% of plays hit a knock-out; each is a card and a stop | fight model: aimed bombs in world 1 = 0; sim: no knock-out for the child profile in worlds 1 and 2 |
| 13 | **Coming back from a hidden tab resumes on any touch** (no pause card to find and press) | `CarnivalPause.ts`, `hud/PauseHud.ts`, `hud/pauseHold.ts` | S | low | exit-intent fires in 28% of plays and 88% turn back; make the return free | Chrome: visibility hidden then visible, one pointerdown resumes |
| 14 | **The first frame after load already has targets in flight behind the villain** (the opening burst is thrown as he retreats, not after) | `coldopen/startColdOpen.ts`, `coldopen/coldOpen.data.ts`, `waveDirector.ts` (constant only) | S | low | 9% never reach wave 1; shave the first empty second | timeline: first hittable target at most 2.0 s |
| 15 | **Results or "round 2" paths never appear in worlds 1 to 3** (with no give-up there is no second lap; assert it) | `CarnivalResults.ts`, `resultsRules.ts` | S | none | removes a whole class of dead screens | sim: `carnival/run/end` never fires before `place/workshop/complete` |

## 4. Build order: work packages for parallel helpers

Ten packages, disjoint files except where a single hook line is named. Each helper works in its own worktree (`git worktree add .claude/worktrees/<name> -b <name> main`), runs `npx tsc --noEmit`, eslint, the unit tests it touched and `npm run budget`, keeps every `src/*.ts` at or under 300 lines, and writes what it did and what it did not see at the foot of this file. Start **all ten at once**; P0 and P9 are the gate and must land first.

**Files that are full (do not grow them):** `ArcStage.ts` 300, `CarnivalBoss.ts` 299, `CarnivalTarget.ts` 299, `waveDirector.ts` 299, `CarnivalBase.ts` 298, `CarnivalHits.ts` 296, `CarnivalFire.ts` 291. Changes there are swaps of a constant for a call, one line for one line; new behaviour goes in a new file reached through `CarnivalExtras.ts` (159 lines) or `sceneHosts.ts`.

**P0 MEASURE (S, first).** Make the next test readable (section 5). Files: `src/systems/btSession.ts`, `aliveMarks.ts`, `funnelBreakthrough.ts`, `funnelPlace.ts`, `funnelCarnival.ts`, `waveFunnel.ts`, `src/scenes/carnival/btHook.ts`, one line in `CarnivalBase.ts` (line 212: take the module-level session, do not make one), `tests/unit/experimentsFactorial.test.ts`, `tests/unit/plainBuild.test.ts`.

**P9 SIM GATE (M, first).** One command that says whether a build meets section 1.3. (a) A pure test, `tests/unit/sessionBudget.test.ts`, that chains `paceTimeline()` (with a slow player's `clearLagMs`), `fightBoss()` and the win and cold-open timings for worlds 1 to 5 and three profiles (child, casual, competent) and asserts the budget table. (b) A scripted headless run: extend `src/dev/carnivalRenderPlayer.ts` / `carnivalRenderScript.ts` with a casual profile (a throw every 1.2 s, 65% on something, a 2.5 s pause every 20 s) for phone (touch drags at 414x896) and desktop (clicks at 1280x720), driven by `tools/` over DevTools with **one** Chrome (`--js-flags=--max-old-space-size=1024`, closed at the end), 240 s of game time through the stepper; it writes `reports/pft-gate-<build>.json`: the time of every phase, every gap with nothing to shoot, launchers by time, each boss's length, hearts lost, errors, object counts at 30 and 180 s. Files: `src/dev/carnivalRender*.ts`, `tools/pft-gate.mjs` (new), the new test. No game file.

**P1 BOSS (M).** Bet A and items 4 and 12 as specified. Files listed under bet A. Acceptance: the `fightBoss` gates of bet A and item 4.

**P2 PACE (S to M).** Items 1, 2, 3, 14 and the boss-approach part of bet C (no calm; he lands over the stragglers). Files: `waves/placePace.data.ts`, `placePace.ts`, `paceTimeline.ts`, `waveThemes.data.ts`, `waveRules.ts`, `WaveFlow.ts`, `BossShadow.ts`, `bigmoment/*`, `setpiece/setPieces.data.ts`, `coldopen/coldOpen.data.ts`, `coldopen/startColdOpen.ts`, constants only in `waveDirector.ts`. Acceptance: the timeline gates of items 1 to 3.

**P3 TOYS (M).** Bet B parts 1, 2, 3, 5. First reproduce "only 11% get a second launcher" with the casual scripted player and write the cause down; then fix. Files listed under bet B except `lend/`. Acceptance: the `simulateJourney` gates and the in-Chrome hand-over times.

**P4 LEND (M).** Bet B part 4. Files: new `src/scenes/carnival/lend/`, `coldopen/LentBlaster.ts`, one hook line in `CarnivalExtras.ts`. Two existing measure names are reused (section 5). Acceptance: lent between 66 and 80 s of a casual run, 12 s long, owned launcher back, silhouette at the bar's end, nothing lent during a boss, a cold open or a card.

**P5 FLOW (M).** Bet C parts 2, 3, 4, 6 and item 13: the between-wave flock (`waves/fillFlock.ts`, new), the earlier idle ladder (`idle/*`), wall-time wave clocks, the 2.5 s cage, the splashable win rain (`win/WinFx.ts`), resume on any touch (`CarnivalPause.ts`, `hud/*`). One hook line in `CarnivalExtras.ts`. Acceptance: the stillness probe.

**P6 DESKTOP (S to M).** Bet C part 5. Files: `controls/MouseControl.ts`, `controls/mouseRules.ts`, `controls/cursor/*`, `FirstHand.ts`, `carnivalPlay.ts`, `src/main.ts`. Acceptance: the mouse-only checks of bet C, at 1280x720 and 640x360.

**P7 SEAM (M to L, has a fallback).** Item 5 and item 6. Files: `seam/*`, `progress/hoard/hoardSeam.ts`, `win/cardSeam.ts`, one hook in `win/WinMoment.ts`, `resume.ts`. If the swoop through the card is not solid in six hours, ship the fallback (the chest rides in with the next world's first wave) and say so.

**P8 STURDY (M).** Items 7, 8, 9, 10, 11, 15. Files: `release/releaseWorlds.ts`, `win/winPrefetch.ts`, `sceneGuards.ts`, `fxBudget.ts`, `fxPool.ts`, `rig/band/paintStrip.ts`, `paintTies.ts`, `src/audio/AudioBus.ts`, `carnivalLoad.ts`, `turn/*`, `waves/formations.ts`, `formationRules.ts`, `CarnivalResults.ts`. (P8 and P2 both touch waves but not the same files; P8 and P7 both touch `win/` but P8 only `winPrefetch.ts`.)

**Clock (GMT; now about 15:00 on 24 December).**

| When | What |
|---|---|
| 15:00 to 23:00 | all ten packages built in parallel; P0 and P9 merged by about 19:00 |
| 23:00 to 02:00 | merge in the order P0, P9, P2, P1, P5, P6, P3, P4, P8, P7; run the gate after each merge; fix |
| 02:00 to 06:30 | gate at both sizes; a second pass on whatever fails; plain build, budget, the built page driven with the SDK stub (event order strict). **No Poki-visible action in this window** |
| 07:00 | upload from the Versions page; Inspector's SDK Basics; one desktop and one mobile playtest of ten |
| about 08:30 to 10:00 | watch both batches (frames and data files) for anything broken or confusing only; fix; re-upload if needed |
| after that | the Player Fit Test, on the owner's standing go-ahead of 2026-12-24, only if the gate passes and the playtests show nothing broken. Never Add Game |

**Do not start the fit test** if any of these is true: the gate's casual profile meets boss 1 after 42 s or beats him after 65 s; any gap with nothing to shoot over 1.5 s outside a card; fewer than five launchers by 190 s; a knock-out in world 1; an error in the console; the playtests show a control or a card nobody understands.

## 5. Measurement fixes (inside the 120-name budget)

The plain build names 119 of 120. Poki keeps every name for ever, so we **replace** rather than add, and reuse a name only where its meaning stays the same.

**Names given up (about 37):**

- The tagged survival marks: `exp/<factor>-on/alive-<s>`, 4 factors x 7 marks = 28 names that all carry the same number, since no factor is dealt in a plain build. Stop emitting them (`tagged()` in `funnelBreakthrough.ts` only when `BT_TEST`).
- `garden/wave-4/start`, `garden/wave-5/start` (the Garden plays three waves): 2.
- `idle/3/start`, `idle/5/start`: 2 (replaced below).
- The generic `carnival/wave-<n>` and `carnival/boss-<n>` names past what the place names already say (`funnelCarnival.ts` reports waves 1 to 12 and bosses 1 to 5): keep none of them; about 15. Confirm the count with the test before spending it.

**Names taken (about 34):**

| Names | Count | Answers |
|---|---|---|
| `alive/<15, 30, 45, 60, 90, 120, 150, 180, 240, 300, 480>/start`, from **one module-level session clock** that survives the scene restart at every world (the fault found on 24b: `CarnivalBase.ts` made a new `BreakthroughSession` per world) | 11 | the survival curve in live seconds, comparable with Poki's histogram |
| `garden/wave-<1..3>/complete` | 3 | per-wave clear in world 1 (the `start` names stay) |
| `garden/boss-1/complete`, `garden/boss-1/fail` (fail = a knock-out in the fight; with bet A it should be about zero) | 2 | boss win, directly |
| `kitchen/wave-<1..3>/start`, `kitchen/boss-1/start`, `kitchen/boss-1/complete` | 5 | where world two loses its 56% |
| `workshop/boss-1/start`, `workshop/boss-1/complete` | 2 | the seam and world three |
| `still/<wave, between, boss, card, win>/start`: the first time 3 s pass with no shot in each kind of phase | 5 | where the idle gaps are (replaces `idle/3`, `idle/5`) |
| `leave/<open, wave, between, boss, card, win, lent>/start`, sent on `pagehide` or on the page going hidden for good (best effort; Poki's own "Left" column stays the main read) | 7 | the idle-leave marker: which phase the player was in |
| `lend/1/start`, `lend/1/complete` (the gift popped; the 12 s played out) | 2 | whether the taste is taken and whether players stay through it |
| `prize/<1..6>` are **kept with the same meaning** (a launcher gained), now for hand-overs too | 0 | toys by count |

Rules for the helper: the budget test in `tests/unit/experimentsFactorial.test.ts` is the judge (keep the plain build at or under 119); a name is never reused for a different question; times-to-event are read from Poki's table, not encoded in names; one line in this file lists every name dropped and every name added.

Also record, as plain console lines the playtest data files will show (no names spent): the boss fight's length and hits at his fall, and the time of each hand-over.

## 6. How each claim is checked before upload

| Claim | Check | Where |
|---|---|---|
| Boss 1 met by 0:40 for a slow player | `paceTimeline` with `clearLagMs` 6,000 | P2's unit test |
| Boss 1 beaten by anyone who throws | `fightBoss` gates | P1's unit test |
| A toy every 30 to 45 s | `simulateJourney` gates and the scripted run's hand-over times | P3 |
| Nothing-to-shoot gaps at most 1.2 s | stillness probe over 240 s, both sizes | P9 with P5 |
| World 2 surprise by 1:30, jackpot at about 3:00 | scripted casual run's timeline in `reports/pft-gate-*.json` | P9 with P4, P7 |
| The session budget of 1.3 as a whole | `tests/unit/sessionBudget.test.ts` | P9 |
| No memory growth, no slide in frame work | object and texture counts at 30 s and 180 s, CPU throttled | P8 |
| Poki events still strictly alternate; no ad before world 2's end | built page with the SDK stub | integration |

The scripted player is not a newcomer. Every earlier bot overstated real players by two to five times (the gig game's income, the show's acts). So the gate uses the **child and casual** profiles with deliberate pauses, never the driven one, and the gates are set with room (boss 1 beaten in 22 s by the model so that real players land near 30).

## 7. What is deliberately not in this plan

- A new verb or a new mode. Twenty-four hours and one test request; the verb is being varied through launchers that already exist.
- A rewarded ad for the lent launcher in the opening minutes. A prompt is a stop and has to be read; the fit test measures play time. Worth trying after a pass.
- Auto-fire on desktop (the owner's choice). See risks.
- Daily hooks, streaks across sessions, the "my journey" shelf at launch: they act on a second session; the fit test is one session.
- Thumbnails, Poki settings, Add Game.

## 8. Risks, and what would make this wrong

1. **How Poki counts playtime is not known to us.** If only time between `gameplayStart` and `gameplayStop` counts, every card, gloat and win moment is unpaid time, and bet C part 6 (the win stays play) matters more; if the page's whole visit counts, the load matters more. Either way the plan removes stops. Worth one question to Poki's developer support.
2. **Some traffic cannot be kept.** About 9% of plays never give an input (17% on desktop). If the fit test counts those plays, they are near-zero sessions that pull the average down by about 10 s and make 25% need 27.5% of the real players.
3. **The average.** Section 1.4: the tail has to hold. If worlds four to eight lose players at the Kitchen's present rate the test fails on the average even with 25% at 3:00. Items 3 and 4 are the cover; they are tuned on paper only.
4. **A sure-win boss may bore the keen.** The 33 players past five minutes liked the game as it was. The skilled time-to-win is unchanged and the real guard returns at world 4, but if `chain/8` or later-world starts fall among long sessions, the band is too strong: lower it first in world 3.
5. **We may be wrong about why the second launcher does not arrive.** If the cause is income (players earn far less than the "casual" model) rather than the card and the gap, the hand-over schedule must be driven by the clock and milestones, not by gold, for the first six. P3 is told to find out first and may switch to milestone hand-overs outright.
6. **"Too fast" was the owner's diagnosis on 2026-12-21.** This plan adds a launcher every 30 s and removes pauses. The difference from the December 7 cycle: world length is held at 65 to 80 s, one thing happens at a time, nothing new needs reading, and the pauses removed are empty ones (a wall with nothing on it, a bar that does not move). If the playtest videos show players overwhelmed at 0:13 or 0:35, move launcher 3 to boss 1's fall.
7. **Integration.** Ten branches into files that sit at 296 to 300 lines, and `win/`, `unlock/` and `shop/` are intricate. The merge order puts the pure, data-only packages first; P7 has a fallback; P4 can be switched off by one constant (`LEND_ON`) if it misbehaves.
8. **Phones in slow motion.** If the frame-rate slide is real on fit-test devices (median was 60, so probably the tail only), every timing above stretches. Wall-time clocks (bet C part 4) keep the budget honest on slow phones.
9. **Desktop may simply need auto-fire.** Desktop is worse at every step and its idlers leave at twice the phone rate. If the next test shows desktop still under phone after P6, the evidence for asking the owner to revisit auto-fire on a mouse will be strong.
10. **Two requests a day.** If the gate or the playtests are not clean by late morning on the 25th, it is better to spend the day fixing and test on the 26th than to burn a request on a build with a known hole.

## 9. Confidence

- That the diagnosis is right (boss grind is the main sink; toys not arriving; dead time): **high**. It rests on the funnel, the playtest frames and the game's own fight model, and all three agree.
- That the build lifts both numbers clearly (18% or more at 3 minutes, 2m 20s or more average): **about 65%**.
- That it passes both bars on the next test: **about 30%**. The 3-minute share can reach 25 to 35% if most targets in 1.2 are met; the 3-minute average needs that and a tail no shallower than today's.
- If it misses, the new events (section 5) will say which of the three seams (boss 1, the Kitchen, 2:20 to 3:00) is still open, which no test so far has been able to say.

## P1 BOSS, as built (branch `pass-p1`)

- **Rubber band** (`src/scenes/carnival/bosses/rubberBand.ts`, numbers in `rubberBand.data.ts`): a landed hit takes at least `maxHp / N` (N 12 / 14 / 16 / 18 for worlds 1 / 2 / 3 / 4 to 8), at most once a second (`FLOOR_ONCE_MS`, so tapping faster than a throw a second earns no more of it), never on a lob the guard tinks; from `startMs` (10 / 15 / 14 / 18 s) every hit is multiplied by `1 + (age - start) / ramp` (ramp 7 / 9 / 8 / 9 s). No band from world 9. Applied where damage lands: `BossDamage.banded()` called from one swapped line of `CarnivalBoss.hit`.
- **Patience** per world (`patienceMs`): none in worlds 1 to 3 (no give-up, no gloat), 60 s in worlds 4 to 8, 42 s after. Swapped for `BOSS_GIVE_UP_MS` in `CarnivalBoss` (line-neutral; 299 lines).
- **Guard**: worlds 1 and 2 never cover the weak point (`GUARD.alwaysOpenUpTo`, `guardOpenIn`, one line in `BossAttacks.open`); world 3 is open 3 s after each attack (`openMsFirst[2]`); the full guard from world 4.
- **Jeopardy a notch a world**: world 1 aims nothing (`WORLD_TIERS` `[0, 0, 0]`), has no lunge (`BIG_TIERS` row with `max: 0`) and never takes the last heart (`keepsLastHeart`, `Jeopardy._spared`: the hit lands, a blink, no heart); world 2 aims from phase 1 (1.2 s, 0.8); world 3 faster (1.12 s, 0.85); worlds 4 to 8 as before (1.05 s, 0.9).
- **Bar**: 12 notches cut the boss bar into chunks (`BOSS_BAR_NOTCHES`, `BossBarTrail`), a longer gold chunk and a bigger pop; "nearly beaten" from 40% (`FINISH.share`). No new floating number (each hit already floats its gold).
- **Model** (`fightBoss(..., band = true)`, profiles `CASUAL_PULL`, `CASUAL_LOB`, `CHILD_LOB`), seconds with the band (without): Garden skilled 12.3, tap-spam 12.4 (24.6), casual-pull 19.8 (33.3), casual-lob 17.1 (92.7), child-lob 25.4 (192.8); Kitchen casual-lob 21.9, child-lob 32.6; Workshop casual-lob 27.9, child-lob 36.3; worlds 4 to 8 casual-pull 30.3, casual-lob 33.9. Gates in `tests/unit/rubberBand.test.ts`.
- **Seen**: headless Chrome, Garden boss driven by `debug().hurtBoss(1)` at 65% of 1.5 s beats: beaten 13.6 s into the fight at 414x896; bar notches visible. **Not seen**: a real thrown fight, touch, sound, worlds 2 to 8 on screen.

## P2 PACE, as built (branch `pass-p2`)

- **Garden:** wave 3 is the golden parade (its five balloons plus 4 others, an 8 s clock, the parade enters 0.8 s in, `MOMENT_HOLD_MS.parade` 6 s, the parade crosses in 6 s not 9 so upright the last balloon is seen); Garden quota 0.7 (was 0.8). The boss's shadow hangs faint behind the creatures through the last wave (`shadowLooms`, `BossShadow.foreshadow`).
- **No calm:** `BOSS_APPROACH.calmMs` 0, `maxMs` 2,500; the last wave has no breather (`WaveFlow`), so he lands about 0.65 s after the last clear (the wash) over whatever is left. The shadow's loom has its own `loomMs` 900.
- **Kitchen and Workshop:** slots `[1, 2, 5]`, the star set piece in wave 1 and the big moment in wave 2 (`pieceIn`, `momentIn` read by `featurePlan`), padlocks after waves 1 and 2. Quota: Kitchen 0.65, Workshop 0.7 (the plan said 0.7 for both; the Kitchen at 0.7 met its boss at 30.6 s with formations of four).
- **Worlds 4 to 8:** `MIDDLE_PACE` slots `[1, 2, 3, 5]`, padlocks after 1 and 3, quota **0.65** (the plan said 0.8; at 0.8 Disco met the boss at 46.6 s, at 0.7 Bowling at 43.3 s). Plain five from world nine.
- **Wave clock:** 14 s in worlds 1 to 3 (`OPENING_WAVE_TIMEOUT_MS`), 8 s for a parade wave, 22 s elsewhere (`waves/paceSetup.ts`, read by the director and the timeline).
- **Cold open:** the first wave is thrown 500 ms before the villain turns to go (`WAVES_LEAD_MS`, `wavesFromMs`): first target at 1.75 s (Garden), 1.1 s (later worlds).
- **Model change:** `paceTimeline` no longer counts a padlock's whole prize show (1.86 s) as lost; the break and the flight play over the next beats, and only the slow motion and the crack's freeze (650 ms, `DRIVEN.lockLostMs`) is counted. It takes an optional slow-player lag.
- **Timeline gates (all launcher group sizes):** Garden boss at most 26.6 s driven, 36.0 s slow (`SLOW_CLEAR_LAG_MS` 6,000); Kitchen 27.4 / 38.6 s; Workshop 30.0 / 37.6 s; worlds 4 to 8 at most 40.8 s driven; nothing-new gap at most 15 s.
- **Headless Chrome** (dev server, fresh profile, a bot splashing each creature 0.7 s or 2.5 s after it is on screen; the game's own clock): first target 1.75 to 1.78 s, villain turns 2.25 s; boss lands at 16.3 s (1280x720, 0.7 s), 23.9 s (1280x720, 2.5 s), 25.8 s (414x896, 0.7 s), 28.3 s (414x896, 2.5 s); last clear to boss 0.65 to 0.8 s; parade wave 3.9 to 6.9 s; no console error. Not seen: the shadow over the parade (no screenshot taken), touch, sound, a real phone, the Kitchen in Chrome.

## P3 TOYS, as built (branch `pass-p3`)

- **Cause of "only 11% get a second launcher"**, reproduced with the P9 casual player on `d7047ce5` (`reports/pft-gate-p3-before.json`, both sizes: one launcher bought, then nothing for 240 s while the bank grew to 20,000 to 35,000 gold). Not income. (1) The first padlock topped the bank up at 3.8 s, but the big buy card stood for its 8 s `ignoreMs` before letting the bar open: launcher 2 came at 13.7 to 14.9 s, not 5 s. (2) The second padlock (17 s) filled the bar for launcher 3 inside the 30 s `BUY.minGapMs`; by the time the gap passed the villain was out (upright the bar steps aside for him, so the shop is "busy"). (3) After the fight the card came back as a **calm** offer (`affordCue`: a big cue had played less than `AFFORD_CUE.bigEveryMs` 60 s before, the auto-purchase of launcher 2), and a calm card holds the bar (`gate.hold`) and is never let go to open by itself: the launcher waits for a tap on the card for the rest of the session, every world. The padlock gold needing `ownShots > 0` was not involved.
- **Hand-over** (`shop/handover.ts`, `handover.data.ts`): launchers 2 to 6 (ladder rungs 1 to 5) never show the card and open by themselves (the unlock moment as before: no input taken), at most one every `HANDOVER.gapMs` 25 s and never while a villain is out. Every padlock and every villain's fall tops the bank up to the next one's price in any world (`padlockGold`, new `villainBurst`; idle tabs still get nothing); the opening waits for the gap. From launcher 7 the shop is as before (gold, 30 s gap, the card). `commitPurchase` (gold, ownership and equip in one write) is unchanged; `ReadyGate` and `buyDue` take the gap per launcher (`buyGapMs`).
- **Model**: `simulateJourney` keeps the gap per launcher and plays the first three worlds short (`openingS` 85 / 65 / 50 s for child / casual / competent, `OPENING_WORLDS`). Casual buys at 14, 45, 79, 110, 144 s; child 19, 49, 76, 104, 134. Tests: new `tests/unit/handover.test.ts`; in `launcherEconomy.test.ts` the child row of the spec table is raised to 5 / 7 / 11 / 15 / 22 and the casual one to 5 / 7 / 13 / 20 / 30 (15 minutes on unchanged), the Garden gives two launchers (was "four owned"), the bet-B gate is a test, and the flat-multiple comparison allows three gaps' slack for the first purchases after the hand-overs. Prices, the coin multiples and the six-hour total are unchanged.
- **Tick sticker**: a plain wave clear no longer pops the tick stone (`Stickers._watchWaves`); a clean wave keeps its WOW.
- **Not done**: the contrast reorder of the first six. Today they are bomb, rapid, triple, puddle, lobber, bouncer, each different from the last (an existing test); moving rows breaks the generated ladder floor table, the launcher kit's art order and the pay checks (9 tests), too much for tonight. "One goal bar" needed nothing beyond removing the card for the first six (the bar already fills with gold toward the next launcher).
- **In-Chrome gate** (`reports/pft-gate-p3.json`, casual, fresh save, game time): desktop 1280x720 hand-overs at 7.5, 54, 81, 127, 155 s (all five targets met); phone 414x896 at 7.5, 67.5, 94, 149, 176 s (launcher 3 2.5 s after "about 65", launcher 5 3.6 s after 145: the harness's phone Kitchen boss lasts about 48 s). No card before launcher 7, no console error. The harness still reports every boss "not beaten" (the coordinator's known artefact; the worlds advance). Not seen on screen, not tried by touch on a real phone, no sound.
