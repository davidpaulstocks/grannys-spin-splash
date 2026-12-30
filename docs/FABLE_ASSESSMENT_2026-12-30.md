# Fable assessment, 30 December 2026: why players leave, and what to build next

Strategic review of Granny Spin Splash (the Carnival, 3D build) against Poki's Player Fit Test (average playtime over 3 minutes and at least 25% of players at 3 minutes or more), written 30 Dec 2026 between 09:40 and 11:30 GMT. Read-only on source. Nothing on Poki was opened or changed.

**How it was made.** I read the docs named in the brief and the fit-test and playtest reads from 8 to 30 Dec. I then played the Garden myself in headless Chrome with fresh saves, thirteen scripted sessions at 414x896 (touch), 1280x720, 1031x580, 836x470 and 640x360 (mouse), with a screenshot every 0.5 to 3 s and the game's own state and Poki events logged each second. The code moved under me three times, so each session names its commit: `81c24004` (3D for everyone), `b2b68bc0` (plus farvisible, scarecrow, firstminute, v3life) and `0c147a15` (build 30c: plus v1look, v4cam, v5env). I also measured load time and bytes on the plain build that became 30c under a throttled network and processor. Three read-only helpers mapped the code; I checked the claims I rely on in the files myself.

**Limits, stated once.** The players were scripts, not children. No sound was heard (Chrome was muted). No real phone, thumb or phone graphics chip was involved: my frame rates are a Mac's and say nothing about phones. I did not see Poki's dashboards: the 30b fit test's per-arm numbers and the 30c playtest are unread by me. Every effect size below is judgement unless it has a number and a source beside it.

---

## 0. One page

