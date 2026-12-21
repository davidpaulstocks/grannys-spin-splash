# Granny Spin Splash: the final strategy

**21 December 2026.** For the owner, and for the helpers who will build it.

**Contents:** 0 the summary · 1 what the players' data says · 2 the vision, with the first three minutes second by second (2.4) · 3 the numbers, as constants · 4 the build plan, sixteen lanes · 5 how we will know · 6 risks and honest odds · 7 what we will not do · 8 decisions for the owner · appendices (sources and method, the contract, what is on disk).

**Built from:** the players' data first: nine Player Fit Tests of 500 plays each, Poki's Game Events, and 447 playtest recordings from 36 builds with every logged event and its time (`reports/data/`, gathered on 21 December; I queried `recordings.json` myself for every figure in section 1). Then every dated paragraph of `CLAUDE.md` from 7 December on, `docs/`, every report in `reports/`, the Concert's code (`src/scenes/ConcertScene.ts` and the 319 files under `src/scenes/concert/`), the art and sound on disk, and two research passes on how well-loved casual games pace their opening (Appendix A). **Nothing in it is built.** Where it disagrees with an older plan about what a player's first session is, this document wins. The Concert, the Show and the gig game stay in the code behind their flags.

---

## 0. Executive summary

**What the players' data says.**

- **The game has a half-life of one minute, and nothing has ever moved it.** In seven fit tests of four different structures, 47 to 52% of plays ended in the first minute and 55 to 64% of the remainder in the second. The second minute is the worst minute in eight tests of nine.
- **Then it got faster, and worse.** In the last three builds the median player broke a padlock 2.2 seconds after starting, freed the Garden's bandleader at 9.8 seconds and was in the Kitchen at 13. Celebrations were logged at 1.3 a second. Those players were not idle and not stuck: half left within three seconds of their own last scoring action, and six in ten within six seconds of a padlock, a rescue or a new place. They left in the middle of a shower of prizes. In the 19m fit test 73% of plays were over inside a minute.
- **The best opening this game has had was the Show's: one task on one screen.** 79% of its playtesters were still there at twenty seconds, against 54% in the Concert; inside the first unit its leave rate was half the Concert's (17% per ten seconds against 33 to 38%). What failed in the Show came after the first win: 39% of all its players left between winning the Garden and starting a second show, a median 15 seconds after winning, during a hand-over that took 22.
- **The few who stay took longer, and wanted something.** Show players who lasted past 90 seconds had taken 30 seconds to win the Garden, against 20 to 23 for everyone else; within each device the slower half of winners were about twice as likely to be playing a minute later. And 71% of those who bought a blaster on the map started a second show, against 17% of those who did not.

So the owner's diagnosis is right, and the data supplies its other half. Slow down, **and** make the first unit one long, clear task that is never "won" in its first minutes, with the next thing to want on screen before anything is finished.

**The vision: the Colour-In Tour.** A hairdryer king has blown the colour and the music out of the world. Granny's water puts them back.

- **One verb.** Point and it sprays; press and it splashes. On a phone the water goes to the finger.
- **One rule.** What you soak comes back, and stays. Water leaves colour wherever it lands; a faded musician soaked for a few seconds pops into colour and plays for good.
- **One goal a place.** Bring back the band, a few musicians at a time, and cheer up its caged, crying bandleader. Three groups of musicians pop three padlocks; the bandleader is the last grey thing to colour in.
- **One gift.** A wrapped box the player opens with water: a wider, wilder blaster. The next sad animal is already waiting on the bus.
- **The player's hand is the only clock.** No coins, no prices, no words, no failing, no autopilot. Nothing worth having arrives in seconds: the first padlock at twenty to fifty seconds, where the Concert's came at two.

The Garden then lasts about a minute and a half for a quick player and about three minutes for a slow one, where today it lasts ten seconds.

**How.** A new lean scene (`RestoreScene`) composed from parts that already work. One piece is technically new, a colour layer that remembers where water landed, and the present per-musician bloom is its fallback. Sixteen lanes for Sonnet helpers over two days (section 4), a simulation as the specification, and playtests read against yardsticks taken from the 447 recordings (section 5).

