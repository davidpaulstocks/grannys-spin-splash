# The win and the wheel: one goal, one explosion, one suspense, one claim (2026-12-31)

Design only. No source was changed and nothing was run. Timings of the game as it stands are added up from the data files named beside them, not measured; the inventory in section 2 comes from reading the callers of the banner and the cage code, not from playing; every target and effect size is judgement. Builders start from section 14.

**Changed later on 2026-12-31: the two presses are the player's, and the sequence waits for them.** The owner, on his iPhone: "there wasn't really any time at all to actually buy the gun. It auto-pressed very quickly. I thought that we were going to let the player press the button." This wins over sections 3, 5 and 12 where they say nothing waits.

- **BUY** lights as the gold stamps (1,760 ms) and waits, swelling, with the painted hand tapping it, inside a fuse that burns for **5.0 s (first win 6.5 s)**; only then does it buy by itself. A press buys at once and the money is still seen going in.
- **The wheel** waits for the pull for **4.0 s (first win 5.0 s)**: the hand draws the knob down over and over and the gauge fills with it to a little over half, never to MAX. Then it pulls itself as before (a first win to MAX, once). A press that came while the wheel swung up and is still held is the pull; a hold lets go by itself 2.2 s after it began. Where the wheel lands is chosen before, as it was.
- **Stray taps:** no press counts before the button is on the screen (`PRESS.winGuardMs` 1,550). A tap within 300 ms of the one before it is drumming, not a choice: it does not buy until 2.5 s, and never cuts the money short. A key held down is one press.
- **Untouched totals:** 15.9 s (cap 16.13) and 20.4 s (cap 20.78) on a first win, up by exactly the added waits. Pressed (`tools/bigwin/waits.mjs`, phone, later win): 9.5 s to the next world with BUY pressed 0.8 s after it lit and a full pull let go 1.4 s after the wheel was ready. About 2.2 s of that is the player's own time, so about 7.3 s of sequence; the old build was not timed with the same presses.
- Numbers: `WAIT`, `PRESS` in `reward/reward.data.ts`; `PULL.invite`, `PULL.overMs` in `wheel/spin/spin.data.ts`.

## 0. The plan in twelve lines

1. **One goal a world, shown without a word: "he took my friend; beat him."** The villain snatches the creature at the start (the cold open, as now). One bar at the top leads to his face, with the caged friend and the blaster he is holding drawn at its end. Nothing else on screen is a goal.
2. **Padlocks are cut.** No padlocks on the cage or the bar, no padlock events at wave clears, no cage that steps forward, rattles or calls.
3. **No pop-up words in a fight that are not about the fight.** The "free turn" message is the **FREE FERN!** banner: after wave 1 the villain swoops back, bangs the cage and the banner goes up with a pointing hand, in the middle of the battle (`opening/OpeningStory.ts`, `opening/payoffBeats.ts`; seen at 23 s in recording `32a9`). It is cut, with eleven other words (section 2).
4. **The killing blow does everything.** The villain bursts into gold, the cage collapses and the friend leaps out in the same instant, the blaster he was holding drops into Granny's hands, the gold counts up. No extra hit, no cage finale, no chest, no cards to choose from. This is the **Big Win**, 2.6 s.
5. **One blaster a world, on the killing blow**, three rungs up the ladder so the ladder's pace is unchanged (the two rungs between are added to the collection without a show).
6. **Then the wheel, and only then.** A first-ever launch has no wheel: straight into the Garden. The first spin is the prize for the first win. A launch never spins.
7. **The player starts the spin with the game's own gesture**: pull back and let go (finger), press and let go (mouse, Space). How long it is held sets how hard the wheel flies, never where it lands. Untouched, it spins by itself after 1.2 s.
8. **The spin is slow enough to read**: 1.8 s (1.15 s today, which the owner could not follow), ticks that slow with the wheel, a held breath on the last peg, then the click onto the winner.
9. **The landing reveals a place**: the world's painting fills the screen with its name, its villain holding the next caged friend, three of its gang popping up, NEW on it.
10. **The claim has a fuse, not a wait.** A gold ring runs down round the card for 0.6 s; a press claims at once; the jet flies there and the launcher is live on the world's first frame.
11. **Budget:** killing blow to the next world's first frame at most **8.4 s** untouched on later wins, **11.5 s** on the first (raised from 7.8 and 10.5 on 2026-12-31 to give the flight over the map its time: the owner, "super fast and you barely see what's going on") (about 13 to 17 s today by the constants), about 3 s tapped through.
12. **Not gambling** (section 11), **no new event names** (section 13), and the word "JACKPOT!" that is in the game today (`moments/ChestRunner.ts`) goes.

## 1. What is wrong today

**In the fight** a new player meets, between wave 1 and the villain's fall: a goal bar with three padlock marks, a cage in the corner that steps forward and pops a padlock 0.8 s after two of the wave clears, a blaster that bursts out of each padlock, sometimes two cards to choose between in slow motion, a banner telling them to free someone by name, a level bar, stickers, a strip of 25 cages, and up to a dozen other banner words. The owner: "the padlocks seem to happen, I don't really understand why... the whole thing is too complicated." He is right about the cause: a padlock pops because a wave ended, 0.8 s later, on a cage the player was told on 23 December not to shoot. Nothing the player just did is attached to it.

**At the end**, from the villain's last hit:

| # | Beat | Length | Source |
|---|---|---|---|
| 1 | Villain's fall, gold count-up plate over it | 2.6 s | `bossDefeatRules.ts`, `payout.data.ts` |
| 2 | His chest snaps shut, shakes three times, bursts; the launcher rises, hangs, flies to her hands | about 2.3 s | `chest.data.ts` `OPENING` |
| 2b | From the second world: two cards to choose from | 0 to 8 s | `pick.data.ts` |
| 3 | The cage flies to the middle and waits for **one more hit** (frees itself after 2 s + 1.2 s) | 1.2 to 4 s | `finale.data.ts`, `CageFinale.ts` |
| 4 | Burst held, then the musician card flips in and holds | 0.9 s + about 2.3 s | `win.data.ts`, `musicianCard.data.ts` |
| 5 | Freed beat, wheel, flight, dive | 4.35 s | `UPLIFT_BEATS`, `UPLIFT_TIME` |
| 6 | Next world's cold open before wave 1 | 2.1 to 3.3 s | `coldopen` scripts |

Five rewards in a queue, each with its own little build-up, and the one the player cares least about is the only one they must act for. `2195` (31c) left 1.2 s after the chest closed; four of five left at the cage on 25 December; Poki's log shows a one-second "play" in the middle (stop, start, stop, start).

**The rule this plan is built on: spend the anticipation once.** The boss fight is the build-up to the Big Win. The wheel is the only suspense after it.

## 2. One goal, and everything that is cut for it

### What the player sees instead