**The verdict.** The 3D Garden is the best-looking thing this project has made, and it is not the reason players stay or go. Seven fit tests in a row (25b, 25c, 25f, 26a, 26b, 28a, 30b: 1m56, 1m46, 2m03, 2m01, 1m40, 1m48, and 1m46 at 500 plays for 30b by this morning's log) are one number, about 1m51, inside the noise of a 500-play test (plus or minus about 19 s between any two tests). Nothing built since 25 Dec has been shown to move it, the 3D included.

**Five findings.**

1. **The leak is in the waves, not in the bosses, the win or the change of world.** From the 26a and 25f funnels, players leave wave play at roughly 1.0 to 1.9% a second and the boss-and-win stretch at roughly 0.4 to 0.9% a second, in all three first worlds (a sawtooth: up in waves, down in bosses). The pass line needs about 0.65% a second. Bosses are already near it. Waves are at two to three times it.
2. **Since 26 Dec the Garden has been made longer and thinner, by sensible steps taken on one adult's phone.** The first boss moved from 18 to 48 s (25c to 26a recordings) to 51 to 93 s (my runs). The first new launcher moved from under 45 s to 82 to 117 s. One bomb now pops exactly one creature (`oneBolt` sets `splash` and `landSplash` to 0), Chain Splash is off in the Garden, all level perks but size are zeroed and the level bar is hidden, there is no gold total on screen, there is no choice of launcher, and a miss resets the chain. The three mechanics with the only positive fit-test signal in this project (the crowd that chains, the level that grows, the pick) are muted in the one world every player sees.
3. **The best moment is at second 6, it is free, and then the game gets quieter.** In build 30c my first two throws set off a chain of 21 and paid 1,659 gold. After that it is one pop a throw for 45 seconds. By 60 s a phone tapper had 74 pops from 25 of their own hits: two thirds of what happens is done for the player. A player who never touches the screen clears wave 1, breaks the first padlock and gets a chain of 16.
4. **A fifth to a third of players are gone in 15 seconds, and the 3D path makes the wait before those seconds longer.** On the 30c build at 9 Mbps and a 4x slower processor the 3D game is playable 6.5 s after the click and the 2D one 4.1 s; at 3 Mbps, 13.9 s against 8.6 s. Every player, 2D or 3D, downloads three.js and the eight scenes of the retired games inside the main script (3.49 MB, 1.14 MB gzipped). On an upright phone the things to hit fill the band from 17% to 36% of the screen's height; the launcher fills the bottom 30%. A mouse gets none of the finger's help and my clicker hit 33 to 60%.
5. **The loop cannot learn.** Changes go in by the dozen and the headline number cannot tell them apart, arms that measured worse stay on (`hold` on 28a, still dealt to half of sessions), built arms are never dealt (`gardenlen`), the 3D arm went to 100% before its own 50/50 test was read, the thumbnail changed mid-series, and no build is held by a real thumb before upload. Many systems now cancel each other (section 1.6 lists them).

**Keep:** the bosses, the opening burst, the diorama and its gang, the 90 modelled launchers, a build with no errors in any session I ran, and the arm and funnel machinery, which is good and under-used.

**What I would do in the next 24 hours** (section 3): read 30b by arm before anything else; clear the dead arms; then two fit tests, each a dealt 2x2 with per-arm marks. Tonight `quick` (Garden boss by 30 s) against `tapfirst` (a finger taps to throw), on a base with the load cut, the score back on screen, mouse help and no empty lawn. Tomorrow `splash` (one bomb, one big splash) against `build` (perks live, a pick at the first boss).

**Honest odds.** That tonight's build beats 2m03 and 19.8%: about one in three. That either of the next two tests passes: under one in twenty. For 25% at 3 minutes the leave rate from 15 s to 180 s has to fall by about 40%. For the average as well, either it falls by about 65% (so 40% of players reach 3 minutes) or the players who stay go from about 6 minutes to about 9. That is two or three compounding wins, not one, which is why each has to be measured alone.

---

## 1. Diagnosis

### 1.1 The bar, in arithmetic

| | Now (25f, the best) | Needed |
|---|---|---|
| Average playtime | 2m03 | over 3m00 |
| At 3 minutes or more | 19.8% | 25% |
| Gone inside 1 minute | 44% | about 30 to 35% (Snake Island's passing version lost 29%) |
| Leave rate, 15 s to 180 s | about 1.1% a second | about 0.65% a second |
| Players past 3 minutes stay, on average | about 6.1 min (worked from 25f's bars) | about 6 min if 40% get there (today's tail is enough); about 9 min if only 25% do |

Two things follow. The average is the harder bar: a quarter at 3 minutes with today's tail gives about 2m17, not 3m00. So either 40% must reach 3 minutes (a leave rate of about 0.38% a second, which no stretch of this game has ever shown) or the stayers must stay half as long again. And single fit tests cannot see small gains: with about 500 plays the average has a 95% range of about plus or minus 14 s, so two tests differ by up to 19 s by chance; the share at 3 minutes differs by up to 4.7 points by chance. A dealt arm of 250 against 250 sees only 8 to 9 points at 60 s and about 6 points at 180 s. Plan for winners to be confirmed twice.

### 1.2 Finding 1: waves leak, bosses hold

Step-to-step counts from Game Events (share of plays that started each), with segment lengths taken from the same builds' playtest timings. The lengths are my estimates (plus or minus a third); the pattern does not depend on them.

| Segment (26a, 672 plays) | Started, start to end | Kept | About | Leave rate |
|---|---|---|---|---|
| Garden wave 1 | 90% to 72% | 80% | 12 s | 1.9% a s |
| Garden wave 2 | 72% to 60% | 83% | 10 s | 1.8% |
| Garden wave 3 | 60% to 51% | 85% | 9 s | 1.8% |
| **Garden boss, chest, cage, card, load** | 51% to 39% | 76% | 30 s | **0.9%** |
| Kitchen wave 1 (new place) | 39% to 36% | 92% | 15 s | 0.5% |
| Kitchen waves 2 and 3 | 36% to 25% | 69% | 23 s | 1.6% |
| **Kitchen boss and seam** | 25% to 21% | 84% | 28 s | **0.6%** |
| Workshop waves | 21% to 15% | 71% | 35 s | 1.0% |
| **Workshop boss and seam** | 15% to 13% | 87% | 35 s | **0.4%** |

25f gives the same shape, less sharply (Garden waves 1 and 2 at 1.9 to 2.0%, wave 3 and the boss stretch both about 1.15%; Kitchen waves 1.1%, Kitchen boss 0.9%; Workshop 0.7% and 0.5%); its boss was harder (73% completed, 81% in 26a).

What this says:

- **The boss-and-win stretch leaks at half to three quarters of the rate of the waves before it**, in every world, and the next world's waves go back up. It is content, not just survivors getting hardier.
- The seam and the win ceremony, which earlier reads blamed, sit inside the best-holding stretch.
- The first wave of a new place holds well (novelty); the leak is the second and third wave of the same thing.
- A boss gives what a wave does not: one big readable opponent with a face, a bar that falls when you hit him, things thrown at you to react to, an end you cause, a prize you can see coming.

The ten-player playtests said "the boss entrance is the exit". The funnel of 600 says the opposite. I trust the funnel.

### 1.3 Finding 2: the Garden got longer and thinner

| | 25f and 26a (2m03, 2m01) | Build 30c today | Source |
|---|---|---|---|
| Boss on stage | 18 to 48 s | 51 to 55 s (phone tapper), 86 s (desktop clicker), 93 s (slow puller) | playtest reads; my runs |
| First new launcher | chest at 15 to 45 s | 82 s (tapper), 117 s (clicker), after the boss only | same |
| Pops from one throw | 5 to 8 (SWARM and Chain Splash) | 1 (`onebomb/onebombRules.ts` `oneBolt`: pierce, ricochet, `splash`, `landSplash` all 0; `chain/ChainSplash.ts` line 127 returns) | code |
| Chain | several in one splash; eased by a quiet spell | hits in a row; a miss sets it to 0 (`onebomb/streak.ts` `missEnds`) | code |
| Level-ups | bar on screen, perks stack (size, reload, pierce, ricochet) | bar hidden (`level/Level.ts` line 114, `hudLean()`); only size acts, capped 1.7 | code |
| Gold total | on screen | hidden in the lean HUD (`purse/ShopPurse.ts` line 186) | code, frames |
| Launcher choice | pick of two from the second hand-over | none in the Garden; chest cards from place 2 (`chest/Chest.ts`) | code |
| Launchers differ | each throws its own way | all throw the same single bomb in the Garden | code |
| Hold to charge | found by 42% of plays | off in the Garden (`charge/ChargeHook.ts`); super bomb needs a full pull held 1.7 s | code |
| Danger in waves | shooters, rush or dives | only the wasp shoots, in wave 4, which the full-bar shortcut now skips; the `hold` half of sessions get one dive at a time from 45 s | helper's read of `gang.data.ts`, `barfull/`, `calm.data.ts` |

Each step answered a fair complaint from the owner's phone (too busy, cannot see the bomb, near targets awkward, lost lives without knowing why). Together they removed the growth, the output and the choice. This is the pattern the 8 Dec review named ("one sensible-looking step at a time"), with a different victim.

If the wave leave rate is unchanged, moving the boss from about 30 s to about 55 to 90 s cuts the share who ever meet him from 51 to 54% to perhaps 30 to 45%. As few as a third of players would then see a boss, a second launcher or a second world, which are the best things the game has.

### 1.4 Finding 3: the peak is at second 6, and the game plays itself

Measured on build 30c, phone, a tapper who throws about once a second and aims wildly one time in five (`reports/fable-30c-phone-6s-24s-39s-67s.jpg`):

| Page time | Pops | The player's own hits | Chain shown |
|---|---|---|---|
| about 5.5 s | 5 | 1 | x5 |
| 10 s | 24 | 2 | x21 (on screen at 6 s, paying 1,659) |
| 30 s | 61 | 13 | x2 to x9 |
| 60 s | 74 | 25 | x2 to x5 |

"Own hits" are a bomb landing on a creature (the launcher host's `onHit`); "pops" is the scene's own kill count, whatever caused it.

- The first two throws of the session set off the biggest thing the Garden ever does. From 10 s on it is one pop a throw; the rest of the pops come from level-up washes, wave-end washes and the rainbow.
- **No input at all** (`81c24004`, phone, `reports/fable-81c2-phone-idle-2-23s.jpg`): about 9 s after the scene starts the game throws for the player into a pile it has gathered (`idle/idle.data.ts`), 32 creatures pop, x16 shows, 3,457 gold is paid, wave 1 ends at 15 s and the first padlock breaks at 16 s.
- **Random pokes** (never aimed at anything): 16 hits from 37 taps, 43 pops, wave 1 cleared and a padlock in 45 s. Aimed taps scored 56 to 64%. Aim barely matters on a phone.
- Padlocks pop on a timer after a wave (`CAGE.autoBreakMs` 800). The bar fills by itself after 50 s (`MERCY_PER_S` 1.6). The cage is freed by the game after 2 s. The boss cannot be failed.
- Between 35 and 40 s of the same run the lawn held one creature or none for six seconds (wave 2's tail). On `81c24004` it stood empty for 3 s at the wave-1 win.

Players in the recordings leave at 10 to 25 s "while chaining happily". That is what leaving just after the peak, in a game that does not need you, looks like.

### 1.5 Finding 4: the first fifteen seconds

Alive at 15 s of live play (26b): 78% of all plays, 80% of phones, 67% of desktops. What those players meet:

**The wait.** Plain build 30c served locally with gzip, Chrome with network and processor throttled:

| Network, processor | Path | Scene built | Loading screen gone | Requests | Transferred |
|---|---|---|---|---|---|
| 9 Mbps, 60 ms; 4x slower | 3D | 5.2 s | **6.5 s** | 188 | 6.7 MB |
| same | 2D (device judged not capable) | 3.8 s | **4.1 s** | 141 | 5.4 MB |
| 3 Mbps, 120 ms; 4x slower | 3D | 12.0 s | **13.9 s** (`r3d/late` sent) | 167 | 6.25 MB |
| same | 2D | 8.3 s | **8.6 s** | 100 | 3.6 MB |

The 3D path costs 2.4 to 5.3 s more before the first playable frame. Poki's own guidance is 3 to 5 s. The main script is 3.49 MB (1.14 MB gzipped). It contains three.js itself (so the 2D path pays for it too) and `ConcertScene`, `GameScene`, `HomeScene`, `MapScene`, `ResultsScene`, `ShopScene`, `ShowScene` and `TourScene`, the scenes of the retired games, which a plain build never opens. On the 3D path the Garden's creature models (0.7 to 0.8 MB of `.glb` in my captures) are fetched before the first frame. `orchestra.mp3` (955 KB) competes for the same connection. A localhost server flatters this; a phone's processor is not a 4x-slowed Mac. Treat the differences as real and the absolutes as optimistic.

**The frame** (`reports/fable-b2b6-phone-frame-6s.jpg`). Upright, everything to hit stands between 17% and 36% of the screen's height, each about 50 to 66 css px. The launcher and Granny's hands take the bottom 30%. The 35% between is lawn. Flowers in the foreground are larger and more saturated than the creatures. farvisible (10:08 today) fixed the worst of the faintness; the composition is unchanged. The Kitchen and Toy Shop read far better (pale floors), but under half of players see them.

**The hand.** The hint shows a pull from the pouch. A scripted thumb hits 43 to 70% with pulls and 81 to 86% with taps (`GARDEN_TOUCHFIX`). In 30a the phone players who left in wave 1 had thrown four times in 15 s, the pace of pulls. Nothing records whether real players tap or pull.

**The mouse.** Every assist of touchfix is gated to a finger. My clicker (clicks on the creature where it stands, 7 px of noise, one wild click in five) hit 53 of 89 at 1280x720, 16 of 40 at 836x470, 10 of 30 at 1031x580. Wave 1 took 28 to 51 s on desktop against 12 to 16 s on the phone. The launcher is cut off at the bottom of a 16:9 frame, and up to six rings, discs and reticles are on screen at once (`reports/fable-b2b6-desk836-click-4-15s.jpg`).

**The promise.** The loading picture is the old band of smiling animals. The thumbnail (B2 since 26 Dec) is Granny as an action hero seen from behind. The game is a garden seen over a launcher, and Granny, the star of the title and the thumbnail, is two gloves. I cannot measure what this costs. I can say the three do not match.

### 1.6 Finding 5: the loop cannot learn

| What happened | Why it matters |
|---|---|
| 25b to 30b each bundled many changes; in seven tests three arms were dealt (RUSH level, `hold` worse, `world3d` unread) | Seven tests, one number, almost nothing attributable |
| `hold` (dives) measured worse on 28a: 97/58/38 plays alive at 60/120/180 s without it against 88/48/26 with it (about 5 points down at 180 s if the arms were the same size; its plan's own kill line was 4). `HOLD_ON` is still true, `HOLD_SHARE` 0.5 | Half of all sessions carry it; my 30c run was dealt it |
| `gardenlen` (a shorter Garden) was built with its arm and never dealt | The cheapest pacing test available was never run |
| The chain/prize/simple/jeop factorial was never dealt (`BT_TEST` false) | Their value is assumed |
| 3D went to 100% (`WORLD3D_FOR_EVERYONE`) while its 50/50 test (30b) was still running, and 30c is all 3D | 30b's per-arm marks are the only clean 3D-against-2D evidence there will be. Read them |
| The thumbnail changed on 26 Dec, minutes into 26b | Tests before and after may not draw the same players (1m57 average for the three before, 1m45 for the three after; not significant, not ignorable) |
| The gate is a scripted player; 24c's read already said it "does not predict real retention" | It certifies pace, not pull |
| Every doc ends "not played on a real phone, no sound heard" | Four visual packages merged between 10:18 and 10:31 today and were uploaded at 10:40 |
| Funnel names are at the ceiling (115 of 115) | No room to measure a new arm until dead names go |

**Systems that exist and do nothing today** (from the helpers' reading of the code and my own checks; each is someone's finished work): `hold`'s place restart (instant retry always wins, `Jeopardy.ts` line 244); the rewarded revive (`INSTANT_ON` with `cardAfterKos` 0: the card never opens, so the Carnival has **no reachable rewarded ad**); the launcher Line-Up screen (badge hidden in play); the level bar, medal, friend trail, countdown cue and last-ones pips (hidden by the lean HUD); hold-to-charge and Chain Splash in the Garden; launcher behaviours in the Garden; `gardenlen`; the daily gift; `state.best` (set, never shown or saved). The game the docs describe is not the game that runs.

### 1.7 What the evidence rules out

- **Crashes and errors.** Zero page errors in my thirteen sessions across three commits; SDK events clean in 30a and in mine.
- **The seam, the win moment, the boss as a wall.** They hold better than anything else (1.2).
- **Mild danger as the missing piece.** RUSH was level, `hold` was slightly worse. Neither had a real cost or a legible cause, so this is not a verdict on stakes, but it is two strikes against bolting danger on.
- **More reward volume, a long-term goal strip, surprises on a clock, a denser first ten seconds.** All shipped between 24c and 26a; the number did not move.
- **3D as the fix.** 30b, with 3D dealt to half, finished at 1m46.

### 1.8 What I could not see

Sound (does the first hit sound good, is the music on: `env/sound/on` will say). Any phone's frame rate, heat or touch. A child playing. The 30b funnel and per-arm marks, the 30c playtest, Poki's Errors page. Whether Poki shows an ad when the game asks at the first change of world (in the 25c to 26a recordings the gap there was 1 to 4 s, so apparently not). Where fit-test players come from and whether they see the thumbnail. The twenty places without a stage. Anything past the fourth world.

### 1.9 Checks that would prove me wrong, readable today in 30b's Game Events

1. `garden/boss-1/start` is at or above 50% of plays (I expect well under 40%: 30b is the calm Garden, where wave 1 alone took 45 to 57 s in 30a).
2. Wave segments do not leak faster than boss segments in 30b.
3. `world3d/on/start` and `world3d/off/start` are equal (if "on" is lower, the difference is players lost to the longer 3D load).
4. `world3d-on/alive-180` beats `world3d-off/alive-180` by 5 points or more (then 3D does carry retention and my finding 2 matters less).

---

## 2. Opportunities, ranked

Rank is expected gain against the bar for the cost. Cost: S under half a day, M about a day, L two days or more (helper days). **Lane** names the files one helper owns; packages in different lanes can be built at the same time. "Dealt" means a 50/50 arm with per-arm marks; "plain" means a change with a kill switch, checked on screen.

**Lanes.** A pace: `arc.data.ts`, `arcRules.ts`, `gardenlen/`, `barfull/`. B splash: `onebomb/onebombRules.ts`, `onebomb/onebomb.data.ts`, new `splash/`. C teach: `controls/slingTeachRules.ts`, `first30/`, `firstmin/`. D load: `vite.config.ts`, `index.html`, `src/r3d/backstage.ts`, `warm/`, `src/r3d/creatures/CreatureStock.ts`, `src/audio/orchestra/SampleBank.ts`, `BootScene.ts`. E systems: `hold/hold.data.ts`, `resume.ts`, `src/systems/` (funnel, experiments, AdManager), `tests/unit/experimentsFactorial.test.ts`. F HUD: `hud/`, `level/LevelHud.ts`, `level/Level.ts`, `purse/`, `onebomb/streak.ts`, `PauseScene.ts`. G mouse: new `mousefix/`, `controls/desktopRules.ts`, `aimread2/`, `depthcue/`. H waves: `waves/WaveFlow.ts`, `waves/waveWash*`, `spectacle/`, `waves/formations.ts`. I growth: `level/level.data.ts`, `level/levelRules.ts`, `pick/`, new files beside `chest/`. J look: `farvisible/`, `cast2/`, `spectacle/targetSize.ts`, rig and lens data. K captain: new `captain/`, `gang/`. **Nobody adds a line to** `CarnivalScene`, `CarnivalBase`, `CarnivalHits`, `CarnivalBoss`, `BossDamage`, `CarnivalTarget`, `CarnivalHud`, `waveDirector`, `Jeopardy`, `DepthFire`, `ArcStage`, `SlingControl`, `LedgeChest`, `Chest`, `TargetField`, `sceneHosts`, `behaviours`, `CarnivalFire`, `Creatures3d`, `DioramaHost` (all at 291 to 300 lines): hook through `btHook.ts` or a new file. B and I both need `oneBolt`: build B first, I after it merges. The visual packages V1 to V5 own `src/r3d/look/`, `toon.ts`, `paint/`, `stage/`, `bomb/`: none of the lanes above edits them.

### Pace and structure

**1. The Garden's boss by 30 seconds.** What: for a first Garden, break the padlocks at about 7 and 18 pops and call the boss at about 36 (now 12, 30, 54, held until wave 3 clears), two waves not three. Why: bosses hold twice as well as waves (1.2); the two best fit tests had him at 18 to 48 s; fewer than half of players now reach him. Cost S. Risk: the Garden ends at about 60 s and the leak moves to the Kitchen; the owner wanted a calmer Garden. Test: dealt, the `gardenlen` arm that already exists, redefined (`quick`). Lane A.

**2. Wave captains.** What: every wave has one mid-size named gang member with a small bar (the Straw Sergeant rig exists); soaking him ends the wave and breaks the padlock; minions keep coming while he stands. Why: gives a wave what makes a boss hold (one face, a bar, an end the player causes) and makes the padlock earned. Cost M to L. Risk: a second bar on a lean HUD; boss fatigue. Test: dealt `captain`, after 1 has read. Lanes K and H.

**3. Never an empty lawn.** What: a wave with one creature or none visible and nothing due ends within a second, or the next bunch comes; a peeker hidden behind cover does not hold a wave open. Why: six seconds of nothing at 35 to 40 s (1.4); `idle/3` was the event most followed by leaving in 24b. Cost S. Risk: low. Test: plain; my tapper script counts seconds with one or none. Lane H.

**4. Repeat the second-6 moment.** What: every 8 to 10 s a tight bunch of five to seven arrives as one formation, slow for a second (`waves/formations.ts`), so a good bomb can take all of it. Why: the Garden's one great frame happens once; skill becomes "wait for the bunch". Needs 6. Cost S to M. Risk: frame cost on phones; too generous. Test: with 6, in the `splash` arm. Lane H.

**5. Shorter waves everywhere, more of each world spent on its boss.** What: cap wave play at about 20 s a world for worlds 2 to 5 (it is about 22 s for a good tapper already; slow players get 40 s and more because waves run to a 55 s clock). Why: 1.2. Cost S. Risk: content burns faster (25 worlds at 55 s is still 23 minutes). Test: plain, after 1 reads positive. Lane A.

### The verb, spectacle and juice

**6. One bomb, one big splash.** What: in the Garden a bomb keeps its single flight and single impact, then splashes: every creature within a radius (about 90 px upright at a light pull to 150 at a full one, wider with level and launcher) is soaked and flung. The engine already has it (`landSplash` in `launchers/payloads/PayloadFx.ts`); the Garden zeroes it. Count "x5" per bomb, call STRIKE when a whole bunch goes. Why: one pull, one pop is the 22 Dec diagnosis back again; the owner asks for spectacle and for a weighty shot whose impact he can see, and this is both; SWARM's version of it came with the only test that lifted the 3-minute share. Cost M. Risk: the owner removed chains for hiding the hit (this keeps one projectile and one impact); pay and bar speed need re-tuning; phone frames. Test: dealt `splash`. Lane B.

**7. A miss does not wipe the chain.** What: a miss takes one step off; quiet time eases it, as `CARNIVAL_RULES.md` says. Why: a 50% thrower almost never reaches the rainbow at six in a row, so the weakest players see the least spectacle; it also breaks the owner's own rule that nothing is punished. Cost S. Risk: none. Test: plain. Lane F (`onebomb/streak.ts`).

**8. Bodies fly at the camera.** What: creatures flung by a splash tumble toward the eye and off screen, coins fly to the launcher, the camera kick scales with the count (v4cam's `bigPop` is there). Why: the 3D pay-off for 6; the rigs already have a flung pose. Cost S to M. Risk: frames on phones (cap at 6). Test: inside `splash`. Lane B with `src/r3d/rigged/` read-only.

**9. A garden that reacts.** What: eight to ten props answer a bomb (gnome topples, pot smashes, bird bath sloshes over, a fence board flips, washing on a line gets soaked, the wheelbarrow tips). Scripted poses, no physics engine. Why: this is the "Angry Birds" part the game lacks: the world gives way. Misses become fun. Cost M. Risk: draws the eye from targets; keep it below the creature band. Test: plain, owner's eye; count `prop` hits. Lane: new `reactive/` plus V5's `look/life/` by agreement.

**10. Launchers that differ in the Garden.** What: once 6 is in, the launcher sets the splash's shape (wide, three small, a line, a slow big one) from the first prize on. Why: today a new launcher in the Garden changes a picture. Cost S after 6. Risk: balance. Test: in `build` (14). Lane B.

**11. A power shot you can find.** What: the super bomb charges on any held pull after 0.6 s with a growing glow and gauge, not only a full pull held 1.7 s. Why: hold-to-charge was found by 42% and is off in the Garden. Cost S. Risk: slows fire; clashes with tap-first unless a long press charges too. Test: plain, `charge/super/land` count. Lane B (`superbomb/`).

### First minute and onboarding

**12. Tap first for a finger.** What: the hint hand taps the first creature (which already stands over the launcher); a tap throws to where it lands for the whole lawn; the pull is taught at about 20 s as the power shot. Why: taps hit 81 to 86% for a scripted thumb and pulls 43 to 70%; phones are 71% of plays and lose a fifth in 15 s after few hits. Cost S to M. Risk: the sling is the game's identity; taps make it a tapper (it is one in effect already: random pokes hit 43%). Test: dealt `tapfirst`, phones and tablets only; read alive-15 and alive-30 on Mobile. Lane C.

**13. First playable frame in about 4 s on a mid phone.** What: (a) split three.js and the eight retired scenes out of the main script (`manualChunks`, dynamic imports from `BootScene`); (b) preload the Garden's stage files and the 3D chunks from `index.html` so they travel beside the script, not after it; (c) wait only for wave 1's creature models and the villain, not 25; (d) start `orchestra.mp3` after the first frame. Why: 1.5: 2.4 to 5.3 s of extra wait on the 3D path, and every second on a loading bar loses players before any design can act. Cost M. Risk: a chunking mistake breaks boot (the whole test suite and the SDK-order test guard it); late models reopen today's scarecrow fix (keep its hold rule). Test: plain; the table in 1.5 re-run before and after; then `game/loading` completion and `r3d/late` in the next fit test. Lane D.

**14. A build you grow and choose.** What: level perks act in the Garden again (splash size, reload, a second small splash), the level shows as a ring on the launcher, and the Garden's boss chest offers a pick of two launchers. Why: LEVEL, PICK and SWARM came with the only move in the 3-minute share (about 9% to 18% between 24c and 25b); picks were tapped by 89% of players shown one. Cost M. Risk: clutter the owner cut; a pick is a pause. Test: dealt `build`. Lane I, after 6.

**15. Score on screen.** What: one coin total in the lean HUD, counting up as coins land. Why: there is no number that goes up anywhere on screen in the 3D game. Cost S. Risk: the owner cut HUD pieces on purpose: one number, top right under the hearts. Test: plain. Lane F.

**16. Mouse help and a whole launcher.** What: give the mouse a share of the finger's help (near-miss catch and a chasing bomb at about half strength), frame the launcher fully at 16:9, and cut the aiming marks to one ring and the arc. Why: desktop is 16% of plays and loses a third in 15 s; my clicker hit 33 to 60%. Cost S to M. Risk: desktop players who aim well may find it floaty. Test: plain; desktop alive-15 and alive-30. Lane G.

**17. The first throw hits the villain.** What: on a first-ever launch the Baron hangs over the launcher holding the cage for two seconds; the first tap or pull splats him, he drops a padlock and flees. Why: the most characterful thing in the Garden leaves the stage at 1.4 s untouched; the first target is a mole in a ring. Cost M. Risk: it was built once (the "dunk") and replaced; check why before rebuilding. Test: dealt `open2` after 12 has read. Lane C, later.

**18. Taper the self-play.** What: the idle throw pops one creature, not a pile; from 20 s padlocks break on the wave's last pop, not a timer; the bar's free fill starts later for a player who is throwing. Why: 1.4. Cost S to M. Risk: these were built to stop idle players leaving; a harder game for a small child. Test: dealt `earn`, not before 1 and 6 have read. Lanes A and a new file by `idle/`.

### Look and readability

**19. Targets must be the loudest things on screen.** What: a measured pass on the Garden: foreground flowers and mid-lawn props 20 to 30% less saturated and darker behind the creature band, creature rim lighter, bodies never below a contrast floor (`tools/farvisible/audit.mjs` gives the number: faint share under 10%, it was 21% after farvisible). Why: 1.5. Cost M. Risk: flattens the prettiest scene; the owner's eye decides. Test: plain with before and after sheets; `hit15` buckets (item 31). Lane J.

**20. Use the phone's screen.** What: upright, creatures 1.2x again and the launcher 0.85x, and bring the play band down to about 20 to 50% of the height by camera pitch if the pinned play plane allows it (`src/r3d/diorama/stageLens.ts`, `rig/rigSpec.ts`), without breaking the near floor. Why: a third of the screen is doing nothing. Cost S for sizes, L for the camera. Risk: the play plane and hit maths are pinned; sizes are safe, the camera is not. Test: plain, sizes first. Lane J.

**21. Granny on screen.** What: her face reacts in a corner medallion (cheer, wince, taunt), or she leans into frame on a big chain; the loading picture becomes the first frame of the game. Why: the star is absent and the three promises (thumbnail, loading, game) differ. Cost M, with art. Risk: HUD clutter. Test: owner's call; plain. Lane F, later.

**22. Stages for worlds 6 to 10.** What: five more rows of `WORLDS_TEMPLATE`. Why: a hooked player hits flat painted backdrops at about the sixth world, around minute five or six, where the average needs them to stay. Cost L. Risk: none to the first three minutes, which is why it waits. Test: plain. Lane: world helpers.

### Bosses and jeopardy

**23. Keep bosses sure; make them shorter for the able.** What: the three health holds end as soon as the henchmen are down (they do) and the fight's floor drops from about 26 s to about 18 s for a player landing most throws. Why: my tapper's three fights were 33, 34 and 33 s whatever they did. Cost S. Risk: bosses are the best-holding content; do not cut them much. Test: plain, after 1. Lane: `bosspace/` data.

**24. The Raid (see big bet 5).** What: the gang walks down the lawn toward a line at the near floor; what crosses takes something; the wave is lost if the line is overrun; instant retry. Why: depth as a rule, not a look; a threat that is visible the whole time, unlike `hold`'s dives. Cost L. Risk: high; two danger tests have failed; fights the owner's near-floor wish. Test: dealt, one world, after the cheaper arms. Lane: new `raid/`.

### Meta and return

**25. Something to beat.** What: save and show the best chain and stars per world on the map card; a replay button there. Why: `state.best` is set and thrown away; the tail needs a reason for minute six. Cost S to M. Risk: low. Test: plain; alive-300. Lane F and `win/`.

**26. The collection, reachable.** What: the Line-Up and Friends screens open from the map card between worlds, never in play. Why: 90 modelled launchers and 25 friends exist and no player can see them. Cost S. Risk: a menu at a seam is a place to leave; make it one tap and optional. Test: plain. Lane F.

**27. A reason to come back** (egg that hatches tomorrow, daily gift). Cost M. No effect on a fit test. After a pass.

### Ads, Poki and measurement

**28. Clear the dead arms and names.** What: `HOLD_ON` false; retire `hold-*` (6 names), `world3d-off/*` and `world3d/off/start` (3, unsendable while 3D is for everyone), `jeo/revive/ad` (1), `feat/*` (6), `road/*` (2). Why: 18 names free for the arms above; half of sessions stop carrying an arm that measured worse. Cost S. Risk: none. Lane E.

**29. Read 30b by arm before any more 3D work.** The four checks of 1.9. Cost S (a read). If 3D is 4 points worse at 180 s or its start count is short, go back to 50/50 until 13 lands.

**30. No commercial break asked before the third world or 180 s of play, in test builds.** What: gate `betweenWorlds()` (`resume.ts`); the Show had this rule (`breakAllowed`). Why: the game asks at about 87 s; an ad shown there would land on the first seam. Poki appears not to show one (1.8), so this is insurance. Cost S. Risk: Poki's guide calls a game's own ad pacing an anti-pattern; the owner decides. Lane E.

**31. Measure the first fifteen seconds.** What: `hit15/<low|ok>` (0 to 2, or 3 and more, of the player's own hits by 15 s), `first/throw/<tap|pull>`, per-arm marks at 30, 60 and 180 s (15 s too for `tapfirst`). Why: nobody knows how real thumbs throw or how often they hit. Cost S. Lane E.

**32. Freeze the thumbnail for the week.** Any change makes tests incomparable. Later, Poki's own A/B tool for the web fit test.

**33. A rewarded ad that can be reached** (the knock-out card after the second knock-out in a place; the next launcher from the map card). Cost S. After a pass; Poki's reviewers will look for it.

**34. A mute button on the pause card.** There is none (`CarnivalPause.ts`, `PauseScene.ts`). Cost S. Lane F.

### Process

**35. A thumb before every upload.** Three minutes on the owner's iPhone and on the oldest Android in the house, sound on, with a six-line checklist (load time by stopwatch, first hit, can I hit the back row, did I ever have nothing to shoot, boss time, anything ugly). One child once a day. Cost: ten minutes of the owner's time. It would have caught the faint creatures, the two scarecrows and the awkward near targets before 500 players met them.

**36. One calibration test.** Re-run the 25f zip unchanged once. If it scores 1m45, the 2m03 was luck and the series has no best build; if it scores 2m00 again, the calm Garden cost 15 s. Costs one of the day's two slots; worth it once.

---

## 3. The next 24 hours

### 3.1 Order

| When (GMT) | What | Fit test |
|---|---|---|
| Now | WP0 read 30b by arm and the 30c playtest | |
| Today, in parallel | WP1 systems, WP2 `quick`, WP3 `tapfirst`, WP4 load, WP6 HUD, WP7 mouse, WP8 waves | |
| Today, in parallel, for tomorrow | WP5 `splash`, WP10 look | |
| About 18:00 | Merge in the order of 3.3; WP11 thumb check; upload | **Test A: `quick` x `tapfirst`, dealt 2x2** |
| Tomorrow morning | Read test A by arm; WP9 `build` on top of WP5; merge 5, 9, 10; thumb check | **Test B: `splash` x `build`, dealt 2x2**, on A's winners |

**Reading a dealt arm** (about 250 plays each side): keep if alive-180 is up 4 points or more and alive-60 is not down; kill if either is down 4 or more; otherwise level: keep only if it costs nothing, and run it again before believing it. For `tapfirst` read Mobile only, and alive-15 and alive-30 first. An arm's names are retired as soon as it has been read, to make room for the next. The headline average is not evidence for or against an arm.

**Not in these 24 hours:** more visual packages, more worlds, a physics engine, bloom, the Raid, anything that is neither dealt nor a fix with a number beside it.

### 3.2 Work packages

Every package: a hand-made worktree; only its lane's files; a kill switch constant and `?name=0`; numbers in a data file; pure rules unit-tested; `tsc`, `eslint src tests`, `vitest run`, `npm run build && npm run budget`; frames at 414x896 with touch events and 1280x720 with a mouse, saved to `reports/`; one headless Chrome at a time; no Poki, no push; a report of 20 lines at most that separates "seen on screen" from "not seen". If a target cannot be met, report the measured number and stop.

**WP0. Read 30b and 30c (Sonnet, 30 minutes, read-only on Poki).** In Game Events filtered to version `38d7b0a7`, read by device: the counts of `world3d/on/start` and `world3d/off/start`; `world3d-on|off/alive-60|180`; `world3d-on/fps-lt20|20|30`; `r3d/off/auto`; `r3d/late/start`; `hold-on|off/alive-60|180`; `game/loading` completed; `garden/wave-1..3` start and complete; `garden/boss-1/start`; `place/kitchen/start`; `env/sound/on|off`. Then the ten 30c recordings from their data files: first hit time, throws and hits by 15 s, last event. Write `docs/PFT_30B_READ_2026-12-30.md` in 25 lines, answering the four checks of section 1.9 of this document by number, and one line of decision: 3D stays at 100% unless alive-180 is 4 points worse on the 3D arm or its start count is more than 5% short.

**WP1. Systems hygiene (Sonnet, lane E).** Set `HOLD_ON` false. Retire the eighteen names of opportunity 28 in `src/systems/funnel*.ts`, `hold/holdFunnel.ts` and `src/r3d/world3d/world3dFunnel.ts`, and bring `PLAIN_NAME_COUNT` down to match. Add a small shared helper for a dealt arm's marks on the session clock (model: `hold/holdFunnel.ts`), and the new names `hit15/<low|ok>` (0 to 2, or 3 and more, of the player's own bomb hits by 15 s of live play, counted where `host.onHit` is called) and `first/throw/<tap|pull>`. Tonight's new names are 6 for `quick`, 8 for `tapfirst`, 2 and 2: eighteen, exactly what is freed (if WP0 puts 3D back to a 50/50 deal its three `off` names stay, and `first/throw` and one mark go instead). Gate `betweenWorlds()` so no break is asked before the third world or 180 s since the first `gameplayStart` (`msSinceFirstGameplayStart` exists in `poki.ts`), behind `EARLY_BREAK_GATE` so the owner can switch it off. The total of names with tonight's two arms dealt must be 115 or fewer; the test must say so.

**WP2. `quick`: the Garden's boss by 30 s (Opus, lane A).** Redefine the existing `gardenlen` arm (`gardenlen/gardenLen.data.ts`, `GARDENLEN_DEALT` true, 50/50, saved): on the quick arm a first-ever Garden breaks its padlocks at about 7 and 18 progress and is full at about 36 (`arcRules.ts` reads `LOCK_THRESHOLDS`; scale them for this arm and place only), is not held back by `lockAfter`, plays two waves, and starts the free fill at 22 s. The long arm is exactly today. Targets, measured with a phone tapper who throws about once a second and misses one in five, and with a slow player who throws every 4 s: the Baron on stage at 26 to 34 s for the first and no later than 45 s for the second; the first padlock at 6 to 10 s; the Garden freed at 55 to 70 s; no stretch over 1.5 s with nothing to hit. Marks `gardenlen-quick|long/alive-30|60|180`. Update `gardenLen.test.ts`, `placePace.test.ts` and `gardenBalance.test.ts` and say which numbers changed.

**WP3. `tapfirst` (Opus, lane C).** For a finger only, dealt 50/50 and saved: the first-ever hint shows a tap on the first creature, not a pull (`controls/slingTeachRules.ts`, the hand's pose in `FirstHand.ts` and `src/r3d/HintHand3d.ts`); a tap throws to the tapped creature at any depth of the lawn (today deep taps beyond 0.8 keep the old lob: `touchfix/tapRules.ts`, read it, change by data); the pull is shown once at about 20 s of play, on a still creature, as the big shot, and never again if the player has pulled already. Off arm is today. Targets with the repo's `tools/touchfix/thumb.mjs` in tap mode: 80% or more in every band at 414 and 390 wide; first hit within 2.5 s of the first frame for a tapper. Marks `tapfirst-on|off/alive-15|30|60|180` (its effect is in the first seconds), dealt only where the first pointer is a finger.

**WP4. Load (Opus, lane D).** Goal: on the plain build, 9 Mbps with 60 ms and a 4x slower processor, the loading screen gone at 4.5 s or less on the 3D path (6.5 s now); at 3 Mbps with 120 ms, 9 s or less (13.9 s now). Steps: find why three.js is in the main chunk (`grep -c "Multiple instances of Three" dist/assets/index-*.js` is 1, and `MeshToonMaterial` and `InstancedMesh` are there too) and cut the static import that pulls it in; move the retired scenes behind dynamic imports that a plain build never takes; add preload links in `index.html` for the Garden's stage files and the 3D chunks; make `CreatureStock` wait only for the models wave 1 and the villain need (the scarecrow rule of this morning stays: no sticker then model); start `orchestra.mp3` only after the first frame. Measure with a static server that gzips text and Chrome's `Network.emulateNetworkConditions` and `Emulation.setCPUThrottlingRate` (my probe is described in appendix B; rewrite it under `tools/load/`). Report a before and after table like section 1.5, the main chunk's gzipped size, and the request count. Budget, SDK-order test and the whole suite must pass.

**WP5. `splash`: one bomb, one big splash (Opus, lane B; for test B).** In the Garden, with the arm on, `oneBolt` no longer zeroes `landSplash`: a bomb that ends on or beside a creature soaks every creature within a radius that grows with the pull (about 90 px upright at the lightest throw to 150 at a full one; 1.2 times that sideways), the launcher's weight and the level. One projectile and one impact, as now. Neighbours take one hit, are flung outward with the rig's flung pose, and count "x2, x3" at the impact; five or more from one bomb is a STRIKE (one word, the band's `full` accent, the camera's `bigPop`). Retune `ONE.pay` so a casual Garden pays within 15% of today, and note the bar now fills faster. Caps: 7 flung at once sideways, 5 upright, half the bits on `LOW_POWER`. Targets: a tapper's median pops a landed throw between 1.8 and 2.6 through waves 1 and 2; a chain of 5 or more by 20 s in three seeds of three; frame time within 0.5 ms of off on the phone profile. Marks `splash-on|off/alive-30|60|180`. Frames: a bunch before, at impact, 200 ms after.

**WP6. HUD truth (Sonnet, lane F).** Three small things, each with its own switch. A coin total in the lean HUD under the hearts, one number, counting up as coins land (`purse/`, `hud/leanPurse.ts`). The level as a thin ring round the launcher's pouch that fills and bursts on a level-up, in place of the hidden bar (`level/LevelHud.ts`; nothing new at the top of the screen). A miss takes one off the chain and does not clear it (`onebomb/streak.ts` `missEnds`); quiet time halves it as before. Add a mute toggle to the pause card. Frames at both sizes and at 640x360.

**WP7. Mouse (Opus, lane G).** New `mousefix/` mirroring `touchfix/` with its own gate (`a mouse is the pointer`): a bomb aimed within 30 px of a creature chases it at half the finger's turn rate; a bomb that lands within 12 px of a creature's edge counts. Frame the launcher fully at 16:9 (data in `rig/rigSpec.ts`; do not edit `Launcher3d.ts`). While nothing is pressed draw one ring on the creature under the cursor and the arc, and none of the other discs. Targets with a clicker that clicks where the creature stands, 7 px of noise, one wild click in five: 70% or more hit at 1280x720, 836x470 and 640x360; wave 1 cleared inside 25 s. Kill switch `?mousefix=0`; touch untouched (the touchfix unit tests must pass unchanged).

**WP8. Waves: never empty, and the bunch returns (Opus, lane H).** In `waves/WaveFlow.ts`: when one creature or none is visible in the open, nothing is pending and 1 s has passed, end the wave or throw the next bunch; a creature hidden behind cover does not count as on the field for this rule. In `spectacle/spectacle.data.ts` and `waves/formations.ts`: every 8 to 10 s of a wave one tight formation of five to seven arrives together and holds still for a second. Targets with the tapper: no second from 6 s to the boss with fewer than two creatures in view; a formation on screen at least four times before the boss. Pace tests pass or are updated with reasons.

**WP9. `build` (Opus, lane I; after WP5 merges; for test B).** With the arm on, in the Garden: level-ups give splash radius plus 15%, reload minus 15% and at level 4 a second small splash 250 ms after the first (data in `level/level.data.ts`; `oneBolt` reads them through one function); the level ring of WP6 is the display; and when the Baron's chest bursts it offers two launchers as cards for at most 4 s (`pick/`, a new file beside `chest/` because `Chest.ts` is full), the left one taken if nobody chooses. Each of the first four launchers gives the splash a different shape. Targets: level 3 by 30 s and level 5 by 75 s for the tapper; the pick shown inside 70 s when `quick` is on. Marks `build-on|off/alive-30|60|180`.

**WP10. Look: targets first (Sonnet with Opus review, lane J; for test B).** On the Garden only, behind `?focus=0`: foreground flowers and mid-lawn props behind the creature band 25% less saturated and 15% darker (grade data, not art); creatures 1.2x upright and the launcher 0.85x (`spectacle/targetSize.ts`, `rig/rigSpec.ts`); hit circles follow size. Gate: `tools/farvisible/audit.mjs` faint share under 10% (21% now) and median contrast up by a quarter; before and after sheets at 414x896 for the owner's eye. No camera change in this package.

**WP11. Thumb check (the owner, ten minutes, before each upload).** The play-test link on his iPhone and one older Android, sound on. Stopwatch from tap to first throw. Then: did the first three throws hit; could I hit the back row and the nearest row; did I ever have nothing to shoot for more than a second; when did the boss come; one thing that looked cheap. Six lines back. No upload without it.

### 3.3 Merge order and collisions

Test A: WP1, WP4, WP6, WP7, WP8, then WP2, then WP3. WP2 and WP8 both move the Garden's pace tests: WP2 owns the existing three test files today; WP8 adds new tests only. Test B: WP5, then WP9 (it reads WP5's `oneBolt`), then WP10. WP6 touches only `streak.ts` inside `onebomb/`; WP5 touches only `onebombRules.ts` and `onebomb.data.ts`.

### 3.4 Decisions that are the owner's

1. **3D for everyone, or half, until 30b is read.** WP0 answers it in half an hour. I would not start another 3D package before that read.
2. **Four dealt arms that partly undo his own recent asks.** `quick` shortens the calm Garden; `splash` gives one bomb more than one creature; `tapfirst` demotes the pull; `build` puts a level ring and a pick back on a screen he asked to be lean. Each is dealt to half so the players decide, and each has a kill line.
3. **`hold` off**, and no commercial break asked in the first three minutes of a test build.
4. **The thumbnail stays as it is** until a test passes.
5. **Ten minutes with the build on two phones before each upload** (WP11).

---

## 4. Five big bets, and what would kill them

**1. A named opponent every 25 seconds.** The game becomes a run of short fights: a boss by 30 s in the Garden, a captain in every wave, waves never over 20 s. *Why:* the only content that already leaks at the pass rate is a boss (1.2). *First step:* WP2. *Kill it if:* `quick` is not up 3 points at both 60 s and 180 s after two tests (about 500 plays a side), or early bosses convert under 70% (then it was survivors, not bosses).

**2. The splash is the star.** One weighty bomb, one impact, a splash that sends the bunch flying in 3D, a garden that gives way; growth means a bigger or stranger splash. *Why:* it is the owner's "spectacle" and "weighty shot" in one object, the 22 Dec diagnosis solved without the clutter he removed, and the second-6 frame made repeatable. *First step:* WP5 and WP8. *Kill it if:* `splash` is not up 4 points at 30 s or 60 s in two tests, or the owner's phone says the hit is lost again, or the phone arm's `fps-lt20` share rises 5 points.

**3. A build you grow and choose.** Perks and launcher picks from the first boss on, visible in the hand. *Why:* the only package ever to move the 3-minute share. *First step:* WP9. *Kill it if:* `build` is not up 3 points at 180 s in two tests, or fewer than 60% of players shown a pick tap it.

**4. A phone game first.** Tap to throw, pull for power, playable in four seconds, targets that fill the screen. *Why:* 71% of plays are phones, a fifth are gone in 15 s, pulls hit about half the time. *First step:* WP3, WP4, WP10. *Kill it if:* `tapfirst` does not lift Mobile alive-15 or alive-30 by 3 points, `hit15` does not move, and a 2 s faster load does not move `game/loading` or the run-start share.

**5. The Raid.** Depth becomes a rule: the gang comes down the lawn at Granny's line, what gets through costs, an overrun wave is lost and restarts at once, the session has a best. *Why:* it is how a 3D first-person stage earns its third dimension, and survival with growth is what holds this audience on Poki (the owner's own Snake Island passes with it). *Why it is last:* two danger arms have failed here and it cuts against the near-floor rule. *First step:* only after bets 1 to 3 have read, a one-world dealt prototype with the line at the half-way mark. *Kill it if:* alive-60 is down 3 points or alive-180 is not up, or more than 40% of players who lose a wave leave within 10 s.

**Not bets:** more worlds, more shaders, a physics engine, a new art pass, a rewrite. None of them is where the players are leaving.

---

## Appendix A. What a new player gets today (build 30c, upright phone, a tapper)

| Page time | What happens |
|---|---|
| 0 to 2.1 s (6.5 to 14 s on a throttled phone profile) | The loading picture: the old band of animals |
| 2.1 s | The Garden, live. The Baron for 1.4 s. A mole in a gold ring over the launcher. A hand shows a pull |
| 3.4 s, 5.2 s | First touch; first hit |
| 5 to 10 s | The opening pack: 24 pops from 2 hits, x21, 4,300 gold |
| 10 to 16 s | One pop a throw. Wave 1 ends; the padlock pops by itself; "FREE FERN!" |
| 16 to 41 s | Wave 2: the sliding chest, the gnome on his swing, a level-up wash at about 31 s; 35 to 40 s nearly empty |
| 41 to 55 s | Wave 3, the golden balloons; the bar fills; a calm |
| 55 to 87 s | Baron Crow-Bar: the best-looking half minute; one heart lost to his crowbar at 70 s |
| 87 to 93 s | Chest, Bubble Blitz, cage, Frogzilla Fern's card; a commercial break is asked for; the Kitchen |
| 93 s on | The Kitchen reads better (pale floor), throws chain again, boss at about 110 s; Workshop at about 147 s; Toy Shop at about 204 s; the first pick of two at about 199 s |

## Appendix B. Measurements

**Sessions** (fresh save each; page errors: none in any; 58 to 60 frames a second on this Mac, which says nothing about phones).

| Commit | Screen | Player | First hit | Wave 1 clear | Boss on | Garden freed | Note |
|---|---|---|---|---|---|---|---|
| `81c24004` | 414x896 | tapper | 5.2 s | 20.0 s | 51.2 s | 85.7 s | Kitchen to 146 s, Workshop to 203 s; breaks asked at 87, 147, 204 s |
| `81c24004` | 414x896 | slow puller (about 4 s a throw) | 9.9 s | 24.7 s | 93.3 s | about 148 s | wave 2 ran its 55 s clock; knocked out at 119 s by the boss |
| `81c24004` | 1280x720 | clicker | 6.2 s | 38.7 s | 85.6 s | 120.0 s | 53 hits of 89 |
| `81c24004` | 414x896 | no input | none | 15.1 s | | | 32 pops, x16, a padlock, 3,457 gold |
| `81c24004` | 1280x720 | no input | none | 47.8 s | | | |
| `b2b68bc0` | 414x896 | tapper | 4.6 s | 16.6 s | 55.8 s | | |
| `b2b68bc0` | 414x896 | random pokes | 6.4 s | 23.3 s | | | 16 hits of 37 |
| `b2b68bc0` | 414x896, processor 4x slower | tapper | 10.0 s | 21.9 s | 59.9 s | | playable at 6.8 s; `r3d/late` |
| `b2b68bc0` | 836x470 | clicker | 7.5 s | 55.9 s | | | 16 hits of 40 |
| `b2b68bc0` | 640x360 | clicker | 4.5 s | 32.6 s | | | 10 hits of 22 |
| `0c147a15` (30c) | 414x896 | tapper | 5.2 s | 16.4 s | 54.9 s | 91.1 s | dealt `hold` on; 74 pops from 25 hits by 60 s |
| `0c147a15` (30c) | 1031x580 | clicker | 5.3 s | not in 45 s | | | 10 hits of 30 |

The tapper taps a creature with 9 px of noise, 14 px low, about once a second, and goes wide one time in five. The clicker does the same with a mouse. The puller is a slow closed loop on the landing ring and is worse than a child would be at pace and probably better at aim. None of them is a person.

**Load**: the table in section 1.5. Method: a copy of `dist/` as built at 10:33 (the 30c build), a Node static server that gzips text, headless Chrome with `Network.emulateNetworkConditions`, `Emulation.setCPUThrottlingRate` 4, cache off, Poki's script blocked and stubbed; "2D" was forced by reporting 2 GB of device memory so the capability rule declines 3D. "Loading screen gone" is `#loading` taking its `gone` class.

**Scripts.** My player, probes and server are in `/private/tmp/claude-502/s/478236846618/scratchpad/fable/` (`play.mjs`, `loadtime.mjs`, `serve.mjs`, `cdp.mjs`, `tile.py`, `summ.py`). That folder is temporary; copy them into `tools/` if they are wanted.

## Appendix C. Evidence in `reports/`

`fable-30c-phone-6s-24s-39s-67s.jpg` (the chain of 21, an ordinary moment, the empty lawn, the Baron) · `fable-30c-phone-tap-2-13s.jpg`, `-14-37s.jpg`, `-38-97s.jpg` (build 30c, first 97 s) · `fable-81c2-phone-tap-43-112s.jpg`, `-115-184s.jpg`, `-187-247s.jpg` (four worlds in four minutes) · `fable-81c2-phone-idle-2-23s.jpg` (no input) · `fable-81c2-phone-pull-2-16s.jpg` (the pull, its gauge and ghost bomb) · `fable-b2b6-desk836-click-4-15s.jpg` (desktop at Poki's middle size) · `fable-b2b6-phone-frame-6s.jpg` (one full-size frame).