**Honest odds** (judgement; earlier reports' odds proved far too high): about two in three to beat the best average on record (1m35s); about two in five to reach two minutes; about one in six to pass both of Poki's bars at the first fit test, about one in four within two tuning rounds. Section 6 says what the bet is in one sentence.

**The owner decides** (section 8): movement sprays without a press; coins leave the screen and blasters become gifts; the Poki category question; and the word for a fit test.

---

## 1. What the players' data says

**How to read this section.** Fit tests (500 plays each) and Game Events are the numbers. The 447 playtest recordings are read for where players left and what they were doing; pooled by the hundred they also compare builds with each other. They are never a forecast of a fit test: playtest players leave about twice as fast (at one minute 27% of the Show's playtesters were still there, against about 50% in its fit tests). Times in recordings are seconds from the player's first input. The builds fall into three groups: the **gig game** (7 to 8 December, 101 recordings), the **Show** (8 to 15 December, 131) and the **Concert** (18 to 19 December, 215, of which the last three builds, 19j to 19m, are 52).

### 1.1 Nine fit tests: a half-life of one minute

| Fit test | What players got | Average | Still playing at 1 / 2 / 3 min | Share of those present who left in minute 1 / 2 / 3 |
|---|---|---|---|---|
| 08b | Gig game: 14 s gigs run together, blasters handed over | 1m30s | 51 / 21 / 9% | 49 / 59 / 59% |
| 08f | Show, easy, automatic hand-over | 1m31s | 50 / 23 / 11% | 50 / 55 / 50% |
| 09a | Show with a 30 s clock, "Almost!", a map that waits | 1m35s | 53 / 22 / 11% | 47 / 59 / 49% |
| 09c | The same, one blaster a show | 1m24s | 48 / 21 / 12% | 52 / 55 / 44% |
| 14c | Barrel view, helpers, water flowing by itself | 1m23s | 51 / 18 / 8% | 49 / 64 / 59% |
| 14d | Water only on the trigger, thumb stick | 1m29s | 48 / 22 / 11% | 52 / 55 / 50% |
| 15c | Climax skip, touch ease | 1m28s | 51 / 20 / 10% | 49 / 61 / 50% |
| 18c | The Concert: idle band builder | 1m10s | 43 / 12 / 6% | 57 / 72 / 47% |
| 19m | The Concert made faster | **53 s** | **27 / 8 / 3%** | **73 / 71 / 67%** |

Poki's bar is an average over 3 minutes and 25% of plays at 3 minutes or more.

1. **Seven builds of four structures scored the same.** Easy or hard, seamless or gated, auto-fire or trigger: about half gone in a minute, one in ten left at three.
2. **The second minute is the worst.** In every test before 19m a larger share of the players present left in minute two than in minute one. Players do not grow more attached as they go on; they grow less.
3. **The two fast, dense builds are the two worst**, and each step down is far larger than the noise among the seven before.
4. **What a pass needs:** about 37% leaving each minute, not 50 to 60%, and falling after that.

### 1.2 The first unit holds; what follows it does not

| | Gig game (101) | Show (131) | Concert (215) | Concert, last three builds (52) |
|---|---|---|---|---|
| Still there at 20 s | 70% | **79%** | 54% | 48% |
| Still there at 30 s | 48% | **67%** | 34% | 23% |
| Still there at 60 s | 25% | 27% | 14% | 10% |
| First unit finished | 66%, at 17 s (the first gig) | 60%, at 23 s (the Garden's three acts) | | 54%, at **9.8 s** (the Garden's bandleader freed) |
| Leave rate inside the first unit, per 10 s | 20% | **17%** | 33% | 38% |
| Leave rate after it, per 10 s | 25% | 25% (the hand-over, 22 s long) | 27% (in the Kitchen) | 38% |
| Where they left | 62% inside a gig, a median 9 s into it | 40% in the first show; **39% between winning it and a second show**; 7% in the second | | 46% in the Garden; 33% in the Kitchen |

- **The Show's opening is the best this game has had.** One pencil garden, four instruments, one star to fill. Inside it the leave rate was 16% per ten seconds in act one and 17.5% in acts two and three: steps inside a unit did not send people away.
- **The end of the unit did.** Of the Show's Garden winners, 65% never started a second show; they left a median 15.5 seconds after winning (63% of them within 20 seconds). Those who did go on waited a median 22 seconds for the next show to begin. The exit window is shorter than the hand-over.
- **Carrying players into the next unit does not keep them.** In the gig game, where a won gig ran straight into the next, 60% of players left inside a later gig they had just been walked into, a median 9 seconds into it. In the Concert the Kitchen began three seconds after the Garden's rescue, and players still left a median 16 seconds after that rescue, now in the Kitchen. A finished unit starts a clock of about fifteen seconds, whatever is put in front of the player, unless something they already want is on screen.
- **The Concert loses players about twice as fast as the Show from the first second**, and did so from its first build.

### 1.3 Speed, measured: the Garden lasts ten seconds

The last three builds (19j, 19k, 19m; 52 recordings), medians from the first input:

| Moment | When | Who |
|---|---|---|
| First chair bought | 2.1 s | 96% of players |
| First padlock broken | 2.2 s | 77% within 3 s, 88% within 5 s |
| Second padlock | 4.8 s | 77% |
| The Garden's bandleader freed | 9.8 s | 54% (three quarters of them inside 12 s) |
| The Kitchen begins | 13.1 s | 50% |
| A place, from opening to its bandleader freed | 11.5 s | |
| The third place begins | 38 s | 13% |

- **Celebrations at 1.3 a second, about 77 a minute.** In the first ten seconds these players logged 600 chair purchases, target toasts, chain words, padlocks, pop-ups, rescues, chests and new places in 470 player-seconds. Players still there at twenty seconds had logged a mean 29 events; in the Show's last builds the figure was 4, in the gig game 3.
- **Poki's Game Events for 20 and 21 December** (2,566 gameplays, all versions; the newest was 19m): 28% started the Kitchen, 13.0% the Workshop and 7.8% a fourth place, while only 12.4% reached one minute of live play and 2.7% three. **More plays reached the third place than lasted a minute.** (The brief's own figures for the 19m test are higher at every step: 63% freed the Garden's bandleader, 57% started the Kitchen, 32% the third place, 19% the fourth. I could not reconcile the two sets. The sentence in bold holds in both: 32% against the 27% of plays that lasted a minute.)

A world every eleven seconds is what "you barely get any moment to experience the world" looks like in numbers.

### 1.4 The last five seconds

**In the Concert** (builds 19f to 19m, 134 recordings):

- A median of 4 logged events in the last five seconds before leaving.
- 37% left within 3 seconds of a padlock, a rescue, a bus, a chest or a new place; 60% within 6 seconds.
- In the last three builds half the players left within 3 seconds of their own last scoring action. Only 19% had done nothing for more than 8 seconds.
- The quickest leavers, gone inside ten seconds (24% of all Concert recordings), had a median 7 events logged in 5.5 seconds; 71% had already bought a chair and 53% had already broken a padlock.
- In Game Events the things most often followed by leaving were the unrequested ones: the surprises (19%, 19% and 32% of plays that met surprises 1, 3 and 4 left there) and the thrown pop-ups after the first (12 to 18%).

They were not idle and not stuck. The brief says recordings show players "usually idle"; the logs say otherwise for the Concert. These players were busy, were being rewarded more than once a second, and left in the middle of it. A prize that arrives two seconds in, in the same instant as the first thing the player does, is not a prize.

**In the Show:** the leavers were mostly looking at something finished: 39% of all players left between the Garden's win and a second show, and 56% of those who reached the waiting map left from it, after a median 12 seconds on it.

**Before any of it:** the median player's first input comes about a second after the recording begins, but in every group of builds 15 to 16% of players took more than 5 seconds over it (a median 7.5 s, the slowest 28 to 56 s). In the gig game and the Show, 13 to 14% of recordings never logged a single play event (no gig or show ever began) and were gone at about ten seconds; phones about twice as often as desktops (about 20% against 8%), and it made no difference whether the water flowed by itself or waited for a trigger (13% either way). The Concert logs play from its first frame, so its figure (4%) is not comparable. About 9% of plays leave while loading (8.6% in the latest Game Events).

### 1.5 Who stays, and what they did differently

- **They took longer.** Of the Show's 131 recordings, 17 lasted past 90 seconds. Those players finished act one at a median 15 seconds (the rest: 10) and won the Garden at 30 seconds (the rest: 20 to 23). Splitting each device's Garden winners into a faster and a slower half: of the slower phone players 7 of 15 were still playing a minute after the win, of the faster 3 of 15; on desktop 7 of 24 against 4 of 23. In the Concert's later builds, of the players who freed the Garden's bandleader in under 9.3 seconds only 13% were still there thirty seconds later; of those who took 9 to 14 seconds, 44%.
- **In the Concert almost nothing tells a stayer from a leaver.** Fifteen of its 215 recordings lasted past 90 seconds. In their first ten seconds those players bought as many chairs as the ones who left inside thirty (2.4 against 1.8), met as many pop-ups (73% against 70%) and logged as many events (13 against 11). They were a little slower to free the Garden's bandleader (13.8 s against 10.1 s) and, in the later builds, less often on a phone (33% against 53%). The four longest sessions, about five minutes each, were two players racing through eight and eleven places, one taking four, and one who spent three minutes in the Kitchen. The Concert has no path that stayers take and leavers miss; in the Show the stayers' path is plain: win, want a blaster, get it, play on.
- **They wanted something and went and got it.** In the builds with a map (101 recordings), 31% of Garden winners bought a blaster there. Of the buyers, 71% started a second show; of the others, 17%. In the Concert 96% "bought" a chair within two seconds and it marked nothing. A purchase or gift only counts when the player has had time to want it.
- **Phones were never the problem until the Concert.** Gone by twenty seconds, phones against desktops: gig game 33% and 27%; the Show's first builds 27% and 18%; its last 16% and 23%. Then the Concert: 54% and 31% in its first builds, 48% and 27%, and 54% and 42% in its last. Half of phone players were gone in twenty seconds from the Concert's first build, whatever it showed them: its phone control and first screen, not its speed. Desktop players held until the builds got dense, then fell too.
- **Frame rate did not matter.** Recordings under 30 frames a second were no shorter than the rest in any group.
- **Nor, as far as the record shows, did early coins.** The recordings log no coin totals. `CLAUDE.md`'s notes on 7 December's first two batches say the second earned up to four times the first's coins in the first gig (238 to 2,740 against 125 to 650), and only two of its eleven players got past the second gig.

### 1.6 Six accidental experiments

| What changed between builds | What moved | What did not |
|---|---|---|
| 08f to 09a: the hand-over went from automatic to a map that waits | Little: winners who went on, 56% to 51% | The average: 1m31s, 1m35s |
| 08f to 09a and 09c: a clock, "Almost!", two thirds failing the Kitchen | Failure: under 3% to 67% | The average: 1m31s, 1m35s, 1m24s |
| 14c to 14d: water by itself to trigger only | Three-minute share 7.6% to 11% | The average: 1m23s, 1m29s |
| 7 December: gigs chained, worlds opened sooner | Gigs a player: 1 to 4 | The fit test that followed: 1m30s, players leaving 9 s into gigs they were winning |
| 18c to 19m: the Garden made quick and forgiving, places shrunk to five seats | Plays that finished the first place: 8% to over a third; that started the second: 6% to 28% or more | **The average fell**, 1m10s to 53 s; the three-minute share, 6.4% to 2.6% |
| The Concert's first builds (7 events in 20 s) to its last (29) | Desktop players gone by 20 s: 31% to 42% | Phones: about half gone by 20 s throughout |

Nothing done to the structure, the difficulty or the seams has moved the average, except handing progress out faster, which lowered it.

### 1.7 The owner's diagnosis, tested

His words (21 December, after playing with a friend's child): "It all moves so fast you barely get any moment to experience the world. You barely know what's happening... you're slamming them with absolutely everything in quick succession. They just have no idea what they're supposed to be doing. It doesn't feel like a nice game to be part of."

**The data agrees,** and puts numbers on each clause: a world in eleven seconds (1.3); more than one celebration a second (1.3); players leaving within seconds of a prize, mid-activity (1.4); the fastest finishers the least likely to stay (1.5); every earlier speed-up neutral and the last one harmful (1.6).

**The data limits it in two ways.**

1. **Slow is not sufficient.** The Show was four to five times slower than the Concert and still lost half its players each minute. Its trouble was the end of its first unit: a win at 23 seconds, then nothing wanted, then a 22-second hand-over.
2. **Density is not the whole of the Concert's trouble.** Its first builds logged a quarter of the events of its last and only one player in ten could finish the Garden in them, and they lost players from the Garden at the same rate (35% per ten seconds against 38%). The Concert's own opening does the damage from the first second: a chair that is an archery target, coins, a padlock that breaks as the player first touches anything, and on phones a control nobody knew. The added speed then pushed desktop players out too.

**Verdict.** He is right. The design below is built on his sentence and on the three things the data adds to it: the first unit must be one clear task; it must last minutes and never be won in seconds; and nothing may be finished unless the next thing to want is already in view.

### 1.8 What the data asks of the design

| # | Requirement | The number behind it |
|---|---|---|
| 1 | One clear task at the start and nothing else on screen | The Show's opening kept 79% to twenty seconds; the Concert's 54% |
| 2 | A first unit that lasts minutes; nothing in it won in the first twenty seconds | The Garden: 9.8 s. First padlock: 2.2 s. Stayers took 30 s where others took 20 |
| 3 | Never finish anything without the next want already on screen | 39% left between the first win and a second show; 15 s after winning; 9 s into the next gig |
| 4 | A hand-over of a few seconds | The Show's took 22 s, at a leave rate of 25% per 10 s |
| 5 | Prizes the player has had time to want, and acts to take | Buyers 71%, others 17%; a chair "bought" at 2 s marked nothing |
| 6 | Feedback at a rate a person can take in, caused by the player | 1.3 celebrations a second; surprises and pop-ups the most-left events |
| 7 | On a phone, the finger is the control | Phones level with desktops until the Concert, then half gone by 20 s |
| 8 | The second minute must be the best minute, not the worst | Worst in eight tests of nine |
| 9 | Do not lose the sixth of players who never start | 15% take over 5 s to act; 13% of gig and Show recordings never started play (phones about 20%); 9% leave while loading |

### 1.9 How the Concert came to be this fast

By its own constants (`concert/concertEconomy.data.ts`, `mercy/`, `motion/early/early.data.ts`) build 19m was designed to seat the Garden's band of five in about ten seconds, throw a first pop-up at 6 seconds, a treat at 20 and a wave at 28, and take about twenty seconds over each of the next two places. Real players went quicker still, because every rule leans the same way:

- the first padlock is due at two musicians and forgives one, so the first purchase breaks it (`FIRST_PLACE_PADLOCK_SHARES`, `FORGIVEN_MUSICIANS`);
- pay doubles while nothing is bought; padlocks forgive more the longer they wait, then break by themselves with LUCKY! (`mercy.data.ts`, `stall.data.ts`);
- a chair the player cannot afford is paid for after four seconds in later places (`CHAIR_TIP_AFTER_MS`); a new place opens with three musicians already playing;
- after 2.5 seconds without input the blaster aims itself (`autopilot/`, in the last two builds).

Each answered one recording of one stuck player. Together they made a game that hands everything over at once. The first screen meanwhile holds eight to ten things in five metaphors (`reports/lane-auto-check.png`, `reports/pad3-target-ring-390x844.jpg`): a shooting-gallery target, a cage with padlocks, a coin, a shop card, a musical instrument; on a phone also four gold arrows and a ring on the blaster.

### 1.10 Three things true of every build

These explain the plateau that slowing down alone would return us to.

1. **The verb leaves nothing behind.** Point at an instrument and it spins; look away and it winds down. Nothing the player does stays done, so nothing accumulates that leaving would abandon, and the second minute is worse than the first. Compare the loops that hold people on Poki with no pressure at all: fill a picture with colour (Anycolor: 4.2 from about 797,000 votes), wash dirt off an object (Power Wash Cleanup: 4.2 from about 166,000 votes since December 2024), drop a singer into a mix (Sprunki: 4.7, the best rating of any game we have read). In each, every touch changes the picture or the sound at once, and it stays changed.
2. **There is no goal a stranger can see.** The maker of twelve Poki games (Blumgi) says that if players do not understand the goal instantly, engagement is nil. Grey that becomes colour is a goal nobody has to be told.
3. **Nobody to care about.** The loading picture is the best image the game owns: Granny laughing with her blaster among a party of animals in sunglasses. Then the game begins and Granny is two hands, the animals are one small caged icon, and the musicians are discs. The twenty-five bandleaders, each painted sad and happy, are the warmest thing in the repository and the least seen.

### 1.11 What the loved games do

Each line is supported by a source in Appendix A; the timings of other games' openings are mostly from memory and are marked there.

1. **One new thing at a time, at a steady interval.** Plants vs. Zombies: one lane, one plant, then one new element a level; peripheral systems held back for ten levels; never more than eight words on screen.
2. **The player's action triggers the next beat.** PvZ's first zombie does not walk until the first plant is planted.
3. **Every input gives an immediate, visible, lasting result.** PowerWash Simulator's designers left out timers and enemies on purpose, and say the word they hear most from players is that it is satisfying.
4. **No failure in the opening.** Subway Surfers cannot be lost during onboarding (Poki's own example).
5. **Feedback has an optimum.** Medium and high juiciness beat none and beat extreme (Kao, 2020, 3,018 players). Plain is not safe either.
6. **Big payoffs are rare and set against quiet.** Cookie Clicker's first golden cookie cannot arrive before minute five.
7. **Cosiness is safety, abundance and softness,** broken by anything sudden, disproportionately bright or loud (Project Horseshoe, 2017).
8. **A visible next goal at the end of each short loop** (Stickman Hook's next character; PvZ's new plant). Poki's onboarding guide, in its own words: "Overwhelmed players end their session; eased-in players stay."

**The counter-evidence, taken seriously.** Web players decide in seconds; the first frame must be bright; waiting loses to acting; the simplest games earn most; and the calm exemplars are mostly paid games that people chose, not free tiles one click from the next. So the design below never makes anyone wait. It is always active and instantly answered. What it removes is everything the player did not ask for.

---

## 2. The vision: the Colour-In Tour

### 2.1 In one breath

Sir Blowdry, a golden hairdryer with a crown, has blown the colour and the music out of the world. Wherever Granny's water lands the colour comes back and stays, and whatever she soaks comes back to life: first the musicians, a few at a time, then their bandleader. Twenty-five places, twenty-five sad animals to cheer up, one band on a bus.

Words used from here on: a thing is **faded** (pencil sketch, still, silent), **soaking** (taking colour) or **back** (full colour, moving, playing for good). Never "asleep" or "awake": the owner retired those on 26 November.

### 2.2 The eleven laws

Every lane is checked against these. A feature that breaks one is cut, however good it looks alone. The number in brackets is the requirement of 1.8 each one answers.

1. **One verb.** Move and the water sprays where you point. Press and it splashes. There is no trigger to find, no stick, no FIRE button, no upgrade screen. (1, 7)
2. **What you soak stays.** Colour never drains in the first place. Later, only a Dry-ling can undo anything, one thing at a time, and water sends it off. (8)
3. **The player's hand is the only clock.** Nothing new appears because time passed. Things appear because the player finished something, at most a few seconds after they finished it. The single exception is help: a hint after stillness. (6)
4. **One new thing at a time, and a breath after it.** Beats queue and never overlap; `BREATH_MS` of nothing new follows each big one. (6)
5. **Nothing worth having arrives in seconds.** By the constants of section 3 no player, however hard they mash, pops a padlock before about twelve seconds or finishes a place in under about fifty; a relaxed one takes fifty seconds and nearly three minutes. (2)
6. **Never close a loop without the next one open.** The next sketch is fading in before a musician's celebration is over; the wrapped gift is in view before its padlock pops; the next sad animal is parked on the bus a minute before this one is free. (3, 5)
7. **Grey means to do, colour means done.** That is the whole interface. One soft glow marks the suggested next thing. (1)
8. **No words and no numbers** on screen, except a new blaster's card (its picture, its name and the NEW flag the owner kept on 7 December). No coins, no prices, no percentages, no POWER figure. (1)
9. **No failing and no hurry.** No clock, no "Almost!", nothing to lose.
10. **The game never plays itself.** No autopilot, no mercy, no LUCKY!, no chair paid for. An idle player sees a hint, and that is all. (5)
11. **At most three things ask for attention at once** (`MAX_ATTENTION_FX`). This is `CLAUDE.md` section 5.6's own rule, restored. (6)

### 2.3 The loop of a place

A place is one picture and one piece of music, played as three verses and a chorus. It has four things: one sad animal, one band to bring back, one new idea, one gift. The band's line-up order is the score's own (`Score.lineup`), written so that the first three musicians already sound like music.

- **Verse one.** One faded musician is on stage, glowing. Soak it: it comes back and plays. Two more fade in. When the verse's musicians are back, a gold spark flies to the cage and **the first padlock pops**.
- **Verse two.** After a breath the next musicians fade in, never more than `MAX_FADED_VISIBLE` at once, and a faded creature of the place appears at the edge (the Garden's gnome). The verse's last musician pops **the second padlock**, and the sky clears: the top of the picture floods with colour.
- **Verse three.** The rest of the band. As soon as its first musician is back **the bus pulls in and parks, the next place's bandleader crying at its window**. The verse's last musician pops **the third padlock** and the cage opens.
- **The chorus.** The bandleader stands faded and sad, the only grey thing left. Soak them: sunglasses on, a leap to the middle, every remaining patch of grey floods to colour and the whole band plays the place's tune at full. The bandleader sets down the wrapped box; water opens it: the next blaster. The bandleader hops aboard the waiting bus. The band plays for as long as the player likes, up to `BUS_WAIT_MS`; a press on the bus leaves at once.

Between any two of those there is always something to spray. The player who wants to hurry can; the player who wants to colour in the fence first can do that. Nobody waits and nobody is rushed. The place is one unit from its first stroke to the bus: the padlocks are steps inside it, which the Show's data says do not send people away (17% per ten seconds across all three acts), and its one ending is met with the next want already parked beside it.

### 2.4 The first three minutes, second by second

The target experience for a relaxed newcomer (water on its target 45% of the time, four seconds to find each new thing). A quick player (80%, a second and a half) reaches padlock one at about 0:24, padlock two at 0:40, padlock three at 1:10 and the Kitchen at about 1:27. The simulation in lane 14 asserts both, and the floors for a player who mashes (section 3.3).

| Time | On screen | The player | The game answers | Constants |
|---|---|---|---|---|
| 0:00.0 | The Garden in full colour: the band of eight mid-tune, Fern the frog in sunglasses, Granny's hands on the Shark Soaker. No HUD but a small pause button | | | `OPENING_POSTER_MS` 350 |
| 0:00.4 to 0:01.9 | Sir Blowdry crosses from left to right. Behind him the picture turns to pencil; the musicians stop and fade, all but the harp fading from sight; Fern's sunglasses drop and he cries in his cage | May already move or touch: water flies and leaves colour; a spray on Sir Blowdry sends him off at once | Input is never blocked | `GUST_SWEEP_MS` 1500 |
| 0:02 to 0:06 | A pale pencil Garden. One faded harp, softly glowing. Fern caged at the left, half in colour; beside the cage a small stand holding a pencil sketch of Bubble Blitz. The blaster | Moves the mouse or drags a finger | A ribbon of watercolour follows the water and stays; soft tones in the Garden's chord | `BRUSH_BASE_PX` 38, `NEXT_PULSE` |
| 0:06, only if nothing is soaked yet | The yellow glove mimes three scrubs over the harp, rests, repeats | | It leaves the moment soak rises | `HINT_AFTER_MS` 4000 |
| 0:06 to 0:17 | The harp's sketch takes colour while water stays on it; from a third soaked its notes begin, thin | Keeps the water on the harp. Holding still works: the wet patch spreads | At full: a squash, a pop, colour blooms round it for good, it spins and plays its call while the bed dips. Fern looks up. The double bass and the flute are already fading in | `SOAK_S.medium` 5, `BACK_BLOOM_RADII` 2.6, `NEXT_FADE_DELAY_MS` 900 |
| 0:19 to 0:48 | The bass (large, 7 s of water), then the flute (small, 3.5 s). With the flute the tune arrives | Soaks them in either order. On desktop a small mouse picture with a lit button invites one click | A press is a splash: a bigger blot and a little more soak. The first press also starts the sound on desktop | `SPLASH_SCALE` 1.8, `SPLASH_SOAK_S` 0.15 |
| 0:48 to 0:54 | **Padlock one.** A gold spark from the flute to the cage; the padlock pops and a small wrapped box drops at the foot of the cage, glowing. Fern stops crying | Sprays the box | It opens: the sketch on the stand turns to colour and Bubble Blitz is in Granny's hands, bubbles in the water and a wider trail. The stand now holds a sketch of The Squirter | `PADLOCK_BEAT_MS` 1500, `GIFT_OPEN_S` 0.6, `GIFT_REVEAL_MS` 1800 |
| 0:54 to 0:57 | A breath. Percussion and glockenspiel fade in | | | `BREATH_MS` 2500 |
| 0:57 to 1:25 | Two small musicians. Six seconds into the verse a faded gnome appears by the fence | Soaks them; may colour in the gnome | He tips his hat, hops to the front and taps his foot to the beat | `CREATURE_DELAY_MS` 6000 |
| 1:25 to 1:31 | **Padlock two.** The sky clears: the top 40% of the picture floods with colour. Fern hops | | | `SKY_FLOOD_SHARE` 0.4 |
| 1:31 to 1:50 | Cellos (large) and pizzicato fade in. When the first is back, **the bus pulls in along the ground line and parks, the Kitchen's cat crying at its window** | Soaks; looks at the bus | It is not a button yet; the cat sniffles | `BUS_ARRIVE_MS` 1200 |
| 1:50 to 2:15 | Violins; a faded cat on the fence | Soaks them | Eight musicians: the whole piece | `MAX_FADED_VISIBLE` |
| 2:15 to 2:20 | **Padlock three.** The cage opens. Fern stands faded and sad, glowing: the only grey thing left | | | |
| 2:20 to 2:32 | | Soaks Fern | Sunglasses on, flute up, a leap to the middle; all remaining grey floods to colour; the band lands its chorus; lights on the beat | `LEADER_SOAK_S` 4, `FLOOD_MS` 1400 |
| 2:32 to 2:38 | Fern sets down the big wrapped box | Sprays it | The Squirter, in her hands at once | |
| 2:38 to 2:48 | Fern hops aboard; the bus's door glows. The band plays on | Presses the bus, or stays and sprays; it leaves by itself | | `CHORUS_MIN_MS` 4000, `BUS_WAIT_MS` 8000 |
| 2:48 to 2:51 | The bus leaves; a paper-coloured wipe | | | `HANDOVER_BUDGET_MS` 2500 |
| 2:51 | The Kitchen, faded: a grumpy sponge sitting on a faded double bass, Chester the cat in his cage, a sketch of Slime Slinger on the stand, The Squirter in Granny's hands | Sprays the sponge | It squeaks off; the bass glows. The same rule, a new band, a wider brush, something new in the first five seconds | |
| 3:00 | Nine seconds into the Kitchen: the walking bass is half back | | | |

**What a stranger sees at the seven marks, now and then.** The "now" column is the median player of the last three builds' playtest recordings (1.3); its last row is the fit test.

| Mark | Build 19m, measured | The Colour-In Tour (relaxed newcomer) |
|---|---|---|
| 0 s | Eight to ten things in five metaphors; water already flowing | A coloured Garden with a band and a frog; a hairdryer blowing it grey |
| 5 s | A chair bought, two padlocks broken, a pop-up thrown | A grey drawing, one glowing harp, a crying frog, and the player's own first streak of colour |
| 15 s | The Garden's bandleader freed, a chest, a new blaster; two seconds into the Kitchen | The harp nearly back; nothing else has happened |
| 30 s | The Kitchen done or nearly; 77% of players have already left | The harp playing in its patch of colour; the bass two-thirds soaked, its first notes sounding |
| 60 s | The third place, for the 10% still here | Three musicians playing a tune; one padlock gone; Bubble Blitz in hand; two new sketches; a gnome |
| 120 s | The fourth or fifth place | Six musicians; the sky clear; the bus parked with a crying cat at its window |
| 180 s | 2.6% of fit-test plays are still here | Fern freed, the Garden in full colour, the Kitchen just begun with a new blaster |

### 2.5 Minutes three to ten: why they stay

| Place | Musicians | Band | The one new idea, in sight from the place's first five seconds | The gift |
|---|---|---|---|---|
| 1 Garden | 8 | Chamber orchestra | Spray; what you soak comes back | Bubble Blitz at padlock one, The Squirter at the end |
| 2 Kitchen | 10 | Swing jazz | A small Dry-ling. It is sitting on the first faded musician when the place opens: shoo it with water. It comes back once in verse two and once in verse three to dry a musician who is back | Slime Slinger |
| 3 Workshop | 12 | Garage rock | Sir Blowdry himself, dozing on top of the cage from the first frame. When the cage opens he wakes and guards it: soak him off before the bandleader can be coloured in | Splash Jr |
| 4 Toy Shop and on | 12 to 18 | Music box, carousel waltz, disco... | Both of those, a little more often and a little tougher each place (lane 12's plan). A new idea of its own for each of these places is a later build | The next blaster each |

- **At minute three:** the frog's whole arc has just paid off, a second blaster has just been opened, and the cat the player has been looking at for a minute is one bus ride away. The Kitchen opens on something new.
- **At minute six:** a jazz band has been built layer by layer; the Dry-ling has given the water a second use; two animals in sunglasses ride the bus and bob at the front of the stage (`show/row/` already draws the rescued row).
- **At minute ten:** the hairdryer king has been soaked in person; three or four animals; a fourth or fifth blaster, each with its own water; a third style of music. After the third place the painted map opens once, as a reward: three places in colour, twenty-two in pencil, the bus on the road.
- **Coming back:** every place keeps its colour and its band exactly as left (saved every two seconds). A returning player lands in their current place with no gust, the musicians they brought back already playing softly, and the next faded thing glowing: the picture they left unfinished is the reason to return.

**The five pulls, and where each one lives.**

| Pull | Where it is, with nothing added to the screen |
|---|---|
| A visible goal | Grey against colour; three padlocks on a cage |
| Anticipation | The faded sketches waiting; the next blaster as a sketch on its stand; the wrapped box; the next sad animal at the bus's window |
| Collecting | Animals in sunglasses riding the bus and standing at the front of every later stage; a new blaster a place, each with its own water |
| Surprise, at a calm tempo | One creature a verse; the sky clearing; each place's one new idea. Each arrives because the player finished something, never by the clock |
| Mastery | Deliberately light. A splash is a little quicker than a stream; a splash that lands on the beat leaves a wider blot and rings the chord (no word, no score: `ON_BEAT_SCALE`); Dry-lings and Sir Blowdry reward a quick eye. This game sells restoring, collecting and music, not difficulty, and says so |

### 2.6 Controls

| | Desktop | Phone and tablet |
|---|---|---|
| Spray | Move the pointer over the game. No press needed | Finger down; water goes to the finger. It runs `HOSE_LINGER_MS` after a lift |
| Splash | Click (Space does the same) | Tap |
| Aim help | None. The reticle is a small soft ring, not a crosshair | None. Targets are at least 96 px across on a phone |
| Everything else | ESC pauses | The pause button |

**Why the finger is the control.** Phones were level with desktops in every build where a finger or a simple stick aimed the water (gone by twenty seconds: 33% against 27%, 27% against 18%, 16% against 23%). From the Concert's first build, with its drag-the-blaster control and its tutorial of arrows, half of phone players were gone in twenty seconds. Nothing is simpler than: the water goes where you touch.

**Why movement alone sprays on desktop.** In every group of builds 15% of players take more than five seconds to make any input, and 13 to 14% of gig and Show recordings never logged a single play event. Under trigger-only water two desktop players of sixty stayed 53 and 84 seconds without ever scoring. Every gate between a stranger and the first streak of colour costs players before the game has shown them anything, so there is none: the first movement of a mouse or the first touch of a finger puts colour on the screen. A jet left resting on a faded musician still brings it back in a few seconds (it is the player's water that did it), and the next sketch then fades in somewhere else, which is an invitation to move. The cost is that a browser will not start sound before a press, so a move-only player plays in silence; the small mouse picture with a lit button (after the first musician is back, until the first press) is the one invitation, and every press is rewarded with a splash. This reverses the owner's 14 December decision that water should flow only on a trigger; it is his to veto (section 8).

The barrel view stays (he likes it), pointing at the aim. The thumb arrows, the grab-the-blaster drag, the stick and the FIRE button are not part of this scene.

### 2.7 Sound

- From the first frame: the place's bed and its tune hummed pale (`HumDirector`, already built).
- A soaking musician's thin part starts from about a third soaked, so the music emerges under the water (the orchestra's charge tiers, already built). Back means full part, for good.
- A musician's return dips the band for its entrance call (`EntranceDirector`).
- Water on the backdrop plays soft tones of the current chord, at most one every `ACCENT_MIN_GAP_MS`.
- The chorus is the band's own Splash Frenzy arrangement, then the full band until the bus leaves on the closing chord.
- With the sound off the game reads the same: colour, spinning discs, instruments bouncing on their notes.
- No score is edited. The Garden and the Kitchen are the two bands whose tunes the owner has heard and approved (their 5 December enrichments are still unheard); they are the first six minutes.

### 2.8 What is on screen

- The place's picture, under a pencil layer that the water removes.
- The band's seats in the wall area; a faded musician is a sketched instrument on a pale disc with a dashed outline; a musician who is back is today's spinner in colour.
- The bandleader's cage, at least 170 px tall, left of centre on the ground line: the emotional centre of the screen. Beside it, a small stand with the next blaster as a pencil sketch.
- Granny's hands on the blaster, bottom centre.
- A small pause button. **Nothing else.** Progress is the picture itself and the three padlocks.
- Upright on a phone: the band fills the upper part of the screen, the cage stands on the ground line at the left, creatures and the bus use the ground line behind Granny's hands, and nothing sits in the top 56 px or the bottom 40 px. If the seats would otherwise fall under 96 px across, the rig is drawn smaller (`RIG_UPRIGHT_SCALE`, 0.85), never the musicians.

### 2.9 Cut, slow, keep, add

| | |
|---|---|
| **Cut from a new player's session** | Coins, the bank, every price, the ghost chair and archery target, bullseye scoring, the crate, the item chip, the gramophone, paints; autopilot, mercy pay, forgiving padlocks, the stall breaker and LUCKY!, the chair tip, warm openings; pop-ups, thrown waves, moving seats, lead assist; weather, variants, guest stars, the surprise ladder, the gift egg; chain words, PERFECT, BULLSEYE, NICE SHOT, near-miss sparkles, routine hit-stops and camera nudges; recurring Splash Frenzy; the thumb tutorial and its arrows, the mouse coach, idle ping, nag trail, need chip and NEXT ring; the complete stamp, the name card, the "2 / 25" badge; splats and bloomers; helpers in the first three places; the live hand-over; the colour experiment |
| **Slowed** | A place: from eleven seconds to between one and a half and four minutes. The first padlock: from 2 seconds to between 20 and 50. Celebrations: from 1.3 a second to one every ten to twenty seconds, each caused by the player. New ideas: one a place |
| **Kept** | The barrel view and all 80 blasters; the bandleaders, cage, padlocks and the comet; Sir Blowdry and the Dry-lings; the bus; all 25 bands, the hum, entrance calls and water sounds; the painted places; the save |
| **Added** | Colour that stays where water lands; musicians who come back for good; a bandleader's arc from crying to sunglasses at the centre of the screen; verses with a breath between; the gust that explains the grey; a gift the player opens; the next animal waiting on the bus before this one is free; creatures to find; a chorus the player may linger in |

### 2.10 Why this and not the cheaper thing

- **Slow the Concert in place?** It is the cheapest change, and the data says it would not be enough: the Concert's opening lost players at the same rate in its first builds, when hardly anyone could finish its Garden. Its verb is still the one that leaves nothing behind, and decay is what forced helpers, mercy and autopilot into being. Removing decay removes the reason for most of its 319 files.
- **Go back to the Show?** Its opening is the best we have measured, and this design keeps what made it so: one task, one screen, steps inside one unit. It changes the two things that sank it: a unit won in 23 seconds, and a 22-second hand-over with nothing wanted on the other side.
- **Why a new scene?** `ConcertExtras` builds eighteen subsystems and steps them every frame. Calm cannot be reached by switching them off one at a time under time pressure; it is reached by composing a scene that only contains what the script asks for. The Concert stays whole as the fallback (`?restore=0`).
- **Why this verb?** It is the plan of record's own idea ("bring the colour and the music back to the whole world", 8 December) made literal for the first time. Until now colour was a side-effect that shrank when a spinner slowed.

### 2.11 Ads, briefly

None in the first place. A commercial break is offered at each bus from the second ride on, and Poki sets the pace (no timers of ours). One rewarded offer, later (not in this build): a second wrapped box at a finale, gold with the clapperboard, beside the bus as the standard way on.

---

## 3. The numbers

All of these live in `src/scenes/restore/restore.data.ts`, written by the lead in lane 0. A helper never hard-codes one.

### 3.1 Pace and feel

| Constant | Value | Meaning |
|---|---|---|
| `OPENING` | `'gust'` | `'gust'` or `'faded'` (no sweep) |
| `OPENING_POSTER_MS` | 350 | The coloured first frame holds this long |
| `GUST_SWEEP_MS` | 1500 | Sir Blowdry's crossing |
| `GUST_SKIP_MS` | 200 | Any input finishes the sweep within this |
| `HOSE_LINGER_MS` | 250 | Water runs on after a finger lifts |
| `SPLASH_GAP_MS` | 250 | Least time between two splashes |
| `SPLASH_SCALE` | 1.8 | A splash's blot against the brush |
| `SPLASH_SOAK_S` | 0.15 | Seconds of water a splash is worth (mashing is 1.6 times a stream, no more) |
| `WASH_CELL_PX` | 24 | The colour layer's memory grid |
| `BRUSH_BASE_PX` | 38 | Radius of colour a landing leaves with the starter blaster |
| `BRUSH_PER_RUNG` | 0.10 | Added per ladder rung, up to `BRUSH_MAX_SCALE` 2.2 |
| `BLEED_AFTER_MS`, `BLEED_FULL_MS`, `BLEED_MAX_SCALE`, `BLEED_STILL_PX` | 300, 2500, 2.2, 30 | A jet held within 30 px spreads its patch to 2.2 times over 2.5 s |
| `BACK_BLOOM_RADII`, `BACK_BLOOM_MS` | 2.6, 700 | Colour left for good round a musician who is back |
| `SKY_FLOOD_SHARE`, `FLOOD_MS` | 0.4, 1400 | Padlock two clears the top of the picture; floods take this long |
| `MUSICIANS_BY_PLACE` | 8, 10, 12, 12, 14, 14, 16, 16, 18, then 18 | Never above the world's full band |
| `SOAK_S` | small 3.5, medium 5, large 7 | Seconds of water at power 1 to bring a musician back |
| `SOAK_REACH` | 1.15 | Water within this many radii counts |
| `SOAK_PLACE_STEP`, `SOAK_PLACE_CAP` | 0.08, 1.8 | Each place asks 8% more |
| `POWER_PER_RUNG`, `POWER_CAP` | 0.15, 3.5 | A blaster's soak power by rung |
| `BACK_POP` | squash 120 ms, pop 1.25, settle 480 ms | The return |
| `STAGE_MARKS_FIRST_PLACE` | 3, 5, 8 | Musicians back at each padlock in the Garden |
| `STAGE_MARK_SHARES` | 0.34, 0.62, 1 | The same, as shares, elsewhere (rounded up) |
| `MAX_FADED_VISIBLE` | opening 1, first place 2, later 3 | Faded musicians on stage at once |
| `NEXT_FADE_DELAY_MS`, `NEXT_FADE_IN_MS` | 900, 1200 | The next sketch starts to arrive this soon after a return, gently |
| `BEAT_GAP_MS`, `BREATH_MS` | 900, 2500 | Between queued beats; after a padlock before new sketches |
| `PADLOCK_BEAT_MS` | 1500 | Spark, pop, the bandleader's hop |
| `GIFT_OPEN_S`, `GIFT_WAIT_MS` | 0.6, 6000 | Water that opens the wrapped box; left alone this long it opens itself |
| `GIFT_REVEAL_MS`, `GIFT_PRESS_CLOSES_FROM_MS` | 1800, 600 | The blaster's card closes by itself |
| `LEADER_SOAK_S`, `LEADER_LEAP_MS` | 4, 1200 | The bandleader's return |
| `BUS_ARRIVES` | after verse three's first return | The next animal is on screen about a minute before this one is free |
| `BUS_ARRIVE_MS`, `BUS_LEAVE_MS`, `WIPE_MS` | 1200, 900, 350 | The bus |
| `CHORUS_MIN_MS`, `BUS_WAIT_MS` | 4000, 8000 | The bus's door opens no sooner after the leap; it leaves by itself this long after that |
| `HANDOVER_BUDGET_MS` | 2500 | From the bus leaving to the next place's first playable frame, art ready (the Show's took 22 s) |
| `NEXT_PULSE` | scale 0.04, period 1400 ms | The one glow |
| `HINT_AFTER_MS`, `HAND_LOOP_MS`, `HAND_REST_MS` | 4000, 1600, 2400 | The one hand |
| `CLICK_HINT_MS`, `CLICK_HINT_SHOWINGS` | 8000, 3 | The mouse picture |
| `NUDGE_AFTER_MS` | 15000 | Stillness: the bandleader sniffles once |
| `RIG_UPRIGHT_SCALE` | 0.85 | The rig's size on an upright phone, used only if seats would fall under 96 px |

### 3.2 Twists and calm

| Constant | Value | Meaning |
|---|---|---|
| `CREATURE_FROM_STAGE`, `CREATURE_DELAY_MS`, `CREATURE_SOAK_S` | 2, 6000, 2.5 | One creature a verse from verse two; optional |
| `TWIST_SHOWN_AT_OPEN` | true | A place's new idea is in view in its first five seconds |
| `DRY_FROM_PLACE` | index 1 (the Kitchen) | Small Dry-lings begin |
| `DRY_VISITS_BY_STAGE` | 0, 1, 1 | Return visits in each verse, after the one that opens the place |
| `DRY_AFTER_BACK_MS`, `DRY_QUIET_START_MS` | 5000, 20000 | After that verse's first return; no return visit this soon after a place opens |
| `DRY_FADE_MS`, `DRY_FLOOR`, `DRY_SHOO_S` | 6000, 0.3, 1.5 | It drains one musician toward 30%; this much water sends it off |
| `BOSS_FROM_PLACE` | index 2 (the Workshop) | Sir Blowdry guards the open cage |
| `BOSS_SOAK_S`, `BOSS_SOAK_STEP`, `BOSS_SOAK_CAP`, `BOSS_MOVE_MS` | 4, 0.3, 8, 2500 | His soak, its growth a place, and his drift |
| `MAX_ATTENTION_FX` | 3 | Glow, hand, pop and the like, counted together |
| `SHAKE_MAX_PX`, `FLASH_MAX_ALPHA`, `HIT_STOP_MAX_MS` | 4, 0.35, 120 | Only at a padlock and the cage |
| `ACCENT_MIN_GAP_MS` | 600 | Between two accents of sound |
| `NOTES_PER_MUSICIAN_PER_BAR` | 1 | Drawn notes |
| `ON_BEAT_WINDOW_MS`, `ON_BEAT_SCALE` | 90, 1.3 | A splash this close to a beat leaves a blot this much wider (optional; lane 13) |

### 3.3 The specification (asserted by `tests/unit/restoreSim.test.ts`)

Seconds from the first input. The last column is what the median real player got in the last three builds. The windows follow from the constants above; when the lead changes a constant the window is reset on purpose, never by accident. What matters is the order of magnitude: tens of seconds, where today it is two.

| Mark | Quick player | Relaxed newcomer | Floor: a player who mashes (water always on target, four splashes a second) | Build 19j to 19m, measured |
|---|---|---|---|---|
| First colour on screen | under 1 | under 1 | under 1 | |
| First musician back | 5 to 9 | 10 to 18 | no sooner than 3 | first chair 2.1 |
| Padlock one and the first gift | 20 to 30 | 40 to 55 | no sooner than 12 | 2.2 |
| Padlock two | 36 to 48 | 70 to 90 | no sooner than 21 | 4.8 |
| Padlock three | 62 to 78 | 120 to 145 | no sooner than 38 | 9.8 |
| The Kitchen's first playable frame | 80 to 95 | 145 to 175 | no sooner than 50 | 13.1 |
| The Kitchen done | 190 to 230 | 350 to 420 | no sooner than 115 | about 30 (the nine who got there) |
| Beats begun in the first 30 s (a return, a fade-in, a padlock, a gift) | at most 7 | at most 4 | at most 10 | about 29 logged events in 20 s |
| Longest stretch with nothing new, first 6 minutes | 30 | 55 | | |
| Two beats closer than `BEAT_GAP_MS` | never | never | never | |
| A finished thing with no next want in view | never | never | never | |

**The curve this is designed for** (a target to judge against, not a forecast): 62% still playing at one minute, 45% at two, 32% at three, 20% at five, 10% at ten. That averages about three and a half minutes, and it has the second minute better than the first. The Show's fit tests: about 50 / 21 / 11%. Build 19m: 27 / 8 / 3%.

---

## 4. The build plan

### 4.1 Shape

```
src/restoreFlag.ts                 RESTORE_ENABLED and the test-link names (pure)
src/scenes/RestoreScene.ts         the frame loop and wiring, at most 250 lines
src/scenes/restore/
  restore.data.ts                  every constant of section 3 (lead only)
  restore.types.ts                 the contract of Appendix B (lead only)
  restoreKit.ts  restoreFrame.ts   what the scene is made of; the order of a frame (lead only)
  restoreState.ts  restoreRouting.ts  restoreDebugHooks.ts  restoreSim.ts
  wash/     the colour that stays            (lane 1)
  hose/     point and it sprays              (lane 2)
  cast/     musicians you colour in          (lane 3)
  script/   one thing at a time              (lane 4)
  leader/   the bandleader's arc             (lane 5)
  guide/    one glow, one hand               (lane 6)
  sound/    the band grows with the colour   (lane 7)
  gifts/    blasters and the brush           (lane 9)
  travel/   the bus                          (lane 10)
  opening/  the gust                         (lane 11)
  twists/   creatures, Dry-lings, the boss   (lane 12)
  calm/     the budget and the feel          (lane 13)
```

Each lane owns one folder, so worktrees do not collide. The scene is modelled on `ConcertScene.ts` (init, an art gate, build, update, begin, pause, shutdown) and reuses, without changing them: `InputManager`, `WaterCannon`, `WaterJet`, the particle pool, `BarrelRig` and `Gun`, `Spinner` and `InstrumentMount`, `ShowWall`, `addSketchTexture`, `bakeBlots` and `BlotPool`, `ShowLeader` and `ShowCage`, `show/climax/` (`padlockBreak`, `CageShatter`, `leaderMoves`), `AudioOrchestra` and `showMusic.ts`, `WaterSound`, `concertGate.ts`, the bus pictures, `VisitorBody`, `Dryling` views, `funnel`, `sessionClock`, `SaveManager`, `PauseScene`.

### 4.2 Rules for every lane

- One helper a lane, in its own worktree: `git worktree add .claude/worktrees/<lane> -b <lane> main`. The lead merges.
- `CLAUDE.md` section 7.3 holds: no file over 300 lines, no `any`, no magic numbers, named exports, JSDoc on public methods, pure logic in its own module with unit tests, everything on screen during play baked (`src/utils/bake.ts`).
- The shared files marked "lead only" above are never edited by a helper. A helper who needs a constant puts it in a `<lane>.data.ts` of its own folder and lists it in the hand-back.
- Never import from `src/scenes/concert/teach`, `touch`, `autopilot`, `mercy`, `motion`, `surprise`, `events`, `guests`, `variants`, `wallBuy`, `momentum` or `enemy`.
- Never edit `src/audio/scores/**`, anything under `public/`, `CLAUDE.md`, or Poki's settings. Never stage `src/ui/FrenzyProgress.ts`.
- No words on screen. No timer that adds content: `delayedCall`, `addEvent`, `setTimeout` and `setInterval` are allowed only inside `script/beatQueue.ts`, tweens, and the guide's stillness check (`tests/unit/restoreNoClock.test.ts` reads the folder and enforces it).
- Before handing back: `npx tsc --noEmit`, `npx vitest run`, `npx eslint src tests`, `npx prettier --check src tests`, `npm run build && npm run budget`.
- Browser checks at 1280x720 and at 414x896 with touch emulation, sound off, driven by `window.__restoreDebug` (`state()`, `soak(seat, seconds)`, `bringBack(seat)`, `finishStage()`, `skipTo(mark)`, `step(ms)`) because the browser pane throttles frames. Screenshots to `reports/restore-<lane>-*.png`.

### 4.3 The lanes

**Lane 0. Contract and spine** (the lead with one helper; three hours; everything branches from its merge)
- Goal: `RestoreScene` opens the Garden's picture with the barrel rig, a pause button and stub modules for every folder, behind `RESTORE_ENABLED` and `?restore=1|0`. `restore.data.ts` and `restore.types.ts` are complete.
- Files: `src/restoreFlag.ts`, `src/scenes/RestoreScene.ts`, the lead-only files above, `src/systems/testSave.ts` (`restoreOn()`), `src/scenes/BootScene.ts` (one route), `src/main.ts` (register), `src/dev/restoreDebug.ts`.
- Acceptance: the five checks; `?restore=1` shows the Garden; `?restore=0` plays the Concert exactly as before; `tests/unit/restoreRouting.test.ts`.
- Do not touch: the bodies of anything under `src/scenes/concert/` or `src/scenes/show/`.

**Lane 1. The colour that stays** (`wash/`)
- Goal: a pencil layer over the picture that water removes for good. `stamp(x, y, radius)`, the bleed of a held jet, a splash's bigger blot, `bloom` round a returned musician, `floodBand`, `floodAll`, `coverage()`, `serialise()` and `restore()`; rebuilt from its grid after a scene restart.
- Files: `WashLayer.ts`, `washGrid.ts` (pure), `washRules.ts` (pure); tests for both. The pencil look is `addSketchTexture`'s; choose between `SHOW_LOOK` and a slightly darker graphite by screenshot at 414x896, so that a faded place still reads as a drawing of somewhere, not as an empty page.
- Acceptance: grid tests (marking a circle, coverage, round trip, the list of stamps that rebuilds a layer); the render texture is never cleared in play and is erased at most once a frame (every second frame on `LOW_POWER`); at 1280x720 a moving pointer adds no more than 0.4 ms of frame work (`src/dev/stepper.ts`); screenshots of a ribbon of colour on the grey Garden at both sizes.
- Do not touch: `ColourBloom.ts` and `BlotPool.ts` (the map and the Show use them). **Fallback if this lane slips:** the scene uses `ColourBloom.create(scene, worldId, band)` as the Concert does, and colour follows the musicians only.

**Lane 2. Point and it sprays** (`hose/`)
- Goal: `HoseControl`. Desktop: water flows to the pointer from its first movement inside the game; a click is a splash; a soft ring for a reticle; water stops when the pointer leaves the game. Touch: water flows to the finger while it is down and `HOSE_LINGER_MS` after; a tap is a splash. No aim help, no clamp, no stick, no FIRE button. The rig points at the aim; water never lands inside the rig's floor circle. Each landing calls the contract's `onLand`.
- Files: `HoseControl.ts`, `hoseRules.ts` (pure), `Reticle.ts`; `src/entities/waterParticle/WaterParticle.ts` gains one `setLandingListener` (the file stays under 300 lines).
- Acceptance: rule tests (the flow gate for mouse, touch, linger and pause; the splash rate); in a browser, moving the pointer with no click gives landings within 250 ms; at 414x896 a held finger gives landings within 12 px of it and none 300 ms after the lift; `first-input` still fires on pointer movement.
- Do not touch: `FireControl.ts`, `softAim.ts`.

**Lane 3. Musicians you colour in** (`cast/`)
- Goal: the place's musicians at fixed seats, each hidden, faded, soaking or back. Soak rises only from water within `SOAK_REACH`; it never falls in the first place. On back: the pop, the bloom, one event, and the spinner locked at full for good. Three sizes.
- How: seats come from one call of `ShowWall.layOut(total)` with `ownMotion = true` (the layout the Show and the Concert already use at every screen shape), made once and never laid out again, so nobody slides. Each spinner is wrapped: `locked = true` stops its wind-down, its speed is set from soak, and it is hidden until its verse shows it. The faded look is drawn over the spinner, not inside it: a baked pale disc with a dashed outline and a sketch of the instrument's picture, both fading out as soak rises while the spinner fades in.
- Files: `Cast.ts`, `Musician.ts`, `fadedLook.ts` (the sketch through `addSketchTexture`), `castRules.ts` and `castLayout.ts` (pure: sizes, and the checks that seats clear the cage, the rig and the top of an upright phone).
- Acceptance: rule tests (seconds to return by size, place and blaster; monotonic; one event); layout tests at 1280x720, 1560x720, 720x1280 and 1040x1280 (no seat overlaps another seat, the cage box, the rig's floor or an upright phone's top 56 px; every seat at least 96 px across on a phone); `__restoreDebug.soak(0, 5)` shows the harp taking colour, then popping.
- Do not touch: `Spinner.ts` and `ShowWall.ts` behaviour.

**Lane 4. One thing at a time** (`script/`)
- Goal: `stagePlan` (pure): a place and its musician count give three verses, who is in each, how many faded may show, and who is next. `BeatQueue` (pure): beats run one at a time with gaps. `StageDirector`: hears each return, starts the next sketches fading in, queues the padlock beat, the gift, the breath, the bus's arrival in verse three, the bandleader's beat, the chorus and the departure. It also holds law 6: before it runs a beat that finishes something, it checks that the next want is in view (`openLoopRule`, pure).
- Files: `StageDirector.ts`, `stagePlan.ts`, `beatQueue.ts`, `openLoopRule.ts`; tests for the pure modules across all 25 places.
- Acceptance: never more than `MAX_FADED_VISIBLE` faded musicians shown; marks 3, 5, 8 in the Garden; beats never overlap and never start within `BEAT_GAP_MS` of the last one ending; for every place the test walks every beat and finds a next want in view at each completion; a debug walk of the Garden logs its beats in the order of section 2.4.
- Do not touch: `game/BigMessageStage.ts` and `stageRules.ts` (the gig game's one-message stage: a model to read, not to import); no timer anywhere but inside `beatQueue.ts`.

**Lane 5. The bandleader's arc** (`leader/`)
- Goal: the caged bandleader (sad picture, half in colour), at least 170 px tall, with the blaster's stand beside it. A small hop at each return; at each padlock beat a gold spark from the last musician, the padlock's pop and more colour; after the third the cage opens and the bandleader is the last thing to soak; at full the happy picture, the leap, the dance, `floodAll`.
- Files: `LeaderArc.ts`, `leaderArcRules.ts` (pure); wraps `ShowLeader`, `ShowCage`, `padlockBreak`, `CageShatter`, `leaderMoves`. `concert/ConcertPadlocks.ts` and `ConcertClimax.ts` already drive these parts without a show clock: read them as the model, do not import them.
- Acceptance: rule tests; a debug walk shows three padlock beats and the leap at both sizes; no hit-stop over `HIT_STOP_MAX_MS`, no shake over `SHAKE_MAX_PX`.
- Do not touch: the insides of `ShowLeader.ts` and `ShowClimax.ts`; if a timing must differ, add an optional parameter whose default is today's value.

**Lane 6. One glow, one hand** (`guide/`)
- Goal: the next faded thing glows (the one nearest the last landing; before any, the verse's first). After `HINT_AFTER_MS` with no soak gained anywhere the painted glove mimes three scrubs over it and rests; it goes the moment soak rises. Desktop: the mouse picture with a lit button, from the first return until the first press. After `NUDGE_AFTER_MS` of stillness the bandleader sniffles once. Nothing else teaches.
- Files: `NextGlow.ts`, `HintHand.ts` (the painted glove, `public/sprites/ui/hint_hand.webp`), `ClickHint.ts` (the mouse picture is baked in code; no new art), `guideRules.ts` (pure).
- Acceptance: rule tests; the debug state never reports more than one hand and one glow; screenshots at both sizes; sixty idle seconds on a fresh save complete nothing.
- Do not touch, and do not import: `concert/teach/**`, `concert/touch/**`, `concert/autopilot/**`, `src/ui/GhostFinger.ts`.

**Lane 7. The band grows with the colour** (`sound/`)
- Goal: `openShowMusic` when the scene opens; each seat's soak is its charge in the mix (back is 1); the entrance call on a return; `onSpinnerHit` for water on a faded musician; soft backdrop tones no closer than `ACCENT_MIN_GAP_MS`; `accent('full')` at a padlock; the Frenzy arrangement for the chorus, then the full band; `finish()` as the bus leaves; `sound/<on|off>` once a session.
- Files: `restoreMix.ts`, `mixRules.ts` (pure).
- Acceptance: rule tests (charges from soak, the room's arc from the share back, the accent limit); through a debug walk an `AnalyserNode` shows the level rising at each return with the peak under 1; nothing throws before the first gesture.
- Do not touch: `src/audio/scores/**`, the orchestra's levels.

**Lane 8. Saving, routing, events**
- Goal: the save gains `restore: Record<placeId, { back: number; padlocks: number; done: boolean; wash?: string }>`, merged by default so no migration is needed; a place complete in the Concert or holding a Show star counts as done; blasters and the bank are untouched. A launch opens the current place. Test builds only: `?restore=0|1`, `?restoreplace=<id>`. Poki: `gameplayStart` on the first input (movement counts), `gameplayStop` at a pause and at the bus, `commercialBreak` at a bus from the second ride; no timer of ours.
- Events, fixed and short, logged so that the 21 December extraction of `reports/data/recordings.json` reads the new build the same way: `place/<bucket>/start|complete`, `back/<garden-1..8|later>/complete`, `stage/<bucket>-<1..3>/complete`, `gift/<1..4|later>/open`, `leader/rescued/complete`, `busstop/<bucket>/arrive`, `bus/<bucket>/complete`, `twist/<dry|boss|creature>/start|complete`, `first/colour/<lt2|lt5|lt10|gt10>`, `first/back/<lt10|lt20|lt40|gt40>`, `still/<15|30>/start`, and the minute markers.
- Also: a turn of the phone restarts the scene with its state carried over (model: `concert/resume/concertResume.ts`); the colour layer is rebuilt from the musicians who are back, so loose strokes may be lost on a turn and nothing else.
- Files: `restoreState.ts`, `src/types/save.ts`, `src/systems/funnelRestore.ts`, `src/systems/testSave.ts`, one call site in `PauseScene.ts` (resume and sound only until three places are done).
- Acceptance: tests for the state, the done rule and every bucket name; the console shows start and stop strictly alternating through a debug walk from the Garden into the Kitchen.
- Do not touch: the names already in `funnel.ts` and `funnelConcert.ts` (Poki never forgets an event name); `AdManager.ts`; the Concert's and the Show's own save fields.

**Lane 9. Gifts and the growing brush** (`gifts/`)
- Goal: `giftRules` (pure): the Garden's first padlock and every place's finale each give the next blaster on the ladder, never skipping. The next blaster stands as a pencil sketch on a small stand beside the cage from the place's first frame. `GiftMoment`: a wrapped box (the chest picture) lands, glowing; `GIFT_OPEN_S` of water opens it (left alone for `GIFT_WAIT_MS` it opens itself); then a card built like `slamBlaster`'s (the picture through `addRewardPicture`, the NEW flag, the name; no rarity word, no POWER number, no camera flash above `FLASH_MAX_ALPHA`), closing by itself after `GIFT_REVEAL_MS`; the blaster is in her hands at once (the `PlayEquip.ts` pattern) and saved as owned and chosen; the stand shows the next sketch. `slamBlaster` itself is not edited. `brushRules` (pure): brush radius and soak power by rung.
- Files: `GiftMoment.ts`, `BlasterStand.ts`, `giftRules.ts`, `brushRules.ts`.
- Acceptance: rule tests for places 1 to 25 (never skips, never passes the last blaster; radius and power rise and are capped); a debug walk shows the box waiting, opening under water, Bubble Blitz in her hands after the Garden's first padlock and a trail at least 8% wider.
- Do not touch: prices and the ladder's data.

**Lane 10. The bus** (`travel/`)
- Goal: when verse three's first musician is back the side-view bus drives in along the ground line (behind the rig, in front of the wall) and parks, the next place's caged, sad bandleader at its window; it is not a button yet. After the finale's gift the freed bandleader hops on and the door glows no sooner than `CHORUS_MIN_MS` after the leap; a press on the bus leaves at once, and it leaves by itself after `BUS_WAIT_MS`; a paper-coloured wipe; the next place is playable within `HANDOVER_BUDGET_MS` when its art is ready (fetched from the first padlock). If the art is late the wipe holds on the painted loading picture, never a blank page.
- Files: `BusStop.ts`, `travelTimeline.ts` (pure), `handover.ts`; reuses `bus_body.webp`, `busArt.ts`, `concertGate.ts`, `playCarry.ts`.
- Acceptance: timeline tests; Poki's stop, break (from the second ride) and start in order; with the network throttled the Garden-to-Kitchen ride shows the loading picture and no blank frame; the bus never overlaps a seat or the cage at any tested size.
- Do not touch: `TourBus.ts`, `live/**`.

**Lane 11. The gust** (`opening/`)
- Goal: a first-ever launch opens on the Garden in full colour with its band and the happy frog, then Sir Blowdry crosses and the colour drains behind him (a coloured copy of the picture cropped by the sweep, over lane 1's layer; lane 3's cast fades as he passes). Input is live throughout; any input finishes the sweep within `GUST_SKIP_MS`. Later places and returning players open faded.
- Files: `Opening.ts`, `openingRules.ts` (pure).
- Acceptance: rule tests (when it is due; the sweep's position by time; the skip); landings arrive during the sweep; with no input it is over within 2.2 s.
- Do not touch: `PromiseFlash.ts`.

**Lane 12. One new idea a place** (`twists/`)
- Goal: `twistPlan` (pure) as in section 2.5, with each place's idea in view from its first frame (`TWIST_SHOWN_AT_OPEN`). Creatures from the place's own cast (`VENUE_CAST`): faded at the edge, coloured in by water, then hopping to the front edge and bobbing. `DryVisit`: in the Kitchen a small Dry-ling sits on the first faded musician as the place opens (the hand points at it at once) and water sends it off; on its return visits it lands on a returned musician and drains its soak toward `DRY_FLOOR`. `BossGuard`: from the Workshop on, Sir Blowdry dozes on the cage, then guards it once it opens.
- Every arrival is a beat queued on lane 4's `BeatQueue` with its delay after the player's own step (a verse opening, a return); no twist keeps a timer of its own.
- Files: `Creatures.ts`, `DryVisit.ts`, `BossGuard.ts`, `twistPlan.ts`.
- Acceptance: plan tests for places 1 to 25 (none in the Garden; never two at once; no return visit in the first `DRY_QUIET_START_MS` or during a beat); a Kitchen debug walk shows the sponge on the first musician at the first frame, the hand pointing, and the sponge leaving under water.
- Do not touch: `ShowDrylings.ts`, `enemy/**`.

**Lane 13. Calm and feel** (`calm/`)
- Goal: water that reads as paint (a soft edge, a brief wet shine at the leading edge, at most three sparkles a second); the return's pop; a steady soft glow behind returned musicians (beat halos only in the chorus); `calmBudget` (pure) holding `MAX_ATTENTION_FX`, the shake and flash caps. Optional, last: a splash within `ON_BEAT_WINDOW_MS` of the beat (`audioOrchestra.beatPhase()`, or the score's tempo when no sound runs) leaves a blot `ON_BEAT_SCALE` times as wide; no word, no counter.
- Files: `calmBudget.ts`, `WetShine.ts`, `BackPop.ts`.
- Acceptance: budget tests; a live counter of attention effects never above three through a Garden walk; before-and-after screenshots.
- Do not touch: `game/LightShow.ts` (use it as it is, switched on for the chorus only). Do not import `show/juice/**`: the chain words and hit-stops stay out of this scene.

**Lane 14. The specification, the yardsticks and the sizes**
- Goal: `restoreSim.ts` (pure): quick, relaxed, slow and mashing model players through places 1 to 4 from the rules and constants; `tests/unit/restoreSim.test.ts` asserts section 3.3, floors included. A dev-only robot (`src/dev/restoreRobot.ts`) plays the real scene by pointer events and logs the same marks. A small reader (`tools/read-recordings.py`) takes a recordings file in the shape of `reports/data/recordings.json` and prints the yardsticks of section 5.3 for any set of builds. A size pass at 640x360, 836x470, 1031x580, 1280x720, 1560x720, 390x844, 414x896 and 820x1180; the Garden's frame rate at 414x896 with the processor slowed four times.
- Acceptance: the sim's tests pass; the robot's Garden marks fall within 20% of the sim's quick player; the reader reproduces the Show and Concert rows of section 1.2 from the existing file; `reports/restore-sizes.png`.
- Do not touch: `concertSim.ts` and the balance bot (`src/dev/bot*.ts`). Remember what both taught: a model player is several times quicker than a real newcomer, so the sim checks the design's arithmetic and the recordings check the design.

**Lane 15. Prune and the first download**
- Goal: with `RESTORE_ENABLED` a new player's launch neither fetches nor constructs anything of the Concert (the lean boot list loses the concert interface art, coin set, paints and gramophone); the colour experiment is retired and an `opening` experiment (`gust`, `faded`) is defined but left out of `LIVE_EXPERIMENTS` until the lead switches it on for a fit test; the first download is measured.
- Files: `src/systems/leanBoot.ts`, `deferredArt.ts`, `tools/initial-art.json`, `src/systems/experiments.data.ts`.
- Acceptance: `npm run build && npm run budget` passes and prints a first download no larger than today's; a fresh launch's network log lists nothing under `sprites/ui/concert/`, `sprites/paints/` or `sprites/ui/coin/`.
- Do not touch: the Poki SDK's script tag and the loading screen in `index.html`; anything a `?restore=0` launch still needs.

### 4.4 Order

```
Day 1, first 3 h   Lane 0 (lead and one helper)
Day 1, rest        Lanes 1, 2, 3, 4, 5, 6, 7, 8 and the sim half of 14, in parallel
Day 1, evening     Lead merges: the Garden from the first stroke to the frog's leap. Plays it by hand
                   at both sizes; tunes constants against the sim
Day 2, morning     Lanes 9, 10, 11, 12, 13, 15 and the rest of 14, in parallel
Day 2, afternoon   Lead merges; the checklist of 4.6; build; budget; Poki's Inspector; upload as a new version
Day 2, evening     One desktop playtest, then one mobile playtest, read with section 5
```

Dependencies: everything needs lane 0. Lanes 1 to 8 meet only through the contract, so they run together against stubs. Lane 9 needs 3 and 5; lane 10 needs 4, 5 and 8; lane 11 needs 1 and 3; lane 12 needs 3 and 4; lane 13 needs 1 and 3.

If fewer than nine helpers can run at once on day one, the order is: lanes 1, 2, 3 and 4 first (the verb and the loop: with these alone the Garden can be played to its last musician), then 6, 5, 7 and 8. The lead (the top model) writes the contract and the constants, reviews every hand-back against the eleven laws, merges, plays the result, and decides every number; helpers never decide pace.

### 4.5 The cut line

- **Must be in before any upload:** lanes 0 to 10, the sim, lane 15.
- **Must be in before a fit test:** lane 12's Dry-ling (without it the Kitchen is the Garden again, and the data says players give a repeated unit nine seconds) and lane 13.
- **May slip:** lane 11 (the game then opens faded with the harp glowing), lane 12's creatures and boss.
- **Not in this build:** the map as home, the rewarded second gift, Granny on screen in the chorus, new ideas for places four and on, any new art.

### 4.6 The lead's checklist before upload

1. Fresh save, 1280x720, mouse only, never clicking: colour within a second of moving, and the Garden can be finished.
2. Fresh save, 414x896, one finger: the same.
3. Sixty idle seconds: nothing completes; one hand shows.
4. No word on screen but a new blaster's name and its NEW flag.
5. Never more than three attention effects (lane 13's counter).
6. The robot's marks match section 2.4, and mashing cannot beat the floors of 3.3.
7. At every completion in the Garden and the Kitchen, the next want is on screen (lane 4's rule, seen with the eye).
8. Poki's start and stop alternate strictly from the Garden into the Kitchen.
9. No console error; the loop guard is quiet.
10. The budget passes, and `?restore=0` plays the Concert unchanged.

---

## 5. How we will know

### 5.1 Before any player: the simulation and the robot

Section 3.3 is a test. If a constant change breaks a window or a floor, the build fails.

### 5.2 Game Events (lane 8's names)

Read per version and device: the share of plays in each `first/colour` and `first/back` bucket; `back/garden-1` to `-8` as a staircase (where does it break?); `stage/garden-1..3`; `gift/1/open`; `leader/rescued`; `place/kitchen/start` over `leader/rescued` (the seam); `still/15` and `still/30` (who goes quiet, and at which step); the minute markers, and whether more plays reach minute two than reach the Kitchen (today it is the other way round).

### 5.3 Yardsticks from the 447 recordings

A single batch of ten is read for where people struggle, never for its length (the owner's rule). But the pooled recordings give yardsticks for the things a design can be held to, and lane 14's reader prints them for a new batch in the same way.

| Yardstick | The Show (131) | The Concert (215) | What this build should show |
|---|---|---|---|
| Gone by 20 s | 21% | 46% | No worse than the Show |
| Leave rate inside the first place, per 10 s | 17% | 33 to 38% | At or under the Show's, and not rising through the three verses |
| Seconds to the first padlock | (act one) 10 | 2.2 | 20 to 55 |
| Seconds to the first place finished | 23 | 9.8 | 80 to 210 |
| Left within 6 s of a celebration | | 60% | Spread through the place, not piled at celebrations |
| Left between the first place and the second | 39% of all players | (carried on, then left 16 s later) | Nobody leaving with the bus's door open for more than 5 s |
| Phones against desktops, gone by 20 s | 16 to 27% against 18 to 23% | About half against 27 to 42% | Level |
| Never started play | 13% (phones about 19%, desktops 9%) | not comparable | Under 8% on both |

### 5.4 Reading a recording: twelve questions

Watch the frames, not only the data file, for every recording.

1. How many seconds from the first frame to the first colour the player made? Did they act before any hint?
2. In their first ten seconds, did they go to the glowing harp, or colour the picture? Either is fine. Did they ever look lost: pointer or finger still for six seconds with faded things in view?
3. When the first musician came back, did they go to the next without the hand?
4. How many times did the hand have to appear?
5. At the first padlock, did they see the wrapped box, and spray it?
6. Did they press at all, or only move? (Desktop: did sound ever start?)
7. Phones: where do fingers go? Does anyone try to drag the blaster? Is a target hidden under the finger?
8. Did they notice the gnome? Did they colour in parts of the picture for its own sake?
9. When the bus parked, did they look at it? At the cage's opening, did they understand that the frog was the last thing to soak?
10. At the bus: pressed, waited, or left the page?
11. In the Kitchen: did they spray the sponge at once? When it came back, was it sprayed within five seconds?
12. **Where exactly did they leave:** which verse, how soaked the thing they were on, how long since the last new thing, what the last five seconds showed, and whether a next want was on screen.

### 5.5 Gates

- **Upload for playtests:** the checklist of 4.6.
- **A fit test:** nothing broken or confusing in one desktop and one mobile playtest, and the owner's word. The standing rules hold: never press Add Game, never change Poki's settings or thumbnails, one playtest at a time.
- **In the fit test, look first at:** the share under one minute (seven tests: 47 to 52%; 19m: 73%), and whether minute two loses a smaller share than minute one for the first time.

### 5.6 What the results would mean

| What we see | What it means | What we do |
|---|---|---|
| First colour within three seconds, yet players leave at 10 to 25 s with faded things in view | The verb does not pull by itself | Make the first return quicker (`SOAK_S.medium` 5 to 3.5 for seat one, never under the floor), try `OPENING` `'faded'` against `'gust'` as the one experiment |
| The leave rate rises verse by verse | The unit is too long for what happens in it | Move the gnome and the sky flood earlier; drop one musician from verse two |
| Players reach the first padlock and leave within seconds of the gift | The gift closes a loop | Check the next sketches were already in view; show the box before the padlock pops |
| The Garden is finished and they leave at the bus | The seam | Shorten `CHORUS_MIN_MS` and `BUS_WAIT_MS`; make the cat at the window move more |
| The Kitchen is started and left inside ten seconds | The second place reads as the first again | A different first frame for the Kitchen; bring its return visit into verse one |
| Phones fall behind desktops at the first return | The finger hides the target, or the rig crowds the wall | Land the water 50 px above the finger; shrink the rig upright |
| Average over two minutes but under the bar | The shape works; the tail is short | Build places four to six their own ideas; the map as home |
| No better than 1m35s | The plateau is not about pace, unit or verb | Stop. Section 6 says what that would leave |

---

## 6. Risks and honest odds

**The bet, in one sentence.** The best leave rate this game has ever shown inside a unit is the Show's, and held for three minutes it would still fall short of Poki's bar (by a rough conversion from playtest to fit-test terms, about 17% of plays left at three minutes against the 25% needed); this design bets that a verb which leaves lasting colour, a crying animal at the centre of the screen and a next want always in view can beat the Show's rate by about a quarter and hold it for a whole place.

| Risk | Why it is real | What holds it |
|---|---|---|
| A three-minute unit has never been tried | The Show's rate held across three acts, but only for 23 seconds; nobody has data on three minutes | Verses, a gift at fifty seconds, a creature, the sky, the bus: something caused by the player every ten to twenty seconds, and lane 14's reader to see the rate verse by verse |
| A grey screen reads as unfinished | Poki warns that muted palettes struggle; the Show's pencil opening nonetheless held 79% to twenty seconds | The first frame is in full colour; the grey is caused in front of the player by a comic villain; the player's first second puts colour back; blaster, hands and frog stay coloured |
| Move-only desktop players hear nothing and may not be counted | Browsers need a press for sound; the owner's notes say Poki's clock stops 60 s after the last press or SDK event (unconfirmed) | The mouse picture; a splash that rewards each press; an event at every return, which is an SDK event |
| The seam near minute three | Slow players reach the bus just as the three-minute mark arrives, and a finished unit starts a fifteen-second clock | The next animal has been on screen for a minute; a new blaster is in hand; 2.5 s to the next playable frame; a new idea in the Kitchen's first five seconds |
| Too calm for a web audience | Poki: seconds to convince, acting beats waiting | There is never a moment with nothing to spray; calm here means nothing unasked, not nothing happening |
| Gifts are not purchases | Buyers were the ones who went on (71% against 17%) | The gift is seen coming as a sketch, earned at a padlock and opened by the player's own water. If recordings show it passing unnoticed, section 8 has the alternative |
| Two days | A new scene, sixteen lanes | Composed from working parts; one novel piece with a fallback; a cut line; the Concert untouched |
| The colour layer on old phones | Render textures have bitten before (the WebKit `drawImage` error) | It is erased at most once a frame and never redrawn; the grid rebuilds it; `ColourBloom` is the fallback. Frame rate itself has not been what sends players away |
| The fit test may be drawing players who want a skill game | The game is filed under Skill and Arcade (7 December) | Section 8 |
| The holidays | From 24 December Poki's team may be away and its traffic changes (more children at home); results will not compare cleanly with earlier tests | Compare this build's own steps with each other and with the yardsticks, not its average with December's; check that a new version can still be tested before planning the evening of day two |
| It reverses choices the owner made | Trigger-only water (14 Dec), the map as a stop and "Almost!" (8 Dec), buying moments (9 Dec), the scramble (8 Dec) | Each was reasonable; the fit tests and his own words of 21 December outweigh them. Each is one flag away |

**Odds.** Earlier reports gave the Concert 35 to 55% and it scored the worst results on record, so read these as judgement, not arithmetic. To beat 1m35s: about two in three. To reach two minutes: about two in five. To pass both bars at the first fit test: about one in six; within two tuning rounds: about one in four.

**If it does no better than the plateau**, the honest conclusion is that this fantasy and this art, played by pointing, do not hold Poki's strangers at any pace, and the remaining choices are a different audience (Poki Kids, which the 18 December research raised) or a different product from the same assets. That is not a decision for this build.

---

## 7. What we will not do

- Add any system that is not in a lane above. The last two fit tests are what adding systems buys.
- Let the game act for the player: no autopilot, no auto-win, no mercy, no free purchases.
- Hand out anything in the first twenty seconds that the player has not had time to want.
- Finish anything with nothing else in view.
- Add anything by the clock. No surprise that the player did not cause.
- Put a word, a number or a coin on the playing screen (a new blaster's card is the one exception).
- Add a clock, a fail state, or anything that can be lost.
- Put a menu, a map or a choice between a new player and their next place in the first three places.
- Paint new art, write new scores, or touch the two bands the owner approved.
- Run more than one experiment, or more than one change, in a build that sits a fit test.
- Tune from a simulated or driven player without recordings to check it against.
- Start a fit test without the owner's word, press Add Game, or change Poki's settings or thumbnails.

---

## 8. Decisions for the owner

1. **Movement sprays on desktop, with no press.** This reverses 14 December. Recommended, for the reasons in 2.6. Say no and lane 2 makes the mouse button the trigger, with the mouse picture shown from the first frame.
2. **Coins leave the screen; blasters are gifts the player opens.** One inside the first minute (the Garden's first padlock), then one at the end of every place. That keeps your 9 December rule of one blaster a place, with one exception made on purpose: the early one in the Garden, because a new blaster inside the first minute is the thing your son loved. The data says the players who went on were the ones who bought a blaster on the map (71% against 17%); a gift that is seen coming and opened by hand is this design's answer. If you would rather keep a real purchase, its place is the bus stop: one coin-and-price button on the side of the parked bus, never a map. The bank and every blaster already owned are kept in the save either way.
3. **The category.** The game is filed under Skill and Arcade with a Music theme. If the fit test draws its players by category, it has been shown to people looking for a skill game. Changing it is yours; asking Poki how the test recruits is free (`reports/Poki questions draft.md`).
4. **The thumbnail, later.** The right one for this game shows Granny's water turning a grey frog's garden into colour. Not for this build.
5. **Your ear.** The first six minutes are the Garden and the Kitchen, the two bands whose tunes you have approved (their 5 December enrichments are unheard). The Workshop, rewritten since you asked for it to be "more rocky", is the third place and is still unheard. Nobody but you can judge how the band sounds as it comes back one musician at a time.
6. **The word for a fit test**, after the two playtests have been read.

---

## Appendix A. Sources and method

**The players' data** (`reports/data/`, gathered 21 December 2026 by a helper from Poki's developer pages):
- `fit-tests.json`: the nine fit tests' averages and playtime bars. Section 1.1's shares are those bars divided out.
- `recordings.json`: 447 playtest recordings from 36 builds, each with its device, its length and every `measure` event with its time; `summary.md` describes the fields. Times are seconds from the first `gameplayStart`; a phone's leaving time is the moment its frame collapsed, otherwise the last log entry; device is inferred from the frame's width. I grouped builds as the gig game (2026-12-07 to 08a), the Show (08c to 15c) and the Concert (18a to 19m), and computed every figure in sections 1.2 to 1.5 directly from this file. Definitions used: the first unit is finished at the first `gig,garden-1,pass`, the first of `act,garden-3,complete` / `show,garden,complete` / `leader,rescued`, or the first `leader,rescued`; a leave rate is the number who left in a state divided by the seconds all players spent in it; "celebrations" are chair purchases, target toasts, chain, perfect and bullseye words, padlocks, rescues, thrown pop-ups and waves, pressure peaks, variants, chests, buses and places.
- `funnels.json`: Poki's Game Events for 20 and 21 December, all versions and devices, 2,566 gameplays; it could not be filtered to one version.
- Limits: recordings carry no country or audience; tablets are counted with phones or desktops by width; the logged events grew richer from 19 December, so event counts before and after that date are not like for like (section 1.6 compares leave rates, not counts, for that reason); the brief's four figures for the 19m test could not be reconciled with `funnels.json`.

**In this repository:** the dated paragraphs of `CLAUDE.md`; `reports/Granny Spin Splash retention levers.md`, `PFT diagnosis 2026-12-14.md`, `PFT 14d analysis.md`, the five `Playtest *.md`, `Success plan 2026-12-18.md`, `Video review 2026-12-18.md`, `Breakthrough strategy.md`, `Bigger ideas.md`, `Poki research and backlog.md`, `Shooting game study.md`; the memory notes on the 18c result and the 21 December mandate; and, for section 1.9, `concert/concert.data.ts`, `concertEconomy.data.ts`, `concertPlay.data.ts`, `autopilot/autopilot.data.ts`, `mercy/mercy.data.ts`, `mercy/stall.data.ts`, `momentum/momentum.data.ts`, `motion/early/early.data.ts`, `surprise/surprise.data.ts`, `bus/handover.data.ts`, `live/live.data.ts`, `ConcertExtras.ts`.

**Read on the web for this document (21 December 2026).** Opened and read unless marked.
- George Fan's ten tutorial tips from Plants vs. Zombies: gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan
- Plants vs. Zombies level 1-1 (one lane; waves wait for planting): plantsvszombies.wiki.gg/wiki/Level_1-1
- Pacing in casual games, a PopCap case study (Venturelli, 2009): gamedeveloper.com/design/space-of-possibility-and-pacing-in-casual-game-design-a-popcap-case-study
- Cookie Clicker's golden cookie (300 to 900 s between spawns): cookieclicker.wiki.gg/wiki/Golden_Cookie
- Monument Valley's design (Ken Wong): gamedeveloper.com/design/designing-the-surprise-mobile-game-hit-i-monument-valley-i-
- PowerWash Simulator's designers on leaving out threats and timers: kotaku.com/powerwash-sim-devs-on-making-cleaning-fun-advanced-cro-1847319502
- Poki for Developers: developers.poki.com/guide/easy-access, /engagement, /playtesting, /reading-results, /player-fit-test, /how-testing-works
- Poki's blog: developer spotlights on Blumgi (parts 1 and 2), GameTornado, Graeme Borland; "What makes a high-quality browser game"; "Building web browser games 2026"; the Vortella's Dress Up story; "Higher success rates with playtests"
- Poki game pages for ratings and votes: Anycolor, Sprunki, Power Wash Cleanup, SatisBox Mini Games, Smash Room
- Kapalka's casual-game rules, as adapted: emanueleferonato.com/2009/07/22/10-ways-to-make-a-bad-casual-game/
- Koichi Hayashida on introducing, developing, twisting and concluding an idea: gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director
- Project Horseshoe's report on cosiness: projecthorseshoe.com/reports/featured/ph17r3.htm
- Kao (2020) on juiciness, read through a summary of the paper: goodreads.com/author_blog_posts/19932694 (DOI 10.1016/j.entcom.2020.100359)
- Supersonic on first-time experience: supersonic.com/learn/blog/optimizing-ftue/
- NN/g on children's cognition: nngroup.com/articles/kids-cognition/

**Seen only as search summaries, or from memory, and used with that weight:** second-by-second openings of Cookie Clicker, Incredibox, Tiny Fishing, Monkey Mart and Stickman Hook; PowerWash's per-part percentage and completion sound; Hicks et al. (2019) and Andersen et al. (2012); Toca Boca's principles; Peggle's Extreme Fever.

**Not found by either pass:** any published second-by-second opening of any game; any outside data tying the number of early mechanics to churn; how the fit test picks its players; whether Poki's clock counts time without input; playtime for any colouring, washing or music-toy game on Poki.

## Appendix B. The contract (a sketch; the lead writes the real file in lane 0)

```ts
export type CastState = 'hidden' | 'faded' | 'soaking' | 'back';
export type CastSize = 'small' | 'medium' | 'large';

export interface CastMember {
  readonly seat: number;          // the score's line-up index
  readonly size: CastSize;
  readonly x: number;
  readonly y: number;
  readonly r: number;
  state: CastState;
  soak: number;                   // 0 to 1
}

export interface RestoreRun {
  readonly placeId: string;
  readonly placeIndex: number;
  readonly musicians: number;
  stage: 0 | 1 | 2 | 3;           // verses finished
  padlocks: number;
  leader: 'caged' | 'open' | 'back';
  bus: 'away' | 'parked' | 'boarding' | 'gone';
  started: boolean;
  live: boolean;                  // Poki has been told play is on
  leaving: boolean;
  lastSoakAt: number;             // scene time soak last rose anywhere
}

export interface WashPort {
  stamp(x: number, y: number, radius: number): void;
  bloom(x: number, y: number, radius: number, ms: number): void;
  floodBand(topShare: number, bottomShare: number, ms: number): void;
  floodAll(ms: number): void;
  coverage(): number;
  serialise(): string;
}

export interface HosePort {
  readonly aim: { x: number; y: number };
  readonly flowing: boolean;
  onLand(listener: (x: number, y: number, seconds: number) => void): void;
  onSplash(listener: (x: number, y: number) => void): void;
  setBlaster(gun: GunDef): void;
}

export interface CastPort {
  readonly members: readonly CastMember[];
  show(seats: readonly number[], fadeMs: number): void;
  water(x: number, y: number, seconds: number): CastMember | null;
  onBack(listener: (member: CastMember) => void): void;
}

/** What the player can want next; law 6 asks that one is always in view before a beat closes another. */
export type Want = 'fadedMusician' | 'wrappedGift' | 'padlock' | 'cagedLeader' | 'nextAnimalOnBus';

export type BeatKind =
  | 'fadeIn' | 'padlock' | 'gift' | 'breath' | 'sky' | 'busArrives'
  | 'cageOpen' | 'leaderBack' | 'chorus' | 'busLeaves';

export interface Beat {
  readonly kind: BeatKind;
  readonly ms: number;
  /** True when this beat finishes something the player was working toward. */
  readonly closes: boolean;
  run(): void;
}
```

## Appendix C. What is on disk (the strength this plan spends)

| Asset | Count | Seen by most players today |
|---|---|---|
| Painted places, each wide, tall and thumbnail | 25 (75 files) | One to three, for about eleven seconds each |
| Bandleaders, each sad and happy | 25 (50 files) | One, as a small icon |
| Painted instruments | 48 | 5 to 15, on spinning discs |
| Painted visitors and creatures | 139 | A few, as targets |
| Blasters, each with a rear view for the barrel rig | 80 (240 and 83 files) | 1 to 3 |
| Grannies | 6, three poses each | Two hands |
| Dry-lings and Sir Blowdry | 5 | Replaced by splats in the Concert |
| The painted map, tall and wide | 8 panels | A strip |
| The tour bus, side view and from above | 7 files | A strip |
| Bands: written scores, one a place, plus the finale and the travelling theme | 27 | One to three, for eleven seconds each |
| Recorded instrument banks and synthesised instruments | 3 banks, 45 voices | |
| The hum, entrance calls, water that sounds like what it hits | built | Under more than one celebration a second |
| Source | 1,021 files, 112,000 lines; the Concert alone 319 files and 30,000 lines | |
