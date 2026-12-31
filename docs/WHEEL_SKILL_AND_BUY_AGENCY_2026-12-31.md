# The wheel's skill and the blaster's purchase: two decisions (2026-12-31)

Design only. No source was changed and nothing was run. It builds on `docs/WIN_AND_WHEEL_PLAN_2026-12-31.md` (the Big Win, the earned spin, the reveal and claim, all built) and on the purchase another helper is building now in the `spendblaster` worktree (read there uncommitted: `reward/bigwin/BuyButton.ts`, `SpendLane.ts`, `spendRules.ts`, `shop/prizePrice.ts`; its numbers may move before it merges). Every constant below is a first value to try, not a measurement.

## 0. The answer in nine lines

1. **Should the player spin the wheel? Yes.** With the game's own pull, and with the game's own power gauge on screen so they see how hard they spun it.
2. **Where it lands stays chosen and saved before the wheel shows.** No flicked-physics wheel, no stop-the-pointer meter, no choice of worlds.
3. **The gauge must not lie.** If a full gauge changed nothing, the first child to notice would stop pulling. So power pays something real that is not the destination: a **POWER SPIN** throws coins off the pegs, up to 10% of the next blaster's price at MAX. Same pull, same coins: no chance in it.
4. **The fight is where skill is tested; the wheel is where it is paid.** The hub's three stars (clean wins, gold for certain at three) stay as built and are lit inside the Big Win so the player sees the cause.
5. **The blaster is bought with one press that presses itself.** Never an automatic purchase with nothing to press, and never a button that waits.
6. **The selling is done during the fight, not after it.** The blaster hangs at the bar's end all world with its price tag, and the tag ticks the moment the purse can pay. At the win the pitch is one beat, about a second.
7. **Order: win, count-up, BUY, spin, reveal, flight.** Money is spent while it is still pouring; the wheel stays the only suspense.
8. **Two deliberate presses in the whole sequence: BUY and the pull.** Both happen by themselves. The claim stops being a press.
9. **Nothing here is paid for, staked, or able to lose.** A weak pull, a missed BUY and an idle player all end in the same new world with a blaster no worse than today's.

## 1. (A) Should the player spin the wheel, and should it be skill?

**Yes, the player spins it.** Three reasons. It is the only moment in the reward sequence where the player does something with their hands, and the sequence's losses have always been at moments with nothing to do. It is the game's own verb (pull back, let go), so there is nothing to learn. And a wheel that spins by itself is a cutscene; a wheel you threw is yours, whatever it lands on.

**No, the pull does not decide the world.** The owner's phrase is right: "even if we fake where they actually end up". But it is only honest if the power the child is shown does something they can count. Today it does not: charge sets turns, length and sparks (`CHARGE` in `reward.data.ts`, `planSpin` in `wheel/spin/pullRules.ts`) and nothing the player keeps.

| Option | For | Against | Verdict |
|---|---|---|---|
| **Status quo**: fair random, cosmetic pull | Safe, built, fits the time | The gesture is empty the second time; adding a gauge to it would make the emptiness louder | Keep the fairness, drop the emptiness |
| **Stop-the-pointer or timed-release meter** that wins a bonus | A real timing skill | A sweeping meter needs about a second to read and the ready window is 850 ms (1,600 first). A four-year-old misses it and is shown a miss at the game's happiest moment. It is a second gesture, not the sling. It is also the skill-stop of arcade redemption machines, the look section 11 of the plan rules out | **No** |
| **Choose between two or three worlds** | Pure agency, no chance | It replaces the wheel's suspense with a menu. The launcher pick was this and was cut on 25 December: up to 8 s in slow motion, children tapped through it | **No** |
| **Flicked wheel, physics decides** | Feels most "mine" | The result cannot be saved first, so a reload re-rolls it; phones at 2 to 12 fps and a mouse get different wheels; a small thumb's flick barely turns it; gold becomes farmable, so gold would have to go; the upward-only tease is impossible | **No** |
| **Power spin with the gauge**: pull strength is shown on the power gauge and pays a fixed, visible bonus; destination unchanged | The game's own gesture and its own meter, one thumb, no precision, no miss state, no extra time unless the player chooses to hold | Effort more than timing; a small economy change | **Build** |

