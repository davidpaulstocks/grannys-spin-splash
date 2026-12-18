# Granny Spin Splash: the breakthrough strategy

18 December 2026. Built from: the nine Player Fit Tests (8 to 15 Dec) and their Game Events (08b, 08f, 09c, 14d, 15c); every playtest report in `reports/`; the coordinator's notes on the 15c video frames (18 Dec); a first-hand look at the current build in the browser pane; the code under `src/scenes/show/`, `src/scenes/map/` and `src/scenes/game/`; and fresh research into what holds players on Poki (sources at the end). Where it disagrees with `reports/Success plan 2026-12-18.md` about what to build and in what order, this report is the newer reading. Nothing in it has been built.

---

## 1. The answer

**The game does not have a funnel problem. It has a pull problem.** In nine fit tests we wrapped the same unit of play (spray a wall of instruments until they all play, 15 to 45 seconds) in three different structures: gigs that run into each other with no seams, shows with an automatic hand-over, and shows with a clock, "Almost!" and a map that waits for a press. The curve never moved: about half the players gone inside a minute, about one in ten past three minutes, 1m23s to 1m35s on average. Players leave when the unit is used up, wherever the seams happen to be.

To pass, roughly **one player in six must still be playing at five minutes** (today it is one in thirty). Nothing that hands a stranger the same 30-second unit again, however smoothly, will produce that.

**The breakthrough is to stop making levels.** Keep the verb (point, and the water brings an instrument to life), keep the art, the 25 bands, the bandleaders, the blasters and the Dry Spell, and turn the game into **The Never-Ending Concert**: one stage that never resets, where the coins the playing band throws buy the next musician every few seconds; every purchase is heard and seen; three padlocks on the bandleader's cage break each time the whole band plays at once; and when the cage bursts, the tour bus carries Granny and her freed bandleader (now a helper) straight into the next place with a different band. No clock, no end card, no map in the way, nothing to lose but coins to a thief. It is the loop of Tiny Fishing and Monkey Mart (Poki's long-session genre) fused with the pleasure Sprunki sells (building a mix layer by layer), and most of it is already built.

**Do two things.** (A) In the next two days, make the current game alive in its first second (water flows by itself, a finger aims directly, the first coin inside three seconds, no blank screens, the first minute measured) and run it as the control. (B) Over the following week, build the Concert behind a flag, check it with two qualitative playtest batches, and spend fit tests only on it.

**Honest odds.** A alone: about 1m45s to 1m55s and 13 to 15% at three minutes (no pass). The Concert: about a 35 to 40% chance of passing within two weeks of iteration, about a 70% chance of beating 2m15s. Nothing else on the table comes close.

---

## 2. What the evidence really says (five findings the earlier plans missed)

### 2.1 Three structures, one curve

| Fit test | What players got | Average | Under 1 min | 3 min or more |
|---|---|---|---|---|
| 08b | Gig game: 14 s gigs running straight into the next, blasters handed over, nothing to lose | 1m30s | 49% | 9% |
| 08f | Show, easy, automatic hand-over to the next place | 1m31s | 50% | 11% |
| 09a / 09c | Show with jeopardy (30 s clock, "Almost!"), map waits for a press | 1m35s / 1m24s | 47% / 52% | 11% / 12% |
| 14c / 14d | Barrel view and helpers (14c auto-fire), then trigger-only water (14d) | 1m23s / 1m29s | n/a / 52% | 7.6% / 11% |
| 15c | Thumb stick, climax skip, touch ease | 1m28s | about 50% | about 10% |

Auto-fire or trigger-only, seams or none, easy or hard, a prize every 14 seconds or one a place: the first-minute loss stays between 47% and 52% and the three-minute share between 8% and 12%. The trigger-only change of 14 December, which the success plan rightly flags in the videos, did not move the fit test either (14c 7.6% before it, 14d 11% after).

### 2.2 The seam is not a door

The success plan's step B (chain the first places automatically) rests on "an automatic hand-over kept 56% going to place two against about 33% with a press". Those figures have different denominators: 56% is of Garden **winners** (08f: 173 of 307 who won act three), 33% is of **all plays**. Measured like for like, the gap is small:

| Build | Hand-over | Started the Kitchen, of those who freed the Garden's bandleader | ...of those who won the Garden's act three |
|---|---|---|---|
| 08f | Automatic | 65% (173 of 267) | 56% (173 of 307) |
| 09c | Map waits for a press | 59% (181 of 307) | 51% (181 of 354) |
| 14d | Map waits for a press | about 58% (30% of plays out of 52% who rescued) | n/a |

The automatic hand-over keeps about six points more, not twenty-three, and even with it a third of the players who had just won left. And 08b, which had no seam at all, lost 25 to 30% of players **during** every 14-second gig instead. Removing the stop sign moves where strangers leave far more than whether they leave.

The 15c videos (coordinator, 18 Dec) fit this exactly: 5066 left at the peak of the Garden's Splash Frenzy, b62d at the Workshop's end card after 133 s, f6bb walked the whole map away from the next place, dff5 spent two minutes in the Grannies and Blasters screens, 8dd6 was told "Almost!" for two stars. Every completed unit is a natural place to stop because nothing the player wants is waiting in the next one. The fixes the videos ask for are right and cheap (Phase A below), but they are not the breakthrough.

### 2.3 The bar is decided by the five-minute players

Poki asks for two things: an average over 3 minutes **and** 25% of plays at 3 minutes or more. The average is the harder of the two, and it is decided by the tail.

| Playtime | 14d (actual) | Only the first minute fixed (model) | A distribution that passes (model) |
|---|---|---|---|
| Under 1 min | 52% | 35% | 32% |
| 1 to 2 min | 27% | 36% | 22% |
| 2 to 3 min | 11% | 15% | 14% |
| 3 to 4 min | 5% | 7% | 9% |
| 4 to 5 min | 2% | 3% | 7% |
| Over 5 min (about 10 min average) | 3.4% | 5% | **16%** |
| **Average / 3 min or more** | **1m29s / 11%** | **about 1m52s / 15%** | **about 3m01s / 32%** |

The 5-minute-plus players in 14d average about ten minutes (that is what makes the 1m29s add up). With exactly 25% at three minutes, the average only reaches three minutes if about 16% of players stay past five. **The game needs a reason to keep playing for ten minutes, not three.** A level game that strangers use up in 90 seconds cannot give one; a game whose progress compounds can.

### 2.4 The first frame hides the promise

The loading screen is the best image the game has: Granny with a water blaster in full colour, an animal band partying around her. The first playable frame (seen in the browser pane on 18 Dec) is a grey pencil fence, four grey discs, a shark blaster seen from behind, an orange button marked SPACE and a blue bar. Nothing moves, there is no sound (browsers wait for a press), there is no colour. The Dry Spell is a lovely idea on the map; as the first thing a stranger sees, it reads as unfinished. Poki: if the first couple of seconds are not interesting, players click another game.

### 2.5 What does hold strangers