- **Start of a world:** the villain snatches the friend and flies off; the cage hangs small in its corner, still, for the whole world. This is the cold open as built. No banner, no hand.
- **The one bar:** every pop sends a piece to the bar (as now: it is the player's own doing). At the bar's right end, one picture: **the villain's face, the caged friend under it, the blaster he holds beside it.** The bar is full when the last wave is cleared, and that is when he comes (the earned boss, as built). No padlock marks on it.
- **The fight:** the bar becomes his health. The cage and the blaster stay drawn at its end: hurt him and those are what he drops.
- **The killing blow:** section 4.

That is the whole world: fill the bar, he comes, empty the bar, win everything he has.

### Every message, banner, padlock and cage event from wave 1 to the villain's fall

Found by reading the callers of `hud.shout`, `shoutBanner`, the cage and the prize code. "Live" is the switch as read; nothing was played.

| # | Event | Where | Verdict |
|---|---|---|---|
| 1 | **FREE &lt;NAME&gt;!** banner with the friend's face and a hand on the cage, after wave 1 (the villain swoops back and bangs the cage first). First-ever Garden. **This is the "free turn" message** | `opening/OpeningStory.ts`, `opening/payoffBeats.ts`, `purpose/freeBanner.ts` | **CUT**, with the swoop and the bangs |
| 2 | FREE YOUR FRIENDS! as the cold open's cage lands | `purpose/makeCloseUp.ts` | **CUT** the words and hand; the snatch stays |
| 3 | Corner cage padlocks 1 and 2 pop by themselves 0.8 s after a wave clear: the cage steps forward, rattles, dots fill, crack, gold burst, confetti, clang | `CageController.ts`, `cageRules.ts`, `goal/PadlockBreak.ts`, `goal/LockFill.ts`, `goal/LockGems.ts` | **CUT** |
| 4 | Padlock marks cracking on the goal bar | `goalbar/GoalBar.ts`, `goalbar/goalbarRules.ts` | **CUT** (the bar stays, plain) |
| 5 | "+N" gold counting up over a popped padlock | `payout/LockCount.ts` | **CUT**; the gold is paid in the Big Win |
| 6 | A launcher bursts out of each padlock under NEW with its name and flies to her hands; the HUD's chest opens for 1.5 s | `prize/LauncherPrize.ts`, `prize/prizeRules.ts`, `goalbar/OnebarChest.ts` | **MERGE** into the Big Win: one a world |
| 7 | PICK: two launcher cards in slow motion, up to 8 s, at a hand-over | `pick/` | **CUT** (`PICK_ON` false) |
| 8 | The caged singer calls for help as each wave begins; sparks to the cage | `goal/CageGoal.ts` | **CUT** |
| 9 | Cage pips; the cage rattling "now and then" | `purpose/CagePips.ts`, `band/` | **CUT** |
| 10 | The band strip in play: a column of up to 25 cages; a tap opens the Friends panel (in 31d a stray tap opened it four times and each return restarted the world) | `band/attachBandStrip.ts`, `purpose/BandStrip.ts` | **CUT from play**; the panel stays on the pause screen |
| 11 | "SINGING!" when a shot reaches the caged singer | `SingerHit.ts` | **CUT** |
| 12 | WAVE n at each wave's start | `waves/WaveShow.ts` | **CUT** the word; the bar shows it |
| 13 | WAVE CLEAR! | `waves/WaveShow.ts`, `waves/waveRules.ts` | **KEEP** (it is about what the player just did) |
| 14 | WAVE OVER! (a wave that ended unearned) | same | **CUT** the word |
| 15 | Chain words (NICE!, WOW!, SUPER! and the rest), PERFECT!, BULLSEYE!, BIGGER SPLASH! | `chain/chainFlair.ts`, `calm/` | **KEEP as small floating words at the hit**; never the big banner |
| 16 | Sticker toasts (GO GO! and others) | `progress/stickers/` | **CUT in play** |
| 17 | FOUND n/5, ALL FIVE FOUND! and the jars | `hidden/Hidden.ts` | **CUT** the words; a found critter still pops and pays |
| 18 | GOLDEN PARADE!, PINATA! | `setpiece/PieceFlair.ts`, `setpiece/SetPieceStage.ts` | **CUT** the words; at most one set piece a world, never in the boss fight |
| 19 | WHOA!, LOOK OUT!, WHAT IS THAT?!, HERE IT COMES! | `surprise/bigSurprise.data.ts` | **CUT** the words |
| 20 | GONG! | `greatgong/GreatGongDirector.ts` | **CUT** the word; the gong stays rare |
| 21 | **JACKPOT!** over the chest runner's chest | `moments/ChestRunner.ts` | **CUT** the word whatever else is decided |
| 22 | The villain's hoard: two links pay gold mid-fight | `payout/`, the hoard | **MERGE**: all his gold is paid on the killing blow |
| 23 | LEVEL bar, LEVEL UP badge and wash | `level/` | **KEEP**, but it is not a goal: no banner word, never during the villain's entrance or the Big Win. If the owner still reads two bars, it goes next |
| 24 | LAST ONES cue before the villain | `earned/` | **KEEP** (wordless, about the fight) |
| 25 | The villain's peek during waves | `purpose/VillainPeek.ts` | **KEEP** (silent; it is the goal looking at you) |
| 26 | BOSS! (only a world with no villain of its own), his name on the bar | `CarnivalBoss.ts` | **KEEP** |
| 27 | PHASE n! | `CarnivalBoss.ts` | **MERGE** into the health bar (a segment cracks); no word |
| 28 | COUNTER!, BLOCKED! | `bigattack/BigAttacks.ts` | **KEEP** |
| 29 | Hearts lost and won back, shield, heart balloons, band helpers' drops | `jeopardy/`, `bandpower/` | **KEEP** (not messages) |
| 30 | BOSS DOWN! | `CarnivalBoss.ts` | **MERGE** into the Big Win; no word |
| 31 | GOT IT BACK!, DROPPED IT! | `seam/SeamThief.ts` | Already silent under `win` |

**Not audited** (their switches are on and I did not read them): `TIME_MILESTONES_ON`, `MYSTERY_GIFTS_ON`, `COUNTDOWN_ON`, `CONGA_ON`, `ENCORE_ON`, `RAINBOW_ON`, `SPECTACLE_ON`, `CROWD_ON`, `GARDEN_MOMENTS_ON`. The removal package reads each against the rule below.

**The rule, as a test.** One allow-list for the big banner in play: `WAVE CLEAR!`, `COUNTER!`, `BLOCKED!`, the villain's name. Anything else offered to the banner between a world's first wave and its Big Win is dropped (`words/bannerRules.ts`), and a unit test lists every `shout` call in `src/scenes/carnival/` against it, so the next feature cannot add a word quietly.

### The launchers that the padlocks gave

Three a world came from the three padlocks. Now: **one a world, on the killing blow, three rungs up.** The player enters the next world holding exactly the launcher they would have held under the old rule; the two rungs between are marked owned (the collection's count is unchanged) with no show. Within a world the player is up to two rungs weaker late on than the waves and boss were tuned for, so the removal package scales wave and boss health by the launcher held against the one formerly expected, and proves it with the driven pace test (section 14, P5). Mid-world growth in power is the level bar's, which is the player's own pops.

## 3. The timeline

`T` is milliseconds from the killing blow. "Later" is every win after the first.

| Beat | Later wins | First win | What |
|---|---|---|---|
| **A. Big Win** | 0 to 2,600 | 0 to 3,000 | Friend out, blaster in her hands, gold counting, at once (section 4) |
| **B. The wheel arrives** | 2,100 to 2,600 (under A's tail) | 2,700 to 3,300 | The wheel swings up, already turning, ticking slowly |
| **C. Ready** | up to 1,200 | up to 2,200 | The pull. A hand shows it once (first win). Spins by itself at the end |
| **D. Spin** | 1,800 (1,500 to 2,200 by charge) | 2,100 | Section 6 |
| **E. Reveal** | 300 pop + 600 fuse | 400 pop + 1,100 fuse | Section 7 |
| **F. Claim and flight** | 1,700 | 2,200 | A look at the whole route, the jet along it, the dive, the world's first frame |
| **Total, untouched** | **8,200** (cap 8,400) | **11,300** (cap 11,500) | |
| Total, tapped through | about 3,000 | about 3,400 | A 1,200, C 0, D 700, E 300, F 400 |

Merged: everything in A, and B under A's last half second. Sequenced: A, the wheel, the reveal, the claim; never two of those at once.

**Clock.** The sequence runs on wall time (`performance.now`, largest step 100 ms), not frames: in 31d three phones at 2 to 12 fps took 15 s over a wheel written as 3 s. Sound is scheduled on the audio clock at the start of each beat.

**What a press does** (pointer down, Space or Enter):

| During | A press |
|---|---|
| A, first 300 ms | Nothing (it was the last throw) |
| A, after | Hurries A: the prizes land at once and the wheel is up 400 ms later. It never starts the spin |
| C | Starts the pull; letting go spins |
| D, first 400 ms | Nothing |
| D, after | The wheel runs its last 300 ms of easing and lands. Never cut |
| E, after the pop | Claims |
| F | The flight shortens to 400 ms |

Children tap all the time (the pick's lesson of 25 December). This ladder shows a tapper every beat for a moment, and nobody loses the spin to a stray tap.

## 4. Beat A: the Big Win

Everything rides on the killing blow. One hit-stop, one burst; the world stays bright.

| T (later wins) | What |
|---|---|
| 0 | Hit-stop 140 ms and the sequence's **one** flash. The villain freezes and cracks with light |
| 140 | **He bursts into gold.** In the same frame a bolt of gold light runs from him to the cage in its corner and **the cage collapses**: the bars fall outward, a clang, and **the friend leaps out** toward the middle. The blaster he was holding is left spinning in the air where he was |
| 500 | The big gold number starts counting from 0 at the top; his coins stream to it, notes climbing. The friend swells in the middle and hops |
| 900 | Four small icons (heart, bullseye, chain, stopwatch) flick in under the number as each part of the pay lands, 120 ms apart |
| 1,100 | **The blaster drops into her hands**: ring, NEW flag and its name for 700 ms. Note 1 (do) |
| 1,650 | **The friend flies to the band's pip**; "N/25" ticks. Note 3 (mi) |
| 2,000 | **The gold stamps**: the number swells and settles. Note 5 (sol) |
| 2,300 | The wheel's rim swings up on the octave: the chord is complete |

- The landings close in (550 ms, 350, 300): an accelerando into the wheel. That is the "BOOM".
- **Where things go.** Gold to the counter at the top, the blaster to her hands at the bottom, the friend to the band's pip. Each ends where it is kept, so nothing needs explaining. Sideways the friend passes left of centre and the blaster right.
- **No chest and no cage finale exist in this beat.** The blaster comes from the villain (it was drawn beside his face on the bar all world); the cage is never brought to the middle, never waits, is never shot.
- **First win** adds 400 ms: the friend holds in the middle with its name.
- The gold paid is `payoutRules.ts`'s figure plus what the padlocks and the hoard's links used to pay mid-world, so a world pays what it did.
- **A grander version, only if there is time:** the villain carries the cage through the fight (the cold open already draws a carried cage: `actor.carriedPoint()`), so it falls from his grip and smashes on the ground. The bolt to the corner cage is the version to build first.

## 5. Beats B and C: the wheel arrives, and the pull

**Arrival.** The fairground backdrop wipes up behind the wheel as its arc swings up with a 20% overshoot. It is already turning slowly and a peg ticks about three times a second: never a still card.

**Looks** (changes to the uplifted wheel, which stays the base):

- **The pointer is the star.** Painted `wheel_pointer`, about 1.3 times today's size, a soft gold halo (`wheel_glow`) that pulses on every tick, bending back on each peg (`pointerFlick`).
- **One card is lit.** The card under the pointer is at full colour and size; the others rest at 0.82 and are dimmed to about 70%.
- **Pictures stay big**: the lit card is 62% of an upright phone's width, its name on a plate. Eight cards; no more.
- **Three small stars on the hub** are the streak (section 9).
- No numbers, odds, coins or arrows on the wheel.

**The pull.**

- A round gold knob stands at the bottom centre, where the launcher's pouch is, joined to the wheel's rim by a band. Finger: drag down from anywhere; the knob follows, the wheel winds **backwards** with the finger (up to 40 degrees) with ratchet clicks. Let go and it whips forward. It is the sling, on the wheel.
- Mouse: press and hold anywhere; a ring round the knob fills in 600 ms; let go. A plain click or tap is a spin at 60% charge. Space and Enter the same (31c: keyboard players had nothing to press).
- **Charge sets the show only**: whole turns 3 to 5, length 1,500 to 2,200 ms, tick loudness, and at 90% sparks off the pegs and an "ooh". The result was chosen and saved minutes ago (`chooser.ts`).
- **It never waits.** A thin ring round the knob runs down over the ready window; at its end the knob pulls itself at 60%.

## 6. Beat D: the spin

- **Shape.** Fast for the first 40%, then a long ease. Decoy worlds pass only in the fast part and out of sight, as now (`nextShown`); by 40% the ring shows its own eight, so everything readable could really have been won.
- **Ticks slow with the wheel**, from about 18 a second to one every 350 ms.
- **Three finishes**, by the spin's number:
  1. *Straight*: eases onto the winner.
  2. *Held breath*: reaches the edge of the winner's card with 450 ms left, the pointer bent hard on the last peg, the wheel creeping, the sound cut for 250 ms; then one tick and it drops onto the winner with a two-degree wobble.
  3. *Rock back*: overshoots by 15% of a card and rocks back.
- **The tease is always upward.** The card the wheel hesitates on is never better than the winner: a plain result hesitates on a plain neighbour; a gold result hesitates on the plain card *before* gold and clicks onto gold. The wheel never shows gold and takes it away. First spin: held breath. After that the three in turn, and held breath always for gold.
- The angle is one pure function (non-decreasing, ends exactly on the winner, the same peg count whatever the finish); every peg's time is worked out from it before the spin starts.

## 7. Beats E and F: the reveal, the claim, the arrival

**Reveal.** The winner's card swells to 88% of an upright screen's width (46% sideways, the gang beside it); the wheel sinks away. On the card:

- **The world's own painting**, cross-faded from the small picture to the full backdrop (`winPrefetch.ts` has had it since 5 s into the world just played).
- **Its name**, large, and a **NEW** flag.
- **Who is waiting there**: the world's villain leaning over the top edge with the next friend caged. The next world's one goal, shown before it starts.
- **Three of its gang** pop up along the bottom edge, 80 ms apart, if their pictures are in; if not, the card plays without them.
- Confetti, the landing chord in **the new world's key**, a short cheer, a buzz.
- **A gold world** wears the gold frame, a gold rain 400 ms longer and a "x2" coin badge, which then sits by the coin counter for that world.

**Claim.** A gold fuse ring runs down round the card (600 ms; 1,100 ms the first time). A press anywhere claims with a thunk; otherwise it claims itself. The card tips back, Granny's jet crosses it, the card becomes the window on the painted map, the whole hop is looked at from high up (about 30% of the flight: freed worlds ticked, the dotted route laid, the next world's picture and name standing over its gold ring), the jet flies the route while the camera and the plate grow (about half), then it dives in (1,600 ms in all; 2,100 ms first; 270 ms less when a curtain closes over the end). No panels, no flight: the card is dived into.

**Arrival.** The curtain opens with the band's first bar picking up from the landing chord. **The launcher is live on the first frame**; the cold open's `repeat` script plays under it. One `gameplayStop` at T = 0 and one `gameplayStart` on the first throw in the new world.

## 8. Sound and haptics

All synthesised, no download, through `audioBus.master`. Levels to be read with the offline renders; **nobody will have heard any of it** until the owner does.

| Moment | Sound | Built from |
|---|---|---|
| Killing blow | The band's `bossFinal` sting, a low boom | exists; `unlockSynth.buildBoom` |
| Cage collapses | A metal clang, bars rattling down | `waterSound.impact('metal')` |
| Three landings, wheel in | do, mi, sol, octave in the band's key | `stickerNote(degree)` |
| Gold counting | The coin notes climbing, as now | `payout/CountUp.ts` |
| Wheel idling | A soft wooden tick about 3 a second | `winSynth.buildTick` |
| The pull | Ratchet clicks rising a step each, a riser that opens with the charge | `unlockSynth.buildRiser` |
| Release | A whoosh; an "ooh" at 90% charge | `winSound.whoosh`; a new band-passed noise swell |
| Spin ticks | **The tick ladder**: each peg a note of the band's pentatonic (1, 2, 3, 5, 6), climbing an octave through the fast part; the last pegs step **down** 6, 5, 3, 2 and stop short of the home note | `stickerNote`, scheduled ahead |
| Held breath | 250 ms of silence, the band ducked | bus gain |
| Landing | The home note at last, as a full chord **in the new world's key** (its score's `tonic` and `mode`), a bell, a cheer (a noise swell with a wobble, 900 ms) | `theory.ts`, `unlockSynth.bell`, `buildTada`, new |
| Claim | A thunk and the jet's whoosh | `winSynth.buildStamp`, `buildWhoosh` |

The ladder stopping one step short of home, and the landing chord supplying it, is the trick: the ear waits for the same thing the eye does.

**Haptics** (Android in practice; `feel/buzz.ts` already skips where `navigator.vibrate` is missing, under reduced motion, during ads and when hidden): the pull reuses `buzzCharge`; release 25 ms; the last eight pegs 8 ms each, never closer than 70 ms; landing `[30, 40, 80]`; claim 20 ms. Nothing in the fast part of the spin.

## 9. Repeat play

| Spin | What differs |
|---|---|
| 1 (after the Garden) | The long timings, the hand, held breath, drawn from `FIRST_SPIN` (sea, disco, beach), never gold |
| 2 | The short timings from here on |
| 3 on | A gold card may be on the wheel (`GOLD`: one spin in five) |
| Streak | Each world won with no villain win lights one of the hub's three stars, with a chime in the Big Win. Three lit: the wheel arrives gold-rimmed and the result is gold for certain (already in `wheelState.won`). A villain win empties the stars at the next wheel without a sound or a word |
| Lap two | After all 25, unchanged |

Nothing else varies: no re-spin, no second wheel, no bonus round.

## 10. Launches

- **First ever:** the Garden, the teaching hand, no wheel, no flight. `WHEEL_FIRST_INTRO` is being removed elsewhere; this plan assumes it is gone.
- **Returning, world part-played:** resumes it.
- **Returning, last world won (the player left before the next began):** the choice is already saved. Beats E and F only, about 2 s. **No spin at a launch**: a spin answers a win in this session.

## 11. Not gambling: rules for builders

1. Nothing is staked, paid, watched or waited for to spin. One spin a win.
2. Every card is a world to play. No empty or losing card. No coins or items on the wheel.
3. The result is chosen and saved before the wheel shows; the wheel only shows cards that could have been it; a reload cannot change it.
4. The tease only resolves upward. No "so close" in words, sound or picture.
5. No scarcity: no timer that takes the spin away, no daily spin. The two fuse rings only say "this goes on by itself".
6. No rewarded-video or ad button between the killing blow and the next world's first frame.
7. No casino look or words: no reels, chips, sevens, neon; never "jackpot", "lucky", "bet". Fairground paint.
8. A loss never spins and takes nothing shown away.
9. Gold doubles a world's pay; it is a nicer world, not a currency prize.

## 12. Skips, slow phones, accessibility

**Skippable:** every beat, by the press ladder. Not skippable: the first 300 ms of A and the first 400 ms of D.

**Slow phones.**

- Everything is an image baked once; at most five cards in view; one particle pool capped at 60 (24 in light mode).
- **The 3D stage is not drawn while the wheel covers the screen** (`wheelCovers()`).
- **Lite wheel**, when `lightFx()` is on or the world just played averaged under 20 fps: no arc. One card in the middle flips through the ring's eight worlds like postcards, one a tick, with the same pull, ticks, finishes and reveal; no map flight; no confetti; the same wall-clock lengths. One card flipping forward under the pointer, never a column of reels.
- A late picture is never waited for.

**Accessibility.**

- **Flash budget for everyone:** one full-screen flash in the sequence (T = 0), at most 60% white, 120 ms, never three brightness changes in a second. The yellow wash and the white burst seen at a boss's fall in 31d go.
- **`prefers-reduced-motion`:** the flash becomes a 200 ms warm tint; no hit-stop, shake or slow motion; the wheel makes one and a half turns; no confetti; the flight is a cross-fade; no buzz.
- **Sound off:** every beat reads silently (the tick is the pointer's bend, the held breath is the bent pointer, the landing is the swell).
- **No reading:** the only words are names and NEW.
- Nothing depends on colour alone. The knob's touch zone is 160 px; the pull and the claim work anywhere.

## 13. How we will know (existing names only; the count stays 115)

The `wheel` arm has no event names, so a fit test cannot read wheel against no wheel. **Recommendation: the wheel is on for everyone** and builds are compared with each other.

| Signal | Read from | Today | Wanted |
|---|---|---|---|
| Garden winners who start a second world | `place/later/start` against `place/garden/complete` (under the wheel, world two is never the Kitchen; if the table counts events and not plays, read data files) | 73 of about 77 on 30b's linear game | No lower than 90% |
| Winners of world two who go on | later `place/later/start` in data files | about 53% reached a third boss on 30b | Up |
| Leaving between worlds | `leave/between/start`, with the phase running from the killing blow to the next first wave (`2195` left as the win began and was filed under `boss`): a fix of meaning, not a new name | not comparable until fixed | Under 5% of Garden wins |
| Length of the stretch | Gap from the `gameplayStop` at the killing blow to the next `gameplayStart`, in data files | 9.6 s (`c43c`, hurrying) after a 2.6 s fall | Median under 9 s on phones; one stop, one start |
| Is the goal understood? | `garden/boss-1/start` against `garden/wave-1/start`; `still/<phase>/start` in waves; recordings: does anyone still aim at the corner cage | 20% met the Garden's boss on 30b | Up; nobody shooting the cage |
| Do players pull? | Recordings: a finger ring on the knob against a self-pull | n/a | Most who reach it; if nearly all are self-pulls, cut the ready window to 600 ms |
| Later survival | `alive/180`, `alive/300` | | Not lower |

`pick/tap/start`, `pick/auto/start`, `chest/<n>/start` and `chest/<n>/complete` go quiet under this plan. Leave the names in place; `chest/<n>/complete` can be sent from the Big Win's blaster landing so the table still shows it (the same name, the same meaning: the launcher is in her hands in place n). Reusing the others is the coordinator's call.

**Honest limit.** About one play in five beats the Garden's boss, so the wheel is seen by them only. The part of this plan that can reach everyone is section 2: a fight with one goal and no unexplained events.

## 14. Build packages

`P0` goes to `main` first (small; everything imports it). `P1` to `P5` then run at the same time in separate worktrees; no file is owned twice. Every package: `npm run test`, `npm run lint`, `npm run build && npm run budget`; no file over 300 lines (`WinMoment.ts` is at 299, `WheelDeck.ts` at 297: new work goes in new files); any shape on screen is baked; the event-name test still counts 115.

### P0. The contract (first, alone)

New folder `src/scenes/carnival/reward/`:

- `reward.data.ts`: every number in section 3, the guards and caps, `REWARD_V2_ON` (kill switch: false gives today's game exactly, padlocks and all), `?reward=0` for test-link builds, `RUNGS_PER_WORLD = 3`, and the owner's switches of section 16.
- `rewardRules.ts` (pure): the beat a time falls in, the press ladder, charge-to-show, `liteFor(fps, light, reduced)`, the flash budget, `bannerAllowedInPlay(text)`.
- `rewardClock.ts`: the wall clock.
- `rewardSeam.ts`: nullable hooks, so a missing package is a no-op: `bigWin(host, done)`, `bigWinPlayed()`, `worldPrize()` (the launcher the villain holds), `reveal(ctx, done)`, `sound.{landing(n), tickPlan(times), pull(k), release(k), hush(ms), land(nextId, gold), claim()}`, `buzz.{release(), peg(), land(), claim()}`.
- `tests/unit/rewardRules.test.ts`.

Accepts when: totals are 8,200 and 11,300 and under the caps; the press ladder's cases pass; with the switch off nothing behaves differently.

### P1. The Big Win (the killing blow)

Owns: new `reward/bigwin/` (`BigWin.ts`, `bigwinRules.ts`, `BigWinLanes.ts`, `CageCollapse.ts`, `bigwinLayout.ts`, `bigwinArt.ts`); and, behind the switch, `sceneHosts.ts` (the `cheer` hook no longer asks the chest or the cage), `BossDefeat.ts`, `bossDefeatRules.ts`, `CageFinale.ts`, `CageFx.ts`, `finale/` (all four files), `chest/` (all files: the opening, the hold and the musician card do not run; `chestHandover.ts` is how the blaster is bought; `chestFunnel.ts` sends `chest/<n>/complete` at the landing), `payout/Payout.ts`, `payout/CountUp.ts`, `payout/payout.data.ts`, `payout/payoutRules.ts`, `prize/LauncherPrize.ts`, `prize/prizeStage.ts`, `win/winHold.ts`. Tests: `tests/unit/bigwin*.test.ts`.

Accepts when: from the killing blow, the cage has collapsed and the friend is out by 500 ms with no further input, the blaster is in her hands by 1,100, the friend in the pip by 1,650, the gold stamped by 2,000, the wheel handed to at 2,600 (3,000 first), on a wall clock at 60 fps and at a 6x CPU throttle; no cage finale, chest, pick or musician-card hold runs; the blaster is `worldPrize()` (the shop's next when that hook is null); a world pays in total what it paid before (a test over the save); frame sheets at 414x896 and 1280x720 in `reports/`.

### P2. The wheel: arrival, pull, spin

Owns: `wheel/WheelShow.ts`, `wheel/WheelDeck.ts`, `wheel/upliftRules.ts`, `wheel/upliftArt.ts`, `wheel/wheelFrame.ts`, `wheel/wheel.data.ts`, `wheel/wheelArt.ts`, `wheel/wheelWin.ts`, `wheel/wheelMake.ts`, `wheel/wheelArm.ts`, `win/WinMoment.ts`, `win/win.data.ts`, `win/winRules.ts`, `win/beatRules.ts`; new `wheel/spin/` (`SpinPull.ts`, `pullRules.ts`, `finishRules.ts`, `pegTimes.ts`, `PointerGlow.ts`, `StreakStars.ts`, `LiteWheel.ts`). Tests: `tests/unit/winMoment.test.ts`, the wheel frame tests, new `tests/unit/spinRules.test.ts`.

Accepts when: under the switch the win moment starts at the wheel (no freed beat) once `bigWinPlayed()`; the pull works by touch drag, mouse hold, click, Space and by itself; charge changes turns and length and never the winner (1,000 seeds); the three finishes each end exactly on the winner with a non-decreasing angle; the tease is never on gold when the result is plain; `pegTimes` matches the angle to 5 ms; at landing it calls `rewardSeam.reveal` and falls back to today's flight when null; the lite wheel plays when `liteFor` says so; the wheel is on for every player where the win moment is on.

### P3. Reveal, claim, flight, arrival, launches

Owns: new `reward/reveal/` (`RevealCard.ts`, `revealRules.ts`, `revealLayout.ts`, `revealArt.ts`, `ClaimFuse.ts`, `gangPictures.ts`); `wheel/MapFlyover.ts`, `wheel/WheelFlight.ts`, `wheel/FlyPlane.ts`, `wheel/flyRules.ts`, `wheel/flyPanels.ts`, `wheel/WheelBoard.ts`, `wheel/wheelLaunch.ts`, `wheel/WheelLaunchScene.ts`, `wheel/wheelState.ts`, `win/winCurtain.ts`, `win/winPrefetch.ts`, `win/winKeys.ts`, and `coldopen/`. Tests: `tests/unit/revealRules.test.ts`, the wheel state tests.

Accepts when: the reveal shows painting, name, NEW, the villain with the caged friend, and the gang when loaded, and plays complete without the gang or the full backdrop; the fuse claims at 600 ms (1,100 first) and a press claims at once; the flight is 1,600 ms (2,100 first), skipped without panels; the launcher throws on the new world's first frame while the cold open plays; a first-ever launch shows no wheel, flight or overlay (from an empty save); a returning launch with its last world won shows the reveal and claim only; a gold world shows its frame and the x2 badge.

### P4. Sound, buzz, access, speed, measurement

Owns: new `reward/sound/` (`rewardSynth.ts`, `rewardSound.ts`, `tickLadder.ts`), new `reward/access/` (`reduceRules.ts`, `flashGuard.ts`); `win/winSound.ts`, `win/winSynth.ts`, `feel/buzz.ts`, `feel/feel.data.ts`, `feel/feelRules.ts`, `carnivalPlay.ts`, `CarnivalBase.ts` (the finale's `gameplayStop`), the file that sets the leave phase (find the caller of `leaveMark`), the 3D layer's draw gate (the reader of `wheelCovers()` under `src/r3d/`), new `tools/reward-check/` (a headless run that drives a win with the debug hooks and writes frame sheets and a wall-clock table, 60 fps and 6x throttle, upright and sideways). Tests: `tests/unit/tickLadder.test.ts`, `tests/unit/rewardAccess.test.ts`.

Accepts when: the ladder climbs through the fast part, steps down at the end and never plays the home note before the landing (over every world's score); the landing chord is in the next world's key; every sound is silent when muted and during an ad; offline peaks under 0.9; buzz as section 8 and none under reduced motion; one `gameplayStop` and one `gameplayStart` across the sequence in a logged run; the leave phase is `between` from the killing blow to the next first wave; the 3D stage draws nothing under the wheel; the flash guard refuses a second full-screen flash; the tool's table shows the caps met at 6x throttle.

### P5. Clear the decks (the removal)

All behind `REWARD_V2_ON`, so one switch brings every cut thing back.

Owns: `CageController.ts`, `cageRules.ts`, `cageLayout.ts`, `CageHand.ts`, `carnival.data.ts` (the `CAGE` block), `goal/` (all), `goalbar/` (all), `purpose/` (all), `opening/OpeningStory.ts`, `opening/payoffBeats.ts`, `opening/openingRules.ts`, `opening/opening.data.ts`, `pick/` (all), `prize/prizeRules.ts`, `prize/PrizePulse.ts`, `prize/prizeSpot.ts`, `payout/LockCount.ts`, `payout/payoutSeam.ts`, `words/` (all), `CarnivalHud.ts`, `CarnivalBoss.ts`, `SingerHit.ts`, `waves/WaveShow.ts`, `waves/waveRules.ts`, `hidden/Hidden.ts`, `setpiece/PieceFlair.ts`, `setpiece/SetPieceStage.ts`, `surprise/` (the words), `greatgong/GreatGongDirector.ts`, `moments/ChestRunner.ts`, `progress/stickers/` (all), `band/attachBandStrip.ts`, `chain/chainFlair.ts`, the launcher ladder's files under `launchers/` and the shop's next-launcher rule, and the boss and wave health readers that take the launcher held. Tests: new `tests/unit/oneGoal.test.ts`, and the existing cage, prize, pick, goal-bar and opening tests brought into line.

Does: every CUT and MERGE row of section 2 that is not P1's; the bar's end picture (villain's face, caged friend, the blaster from `worldPrize`), filling to full at the last wave's clear and turning into his health; `worldPrize()` (three rungs up, the two between marked owned); health scaled to the launcher held; the banner allow-list and its test; an audit of the nine switches listed as not audited.

Accepts when: in a logged run of the Garden from wave 1 to the killing blow the only big-banner words are `WAVE CLEAR!`, `COUNTER!`, `BLOCKED!` and the villain's name (the test enumerates every `shout` call); no padlock is drawn or popped anywhere; the corner cage does not move, rattle, call or take the aim from the cold open's landing until the killing blow; no launcher, card or chest appears before the killing blow; the band strip is not in play and no tap in play opens a panel; the string `JACKPOT` is gone from `src/`; with the driven pace test, each of the first eight worlds' boss fight lasts within 10% of today's and no wave is slower; after 25 worlds the launchers owned equal today's count; with the switch off, every existing test of the cut features still passes.

**After the merge (coordinator):** one hand-stepped run from an empty save through two wins at 414x896 by touch and 1280x720 by mouse, the sound on once for the owner; then a playtest read for section 13.

## 15. What I recommend not building

- A wheel, flight or overlay at a first-ever launch, or a spin at any launch.
- A choice of worlds, a re-spin, a rewarded-video spin, a daily spin, a second wheel, a bonus round.
- Anything but worlds on the wheel.
- Any replacement for the padlocks: no "keys", "stars to open the cage" or mid-world prize with a new cause. The cage opens because he is beaten.
- A chest of any kind at the end. A claim button that waits.
- New painted art for the wheel (the nine pictures in `sprites/wheel/` are enough; the jet is the one new painting, already asked for).
- A 3D wheel, physics confetti, a voice, per-world reveal animations.
- The 5 by 5 board, or any second progress picture in the sequence.
- New event names, or a dealt arm for any part of this.
- Words: no "You unlocked", "Spin!", "Tap to claim", "Free ...". Names and NEW.

## 16. Decided here, for the owner to overrule

Each is one constant in `reward.data.ts`.

1. **Padlocks are cut**, not explained (`PADLOCKS`). Any cause that could be attached to them is one more thing to learn; the bar already shows progress.
2. **One blaster a world, three rungs up** (`RUNGS_PER_WORLD`). The alternative, a blaster at wave clears with no padlock, keeps the pace of new toys but puts a reward back in the middle of the fight.
3. **No pick anywhere** (`PICK_ON`).
4. **The level bar stays** (`LEVEL_ON`), as the one mid-world reward the player causes. It is the next cut if two bars still confuse.
5. **The wheel for everyone**, not a dealt arm.
6. **A returning launch shows the reveal, not a spin.**
7. **The ready window spins by itself** after 1.2 s (2.2 s first).

## 17. Not checked

- No timing was measured; today's lengths are sums of constants and three recordings' stop and start times.
- The inventory in section 2 is from reading callers, not from play; nine switched-on features were not read.
- What the ladder's difficulty readers assume about the launcher held mid-world (the reason for P5's pace test), and how the Finale's last three launchers are handed over.
- Whether the next world's gang pictures are loaded by the reveal, and their keys.
- Whether Poki's Game Events table counts plays or events; which file sets the leave phase; where the 3D stage decides to draw.
- The hub's stars against the existing near-miss and gold rules in `wheelState.ts` (read in outline).
- Poki's written position on prize wheels. Section 11 is the conservative reading.

## Appendix: the nine switches section 2 left unread (read for P5, 2026-12-31)

Read in the code, not watched in play. The rule applied: in the fight, nothing gives a prize the player did not cause, nothing is a chest, and nothing counts toward a second goal. Each cut is behind `REWARD_V2_ON`, so `?reward2=0` brings it back.

| Switch | What it does | Verdict | Why |
|---|---|---|---|
| `TIME_MILESTONES_ON` (`pulse/`) | At 30, 60, 90, 120 and 180 s of play it gives a prize (coin shower, surge, present, blast, golden creature); its medal is already off with the lean HUD | **CUT** (`pulse/pulseSwitch.ts`) | A prize for the clock: the player did nothing to cause it, which is the owner's complaint about "random" rewards |
| `MYSTERY_GIFTS_ON` (`pulse/`) | Every 40 to 55 s of open play a treasure chest drifts across; popped, it gives coins, a surge, a friend, a blast, a heart or confetti | **CUT** (`pulse/pulseSwitch.ts`) | A chest before the killing blow, with contents nobody can predict |
| `COUNTDOWN_ON` (`surprise/`) | An icon in a filling ring 4.5 s before a conga or a rainbow | **CUT** (`SurpriseDirector.ts`) | A second thing filling up beside the bar; it was already off with the lean HUD |
| `CONGA_ON` (`surprise/`) | A line of six to eight creatures; splash the crowned leader and the line goes up | **KEEP** | Creatures to splash, no word, coins only, open play only (never with a villain) |
| `RAINBOW_ON` (`surprise/`) | Big creatures drift down for 8 s, each worth two pops | **KEEP** | The same: something to splash, no word, open play only |
| `ENCORE_ON` (`encore/`) | 35 pops fill rings round the band strip's faces, then the friends fire a volley | **CUT** (`attachEncore.ts`) | Its meter is drawn on the band strip, which row 10 takes out of play; without it the volley has no visible cause, and it could fire in the villain's fight. The musicians' own cues stay |
| `SPECTACLE_ON` (`spectacle/`) | Numbers only: how many creatures the Garden throws, how big and how fast | **KEEP** | No message and no reward |
| `CROWD_ON` (`waves/crowd.data.ts`) | Numbers only: how full the stage may be, and the creatures kept clear of the HUD | **KEEP** | It is what stops clutter |
| `GARDEN_MOMENTS` (`moments/`) | The first pop, the chain callouts, the rainbow splash, the padlock's leap, the chest runner, the villain's landing, the finale's fireworks | **KEEP**, less two | The padlock's leap goes with the padlocks. The chest runner goes (a chest in play; its JACKPOT! word is gone from the source whatever the switch says). The callouts stay as small words at the hit, at most their plain size |

**A cost to watch.** With the padlocks and all but one set piece gone, the driven model of the Garden's first lap has no set piece, padlock or villain for up to about 74 s (it was at most 36 s; a new wave still comes at least every 36 s). The conga, the rainbow, the rainbow splash and the level bar are not in that model. If players leave in the Garden's middle, this is the first place to look.