**Why this is the right kind of skill.** The model is the flagpole at the end of a Mario level: touching it higher pays more, nobody is stopped from finishing, the stage is already won. Optional, graded, and it can only add.

**Where real skill comes from.** A boss fight is 30 to 90 seconds of aiming; the wheel is under four. So the fight loads the wheel: a clean win lights a hub star, three make the next world gold for certain (`GOLD.streakForGold` in `wheel.data.ts`, as built). The one change: the star flies from the villain's burst to the hub inside the Big Win, so the wheel arrives showing what the player's play did to it.

### 1.1 The power gauge on the wheel screen

The existing gauge (`powermeter/PowerGauge.ts`, `gauge.data.ts`, `gaugeRules.ts`): eight chunky segments, green to red, a bolt disc at the end that swells and shakes, and MAX with a flash, a pulse and eight sparks.

- **Where it sits.** Exactly where it sits in play: beside the knob at the bottom, which stands where the launcher's pouch stands (`gaugeX`, `gaugeY`, the same offsets: 230 px from the middle upright, 310 sideways). The child's eye already goes there when pulling. It fades in with the knob as the wheel arrives and fades out at release plus 300 ms, so it is never on screen during the reveal.
- **What fills it.** The pull's own charge, `drawnK` (finger: how far down; mouse or Space: how long held, full at 600 ms). Lit segments are `litSegments(charge)`, colours as in play. Nothing new to learn: it is the same bar answering the same gesture.
- **A new small class, not the play one.** `PowerGauge` is wired to the sling, the depth-fire and the super bomb. Build `wheel/spin/WheelGauge.ts` from the same baked pictures (`bakeGauge`) and the same pure rules, so the two cannot drift apart in look but the wheel carries none of the fight's wiring.

**What the fill means, segment by segment** (the charge already drives the first three columns; only the last is new):

| Lit | Charge | Turns | Spin | Ticks | Peg coins |
|---|---|---|---|---|---|
| 1 to 5 (green, yellow) | up to 0.6 | 3 | 1,500 to 1,650 ms | soft | 0 |
| 6 (orange) | about 0.7 | 3.5 | about 1,800 ms | louder | 3 |
| 7 (orange-red) | about 0.85 | 4 | about 2,000 ms | louder, faster at the start | 6 |
| 8, **MAX** | 0.985 and over (`GAUGE.maxAt`) | 5 | 2,200 ms | loudest, sparks off the pegs, the "ooh" | 12 |

- A tap, a click and the wheel's own pull are 0.6: five segments flick on and off, an ordinary spin, no coins, no sad sound.
- **MAX is the moment.** The gauge's own MAX flash and spark ring play at the knob, the bolt disc leaps from the gauge to the wheel's hub as the wheel whips, and the pegs throw coins through the fast part of the spin, one a peg, to the coin counter. No "MAX" word is needed beyond the one the gauge already draws; no number on the wheel.

### 1.2 What MAX gives: a small real bonus, not only a show

Cosmetic only would be a lie about skill the first time a child compares two spins. A bonus that changed the world would be a lie about fairness. So:

- **What is paid.** A share of the next blaster's price (`goalPrice` of the blaster after the one just bought) into the purse: 10% at MAX, a quarter of that at six segments, half at seven. Banked the instant the pull is let go, so leaving mid-spin loses nothing.
- **Why coins and not a streak star.** The stars are the fight's ("won without a villain win"); a star for a pull would let a full pull buy a gold world, which is the pull changing the destination by the back door. Coins toward the next blaster are small, countable and visible on the price tag (section 2).
- **Why it stays small.** A full pull is easy for anyone over five. It should be a thing worth doing every time, not the main income; a prize is capped at 80% of a middling world's pay, so MAX is worth about 8% of a world.

### 1.3 Keeping it honest and not gambling-like