- **In our own data:** players who buy a blaster stay two to four minutes; "nobody who bought a blaster left soon after" (15b). The 7-year-old played for two hours because "he's able to get new guns quite frequently".
- **Poki's own guidance:** "stronger games average 5+ min (10+ for management/simulation)"; loops of about three minutes perform best; "games where the player can constantly perform an action outperform games with waiting and downtime"; introduce buttons gradually ("overwhelmed players end their session; eased-in players stay").
- **Tiny Fishing** (4.6 from 716,758 votes on Poki): a cast of about ten seconds, three upgrades on the same screen, something to buy after nearly every cast, offline earnings, an aquarium to fill.
- **Monkey Mart** (top ten on Poki's popular list): its makers aimed for players to be "into the game" within 5 to 10 minutes and to finish the first store in 20 to 25.
- **Sprunki** (4.8 from about 217,000 votes since March 2026): drop a character in, hear the mix grow; no fail, no clock.
- **Kick The Buddy** (4.5 from 228,431 votes): "no goals, timers or pressure", a growing arsenal.
- **Mibbon** (Poki spotlight, 10 Dec 2026): removing tutorial steps took Swarm Assault "from like 1 minute, 2 minutes to 7 minutes".

The long-session engines on Poki are compounding progress the player chooses (idle and tycoon), a mix that grows (music toys) and pressure-free toys with unlocks. **This game owns all three ingredients** (coins, 80 blasters, 25 bandleaders, a band that literally grows layer by layer, a no-fail toy verb) **and plays them as a level game.**

---

## 3. Assumptions challenged

| Assumption | Verdict |
|---|---|
| A 30 to 45 s show with three acts, a climax and an end card is the right unit | **No.** It is a level, and Poki strangers treat a finished level as the exit. The band is built for 30 s and then thrown away; the music never gets to play. |
| The leak is the seams (end card, map, loading) | **Partly.** Fix them because they are cheap, but continuation after the first win is only about six points better without a press (section 2.2). |
| A clock, "Almost!" and three-stars-to-pass give the game jeopardy that holds people | **No, not for strangers.** 08b with nothing to lose and 09a with a clock and "Almost!" scored the same. Jeopardy that costs a stranger their progress is a reason to leave. Keep jeopardy economic: a thief takes coins, a boss stalls the band. |
| Blasters should be rare, one a show, bought on the map | **No.** Buying is the one thing that keeps strangers; make it the heartbeat, every few seconds, in play. |
| A trigger makes the blaster feel powerful | **Not for a stranger.** A verb that does nothing until you discover a button is a dead game for a fifth of desktop newcomers. Water should flow wherever you point; a press is a bonus blast. |
| A thumb stick plus a FIRE button is the right phone control | **No.** First coin at 16 to 19 s. One finger: where it touches, the water goes. |
| The map is home and the reward | **No.** It is a beautiful toy that invites wandering away from play (f6bb, dff5). It becomes the tour poster, reached from the pause menu, never a step between places. |
| More worlds, music and art will help | **Not now.** 2% of players see a fourth place. In the Concert the same 25 places become the reward every few minutes, so they finally pay. |
| The audience is four to eight | **Poki is wider**, many cannot read English, many play muted. A no-fail, no-text, visibly growing toy serves all of them. |
| Seams must be fixed before anything structural | **No.** The structural change removes the seams by construction. |

---

## 4. The one verb and the one promise

**The verb: point, and the water brings what it touches to life.** No trigger, no stick, nothing to learn. On a phone the water goes where the finger is; with a mouse it goes where the pointer is. A tap or click is a bonus blast, never a requirement.

**The promise, in five seconds: every few seconds, your band gets bigger.** On screen at second one: an instrument already playing and throwing coins, and beside it an empty seat with the next musician's picture and a price ring filling as you watch. By second four the seat bounces; one tap, and a new musician pops in and the music gets richer.

**Kept for five minutes:** a purchase every 4 to 15 seconds, a padlock broken every 30 to 40 seconds, a new blaster about every minute, a new place with a new band every two to four minutes, a growing crowd of helpers. The player never reaches a screen where nothing happens until they press.

---

## 5. Ten concepts

Odds are my honest estimate of the chance that the concept, built well and iterated once or twice, passes both bars of the Player Fit Test. Cost is days of work by Sonnet/Haiku helpers from a spec, excluding review.

### Concept 1. The Never-Ending Concert (an active-idle band builder)
- **Loop:** the playing band throws coins; coins buy the next musician, a better blaster or faster helpers; the bigger band throws more coins; the whole band playing at once breaks a padlock; three padlocks free the bandleader and the bus drives on to the next place.
- **0 to 5 s:** colour around the stage, one musician already playing and paying, the water already flowing to it; the next seat's price ring fills; the hand taps it; a second musician pops in.
- **5 to 30 s:** two to four more musicians, the player learns to sweep the water between them to keep them going; the first full band, a short Splash Frenzy, the first padlock bursts into coins.
- **30 to 180 s:** a band of eight, the first new blaster (with its slam reveal), a treat balloon and a thief, the second and third padlocks, the cage shatters, the frog joins as a helper, the bus drives into the Kitchen and a jazz band starts building.
- **Minute 4:** mid-Kitchen, six jazz musicians, the frog helping, the next purchase seconds away, a padlock about to break, a Dry-ling to soak. No stop sign has appeared since the first touch.
- **Reuses:** `ShowWall.layOut` (grows the band one seat at a time with slides and pop-ins), `ShowPay` and the coin fountain, `ColourBloom`, the orchestra (seats the full band and brings each musician in by charge; `Score.lineup` order), `EntranceDirector`, `FrenzyMeter`, `ShowClimax` (padlock break, cage shatter, leap), `ShowHelpers`, visitors, Dry-lings, Sir Blowdry, `GunReveal` slam, `CoinPour`, the barrel rig, the 25 places' art and scores, place thumbnails (already loaded at start-up).
- **Cost:** about 11 helper-days, 5 to 6 calendar days with three lanes.
- **Risk:** economy pacing (too slow bores, too fast runs dry: the simulation test is the guard); a big band becoming a chore (helpers and blasters must arrive on time); performance with 10+ musicians on slow phones (`LOW_POWER`); the owner's attachment to shows and the map.
- **Odds:** 35 to 40% within two weeks; about 25% at the first fit test.

### Concept 2. Cast and upgrade (Tiny Fishing rounds)
- **Loop:** 20-second sets on the same stage; at the whistle, three upgrade buttons appear on the same screen (one more musician, longer hold, next blaster); one tap and the next set starts.
- **0 to 5 s:** a small band, water flowing; the set's timer bar.
- **5 to 30 s:** the set ends, the bar rises, the player buys one thing, the next set starts bigger.
- **30 to 180 s:** about eight sets, eight purchases, the band grows set by set; a place is restored after N upgrades.
- **Minute 4:** the next upgrade is one set away.
- **Reuses:** the show almost as is, a shop bar.
- **Cost:** about 6 helper-days.
- **Risk:** keeps a boundary every 20 seconds, so it keeps the "unit used up" hazard; the band still resets its speed every set.
- **Odds:** about 20%. A good fallback if the Concert's continuous play overwhelms players.

### Concept 3. The Tour roguelite
- **Loop:** a run through places, each a 30 to 40 s set; between sets pick one of three cards (twin stream, a helper, double coins); the run ends when a band dries out; coins buy permanent blasters.
- **0 to 5 s / 5 to 30 s:** as the show today.
- **30 to 180 s:** three sets, three picks, a boss; a run lasts two to five minutes.
- **Minute 4:** a build they want to see through.
- **Reuses:** shows, Dry-lings, boss, helpers, blasters.
- **Cost:** about 8 helper-days.
- **Risk:** choice screens are stop signs, cards need reading, and Poki told the owner's last game "no reward choices"; a lost run resets progress.
- **Odds:** about 15%.

### Concept 4. Endless Encore (arcade survival)
- **Loop:** one show that never ends: a new musician walks on every 10 seconds, the band dries faster as it grows, the crowd meter drains while musicians are silent; when it empties the show is over, "best band: 14", instant restart.
- **0 to 5 s:** one musician, water flowing. **5 to 30 s:** three or four join. **30 to 180 s:** the scramble, a boss, the run ends around two minutes.
- **Minute 4:** a second or third run, beating the best.
- **Reuses:** the show minus acts, Encore (rewarded revive), visitors, Dry-lings.
- **Cost:** about 4 helper-days.
- **Risk:** every death restarts from one musician (the reset problem again); losing at minute two is where strangers leave.
- **Odds:** about 12%.

### Concept 5. Mix toy (Sprunki-style sandbox)
- **Loop:** no clock, no fail; drag musicians from a tray onto the stage, spray them to play; discover named combinations that unlock a solo animation; coins unlock more musicians and blasters.
- **0 to 5 s:** a tray of characters, drag one on, it plays. **5 to 30 s:** a mix. **30 to 180 s:** the first secret combo.
- **Minute 4:** hunting combos.
- **Reuses:** orchestra, instruments, bandleaders as characters.
- **Cost:** about 6 helper-days plus authored combo animations (new art).
- **Risk:** no goal for players who do not care about music, sound-off players get little; Sprunki's pull is its characters and horror twist, not hard to copy but hard to match.
- **Odds:** about 10%.

### Concept 6. Living map (the map is the game)
- **Loop:** Granny walks the painted world; dry patches hold scattered instruments; spraying them sets up a band on the spot; coins and paths open as places come alive.
- **0 to 5 s:** Granny on the map, an instrument by her feet. **5 to 180 s:** walk, spray, unlock.
- **Minute 4:** exploring the next district.
- **Reuses:** the map, walker, panels, bands heard near places.
- **Cost:** about 10 helper-days (new interactions on the map).
- **Risk:** large; walking is slow; it repeats the wandering that 15c players drifted away in.
- **Odds:** about 10%.

### Concept 7. Battle of the Bands
- **Loop:** a rival granny sprays her band on the other half of the wall; a tug-of-war bar; the bigger band when the song ends wins; beat her to recruit her; rematch in one tap.
- **0 to 5 s:** two bands, a bar. **5 to 30 s:** the race. **30 to 180 s:** two or three matches.
- **Minute 4:** the next rival.
- **Reuses:** shows, grannies, the bar.
- **Cost:** about 4 helper-days.
- **Risk:** each match ends in a result screen, another stop sign; little long tail.
- **Odds:** about 8%.

### Concept 8. Splash arcade (60-second score attack)
- **Loop:** instruments, balloons and visitors fly across the screen; spray to pop them; chains score; 60-second rounds; beat the best.
- **Cost:** about 5 helper-days. **Risk:** throws away the band and the music, the game's identity. **Odds:** about 7%.

### Concept 9. Collection book (a meta hook)
- **Loop:** soak visitors and bandleaders to put their sticker in a book; pages pay a prize when complete.
- **Cost:** about 2 helper-days. **Risk:** a meta hook on top of a weak core does nothing for strangers in their first session. **Odds:** about 3% alone; a useful add-on to Concept 1 later.

### Concept 10. Rhythm Splash
- **Loop:** rings close on instruments in time with the band; tap on the ring for a PERFECT; songs as levels.
- **Cost:** about 7 helper-days. **Risk:** a different game, fails with sound off and for small children. **Odds:** about 4%.

### Baseline. The success plan as written (fix the funnel)
- **Loop:** today's shows, with auto-fire for newcomers, chained places, an upgrade pick between acts.
- **Cost:** about 6 helper-days. **Risk:** sections 2.1 and 2.2: the curve has not moved through three structures. **Odds:** about 6%.

---

## 6. Ranking

| Rank | Concept | Odds of passing | Cost (helper-days) | Why this rank |
|---|---|---|---|---|
| 1 | **Never-Ending Concert** | 35 to 40% | 11 | The only concept with a natural five-to-fifteen-minute tail; reuses most of the code; plays to all three long-session engines on Poki |
| 2 | Cast and upgrade | 20% | 6 | Proven loop, cheaper, but keeps a boundary every set; the fallback |
| 3 | Tour roguelite | 15% | 8 | Real decisions and escalation, but choice screens and resets |
| 4 | Endless Encore | 12% | 4 | Cheap, a strong "one more go", but resets to one musician |
| 5 | Mix toy | 10% | 6 + art | Strong for music lovers, weak goal |
| 6 | Living map | 10% | 10 | Exploration is liked, but slow and costly |
| 7 | Battle of the Bands | 8% | 4 | Tension, no tail |
| 8 | Splash arcade | 7% | 5 | Discards the identity |
| 9 | Baseline funnel plan | 6% | 6 | The curve has not moved for nine tests |
| 10 | Collection book | 3% | 2 | Add-on only |
| 11 | Rhythm Splash | 4% | 7 | Wrong audience, sound-dependent |

---

## 7. The recommendation

**Phase A, now (about 1.5 calendar days): alive in one second, as the control build `16a`.** **Phase B, the week after: The Never-Ending Concert, behind a flag, playtested twice, then fit-tested.** A's fixes (water that flows by itself, one-finger aiming, first coin in under three seconds, no blank loading, first-minute measurement, the WebKit error) are needed by the Concert anyway, so nothing in A is wasted, and its fit test tells us how much of the first-minute loss was the dead start.

### 7.1 Phase A: alive in one second (the current game)

1. Water flows wherever you point in every show; a press (click, tap, Space, FIRE) is a bonus blast that builds pressure, as today. The FIRE button and SPACE keycap are hidden in the first two places.
2. On a phone, no thumb stick and no FIRE button in the first two places: the finger aims and the water flows to it.
3. In a player's first show, the first instrument is already spinning with its colour open on the first frame, and the first coin lands within half a second of the start.
4. Two stars pass a place for the first five places (no "Almost!" for 8dd6's two-star Kitchen).
5. No blank page between places: the painted loading picture with Granny on the bar, never a Cloud page with a tiny bar; the next place's art is fetched from act one.
6. Measure the first minute and the survival curve: `first/press`, `first/coin` in time buckets, and minute markers.
7. Fix the WebKit `this.data.drawImage` null error seen as Sir Blowdry arrived on a phone.

Prediction (so the result teaches us something): under-1-minute share falls from about 50% to about 40%; average about 1m45s to 1m55s; three-minute share about 13 to 15%; continuation after the first rescue stays near 58 to 65%. If continuation jumps above 75% or the three-minute share passes 20%, I am wrong about section 2.2 and the plan should be re-weighed before Phase B ships.

### 7.2 Phase B: The Never-Ending Concert

#### The screen
- The place's backdrop, in colour around the band, pencil sketch further out (the colour spreads as the band grows: `ColourBloom` as today, driven by musicians on stage instead of acts).
- The band on the wall, growing one seat at a time (`ShowWall.layOut(n)`: those already playing slide to their new places, the newcomer pops in).
- **The ghost seat:** the next seat drawn in place as a dashed ring holding the next musician's painted instrument at low opacity, with a coin price and a fill arc showing how much of it you hold. Tap it to buy.
- **The buy bar** (bottom, clear of the barrel rig): one big button at first (MUSICIAN, same picture as the ghost seat); BLASTER appears once half its price is held or the first padlock breaks (the next blaster's picture and price); HELPER appears when the first bandleader is freed (the newest helper's face; buys faster throws). Each button: picture, coin, price, a fill bar; greyed when short, bouncing when affordable. Introduced one at a time (Poki: "eased-in players stay").
- **Top:** the coin bank (never resets; "+N/s" under it), the cage with its three padlocks and the bandleader inside, a small pause button. Nothing else: no water bar, no stars, no act counter.
- The barrel view stays (the owner likes it); the FIRE button, SPACE keycap, pressure pips, aim dial and thumb stick do not exist in the Concert.

#### The first three minutes (middling player)

| Time | What happens |
|---|---|
| 0.0 s | First frame in colour around seat 1, which is already playing at about 60% and throwing coins; the water flows to it before any input. (Optional, on by default for a first-ever launch: a 2-second "promise flash", the whole Garden band in colour at full speed, then a gust dries it to sketch and leaves seat 1 humming; any input skips it.) |
| 1-3 s | First input starts the sound and Poki's `gameplayStart`. The counter climbs; the ghost seat's ring fills. |
| 3-5 s | The ghost seat and the MUSICIAN button bounce; the painted hand taps it once. Coins pour from the counter into the seat (`CoinPour`), the musician pops in with its entrance call (`EntranceDirector`). |
| 5-30 s | Seats three to five; the player learns to sweep the water between them; at four musicians the first padlock glows and every instrument still missing pulses Mint Green (`hintsMissing`); all four at full: a 2.5 s Splash Frenzy, the first padlock breaks into coins. |
| 30-60 s | Seats five and six; the BLASTER button appears; the first new blaster bought (about 45 to 60 s) with a 2-second slam reveal, equipped on the spot; a treat balloon. |
| 60-120 s | Seats seven and eight; second padlock at six; a thief arrives and steals from the bank until soaked; third padlock at eight: the climax (comet, cage shatters, Fern the Frog leaps out), she becomes a helper throwing water at the quietest instrument. |
| 120-125 s | "All aboard": the bus drives across a strip of round place thumbnails from the Garden to the Kitchen (1.6 s); the Kitchen loads under it (prefetched since the first padlock). |
| 125-180 s | The Kitchen's jazz band starts with its first musician playing, Fern helping; the HELPER button appears; purchases every 5 to 10 seconds. |

#### Rules (all pure, in data files, unit-tested)
- **Income:** every 0.5 s each musician pays by its speed (`payFor`: 1 slow, 2 medium, 4 full) times the groove (capped by a constant), the blaster's coin boost and a per-place scale. Coins go into the bank and are saved every 2 seconds, so leaving never loses anything and a returning player resumes mid-place.
- **The scramble:** instruments hold full speed and wind down as in the show (per-place hold and decay in the Concert's data, the Garden gentle); one stream keeps about five going in the Garden, more with blasters and helpers.
- **Seats per place:** Garden 8, Kitchen 9, Workshop 10, Toy Shop 11, then one more every two places up to the place's full band (`fullBand`).
- **Padlocks:** at milestone sizes (ceil 0.5n, ceil 0.75n, n; Garden 4, 6, 8), the first moment the whole band is at full speed breaks the next padlock (with the existing comet and break). Between milestones a full band still sets off a short Splash Frenzy (2.5 s, double pay, at most every 10 s). The third padlock is the climax.
- **Helpers:** each freed bandleader throws at the quietest instrument (existing `ShowHelpers`); HELPER upgrades shorten the throw interval from 1,200 ms toward 400 ms.
- **Restored places keep playing:** each restored place adds a small passive income while the player is elsewhere in the session.
- **Visitors and menace:** treats from 20 s in the Garden; one thief once the Garden has six musicians; Dry-lings from the Kitchen; Sir Blowdry arrives when a place's last padlock is due (from the Kitchen) and holds it until soaked; never two menaces at once; 25 to 40 s apart.
- **Failure:** none. The worst that happens is coins stolen or a stalled band.

#### Economy targets (the simulation test is the specification)
Model player "middling": keeps 65% of the band at full on average, buys the visible item it can afford, the blaster first when affordable, takes 6 s to achieve each padlock after reaching its size. "Slow" earns half as much, "fast" 1.6 times.

| Target | Value |
|---|---|
| First musician affordable | within 4 s of the first input |
| Purchases by 60 s / 120 s / 240 s / 480 s | at least 6 / 11 / 18 / 30 |
| Longest wait for the next affordable item | 12 s in minutes 0-2, 20 s in minutes 2-6, 35 s in minutes 6-15 |
| First new blaster | 40 to 70 s |
| Garden restored | 100 to 150 s (slow at most 220 s, fast at least 75 s) |
| Kitchen / Workshop / Toy Shop restored (cumulative) | 240-330 s / 400-520 s / 580-740 s |
| Bank never larger than | 2 times the dearest item on the bar |
| Every number through place 25 | under 10,000,000 |

A starting table for the Garden's seats 2 to 8 that roughly meets these: 25, 65, 120, 180, 280, 400, 550 coins. The helper fits a formula to the targets; the targets win over the table.

#### Places, the bus and returning players
- A place opens with its first musician playing and the helpers already freed. The next place is the next on `MAP_PLACES`.
- The bus beat is in-scene: `gameplayStop`, `commercialBreak` (from the second bus of a session, Poki paces it), the next `ConcertScene` starts under the overlay, `gameplayStart`.
- A returning player lands straight in their current place's Concert with the seats they had. The map is reached from the pause menu (and shows restored places playing, as today).
- Existing saves: restored places count as complete; the bank is capped once at 1.5 times the next Concert price (`economyVersion`); blasters owned are kept.

#### Sound off
Every purchase must be loud to the eye: the pop-in, a ring, the light show's halo, the colour spreading. The Concert never depends on hearing the music.

### 7.3 Why they are still playing at minute 4, and at minute 10
- **Minute 4:** about 20 purchases made, two padlocks and a rescue behind them, a jazz band growing, the next purchase seconds away. The best moment (a full band) is not the end of anything; it is how you break the next padlock.
- **Minute 10:** the third or fourth place (rock, toys, the fair), five or six helpers on stage, a fifth or sixth blaster, passive income from three restored places: the classic idle feeling that the machine now runs and grows on its own, plus a new band every few minutes. This is where the 16% who must pass five minutes come from.

---

## 8. Monetisation design (earns without shortening the session)

Rules kept from Poki and the owner's earlier review: the rewarded button is gold with the clapperboard icon, never green; the standard option sits beside it and is the same size or larger; one reward per video; nothing at all happens if no video was shown; no purchasable currency; commercial breaks are requested at natural breaks and Poki decides when to show them (its SDK docs: "signal as many opportunities as possible"; a rewarded break resets its ad timer).

**Rewarded, opt-in, never blocking play:**
1. **The golden gramophone (dynamic double coins).** About every 150 s of play (first at 120 s), a golden gramophone floats across the top for 10 seconds. Tapped: a small card with a gold clapperboard button ("x2, 60 s") and a white close button of equal size. After the video, double coins for 60 s with a ring around the counter. Poki's monetisation guide names exactly this kind of placement ("a briefly appearing character or a temporary multiplier"). Ignored, it simply floats away.
2. **Next one now.** When the next musician or blaster costs more than the bank but at least half of it is held, a small gold clapperboard chip appears on its button; the video buys it. At most once every 180 s (`AD_ITEM_COOLDOWN_MS`), only for the item already on the bar.
3. **Boss rescue.** When Sir Blowdry has stalled the whole band for 5 seconds, a clapperboard bubble beside the cage: the band springs back to full. (Later.)
4. **Welcome back.** A returning session opens with "your bands played while you were away: +N" and a clapperboard "x2" beside the standard collect button. It does not affect the fit test but is classic idle revenue. (Later.)

**Commercial breaks:** before each bus ride from the second one of a session (the first is at about two minutes, the most fragile moment), and on returning to the Concert from the map or the Blasters screen. Never mid-build.

**Expected:** a five-minute session meets about two gramophones and two "next one now" chips, so one to two rewarded views; a ten-minute session about three, plus one or two commercial breaks. That is in line with the vendor figure of about three rewarded views a session, and every view makes the session longer, not shorter.

---

## 9. Delete, hide, stop

**In the Concert flow (the code stays, reachable with `?concert=0`):**
1. The show's water-bar clock and the three timed acts.
2. "Almost!", the end card, the chest, the Encore, three-stars-to-pass, the purchase lock (one blaster a show).
3. The map as a step between places (it stays as the tour poster from the pause menu); the map's BUY popup.
4. The count-in and the PLAY gate (the first input anywhere starts play and sound).
5. The FIRE button, SPACE keycap, pressure pips, aim dial and thumb stick.
6. The three gestures (hold, tap, sweep), their rings and hint hands: every instrument fills from the stream; a tap blasts any instrument.
7. Depth, dip and moving instruments in the first three places.
8. The per-show coin counter that resets to 0.
9. The Grannies picker and the Blasters shop for new players (grannies still join at star milestones and are announced in play; the Blasters screen becomes a collection viewer from the pause menu).

**Stop building:** new worlds, scores, art, map features and show tuning, until a fit test passes.

**Keep:** the painted art, the 25 bands, the bandleaders and cages, the climax, Splash Frenzy, visitors, Dry-lings, Sir Blowdry, helpers, the barrel view, 80 blasters and their slam reveal, the colour bloom, the light show.

---

## 10. Execution plan

### Rules for every task
- One helper per task, in its own worktree (`git worktree add .claude/worktrees/<name> -b <name> main`); the lead (Opus) merges and checks.
- `CLAUDE.md` §7.3 holds: no file over 300 lines (`ShowScene.ts` is already 307: tasks that touch it move code out, never in), no `any`, no magic numbers (constants in a `*.data.ts` or a rules module), named exports, JSDoc on public methods, pure logic in its own module with unit tests, no emoji, the on-screen word is "blaster", anything on screen during play is baked (`src/utils/bake.ts`), not a live Graphics object.
- Before handing back: `npx tsc --noEmit`, `npx vitest run`, `npx eslint src tests`, `npx prettier --check src tests`, `npm run build && npm run budget` all pass.
- Browser checks in the browser pane with the sound off, at 1280x720 and at the mobile preset (414x896, touch emulation), driven by the debug hooks where real-time play is throttled (the pane can run at 1 fps when hidden: use `__showDebug.step` / `__concertDebug.step`). Screenshots saved to `reports/<task>-check.png`.
- Never stage `src/ui/FrenzyProgress.ts`.

### Phase A tasks (current game, build `16a`)

**A1. Water flows by itself; a press is a bonus** (Sonnet, 0.5 day)
- Goal: in every show the water flows to the aim from GO with no press; any press blasts and builds pressure as now. In the first two places the FIRE button, SPACE keycap and `FireHint` are not built; from the third place they are.
- Files: `src/scenes/show/showKit.ts` (`fire.holdToFire = false`), `src/scenes/show/pressure/buildControls.ts`, `src/scenes/show/pressure/pressureRules.ts` (new pure `fireButtonShown(placeIndex)`), `src/scenes/show/pressure/FireHint.ts` (teaches tapping an instrument, not the button).
- Acceptance: unit test for `fireButtonShown`; the five checks pass.
- Browser: fresh save, 1280x720, pointer moved onto an instrument with no click: water lands and `__showDebug.state().coins > 0` within 3 s of GO.

**A2. One finger in the first two places** (Sonnet, 0.5 day; same helper as A1, after it)
- Goal: on touch, no `AimDial` (stick) and no FIRE button in places 0 and 1: the finger aims directly (the existing `fingerHelp` path), water flows while it is down and for 1.5 s after it lifts.
- Files: `buildControls.ts`, `src/systems/InputManager.ts` (`touchSteers` false when no stick), `pressureRules.ts` (pure `stickShown(placeIndex)`), constant `FINGER_LINGER_MS`.
- Acceptance: unit test; checks pass.
- Browser: mobile preset with touch: a tap on an instrument gives water and coins within 2 s; no stick or FIRE visible in the Garden; both present in the Workshop (`?show=workshop`).

**A3. First coin in under three seconds** (Sonnet, 0.25 day)
- Goal: in a player's first show, seat 1 starts at `FIRST_SHOW_WARM_SPEED` (60) with its colour blot already open on the first frame; the first pay tick lands within 0.5 s of GO; behind the first-launch PLAY, seat 1 is visibly spinning.
- Files: new `src/scenes/show/firstShowWarmup.ts` (pure rule plus a small apply function), `src/scenes/show/ColourBloom.ts` (`preOpen(spinner)`), constant in `showRules.ts`; one call from `ShowScene` with a matching line moved out of it.
- Acceptance: unit test of the rule; `ShowScene.ts` not longer than before.
- Browser: fresh save, first frame shows colour around seat 1; `coins > 0` within 1 s of GO via `__showDebug.step`.

**A4. Two stars pass the early places** (Haiku, 0.25 day)
- Goal: places 0 and 1 pass with one star, places 2 to 4 with two, later places with three.
- Files: `src/systems/Journey.ts` (`starsToPass`), its unit tests.
- Acceptance: tests updated and passing; the end card shows no "Almost!" for two stars in the Kitchen (`?show=kitchen`, debug win of two acts then time out).

**A5. No blank screens between places** (Sonnet, 0.5 day)
- Goal: whenever a scene waits for pictures, it shows the painted loading picture (the one the HTML loader uses) with Granny riding the bar, never a bare Cloud page with a tiny bar (seen at 40 s and 99 s in the 15c frames). The prefetch already starts `PREFETCH_AHEAD_MS` (3 s) after GO, so first find, from the 15c recordings' timelines and `leaveArt`, which pictures were still missing at those seams (map panels, the next show's pictures, a blaster's rear view) and add them to `prefetchAhead`.
- Files: `src/utils/artGate.ts`, `src/scenes/map/mapLoading.ts` (`showLoadingBar`), `src/scenes/show/placeArtFor.ts`.
- Acceptance: unit test for any new rule; checks pass.
- Browser: force the gate (a dev flag that delays one picture) and see the painted screen, not a blank page.

**A6. Measure the first minute** (Haiku, 0.25 day)
- Goal: `first/press/<lt2|lt5|lt10|gt10>` and `first/coin/<lt3|lt6|lt10|gt10>` once per session (seconds since the scene's first frame), and `minute/<1|2|3|5|10>/complete` at those marks of live play time; a short fixed list of names.
- Files: `src/systems/funnel.ts`, new pure `src/systems/sessionClock.ts`, calls in `ShowScene` (moved into an existing helper to keep the file short) and `MapScene` (live time stops on the map).
- Acceptance: unit tests for the buckets and the clock; Inspector shows the measure events in order.

**A7. The WebKit `drawImage` error** (Sonnet, 0.5 day)
- Goal: no `TypeError: null is not an object (evaluating 'this.data.drawImage')` when Sir Blowdry arrives on WebKit. Suspects in order: the boss's baked cone, `BlotPool` and `ColourBloom` render-texture draws; guard every draw on a missing source texture and rebuild it.
- Files: `src/scenes/show/drylingArt.ts`, `src/scenes/show/BlotPool.ts`, `src/scenes/show/ColourBloom.ts`.
- Acceptance: a unit or dev test that destroys the source mid-draw and sees no throw; Kitchen show to the boss in the browser with no console error.

**Then:** build `16a`, Inspector run (6 of 6 SDK Basics), desktop and mobile playtests of ten, a fit test as the control.

### Phase B tasks (The Never-Ending Concert, behind `CONCERT_ENABLED` and `?concert=1|0`)

New code lives in `src/scenes/ConcertScene.ts` and `src/scenes/concert/`; tests in `tests/unit/concert*.test.ts`.

**B1. Concert economy and its simulation** (Sonnet implements, Opus sets and reviews the constants; 1 day)
- Goal: a pure model of income and prices that meets every target in the table of section 7.2, checked by a simulation.
- Files: new `src/scenes/concert/concertEconomy.ts` (seat price per place and seat, blaster price in the Concert using the ladder's order and coin boosts from `gun.data.ts`, helper upgrade price, income per second, passive income of restored places), `src/scenes/concert/concertEconomy.data.ts`, `tests/unit/concertSim.test.ts` (middling, slow, fast players over 25 places; one `it` per target).
- Acceptance: every target asserted and passing; no number over 10,000,000.
- Browser: none.

**B2. Concert rules, state and save** (Sonnet, 0.5 day; parallel with B1)
- Goal: pure rules for milestones (padlock sizes), seats per place, what the buy bar shows (progressive disclosure), a place's opening state, the next place, the visitor schedule's inputs; save fields.
- Files: new `src/scenes/concert/concertRules.ts`, `src/scenes/concert/concertState.ts`; `src/types/save.ts` (`concert: Record<string, { seats: number; padlocks: number }>`, `concertHelperLevel: number`, default-merge, so no migration is needed for absent fields); `src/systems/economyMigration.ts` (restored places count as complete, the bank capped once at 1.5 times the next Concert price); tests.
- Acceptance: unit tests for every rule and the migration.

**B3. ConcertScene skeleton** (Sonnet, 1.5 days; after B2; the critical path)
- Goal: a scene that plays a place with no clock, no acts, no count-in: the water flows to the pointer or finger from the first frame, a tap blasts, the band starts at the place's opening seats and grows when `addSeat()` is called, coins pay every 0.5 s into the bank (saved every 2 s).
- Files: new `src/scenes/ConcertScene.ts` (at most 250 lines), `src/scenes/concert/concertKit.ts` (composes `ShowWall`, `Granny` and `BarrelRig`, `Gun`, `InputManager`, `WaterCannon`, `WaterJet`, the particle pool, `WaterCollisions` with a uniform fill, `TapBlast`, `ColourBloom`, `ShowPay`, `FrenzyController`, `ShowVisitors`, `ShowDrylings`, `ShowMenace`, `ShowFx`, `ShowLeader`, `ShowHelpers`, `MusicReactions`, the light show, `ShowJuice`; **not** `ShowHud`, `Pressure`, `FireButton`, `AimDial`, `AimLine`, `FireHint`, `ShowGestures`, `ShowRings`, `GestureHints`, `DepthShadows`), `src/scenes/concert/concertDebugHooks.ts` (`window.__concertDebug`: `state()`, `give(coins)`, `buy(kind)`, `fullBand()`, `step(ms)`).
- Poki: `gameplayStart` on the first input, `gameplayStop` on pause, menus and the bus.
- Acceptance: checks pass; `ConcertScene.ts` under 250 lines; no file over 300.
- Browser: `?concert=1` on a fresh save at both sizes: water flows before any click, coins rise, `__concertDebug.buy('seat')` adds a musician that slides and pops in with its entrance call.

**B4. The buy bar** (Sonnet, 1 day; after B1, B2, B3)
- Goal: one to three big buttons (MUSICIAN, BLASTER, HELPER) with picture, coin, price and fill bar; greyed when short, bouncing when affordable; disclosed one at a time per `concertRules`; buying pours coins (`pourCoins`) into the button, then adds a seat, or plays the blaster's slam reveal (`showGunReveal`, its short form) and equips it on the spot (as `PlayEquip.ts` does), or levels the helpers.
- Files: new `src/scenes/concert/BuyBar.ts`, `BuyButton.ts`, `buyBarLayout.ts` (pure: sideways and upright positions, clear of the barrel rig, the wall and the counter; every button at least 112 px, `MIN_TAP` 96 respected, above `menuBottom` upright); a reserved slot for the clapperboard chip of B13.
- Acceptance: layout tests at 1280x720, 1560x720, 720x1280, 1040x1280; disclosure tests.
- Browser: both sizes; buttons never overlap the wall, the rig or the counter; a purchase pours, pops and plays.

**B5. The ghost seat** (Haiku or Sonnet, 0.5 day; after B4)
- Goal: the next seat drawn in place (dashed ring, the next instrument's picture at 35% opacity, a fill arc of coins held over price, the price under it); tapping it buys like the MUSICIAN button; it moves to the new layout's next seat after each purchase.
- Files: new `src/scenes/concert/GhostSeat.ts` (baked ring), position from `layoutBand(n + 1)` in a pure helper in `concertRules.ts`.
- Acceptance: test of the position rule; baked, no live Graphics.
- Browser: the ghost sits where the new musician then appears.

**B6. Padlocks: get everyone playing** (Sonnet, 1 day; after B2, B3)
- Goal: at each milestone size the cage's next padlock glows and missing instruments pulse (`hintsMissing`); the first full band at that size runs a 2.5 s Splash Frenzy and breaks the padlock (`ShowClimax.actWon`); the third runs the climax (`ShowClimax.third` with no water pour; the money beat pays a bonus from `concertEconomy`), frees the bandleader (saved) and makes it a helper; a full band between milestones gives a short Frenzy at most every 10 s; a press skips the climax after 1 s.
- Files: new `src/scenes/concert/ConcertPadlocks.ts`; small, guarded changes in `src/scenes/show/climax/ShowClimax.ts` only if needed (no growth past 300 lines).
- Acceptance: unit tests for the milestone logic; funnel events `padlock/<place bucket>-<1..3>/complete`, `leader/rescued/complete`.
- Browser: `__concertDebug.give` and `fullBand()` through three padlocks to the leap, at both sizes.

**B7. The tour bus** (Sonnet, 1 day; after B6)
- Goal: after the climax (or its skip) a 1.6 s overlay: a strip of round place thumbnails (loaded at start-up), a bus with Granny and the helpers driving from this place to the next along a dotted road; the next `ConcertScene` starts under it with art prefetched since the first padlock (`prefetchAhead`); `gameplayStop`, `commercialBreak` from the second bus of a session, `gameplayStart`.
- Files: new `src/scenes/concert/TourBus.ts`, `src/scenes/concert/busRules.ts` (pure: which bus asks for a break).
- Acceptance: tests for the break rule; Inspector shows stop, break, start in order and never two starts in a row.
- Browser: the Garden's third padlock leads into the Kitchen with no blank frame.

**B8. Continuous events** (Sonnet, 0.75 day; after B3)
- Goal: a schedule for treats, thieves, Dry-lings and Sir Blowdry by time in the place and band size (section 7.2), one menace at a time, 25 to 40 s apart; a thief steals from the bank and gives it back when soaked.
- Files: new `src/scenes/concert/concertEvents.ts` (pure schedule) and `ConcertEvents.ts` (drives `ShowVisitors`, `ShowDrylings`, `ShowMenace`).
- Acceptance: schedule tests (never two menaces, first thief only at six musicians in the Garden, boss only at a last padlock from the Kitchen).

**B9. Helpers and passive income** (Sonnet, 0.75 day; after B2, B3)
- Goal: freed bandleaders help in every place including the Garden on a return; HELPER levels cut the throw interval from 1,200 toward 400 ms; restored places pay passive income shown as "+N/s".
- Files: `src/scenes/show/helpers/helperRules.ts` (interval by level, pure), new `src/scenes/concert/passiveIncome.ts`.
- Acceptance: tests; the simulation in B1 uses the same functions.

**B10. The Concert HUD** (Sonnet, 0.75 day; after B3)
- Goal: the bank at the top (never resets, "+N/s" under it), the cage with three padlocks and the bandleader's face at top left, pause at top right; baked; sideways and upright layouts.
- Files: new `src/scenes/concert/ConcertHud.ts`, `concertHudLayout.ts` (pure, tested).
- Browser: both sizes, nothing overlaps the wall or the buy bar.

**B11. Routing and the flag** (Haiku, 0.25 day)
- Goal: `src/concertFlag.ts` (`CONCERT_ENABLED`); `?concert=1|0` in `src/systems/testSave.ts`; `BootScene` sends a first launch to the Garden's Concert and a returning player to their current place's Concert; the pause menu's map button goes to `MapScene`, whose play goes back to `ConcertScene`.
- Acceptance: unit test of the routing rule.

**B12. Concert funnel** (Haiku, 0.25 day; after B3)
- Goal: `concert/<place bucket>/start`, `buy/<seat|blaster|helper>/<first|second|third|later>`, the minute markers of A6, `bus/<from bucket>/complete`.
- Files: `src/systems/funnel.ts`. Acceptance: tests of the bucket names.

**B13. Monetisation** (Sonnet, 1 day; after B4, B7)
- Goal: the golden gramophone (section 8, item 1), the "next one now" chip (item 2) with its cooldown, commercial breaks at buses (B7). Gold clapperboard, never green; standard button beside it, same size or larger; nothing granted without a video; `poki.rewardedBreak` in the callback form already used.
- Files: new `src/scenes/concert/Gramophone.ts`, `gramophoneRules.ts` (pure timing), changes in `BuyButton.ts`; reuse `src/ui/gunTrial.ts` patterns.
- Acceptance: tests for the timing and cooldown; Inspector shows the rewarded break.

**B14. The opening** (Sonnet, 0.5 day; after B3)
- Goal: the first frame in colour around seat 1 (already playing); for a first-ever launch the 2-second promise flash (the whole Garden band at full in colour, then a gust dries it to sketch and leaves seat 1 humming), skipped by any input, switched by `PROMISE_FLASH`.
- Files: new `src/scenes/concert/PromiseFlash.ts`, constant in the Concert's data.
- Browser: the first three frames of a fresh save at both sizes.

### Order and parallel lanes

```
Day 1   Lane 1: A1 -> A2      Lane 2: A3, A4      Lane 3: A5, A6      Lane 4: A7
Day 2   Build 16a, Inspector, playtests, fit test (control)   |   Lane 1: B1   Lane 2: B2
Day 3   Lane 1: B3 (critical path)                            |   Lane 2: B11, B12 prep
Day 4   Lane 1: B4    Lane 2: B6    Lane 3: B8, B10    Lane 4: B14
Day 5   Lane 1: B5    Lane 2: B7    Lane 3: B9         Lane 4: B11, B12
Day 6   Lane 1: B13   Lead: integration, browser pass at both sizes, build 17a, the owner plays on his phone
Day 7   Upload 17a (owner's word), desktop and mobile playtests, read
Day 8   Fixes -> 17b, fit test (exam 1)
Day 9   Read, tune -> 17c, fit test (exam 2) if needed
```

**Review gates (Opus):** B1's constants and the simulation's targets before B3 starts; the Garden Concert played in the browser at both sizes before any upload; the owner plays it on his phone before the first fit test.

---

## 11. Validation plan and pass marks

**How to read a playtest batch** (ten recordings per device, qualitative): fetch each recording's data file (`https://storage.googleapis.com/poki-playtest-recordings/<id>.json`) from the Playtests page; build one line per player from the `console` entries (the funnel's `measure` lines) and `sdk-event`s: time of first press, first coin, first purchase, purchases, padlocks, buses, minute markers, the last event before leaving (on a phone, `PLAYTEST: resize <width> 1` is the moment they leave). Watch frames only for players who leave in the first minute and for anyone who leaves within ten seconds of a set piece (padlock, climax, bus).

**Stage A, build 16a**
- Playtests: every player who touches the game sees `first/coin` in the under-3-second bucket; at most 2 of 10 per device leave in the first 30 s; at least 7 of 10 finish the Garden show.
- Fit test (exam, Poki's bar not expected): under-1-minute share at most 42%. Read the three-minute share and continuation after the first win against the prediction in 7.1.

**Stage B1, before upload**
- The simulation test passes every target; the lead's browser play-through shows a first purchase within 6 s and the Garden restored in 1:40 to 2:30 with an attentive mouse player; no overlaps at either size.

**Stage B2, playtests of 17a (Concert as the default)**
- Median session at least 2:00 (today about 45 to 50 s).
- At least 3 of 10 per device past 3:00.
- At least 8 of 10 buy a musician; at least 6 of 10 make five purchases or more; every player who touches the game buys within 10 s.
- At most 1 of 10 leaves within 10 s after the first padlock, the climax or the bus.
- No blank screen longer than one second.
- Fail on any of these: one fix-and-playtest round before a fit test.

**Stage B3, fit test (exam)**
- Poki's bar: average over 3:00 and at least 25% at 3 minutes or more. Internal marks: under-1-minute at most 35%, over-5-minutes at least 12%.
- Decision rules: pass, ask the owner about the Web Fit Test. Average 2:30 to 3:00 or 20 to 25% at three minutes: tune the gaps between purchases in minutes 2 to 6 and the length of places 2 to 4 (Game Events' minute markers show where), fit test again the next day. Under 2:15: read the minute markers and the leavers' videos, fix the leak, playtest again before another fit test.

**Every read:** Game Events filtered to the version and split by device (`concert/...`, `buy/...`, `padlock/...`, `minute/...`), and the Errors page.

---

## 12. Risks, honest odds, and what would change my mind

- **Pacing is everything in an idle loop.** Too slow and minute two is boring; too fast and a place runs out. The simulation catches gross errors, playtests catch feel, and every pacing number is a constant.
- **A big band becomes a chore.** Helpers and blasters must arrive before the scramble outgrows one stream; watch for players who stall at a padlock and leave.
- **Strangers do not see the buy button.** The ghost seat, the bounce and the painted hand are three cues; if the first purchase is late in recordings, the first one is made automatically and the hand teaches the second.
- **Playtime counting with a mouse.** The owner's notes say Poki's clock stops 60 s after the last press or SDK event and ignores pointer movement (I could not confirm this in Poki's public docs). A Concert player presses to buy every few seconds, so this should not bite, but a mouse player who never buys would be undercounted; the first purchase must happen.
- **Performance** with 10 or more musicians, helpers and effects on slow phones: `LOW_POWER` must hold (the light show off, fewer particles); measure frame rate in the playtests' `fps` lines.
- **The owner's taste.** He chose the press-to-continue map and asked for jeopardy. The Concert keeps the map, the cages, the climax and the menace, and keeps a skill goal (the whole band at once); it drops only the clock and the losing.

**Odds:** Phase A alone about 1m45s to 1m55s and 13 to 15% (a near-certain improvement, not a pass). The Concert: about 25% at its first fit test, 35 to 40% within two weeks of iteration, about 70% to beat 2m15s.

**What would change my mind:** if 16a's continuation after the first rescue jumps above 75% or its three-minute share passes 20%, the seams mattered more than the data suggests and the cheaper Concept 2 (cast and upgrade) deserves a test first. If the Concert's playtests show players leaving at the first padlock or the first bus as they leave the show's end card today, the set pieces themselves are exits and the place change should become a seamless scroll with no beat at all.

---

## 13. Summary

Nine fit tests wrapped the same 30-second unit (spray a wall of instruments until they all play) in three structures, and the curve never moved: half the players gone in a minute, one in ten past three. An automatic hand-over kept only about six points more players than a press-to-continue map (the "56% against 33%" behind the success plan mixed denominators), and the seamless gig game lost players mid-gig instead. To pass, about one player in six must still be playing at five minutes; today it is one in thirty. Smoother levels will not do it.

**Recommendation.** First, a two-day control build: water flows wherever you point, one finger aims on a phone, the first coin inside three seconds, no blank pages, the first minute measured. Then the breakthrough: **The Never-Ending Concert**, an active-idle band builder. One stage that never resets; the band's coins buy the next musician every 4 to 15 seconds (a ghost seat and one bouncing button show what and where); the whole band playing at once breaks a padlock; three padlocks free the bandleader, who becomes a helper, and the tour bus drives straight into the next place and its different band. No clock, no end card, no map in the way, no losing. Monetised by a floating golden gramophone (double coins for a minute), a "next one now" video on the item being saved for, and commercial breaks at bus rides from the second one.

**Top five build tasks:**
1. **B1** Concert economy and simulation test: cadence targets (a purchase every 4 to 15 s, first blaster at 40 to 70 s, Garden restored at 100 to 150 s) asserted in `tests/unit/concertSim.test.ts`.
2. **B3** `ConcertScene` and `concertKit`: no clock, no acts, water flowing from the first frame, a band growing one seat at a time, coins banked every 2 s.
3. **B4 and B5** the buy bar (one button at a time) and the ghost seat.
4. **B6 and B7** padlocks won by a full band, the climax freeing a helper, the tour bus into the next place.
5. **A1 to A3** water that flows by itself, one-finger aiming, the first coin under three seconds (shipped first as build `16a`, reused by the Concert).

Odds: the control alone about 1m50s and 14%; the Concert about 35 to 40% to pass within two weeks, about 70% to beat 2m15s.

---

## Sources

Poki and developer sources read for this report:
- [Poki for Developers: monetisation guide](https://developers.poki.com/guide/monetization) (dynamic rewarded opportunities, standard option first, one currency)
- [Poki for Developers: Easy Access guide](https://developers.poki.com/guide/easy-access) (skip menus for first-timers, introduce buttons gradually, "drop-off during loading is brutally underestimated")
- [Poki for Developers: SDK overview](https://developers.poki.com/guide/sdk-overview) ("signal as many opportunities as possible"; a rewarded break resets the ad timer)
- [Poki blog: Game Intelligence, car games](https://poki.com/blog/game-intelligence-car-games) (Smash Karts 573 s a play; "failing is part of the fun, and quick restarts")
- [Poki blog: developer spotlight, Mibbon](https://poki.com/blog/developer-spotlight-mibbon) (removing tutorial steps: "from like 1 minute, 2 minutes to 7 minutes")
- [Poki popular games](https://poki.com/en/popular-games), [Tiny Fishing](https://poki.com/en/g/tiny-fishing), [Kick The Buddy](https://poki.com/en/g/kick-the-buddy), [Sprunki](https://poki.com/en/g/sprunki) (ratings and votes as shown on 18 Dec 2026)
- [Defold blog: Monkey Mart is bananas](https://defold.com/2023/03/22/Monkey-Mart-is-bananas/) ("playtime per mart"; first store in 20 to 25 minutes)
- [Anthony Pecorella, The Math of Idle Games, part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i) (production against cost growth)
- [Rock Band Idle (App Store)](https://apps.apple.com/us/app/rock-band-idle/id1454696560) (an idle band game on mobile; I found no browser game where each hired musician adds a layer to the song)
- Carried over from `research_notes/Granny Spin Splash retention levers/`: Poki's [engagement guide](https://developers.poki.com/guide/engagement) and [Player Fit Test guide](https://developers.poki.com/guide/player-fit-test), the [Blumgi spotlight](https://poki.com/blog/developer-spotlight-blumgi-games-part-1) and [Building web games in 2026](https://poki.com/blog/building-web-browser-games-2026).

In-repo evidence: the dated fit-test paragraphs in `CLAUDE.md` (08b, 08f, 09a, 09c, 14d), `reports/PFT diagnosis 2026-12-14.md`, `reports/PFT 14d analysis.md`, `reports/Playtest desktop 15c.md`, `reports/Playtest mobile 15c.md`, `reports/Playtest desktop.md`, `reports/Playtest mobile.md`, `reports/Playtest 15a mixed.md`, `reports/Success plan 2026-12-18.md`, and the coordinator's notes on the 15c video frames (18 Dec).