1. The destination is saved before the wheel shows and no input can change it (as built). The gauge never points at, lights or names a card.
2. The bonus is fixed by the pull alone: the same segments always throw the same coins. No "bonus chance", no multiplier roll.
3. Nothing is staked. A weak pull costs nothing and is never called weak: no grey state, no word, no sound.
4. Power never appears to cause the landing. The held-breath and rock-back finishes are chosen by the spin's number, not the charge, so a child cannot read "I pulled hard, so I got gold".
5. One pull a win. No re-spin, no second pull, no ad for either.
6. One amendment to the plan's rule 2 ("no coins on the wheel"): no currency as a *result* of the wheel. Peg coins are not a result.

### 1.4 How it sits on P2's earned spin

Nothing built is thrown away. The knob, the band, the wind-back (`windOf`), the ratchet clicks, tap = 0.6, the self-pull at the end of the ready window and `overMs` all stay. Added: the gauge reads the same `drawnK` the knob reads; `planSpin` is untouched; a new pure `powerRules.ts` turns the charge into segments and coins; `PegCoins.ts` throws them on `pegTimes`' schedule.

- **First-ever win.** The hand shows the pull. If the child does nothing, the wheel pulls itself **all the way to MAX with the full bonus**, once, the gauge filling as the knob draws down. The first spin a player ever sees is the best one and it teaches what the gauge is for. From the second win a self-pull is 0.6 and pays nothing.
- **Lite wheel**: the gauge and six coins; no spark ring.
- **Reduced motion**: the gauge fills, no shake, no flash; the coins are a count-up on the purse.

Time: an untouched later win is unchanged (850 + 1,650 ms). A deliberate MAX costs the player their own 600 ms and a 2,200 ms spin; with the reveal that is 3.7 s from wheel-up to flight, inside 4 s.

## 2. (B) Should the player buy the blaster?

Yes, and the evidence is the game's own. Across the first twenty-one Poki recordings four players had the coins on screen and none pressed a BUY that waited; the blaster only began to be seen when it was handed over automatically. But the owner is right that a hand-over is not a purchase: "you've got a load of money and then suddenly you can afford the blaster and then you spend the money". And every waiting button in this project's history has been a place players left.

| Option | Verdict |
|---|---|
| **Auto-buy, nothing to press** | No. The coins drain but nobody decided anything; it reads as the game taking money |
| **A BUY that waits for the press** | No. This is the pause that loses players, and a four-year-old who does not press never gets a blaster |
| **A pitch scene** (hero shot, stat rows, comparison, then BUY) | No. That is the old product film; the owner called it slow and boring and it was cut to two seconds |
| **One-press BUY with a fuse, and the pitch made earlier** | **Build.** What the other helper is building is the right core; below is what to add and what to hold it to |

### The moment to sell is the whole world

By the killing blow the child should already want it and know the price. Three things do that, all before the win:

1. **The tag.** The blaster at the bar's end (`goalbar/BarEnd.ts`) wears a price tag: coin and number. Nothing else.
2. **"You can afford it" without a word.** The moment the purse reaches the price, mid-fight, the tag flips gold with a tick, the blaster bounces once and a chime plays. Once a world. After that the fight means: beat him and it is mine.
3. **He taunts with it.** During his entrance the villain waves the blaster once (0.4 s, no word). It is his; the player is about to buy it out of his gold.

### The purchase beat (inside the Big Win, about 1.3 s untouched)

| Step | Length | What |
|---|---|---|
| Count-up ends | | The gold stamps; the purse is as full as it will be |
| Pitch | 350 ms | The blaster swells to the middle over rays. Two things on it: **its price tag**, and **one number**, the POWER bolt counting from the held blaster's figure up to its own. No name plate until it is bought, no rows |
| BUY | up to 900 ms (1,400 first) | One gold button, coin and price, swelling, with a fuse ring running round it. A press anywhere in the lower two thirds of the screen is a press on it, after a 300 ms guard. At the fuse's end it presses itself, visibly: the button goes down |
| Spend | 500 ms | A 140 ms hit-stop on the press, the price counts down out of the purse as coins pour into the blaster (the helper's `SpendLane`), the tag tears off, NEW and its name, and it fires one shot as it lands in her hands |

- **A press and a self-press buy the same thing at the same price.** The press's only prize is that it happens at once and the button thumps under the finger (a buzz where there is one). Never a discount for pressing, never a penalty for not.
- **Gold, not green**: green is the way on, in this game. No clapperboard, no ad anywhere in the sequence.
- **First win is always affordable** (`priceAt(..., first)` already charges no more than the bank). Extend the guarantee to the second win too.
- **Short of the price on a later win**: no pause and no sad sound. The blaster shows with its tag, the purse's coins fly to it and fill a ring on the tag part-way (400 ms), it goes back to the bar's end and the wheel comes. It is bought at the next win, or at the first wave clear after the purse reaches the price in the next world. The power spin's coins and a gold world are the ways to close the gap, which gives both a reason.
- **The purse never reads zero after a purchase.** Leave a few coins behind (the helper's cap of 80% of a middling world's pay does this for most players); an empty purse after the best moment feels like being robbed.

## 3. The order, and what each press is

`win -> count-up -> BUY -> wheel -> pull -> spin -> reveal -> flight`

- **Buy before spin**, because the money is hot: the pile has just counted up, the price is on screen, the drain answers it. Then the wheel is the only question left open ("spend the anticipation once"). It also means the MAX pull's coins land in a purse that has just been emptied, on a tag for the *next* blaster: the wheel starts the next saving.
- **Not buy after the reveal**: that would put a purchase between the player and the world they were just shown.

| # | Press | By itself after | What a stray tap does |
|---|---|---|---|
| 1 | **BUY** | 900 ms (1,400 first) | Before the button: hurries the count-up. In the 300 ms guard: nothing |
| 2 | **The pull** | 850 ms (1,600 first) | A tap is a spin at 0.6, no coins. During the spin, after 400 ms: lands it |
| | The claim | **no longer a press** | The reveal holds 600 ms (900 first) and flies. A press hurries it, as a press hurries any beat |

A child who hammers the screen buys and spins in about 3.5 s and loses nothing but the peg coins. A child who never touches it gets the blaster, the spin and the world; the claim's hold is 200 ms shorter (300 first), which pays back part of what the purchase added.

## 4. What the big games do (read 2026-12-31; fan wikis and guides for most, so figures may be dated)

| Game | What it does | Taken | Refused |
|---|---|---|---|
| **Crossy Road** | Coins come only from play; when 100 are saved, one prompt at the end of a run offers the prize machine, one button | The affordability prompt at a natural stop, one button | The prize is a random character with duplicates; ours is a known blaster at a known price |
| **Subway Surfers** | Characters bought outright with earned coins at a shown price; mystery boxes earned in play; a watch-to-double offer after a box | Known price, earned coins, the thing shown before it is bought | The ad-doubling offer at the reward; the jackpot box |
| **Candy Crush** | One free booster-wheel spin a day; a further spin costs gold bars | A free spin that always pays something | A paid re-spin; a daily timer; a jackpot wedge |
| **Stumble Guys** | A free daily spin, more by watching ads, and paid wheels for skins | Nothing | Ad spins and currency wheels |
| **Angry Birds 2** | Tower of Fortune: climb for prizes, a pig card takes them, gems or an ad to carry on | Nothing | Loss, then pay to undo it: the exact pattern to stay away from |
| **Coin Master** | A slot machine is the core loop; spins sold; a US class action and a German regulator's attention; Apple's rating raised to 17+ according to a German parents' guide | Nothing | All of it |
| **Super Mario** (flagpole) | Higher touch, more points; never blocks the finish | The power spin's shape: optional, graded, additive | |

PEGI's definition of paid random items names prize wheels where the player pays without knowing the result, and from June 2026 such games default to PEGI 16. This wheel is never paid for, with money, coins, an ad or time, which keeps it outside that definition; it must stay so. Not found: any published position from Poki on prize wheels.

## 5. RECOMMENDATION

**Build**

1. The player's spin with the power gauge on the wheel screen, and the MAX bonus (section 1).
2. The price tag and the affordable tick on the bar's end, and the one-beat pitch with a fused BUY (section 2), on top of the `spendblaster` work.
3. The claim as a hold, not a press.
4. The hub star flying in during the Big Win.

**Do not build**: a physics wheel; a stop-the-pointer or timing meter; a choice of worlds; a gauge that changes nothing; a streak star or a gold world for a pull; a re-spin, a second pull or an ad for either; a "perfect release" tier (try it only if recordings show children holding at MAX and waiting for something); any stat on the pitch beyond POWER; any word on the BUY beyond the price; a discount for pressing; a BUY that waits; a purchase after the reveal.

**Constants to try**

| Name | Value | Where |
|---|---|---|
| `POWER_SPIN.coinsBySegment` | 0 up to five lit, then 3, 6, 12 (lite wheel: 0, 2, 3, 6) | `wheel/spin/spin.data.ts` |
| `POWER_SPIN.share` | 0.10 of the next blaster's price at MAX (try 0.15 if nobody notices the purse move), split by the coins above | same |
| `POWER_SPIN.maxAt` | `GAUGE.maxAt` (0.985), read, not copied | same |
| `POWER_SPIN.firstSelfCharge` | 1.0, first win only | same |
| `WHEEL_GAUGE.fadeInMs` / `fadeOutAfterReleaseMs` | 200 / 300 | same |
| `WHEEL_GAUGE.boltToHubMs` | 220 | same |
| `BUY.pitchMs` | 350 | `reward/bigwin/` (the helper's data) |
| `BUY.fuseMs` | later 900, first 1,400 (the helper has about 1,200: start there if it is already built, then try 900) | same |
| `BUY.guardMs` | 300 | same |
| `BUY.spendMs` / `BUY.hitStopMs` | 500 / 140 | same |
| `BUY.pressZone` | lower 0.66 of the screen | same |
| `BUY.sureWins` | 2 (wins that can never fall short) | `shop/prizePrice.ts` |
| `BUY.shortMs` | 400 | `reward/bigwin/` |
| `TAG.tickOncePerWorld` | true | `goalbar/barEnd.data.ts` |
| `fuseMs` (the claim's hold) | later 600, first 900 (800 and 1,200 today) | `reward/reward.data.ts` |

**How we will know** (recordings, as the owner asks; no new event names): how many players reach six segments or more on their second spin against their first (do they learn the gauge); how many BUYs are pressed against self-pressed (nearly all self-pressed on later wins: shorten the fuse to 600 ms); nobody leaving between the count-up and the wheel. `pick/tap/start` and `pick/auto/start` are quiet since the pick was cut and could carry BUY pressed and self-pressed if the coordinator agrees.

## 6. Build packages

W1 can start now (it touches nothing `spendblaster` is editing). W2 to W4 wait for `spendblaster` to merge (it is editing `reward.data.ts`, `bigwin/`, `goalbar/BarEnd.ts`, `purse/ShopPurse.ts`). No file is owned twice. Each: tests, lint, build and budget; no file over 300 lines; shapes baked.

**W1. The gauge and the power spin.** Owns `wheel/spin/spin.data.ts`, `wheel/spin/pullRules.ts`, `wheel/spin/SpinPull.ts`, `wheel/spin/SpinRun.ts`, `wheel/spin/EarnedSpin.ts`, `wheel/spin/LiteWheel.ts`; new `wheel/spin/WheelGauge.ts` (drawn from `powermeter/gaugeArt.ts` and `gaugeRules.ts`, which it reads and does not change), `wheel/spin/powerRules.ts` (pure: charge to segments, segments to coins and share), `wheel/spin/PegCoins.ts`; `tests/unit/powerSpin.test.ts`. Calls, does not own, `shop/bank.ts` and `goalPrice`. Accepts when: the gauge shows the same lit segments for the same charge as the play gauge does; the bonus is 0 at five segments and below and full at MAX, the same for the same charge over 1,000 seeds, and the winner is identical at every charge; the finish chosen does not depend on the charge; it is banked at release; the first win's self-pull reaches MAX and pays in full and later ones pay nothing; an untouched later win is no longer than before; frame sheets at 414x896 and 1280x720 show the gauge clear of the knob, the wheel and the screen's edges.

**W2. The pitch and the fused BUY.** Owns `reward/bigwin/BuyButton.ts`, `SpendLane.ts`, `spendRules.ts`, `prizeLanes.ts`, `bigwinLayout.ts`; new `reward/bigwin/BuyPitch.ts`, `pitchRules.ts`, `ShortFall.ts`; `shop/prizePrice.ts` (`sureWins`); `tests/unit/buyPitch.test.ts`, `prizePrice.test.ts`. Accepts when: untouched, the blaster is bought and in her hands within 1,750 ms of the gold's stamp on a later win (2,250 first) at 60 fps and at a 6x throttle; a press in the guard does nothing and after it buys at once; a press and a self-press write the same save; the first two wins cannot fall short from any save; a shortfall adds at most 400 ms and shows no word.

**W3. The sell in the fight.** Owns `goalbar/BarEnd.ts`, `goalbar/barEnd.data.ts`, `purse/ShopPurse.ts`; new `goalbar/PriceTag.ts`, `goalbar/tagRules.ts`; the villain's entrance wave in `CarnivalBoss.ts`; the hub star's flight in `wheel/spin/StreakStars.ts` and `reward/bigwin/BigWinLanes.ts`; `tests/unit/priceTag.test.ts`. Accepts when: the tag shows the price `goalPrice` gives; it flips once a world at the frame the purse reaches it, never during the villain's entrance or a banner; a blaster left unbought is bought at the first wave clear after the purse reaches its price.

**W4. The claim is a hold; the press ladder.** Owns `reward/reward.data.ts`, `reward/rewardRules.ts` (`pressAct`, the totals), `reward/reveal/ClaimFuse.ts`, `reward/reveal/revealRules.ts`; `tests/unit/rewardRules.test.ts`, `revealRules.test.ts`. Accepts when: the untouched totals are under `TOTAL_CAP_MS` with the purchase in; the ladder has exactly two beats where a press starts something (BUY, pull) and everywhere else only hurries; a tap held from the killing blow to the new world buys once and spins once.

**After the merge (coordinator):** one hand-stepped run from an empty save through three wins by touch and by mouse, including one win made short of the price on purpose and one MAX pull.

## 7. Not checked

- The `spendblaster` work was read uncommitted; its beat lengths and what it does when the purse is short are assumptions here.
- `PowerGauge.ts` was read in outline: that its baked pictures can be drawn by a second class without the sling's wiring, and that `litSegments(0.6)` is five, are both to be confirmed by W1.
- Whether the gauge at its play offsets clears the wheel's arc on the shortest upright screens.
- Whether `goalPrice` of the blaster after next is cheap to read at the pull, and what 10% of it is against a world's pay in the late ladder.
- That twelve coins and the fast part's pegs line up at every charge (`pegTimes.ts` decides).
- The research is from fan wikis, support pages and news reports, not from playing the games today; Stumble Guys' and Candy Crush's figures were not confirmed at source.
- Nothing here has been seen, heard or played.

Sources: [Crossy Road coins and the prize machine](https://breezewiki.discard.no/crossyroad/wiki/Coins), [Pocket Gamer on Disney Crossy Road's box design](https://www.pocketgamer.com/disney-crossy-road/designing-the-perfect-lootbox-with-a-little-help-from-disney-crossy-road/), [Subway Surfers mystery boxes](https://theriagames.com/guide/subway-surfers-mystery-box/), [Candy Crush boosters (King community)](https://community.king.com/en/candy-crush-saga/kb/articles/394-what-are-boosters-learn-all-about-them-here), [Lucky spin features (MAF)](https://maf.ad/en/blog/lucky-spin-feature/), [Angry Birds 2 Tower of Fortune (Rovio support)](https://roviosupport.helpshift.com/hc/en/10-angry-birds-2/faq/1429-tower-of-fortune), [Coin Master (Wikipedia)](https://en.wikipedia.com/wiki/Coin_Master), [Coin Master class action report](https://topclassactions.com/lawsuit-settlements/lawsuit-news/class-action-says-kid-friendly-coin-master-game-involves-illegal-gambling), [Elternguide on Coin Master](https://www.elternguide.online/en/popular-game-apps-coin-master/), [PEGI on paid random items](https://pegi.info/bg/node/67), [Ask About Games: loot boxes and paid random items](https://askaboutgames.com/news/loot-boxes-and-paid-random-items), [Mario's Goal Pole](https://mariowiki.com/Goal_Pole).
