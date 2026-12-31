# The reward loop — coins, the groove and the jackpot

**Written:** 2026-11-26 · **Updated:** 2026-11-27 (end of day) · **Status:** built (`dc38f8c`, gun levels `4b4cd4e`; jeopardy, the Big Finish and the results rebuild `cd20e22`; visitors from gig 1 `dd6b821`; eighteen guns `1e5da49`; star targets that follow the expected gun and the bot that plays visitors `b16d1d6`; six Mythic guns, granny talents and star-milestone grannies `be88590`; the Pirate Ship `fe598f1`). **Confirmed by the owner:** he and his seven-year-old son played builds from earlier on 2026-11-27; the son reached gun 17 in about two hours and, in the owner's words, "has enjoyed every minute because he's able to get new guns quite frequently, so I wouldn't want to slow that down", so the gun pace stays. **Not confirmed:** nothing from `fe598f1` onward (the Pirate Ship and its star targets, the six Mythic guns, granny talents, Nana Joy) has been played or heard by him, and the rest of the 2026-11-27 batch is recorded only as checked in the browser by Claude with the sound off. **Balance:** bot-measured, not human-tested. The five original venues were measured on 2026-11-27 before free aim, the aim clamp and granny talents existed (the starting granny's "Steady hands" makes every gig slightly easier); the Pirate Ship was measured once. **The bot under-estimates a real child's income** (see "What the bot measured" below). Supersedes the star rule in
`ENGAGEMENT_DESIGN.md` §3 and the earning table in §4 where they conflict.

## Why

David played the 2026-11-26 build and said:

- "It's not really clear what benefit you're getting when you spin each of the
  instruments… it's missing that feel-good, big number that accumulates
  through the play."
- "At the end it says full band, three stars, but you get that every time. So
  why is that even a rewarding thing to celebrate?"
- "You want to finish with a huge amount of points and then immediately know:
  what do I do now? What can I afford? How far am I away?"
- "I'm unclear where the jeopardy is… how do you play it badly? What's the
  difference between a really good run and a less good run?"

After his play-test of 2026-11-27 he asked again: "where's the jeopardy… can you
lose?" and "the end just suddenly finishes". That produced the thieves, the
blockers, the higher star targets and the Big Finish below.

## The loop in four sentences

1. **Every instrument that is spinning throws coins**, and throws more the
   faster it spins.
2. **Keeping the band going builds the groove**, a multiplier from ×1 to ×5
   on every coin.
3. **If an instrument drops out of full speed, the groove drops a level.**
   That is the jeopardy: chase new instruments and neglect the old ones and
   the multiplier never builds.
4. **Stars are earned by the coin total**, so three stars takes a good run,
   and the number at the end is the score. **Under one star the gig is not
   passed** ("Almost!" and TRY AGAIN); the pass mark is the first star target,
   0.8 of par (below).
5. **Visitors put the coins and the groove at risk** (2026-11-27): a thief
   steals from the total, a blocker silences instruments and takes the groove
   with them unless it is washed away.
6. **The Big Finish** pays each instrument still playing at the whistle.

## Rules

| Thing                       | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pay tick                    | Every 500 ms from the first squirt to the final whistle                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Pay per instrument per tick | Slow 1 · medium 2 · full speed 4                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Groove                      | Level 1–5. A ring fills toward the next level at `(instruments at full ÷ band) ÷ 3 s`, so the full band earns a level every three seconds and half the band every six                                                                                                                                                                                                                                                                                                                      |
| Drop-out                    | An instrument falling out of full speed costs one groove level in a band of up to four, and proportionally less in a bigger one (a quarter of a level in a sixteen-piece). Never below ×1                                                                                                                                                                                                                                                                                                  |
| Jackpot (Splash Frenzy)     | The whole band at full at once: groove gains a level at once and every coin is doubled for the Frenzy window                                                                                                                                                                                                                                                                                                                                                                               |
| Power-up                    | Double Stars doubles coins for its window, as before                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Coins per tick              | `sum of instrument pay × groove × 2 if jackpot × 2 if Double Stars`                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Stars                       | Locked in as the gig's coin total passes each of three targets (`starTargets` in `gigs.data.ts`). No star = gig not passed                                                                                                                                                                                                                                                                                                                                                                 |
| Star targets                | Coin totals for one, two and three stars (`starTargets` in `gigs.data.ts`; the formula is under "Star targets" below), shown on the goal card before the gig. One star is the pass mark. They follow the coin boost of the gun a first pass is expected to hold at that gig, so buying the next gun early makes a gig easier and arriving late makes it harder                                                                                                                             |
| Thief (a sitter)            | Lands on one instrument, silences it, and every 500 ms steals the larger of 5 and 0.6% of the gig's third star target from the total. Washed off with water (about 13 landed hits from the starter gun, fewer from better guns, never under 4) it gives the coins back; left alone it leaves after about 6 s with them (`THIEF`, `SITTER_HITS` in `visitorTuning.data.ts`)                                                                                                                 |
| Blocker                     | Parks over two or three neighbouring instruments (never more than half of a small band), silences and freezes them, and absorbs the water; 28 landed hits plus 2 per gig index to shift it, or it leaves after 7 s. A covered instrument that was at full speed counts as dropping out 1.5 s after it parks, each further one 0.35 s later, so it costs groove (`BLOCKER`)                                                                                                                 |
| Treat                       | Flies across; popping it pays 8% of the third star target (minimum 2); a shooed visitor pays 2%, a balloon 1% (`VISIT_PAY`)                                                                                                                                                                                                                                                                                                                                                                |
| Big Finish                  | At the whistle each instrument still playing takes a bow from left to right and pays `pay for its state x 6 x groove x the gun's coin boost` (`BOW_BONUS_TICKS`), doubled if the whole band is at full speed (`FULL_BAND_BONUS_FACTOR`). The bonus goes into the total before it is banked, so it can tip the gig over a star. The whole cascade fits 1.4 s (a bow every 120 ms, tightening to 60 ms for a big band); a tap or Space after the first second skips it (`bigFinishRules.ts`) |
| Best                        | The best coin total per gig is kept; beating it is called out                                                                                                                                                                                                                                                                                                                                                                                                                              |

Removed: coins for a spinner climbing a tier, coins per star, per-second tips,
the hit-streak combo and its multiplier, and stars for the share of the band
at full speed.

## What the player sees

- **During the gig:** coins fly from each paying instrument to one large
  counter at the top; a bar under it shows the three star targets; a badge
  shows the groove (×3) with its ring. An instrument about to drop out
  flashes a warning ring; when one drops the badge cracks down a level.
- **At the whistle (2026-11-27):** the Big Finish. Each instrument still
  playing takes a bow and pays its bonus (doubled, with a gold burst, for a full
  band), then the stars earned land large on the wall. In the last ten seconds
  the score bar says "N to go!" for the next star. A thief on the wall shows the
  stolen coins over its head, and a groove drop is shown at the badge.
- **At the end:** one results layout. The coin total counts up large, stars
  land, "NEW BEST" if it is one; a gig under one star says "Almost!" with how
  many coins the first star still needed, and TRY AGAIN is the one green
  button. Then one slot answers "what now?": a NEW WORLD card with GO THERE
  when these stars opened a venue, otherwise the next gun **not yet
  owned** (never an upgrade, and since 2026-11-27 never a granny: grannies join at star milestones and cost no coins) with a bar (1,120 / 2,000), or a BUY button if it
  can be afforded; buying a gun plays a full-screen reveal (Coins, Power and
  Water counting up, USE IT or Later). The path below shows the venue's eight
  gigs, and the next venue is a button (GO! or "N more stars"). **There is no
  "Double coins" and no rewarded option on this screen** (removed 2026-11-27).
- **On Home:** the same "saving for" bar.

## Why play the next gig

- **Each gig adds a musician**, so the band is bigger, the music fuller and
  the coins faster. The results screen says who joins next.
- **A path is always on screen at the end:** this venue's eight gigs as dots
  with their stars, where the player is on it, and the next venue at the end
  of the row with the stars it still needs.
- **Guns are the upgrade.** A better gun fills instruments faster and
  multiplies every coin (`coinBoost` on `GunDef`, the "Coins" column below).
  The shop and the results screen say so in those words: "Coins ×1.5". Star
  targets rise from venue to venue to match, so a better gun is how earlier
  gigs get their third star.
- **Upgrade levels.** Every owned gun goes up to level 5 **in the Shop only**
  (the results screen and Home never offer an upgrade; the gun card shows the
  price and "before → after" for the next level): each level adds 15% of the
  gun's base coin boost and 8% fill power (and 8% of the POWER number), and
  costs `max(1,500, 30% of the gun's price)`, rounded to 100 and doubling per
  level (`src/entities/gun/gunLevels.ts`).

### The twenty-four guns (`src/entities/gun/gun.data.ts`)

Twenty-four guns, in five rarities (common, rare, epic, legendary, mythic), each with a POWER rating (a display number that grows with the ladder; fill power and coin boost are what the game uses). The owner painted the first eighteen across 2026-11-27 (the six starters were repainted the same afternoon as `sheet-3-guns`) and the six Mythic guns on `sheet-4-guns` (cut by `npm run guns`; one picture each, turned in code to face the aim). They are super-soaker power fantasies that get "bigger and more powerful", **not** music-themed (he rejected music-themed guns), and each fires its own projectile (`src/entities/waterParticle/projectiles/`; how each shoots is in `gunMechanics.data.ts` and `gunMechanics.mythic.data.ts`). The Shop's gun rack pages the ladder six at a time and shows guns far beyond reach as silhouettes. The rewarded "free gun" in the Shop draws only from guns of tier 3 or below (up to the rare ones), never epic, legendary or mythic. The table below was generated from the code on 2026-11-27, including the cost of each gun's first upgrade (`upgradeCost`).

**The ladder rule beyond MEGA CANNON.** Guns 1 to 18 are hand-set (`gunLadderBase.data.ts`). Each gun after MEGA CANNON costs `LADDER_PRICE_STEP` (1.25) times the one before, pays `LADDER_BOOST_STEP` (1.25) times the coins, and shows `LADDER_RATING_STEP` (1.3) times the POWER; the chain runs on unrounded values, then prices and ratings are rounded to two significant figures and the boost to one decimal. Price and coin boost therefore rise together, so a new gun keeps arriving at about the same pace however long the ladder gets. **Why:** the owner's son played two hours, reached gun 17 and "has enjoyed every minute because he's able to get new guns quite frequently, so I wouldn't want to slow that down" (2026-11-27). Claude had recommended slowing the top of the ladder; he overruled it, so the ladder was extended at the same pace instead. Damage rises only gently (see `gunMechanics.mythic.data.ts`): the steep rise is in coins.

| #   | Gun                  | Rarity    | Price (coins) |  Coins |   POWER | Shot       | First upgrade (level 2) |
| --- | -------------------- | --------- | ------------: | -----: | ------: | ---------- | ----------------------: |
| 1   | Drip Pistol          | common    |             0 |     x1 |     100 | water      |                   1,500 |
| 2   | The Squirter         | common    |             0 |     x1 |     120 | water      |                   1,500 |
| 3   | Garden Hose          | common    |         6,000 |   x1.5 |     200 | water      |                   1,800 |
| 4   | Bubble Blitz         | common    |        12,000 |  x1.75 |     280 | bubbles    |                   3,600 |
| 5   | Splash Jr            | rare      |        20,000 |     x2 |     400 | water      |                   6,000 |
| 6   | Hydro Blaster        | rare      |        35,000 |   x2.4 |     550 | water      |                  10,500 |
| 7   | Slime Slinger        | rare      |        55,000 |   x2.8 |     700 | slime      |                  16,500 |
| 8   | Soaker 3000          | rare      |        80,000 |   x3.2 |     900 | water      |                  24,000 |
| 9   | Shark Soaker         | epic      |       120,000 |   x3.7 |   1,200 | shark      |                  36,000 |
| 10  | Blizzard Blaster     | epic      |       170,000 |   x4.2 |   1,500 | ice        |                  51,000 |
| 11  | Thunder Soaker       | epic      |       240,000 |   x4.8 |   1,900 | lightning  |                  72,000 |
| 12  | Inferno              | epic      |       330,000 |   x5.5 |   2,400 | flame      |                  99,000 |
| 13  | Rainbow Rocket       | epic      |       450,000 |   x6.2 |   3,000 | rainbow    |                 135,000 |
| 14  | Turbo Tornado        | legendary |       600,000 |     x7 |   3,800 | tornado    |                 180,000 |
| 15  | Dragon Drencher      | legendary |       800,000 |     x8 |   4,800 | dragon     |                 240,000 |
| 16  | Neptune's Trident    | legendary |     1,050,000 |     x9 |   6,000 | trident    |                 315,000 |
| 17  | Galaxy Blaster       | legendary |     1,400,000 |    x10 |   7,500 | laser      |                 420,000 |
| 18  | MEGA CANNON          | legendary |     2,000,000 |    x12 |   9,999 | mega       |                 600,000 |
| 19  | Volcano Blaster      | mythic    |     2,500,000 |    x15 |  13,000 | lava       |                 750,000 |
| 20  | Unicorn Sparkler     | mythic    |     3,100,000 |  x18.8 |  17,000 | glitter    |                 930,000 |
| 21  | Kraken Cannon        | mythic    |     3,900,000 |  x23.4 |  22,000 | kraken     |               1,170,000 |
| 22  | Star Pony            | mythic    |     4,900,000 |  x29.3 |  29,000 | starpony   |               1,470,000 |
| 23  | Robo-Rex             | mythic    |     6,100,000 |  x36.6 |  37,000 | vortex     |               1,830,000 |
| 24  | Phoenix Fury         | mythic    |     7,600,000 |  x45.8 |  48,000 | phoenix    |               2,280,000 |
| 25  | Snake Blaster        | mythic    |     9,500,000 |  x57.2 |  63,000 | venom      |               2,850,000 |
| 26  | Chicken Egg Blaster  | mythic    |    12,000,000 |  x71.5 |  82,000 | eggs       |               3,600,000 |
| 27  | Pineapple Blaster    | mythic    |    15,000,000 |  x89.4 | 110,000 | pineapples |               4,500,000 |
| 28  | Peacock Blaster      | mythic    |    19,000,000 | x111.8 | 140,000 | feathers   |               5,700,000 |
| 29  | Hover Suck Blaster   | mythic    |    23,000,000 | x139.7 | 180,000 | suction    |               6,900,000 |
| 30  | Crystal Blaster      | mythic    |    29,000,000 | x174.6 | 230,000 | crystals   |               8,700,000 |
| 31  | Stretch Blue Blaster | mythic    |    36,000,000 | x218.3 | 300,000 | elastic    |              10,800,000 |
| 32  | Macaron Blaster      | ultimate  |    45,000,000 | x272.8 | 390,000 | macarons   |              13,500,000 |

**Guns 25 to 32 (2026-11-30): designed by the owner's seven-year-old son.** Seven blasters painted from his ideas (Snake, Chicken Egg, Pineapple, Peacock, Hover Suck, Crystal, Stretch Blue) follow Phoenix Fury by the same 25% rule, each firing what he drew. The **Macaron Blaster**, painted faithfully from his drawing, is the most powerful gun in the game: it is always the **last** gun on the ladder (`LAST_GUN` in `gun.data.ts`; new guns go before it, so its price and boost rise as the ladder grows) and is alone in the rarity **ultimate** (Mint Green), with the longest reveal. The owner decided there is no "Designed by" line on any of them. `FIRST_PASS_GUNS` was not changed (no world expects these guns yet), and no balance was measured with them. Seen firing in Jam mode and in the reveal by Claude; not played by the owner.

The shark, ice, trident and Inferno shots had not been looked at on screen when the eighteen were built, and none of the six Mythic projectiles has been seen in play by the owner; the owner has not played the ladder himself; his son reached gun 17 on builds from earlier on 2026-11-27.

### Eighty guns (2026-12-05)

The table above stops at the thirty-two guns of 2026-11-30 and prints the old 25% step; the code is the truth (`gun.data.ts`, `gunThemed.data.ts`). What changed:

- **Forty-eight themed blasters** (gun sheets 5 to 12, painted in Flow) follow the Stretch Blue Blaster: Banana Blaster, Tiki Torrent, Vine Whipper, Castle Cannon, Knight's Lance, Crown Jewel, Surf Soaker, Coconut Cannon, Snowball Slinger, Penguin Popper, Cactus Cannon, Lasso Looper, Ghost Gusher, Pumpkin Pumper, Teddy Blaster, Wind-Up Zapper, Jellyfish Jet, Submarine Soaker, Triceratops Tank, Meteor Blaster, Rocket Ship Soaker, Saucer Spinner, Black Hole Blaster, SUPERNOVA, Goal Getter, Whistle Blaster, Iceberg Cannon, Seal Splasher, Aurora Blaster, Oasis Soaker, Scarab Spinner, Sandstorm Blower, Jet-Ski Jetter, Anchor Launcher, Speedboat Spray, Stapler Squirter, Coffee Cannon, Paper Plane Launcher, Cricket Bat Blaster, Tea Kettle Torrent, Bowling Ball Blaster, Strike Popper, Hot Rod Hose, Traffic Light Blaster, Steam Train Soaker, Alphorn Avalanche, Summit Storm, OMEGA SOAKER. The Macaron Blaster is gun 80, still last and alone in **ultimate**.
- **Rarities:** fabled (guns 32 to 43, violet), cosmic (44 to 55, indigo, topped by SUPERNOVA), titan (56 to 79, crimson, topped by OMEGA SOAKER). These three colours are outside the eight-colour palette on purpose: nine rarities cannot be told apart with six hues.
- **The step past MEGA CANNON is 1.2** for price, coin boost and POWER (`LADDER_PRICE_STEP`, `LADDER_BOOST_STEP`, `LADDER_RATING_STEP`). The pace is what the owner's son played and the owner asked to keep: the price of the next gun divided by the coins this one pays is the same at every rung (about 200,000 coins per unit of boost), whatever the step. A smaller step only keeps the numbers readable over sixty-two rungs: the Macaron Blaster costs 160 billion and pays x974K, where 1.25 would have reached 2 trillion. Volcano Blaster is 2,400,000 (was 2,500,000).
- **Damage:** the forty-eight rise half a point of fill power a gun (72.5 to 96) and fire a little faster (71 ms down to 66); the Macaron Blaster was raised to stay the strongest (34 x 3 at 62 ms). They differ mostly in what they throw, in barrels (one to four) and in shot size.
- **Expected guns:** each later world expects three guns (gigs 1 to 3, 4 to 6, 7 and 8), carrying on up the ladder from the Unicorn Sparkler at the Beach (`FIRST_LATER_GUN`, `GIGS_ON_EACH_EXPECTED_GUN` in `laterWorlds.data.ts`), which is the three guns a world the owner's son climbed. The Mountains end on gun 70 (Cricket Bat Blaster); guns 71 to 80 are prizes beyond a first pass. The Jungle and the Castle keep their two.
- **Bot, 2026-12-05** (8 runs a case, expected gun at level 1, sideways): Beach gig 4 child 2.0 stars, keen 2.0; Beach gig 8 child 1.5, keen 2.4; Under the Sea gig 1 child 2.1, keen 2.9; gig 8 child 2.0, keen 2.4; Space Station gig 1 child 2.1, keen 2.9; gig 8 child 1.9, keen 2.3; Cricket Pitch gig 1 child 2.3, keen 2.9; gig 8 child 1.6, keen 2.6; Mountains gig 1 child 2.4, keen 2.9; gig 8 child 1.6, keen 2.1. Every run passed. A measurement, not a play-test.

### Smaller numbers: the ladder tops out at 5,000,000 (2026-12-08)

The Dry Spell plan (`docs/DRY_SPELL_PLAN.md`, section 5) asks that the largest number a player sees is in the low millions; a ladder that ended at 160 billion is not readable by a child. **The first eighteen blasters (to MEGA CANNON at 2,000,000) are unchanged.** Past MEGA CANNON the fixed 1.2 step is replaced by one that is worked out to take the last blaster, the Macaron Blaster, to **exactly 5,000,000** (`LADDER_TOP_COST` in `gun.data.ts`): `(5,000,000 / 2,000,000) ^ (1 / 62)`, about 1.0149 a blaster, over the 62 blasters past MEGA CANNON. The same step is applied to the coin boost, so price and boost still rise together and the pace of buying is as before (the next blaster's price over what the current one pays). Prices are still rounded to two significant figures and never fall (a running maximum), so several neighbouring blasters share a price. The POWER rating keeps its own step of 1.2 (`LADDER_RATING_STEP`), so later blasters still look stronger.

| Blaster                 |     Price | Coin boost |
| ----------------------- | --------: | ---------: |
| MEGA CANNON (18)        | 2,000,000 |        x12 |
| Steam Train Soaker (76) | 4,700,000 |      x28.3 |
| Alphorn Avalanche (77)  | 4,800,000 |      x28.7 |
| Summit Storm (78)       | 4,900,000 |      x29.1 |
| Omega Soaker (79)       | 4,900,000 |      x29.6 |
| Macaron Blaster (80)    | 5,000,000 |        x30 |

The boost used to reach x974,000 at the top; it now reaches x30, which also keeps the Show's pay small (below). **Known and left, on the owner's instruction to keep the POWER curve:** the POWER number printed under the last blasters is still large (Omega Soaker 680M, Macaron Blaster 810M); it is a rating, not coins, but it is a big figure on the Blasters screen.

**Showing numbers.** `formatCount` prints whole digits with thousands separators up to 9,999,999 ("4,900,000") and compactly from 10,000,000 ("12M", "1.2B"). A caller with little room passes `maxChars`: a blaster tile on the Blasters screen uses 7, so its price reads "4.9M" at a size a child can read, while the hero panel's buy button and the coin pills show it in full. A bank at the cap fits the Show's coin pill at 1280x720 and 414x896 (seen).

**What the Show pays on a first journey.** A pure sum in `tests/unit/showEconomy.test.ts`, built from the Show's own pay rules (`showRules.ts`, `GigScore`, `bigFinishRules`, the ladder) with deliberately generous assumptions, so it is an upper bound: 25 places once each in map order at three stars; nothing ever bought with coins; the blaster held at place k is the one the previous chest gave (ladder order k + 2: the Shark Soaker at the Garden); the groove at its top level (x5) for the whole show; every act 15 s with every musician on stage at full speed, paying its act bonus and a full-band half bonus besides; the 8 s Frenzy paying double with four paying taps a second; every Big Finish bow doubled; three treats a show. **Total 8,642,777, under the 9,999,999 cap**, and the last place pays about 540,000 a show against a 2,100,000 to 4,900,000 price for the blaster the chest then gives. So **no pay scaling was added** (`ShowPay`, `ShowChest` and `chestRules` are unchanged); the test fails if the pay rules or the ladder ever push a journey past the cap, and the way to scale is then one named constant in `ShowPay`, not a change to the gig game's pay. The gig game's pay is untouched.

### Grannies: talents and star milestones (`src/entities/granny/`, `src/systems/GrannyJoining.ts`)

A granny is never bought. She **joins the band when the player's total stars reach her milestone** (stars are a rating and are never spent), and each has one **talent**, a named multiplier on one mechanic that is read once by the module that owns the mechanic (`talents.ts`). Balance in this document was measured **without any talent**; the starting granny's Steady hands makes every gig slightly easier. A granny with no painting is left out of the game (`GRANNY_ART_READY`): Nani Priya's pictures arrived after `150dccd` ((`8f9b8bd`)) and Grandma Mei is not yet painted.

| Granny                   | Joins at (total stars) | Talent        | Constant                    | Effect                                                                                                                                                                         |
| ------------------------ | ---------------------: | ------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Classic Granny           |                      0 | Steady hands  | `STEADY_HANDS_HOLD` 1.2     | Instruments hold full speed 20% longer                                                                                                                                         |
| Nana Storm (id `squirt`) |                      0 | Downpour      | `DOWNPOUR_FILL_POWER` 1.15  | Instruments spin up 15% faster (each splash of her water adds 15% more speed). It replaced "Big tank" on 2026-11-30, which could not be felt because every tank outlasts a gig |
| Punk Granny              |                     20 | Loud          | `LOUD_FRENZY_LENGTH` 1.3    | Splash Frenzy lasts 30% longer                                                                                                                                                 |
| Nana Joy                 |                     40 | Crowd-pleaser | `CROWD_PLEASER_TREAT_PAY` 2 | Treats pay double                                                                                                                                                              |
| Nani Priya               |                     70 | Sharp eye     | `SHARP_EYE_SHOO_HITS` 0.65  | Thieves and blockers need 35% fewer hits (never below one)                                                                                                                     |
| Grandma Mei              |                    100 | Big finish    | `BIG_FINISH_BONUS` 1.5      | The Big Finish bow bonus is 50% bigger                                                                                                                                         |

Jam mode applies the talents that have something to act on there (hold, fill power, Frenzy length) since 2026-11-30. An old save that bought the Punk Granny with coins keeps her.

## Star targets

Since 2026-11-27 (`b16d1d6`) a gig's three targets are

```
par    = band x FULL_SPEED_PAY x seconds x PAY_TICKS_PER_SECOND
         x boost(FIRST_PASS_GUNS[venue][gig])
         x STAR_TARGET_VENUE_GAIN[venue] x STAR_TARGET_GIG_SCALE[gig]
star n = round(par x STAR_TARGET_FRACTIONS[n] x ease, to 10)      (at least 10)
```

with `FULL_SPEED_PAY` 4, `PAY_TICKS_PER_SECOND` 2 (so a full-speed instrument pays 8 coins a second before the groove and the gun), `STAR_TARGET_FRACTIONS` **0.8 / 3.0 / 6.0**, and `ease` equal to `FIRST_STAR_EASE` for the first star only and 1 for the others. All constants are in `src/entities/world/starTargets.ts` (moved out of `gigs.data.ts` on 2026-11-30); the numbers below are copied from it.

| Constant                   | Garden | Workshop | Kitchen | Funfair | Disco | Pirate Ship |
| -------------------------- | -----: | -------: | ------: | ------: | ----: | ----------: |
| `STAR_TARGET_VENUE_GAIN`   |   0.95 |     1.05 |    1.05 |    1.05 |  0.95 |        1.13 |
| `FIRST_STAR_EASE` (star 1) |    0.7 |        1 |       1 |       1 |     1 |        0.85 |

| Gig                     |   1 |    2 |   3 |   4 |   5 |   6 |    7 |   8 |
| ----------------------- | --: | ---: | --: | --: | --: | --: | ---: | --: |
| `STAR_TARGET_GIG_SCALE` | 1.2 | 1.05 | 1.2 | 1.2 | 1.1 | 1.1 | 1.05 | 1.0 |

The Garden and Disco gains sit a little under 1 (the starter pistol; the mirror-ball finale's extra spinner), the Workshop, Kitchen and Funfair a little over, and the Pirate Ship (2026-11-27, the sixth venue) further over at 1.13 with its first star eased to 0.85: its small bands saturate, so a keen player three-stars its first two gigs most of the time (only on a cliff edge: at 1.2 they stop doing so at all), while its last three gigs stay at two stars. The scale is high on gigs 1, 3 and 4 because a trio is saturated by any gun, and lower later because bigger bands are harder to keep at full speed; gig 2 dips because it is as long as gig 1 with a musician more. The Garden's first star is eased to 0.7 because the starter pistol leaves a slow child with a bad run a fifth of a normal one. (Before 2026-11-27 the targets were par x a venue gain of 1 / 1.25 / 1.6 / 2 / 2.6, with no gun term; the gain's meaning changed with this rule.)

### A phone held upright (`UPRIGHT_TARGET_SCALE`, 2026-11-30)

Held upright, the wall is taller and further from Granny, and the bot earned about a quarter fewer coins on the same gig (Garden, the same seeds: a keen player 0.76 of the sideways coins, a child 0.70). The owner asked for the stars to match, so **upright, every target is 0.75 of the sideways one** (`starTargets(gig, upright)`; the score bar, the thieves' takings and the results all read the same eased targets). Stars won upright and sideways are saved as the same stars.

| Bot, mean stars (pass rate) | Sideways              | Upright before | Upright at 0.75                              |
| --------------------------- | --------------------- | -------------- | -------------------------------------------- |
| Garden, CHILD               | 1.63 (88% to 100%)    | 1.31 (75% up)  | 1.55 over 16 runs (88% to 100%); 1.38 over 8 |
| Garden, KEEN                | 2.44                  | 2.03           | 2.39 over 16 runs; 2.31 over 8               |
| Disco, CHILD                | 2.01 (measured 11-27) | not measured   | 2.00                                         |
| Disco, KEEN                 | 2.45 (measured 11-27) | not measured   | 2.67                                         |

Eight runs a case swing by a quarter of a star, so the 16-run Garden figures are the ones to trust. The Workshop, Kitchen, Funfair and Pirate Ship were not measured upright; one scale is used for all six. Bot-measured, not played by a person.

### The gun a first pass is expected to hold (`FIRST_PASS_GUNS`)

The guns the owner expects a player to have bought by each gig (level 1, no upgrades). The coin boost of that gun is the `boost` term above.

| Venue       | Gig 1                   | Gig 2            | Gig 3            | Gig 4                | Gig 5                 | Gig 6                | Gig 7                | Gig 8           |
| ----------- | ----------------------- | ---------------- | ---------------- | -------------------- | --------------------- | -------------------- | -------------------- | --------------- |
| Garden      | pistol (x1)             | pistol           | pistol           | hose (x1.5)          | hose                  | bubble_blitz (x1.75) | bubble_blitz         | splashjr (x2)   |
| Workshop    | splashjr (x2)           | splashjr         | splashjr         | hydro_blaster (x2.4) | hydro_blaster         | hydro_blaster        | slime_slinger (x2.8) | slime_slinger   |
| Kitchen     | soaker3000 (x3.2)       | soaker3000       | soaker3000       | soaker3000           | shark_soaker (x3.7)   | shark_soaker         | shark_soaker         | shark_soaker    |
| Funfair     | blizzard_blaster (x4.2) | blizzard_blaster | blizzard_blaster | blizzard_blaster     | thunder_soaker (x4.8) | thunder_soaker       | thunder_soaker       | thunder_soaker  |
| Disco       | inferno (x5.5)          | inferno          | inferno          | inferno              | rainbow_rocket (x6.2) | rainbow_rocket       | rainbow_rocket       | rainbow_rocket  |
| Pirate Ship | turbo_tornado (x7)      | turbo_tornado    | turbo_tornado    | turbo_tornado        | dragon_drencher (x8)  | dragon_drencher      | dragon_drencher      | dragon_drencher |

### The Pirate Ship's star targets

Computed from `starTargets` in `gigs.data.ts` on 2026-11-27 (band, seconds, then the targets for one, two and three stars). For comparison, the Disco's last gig asks 23,750 / 89,060 / 178,110 for 21 instruments, and the ship's asks 26,560 / 117,160 / 234,320 for 18 because the expected gun is a x8 Dragon Drencher rather than a x5.5 Inferno or x6.2 Rainbow Rocket.

| Gig | Band | Seconds | 1 star | 2 stars | 3 stars | Expected gun    |
| --- | ---: | ------: | -----: | ------: | ------: | --------------- |
| 1   |    5 |      20 |  5,160 |  22,780 |  45,560 | turbo_tornado   |
| 2   |    6 |      20 |  5,420 |  23,920 |  47,840 | turbo_tornado   |
| 3   |    8 |      25 | 10,330 |  45,560 |  91,120 | turbo_tornado   |
| 4   |   10 |      25 | 12,910 |  56,950 | 113,900 | turbo_tornado   |
| 5   |   12 |      30 | 19,470 |  85,920 | 171,830 | dragon_drencher |
| 6   |   14 |      30 | 22,720 | 100,240 | 200,470 | dragon_drencher |
| 7   |   16 |      30 | 24,790 | 109,350 | 218,700 | dragon_drencher |
| 8   |   18 |      30 | 26,560 | 117,160 | 234,320 | dragon_drencher |

The deck rolls from gig 4 (`deckRoll.ts`); the targets do not allow for it.

### The Jungle's star targets (2026-11-30)

The seventh venue uses the Pirate Ship's settings: band ladder 5 · 6 · 8 · 10 · 12 · 14 · 16 · 18, venue gain 1.13, first star eased to 0.85, and the next two guns on the ladder as the ones a first pass holds (`neptunes_trident` for gigs 1 to 4, `galaxy_blaster` for gigs 5 to 8). Its last gig asks 30,980 / 136,680 / 273,370 sideways. Bot, sideways, 8 runs a case, the expected gun at each gig: **CHILD 1.75 stars, passing every run of every gig; KEEN 2.35 stars**, three stars in every run of gig 1, in 63% of gig 2 and in 0% to 38% of gigs 3 to 8. That is inside the targets below, so nothing was adjusted. Not measured upright, and not played by a person.

### Worlds nine to twenty-five (2026-12-04)

All seventeen use the Castle's settings (band ladder 5 · 6 · 8 · 10 · 12 · 14 · 16 · 18, venue gain 1.13, first star eased to 0.85) and the next two guns on the ladder each: Unicorn Sparkler and Kraken Cannon (Beach), Star Pony and Robo-Rex (Wild West), Phoenix Fury and Snake Blaster (Haunted House), Chicken Egg and Pineapple (Toy Shop), Peacock and Hover Suck (Under the Sea), Crystal and Stretch Blue (Dinosaur Valley). **From the Space Station on, every gig expects the Macaron Blaster**, because the ladder ends there: eleven worlds share one expected gun, so their targets no longer rise from world to world. Bot, sideways, 4 runs a case, the expected gun: **CHILD on gig 1: 2.0 to 2.75 stars; CHILD on gig 8: 1.5 to 2.0 stars; every run of every case passed. KEEN on gig 8: 2.25 to 3.0 stars**, three stars in 25% to 100% of runs (every run in the Space Station and on the Speedboat). That is a little easier at the top than the first eight worlds (keen on a last gig there: 2.2 to 2.4). Nothing was adjusted. Four runs a case is a thin reading; not measured upright; not played by a person.

### The Castle's star targets (2026-12-04)

The eighth venue uses the Jungle's settings with the next two guns (`mega_cannon` for gigs 1 to 4, `volcano_blaster` for gigs 5 to 8). Its last gig asks 48,790 / 219,670 / 439,340 sideways. Bot, sideways, 6 runs a case on gigs 1, 4, 6 and 8: **CHILD 2.17 / 2.0 / 1.67 / 1.33 stars, every run passed; KEEN 2.83 / 2.0 / 2.0 / 2.17**. Nothing was adjusted. Not measured upright, and not played by a person.

### What the bot measured (2026-11-27, `b16d1d6`)

The balance bot (`src/dev/`, run from the console of a dev build as `window.__bot`) now plays visitors: it shoos thieves, clears blockers and chases treats, with a per-profile chance of noticing each one. It counts the Big Finish bonus into the stars it reports. Its three players are CHILD (450 ms to react, 85% of moves land, notices 6 visitors in 10), KEEN (180 ms, 97%, sees every visitor) and EXPERT (120 ms, never misses; about the owner's own level). A batch runner plays 16 to 56 runs per gig case with seeded randomness and a headless mode steps the game by hand, so the reading does not depend on the browser's frame rate. Each gig is run for the child, keen and expert players holding the expected gun, and for a keen player holding the gun two rungs further up the ladder. Across all five venues:

- A child-speed bot passes (one star or more) in **92% or more of runs on every gig** and averages **1.7 stars in the Garden and about 2 to 2.1 elsewhere**.
- A keen bot averages **2.3 to 2.5** stars.
- A keen bot holding a gun two rungs up gets three stars in **64% of runs or more** on every gig.

| Mean stars per venue | Garden | Workshop | Kitchen | Funfair | Disco |
| -------------------- | -----: | -------: | ------: | ------: | ----: |
| CHILD                |   1.71 |     2.07 |    2.07 |    2.05 |  2.01 |
| KEEN                 |   2.40 |     2.27 |    2.28 |    2.28 |  2.45 |
| EXPERT               |   2.47 |     2.33 |    2.38 |    2.37 |  2.59 |

**Economy, a first pass** (the gig's coins plus 200 per first-time star; no missions, daily gift or retries): the keen bot affords every expected gun on time except the last, rainbow_rocket, which it is about 99,000 coins short of at Disco gig 5. The child bot is short from the Funfair on: thunder_soaker by about 56,000, inferno by about 124,000 and rainbow_rocket by about 402,000. **Prices were not changed.** A slow player who does not replay gigs will meet the Funfair and Disco without the expected gun, which makes their targets harder than the table says; that is an open decision, not a settled one (`BACKLOG.md`).

**The Pirate Ship** was measured once with this bot when it was built (`fe598f1`): its first two gigs sit on the edge of three stars for a keen player and its last three at two. It was not run through the full batch the other five venues got, and it is not in the tables above.

**The bot under-estimates a real child's income.** In the bot's economy a child-speed player cannot afford the expected guns from the Funfair on (the economy paragraph above), yet on 2026-11-27 the owner's seven-year-old reached gun 17 in about two hours and, in the owner's words, "has enjoyed every minute because he's able to get new guns quite frequently". So the shortfall above is a property of the bot (near-perfect aim and no treats caught, no missions, daily gift or retries), not a measured fact about children; no price was changed, and the pace was deliberately kept.

**Limits of the measurement.** These are bots, not children: perfect-ish aim, no power-ups, and the bot almost never catches treats (it does not lead a moving target), so treat income is understated. Several cells are only 16 runs. The five original venues were read before free aim, the aim clamp and granny talents existed (the starting granny's Steady hands makes every gig slightly easier). Nothing here has been played by the owner; his son's play on earlier builds is the only human evidence, and it was not instrumented.

## Balance targets

Originally tuned (Garden only, before 2026-11-27) with the bots in `src/dev/`: a child-speed bot should pass
every gig with one or two stars; a sharp bot should three-star most gigs but
not without the groove at ×4 or ×5 for much of the round. Retuned on 2026-11-27 for the five original venues (the Pirate Ship, added later that day, was measured once), aiming at (a child passes nine runs in ten at the start of each venue and three in four elsewhere; a keen player averages about two and a quarter stars; an expert three-stars the last gig in at most seven runs in ten). Prices are set
from the measured totals so the first gun arrives after about four gigs.


## Jeopardy and a real shop (2026-12-08)

The owner, after playing the Dry Spell build: nothing could be failed, the worlds did not get harder, and blasters were never bought. What replaced it:

**One 30-second run per show.** `SHOW_TIME_S` is 30 for every place. A place is harder because the star fills more slowly (`journeyRamp.ts`) and because the blaster held may be weaker than the one the place expects (`systems/blasterNeed.ts`). Fill by journey position: 2.5, 2.2, 1.57, then `LATER_FILL_KNOTS` (1.47 to 1.37). The star's fill is also scaled by the blaster: `WEAK_FILL` 0.55 with the previous place's expected blaster or weaker, 1.0 with this place's, linear between by rungs bought (`deficit / stride`), +0.08 per rung above, at most `STRONG_FILL` 1.3.

**Strides and expected rungs.** Strides by journey position: places 0 to 2 one rung, 3 to 7 two, 8 to 16 three, 17 to 24 four. Expected ladder index (0-based): place 0 is 0, 1 is 1, 2 is 2, 3 is 4, 7 is 12, 8 is 15, 16 is 39, 17 is 43, 24 is 71; rungs 72 to 79 are prizes beyond the journey.

**Timing table** (seconds of the 30 used by a driven player who keeps two thirds of the band at full speed, `window.__showDebug`, one run per cell; the expected blaster unless stated):

| Place (position) | Expected blaster | One behind | Two behind (or the weakest) |
| --- | --- | --- | --- |
| Garden (1st) | 14.9 | n/a | n/a |
| Kitchen (2nd) | 17.9 | n/a | n/a |
| Workshop (3rd) | 23.0 | 0.55: dried out in act 3 (acts at 14.7 and 27.7) | same |
| Toy Shop (4th) | 25.4 | 0.775: dried out in act 3 (acts at 11.2 and 22.0) | 0.55: act 1 only (15.7) |
| Funfair (5th) | 25.6 | | |
| Cricket (10th) | 26.4 | 0.85: dried out in act 3 (acts at 10.6 and 20.3) | 0.70: acts at 12.9 and 24.6, dried out; 0.55: act 1 only (16.4) |
| Beach (17th) | 26.8 | | |
| Space Station (25th) | 26.7 | | |

At a place with stride 1 one rung behind is already the weakest scale; the intermediate scales above are 1 minus 0.45 times the rungs behind over the stride.

**Economy.** `showEconomy.ts` models a middling attempt (groove x2, two thirds of the band at full, the acts' pay, bonuses and padlocks; a win adds the time bonus, the Frenzy and the bows). Rung `r` of the ladder costs 85% of what one attempt at its place pays with the rung before, to two significant figures, never lower than the rung before and at most 1.6 times it (`ladderPricing.ts`, stored in `gunPrices.data.ts` and checked by `tests/unit/ladderPrices.test.ts`). The three starters are free. The first sixteen rungs: 0, 0, 0, 4,200, 6,700, 6,700, 9,400, 9,400, 15,000, 15,000, 18,000, 18,000, 24,000, 24,000, 27,000, 36,000; rung 39 is 73,000, rung 43 78,000 and rung 71 120,000; rungs 72 to 79 rise to 5,000,000 (190,000, 300,000, 490,000, 770,000, 1.2M, 2M, 3.1M, 5M). The chest on first passing a place is a third of a win at the expected blaster (1,400 at the Garden to 85,000 at the last place). A whole first journey, every win and chest with nothing spent, pays about 3.3 million, under 9,999,999, so no pay scaling was needed and the top stays 5,000,000. The model is a model: real newcomers earned a fifth to a half of what the balance bot's child earns, so the first prices may feel dear to them.

**A winning run never waits.** The BUY offer on a passed place's end card, the chest and the bank's count-up play beside the countdown; only an Almost! card holds its replay (6 s for a BUY). Third star to the next show's first playable frame, first Garden show from a fresh save: 18.9 s before, 15.8 to 15.9 s after.

Not measured: a human player, a touch device, the balance bot after these changes.

### Retuned later the same day: a bank cannot buy the ladder (owner, on his phone in the Bowling Alley: "I can afford nearly the best gun")

The prices above assumed the ladder is climbed one rung at a time, and a simulated journey (`tests/unit/journeySim.test.ts`) showed they were far too cheap besides: a middling player who wins a place when the blaster's fill scale reaches 1, buys the next rung whenever it can be afforded and walks over map coins worth 30% of the next rung after each show was **always ahead of the expected blaster** (best rung 23 at the ninth place, which expects 15; 72 at the last; 1.05 attempts a place from the fourth; 4.5 million earned over the journey; the bank at most 1.0 times the next rung because everything was spent at once). Three changes:

1. **Buying is strictly the next rung** (`UnlockManager.nextGunId`, enforced in `unlockGun`, so `buy`, the reveal's BUY and the Blasters screen are all refused out of order, and in `grantGun`, so a rewarded "get it now" can only give the next rung). Unit-tested.
2. **An economy version on the save** (`economyVersion`, `src/systems/economyMigration.ts`): a save with none (written before today's economy, when the game paid about five times as much and gave blasters away) has its bank cut once, on its first read, to at most `MIGRATED_BANK_RUNGS` (1.5) times the price of the next rung it does not own, never raised; the blasters owned are kept; the cut save is written back stamped. Test and fresh saves are not migrated.
3. **Prices retuned** (`LATER_PRICE_SHARE` 2 from rung 5 in `ladderPricing.ts`): the first purchase (rung 3, 4,200) and rung 4 (6,700) are unchanged and within reach after the Garden alone (a win pays 4,100, its chest 1,400 and the map coins 1,300); from rung 5 a rung costs twice the pay of an attempt at its place with the rung before, smoothed at 1.6 times the rung before. Rungs 0 to 15: 0, 0, 0, 4,200, 6,700, 11,000, 18,000, 20,000, 32,000, 32,000, 42,000, 42,000, 55,000, 55,000, 65,000, 84,000; rung 39 is 170,000, 43 is 180,000 and 71 is 280,000; the prizes 72 to 79 are 400,000 and up to 5,000,000. The earlier first-twelve and later prices above are out of date.

**Simulated trajectories** (place: attempts, bank after, best rung, rung the place expects):

| | before: middling | after: middling | after: strong (wins at 0.85) |
| --- | --- | --- | --- |
| Place 3 | 1, 13,605, 9, exp 4 | 1, 11,763, 7, exp 4 | 1, 11,763, 7 |
| Place 8 | 1, 25,915, 23, exp 15 | 3, 22,594, 17, exp 15 | 1, 54,727, 15 |
| Place 12 | 1, 54,277, 35, exp 27 | 3, 99,064, 28, exp 27 | 3, 15,297, 28 |
| Place 16 | 1, 82,843, 47, exp 39 | 3, 162,761, 40, exp 39 | 3, 18,368, 40 |
| Place 20 | 1, 41,885, 60, exp 55 | 4, 34,672, 57, exp 55 | 4, 161,650, 55 |
| Place 24 | 1, 269,916, 72, exp 71 | 5, 273,002, 72, exp 71 | 4, 245,243, 71 |
| Attempts a place from the 4th | 1.05 | 3.00 | 3.06 (strong before: 1.00) |
| Earned over the journey | 4.5M | 8.0M | 7.6M |

The bank never passes 1.0 times the next rung (limit 3), a player short of a rung they need is never more than three attempts from it, and a first journey stays under 9,999,999. The model is still a model: a human is not these two players, and real newcomers earned a fifth to a half of what the model says for the Garden.

### One blaster a show, slower money, harder stars, a cue in play (2026-12-09)

The owner after playing: "Too many guns won at once after each place", "you underestimated how many stars earn each place", and "reveal and unlock guns as they become affordable in place during play? Or slow money earning as it ruins anticipation to unlock more than one between two places". Four changes:

1. **One purchase a show** (`systems/purchaseLock.ts`, the save's `purchaseLockShows`, default 0): a purchase or rewarded grant sets it to 1 (`UnlockManager.unlockGun`, `grantGun` refuse while it is set); banking a show, won or "Almost!", counts it down (`bankShow`). While it holds `nextReward().canAfford` is false and `locked` true, so offers do not rise, and the Blasters screen shows the BUY greyed with a small padlock (`GunCardState.purchaseLocked`).
2. **`PAY_SCALE` 0.6** (`scenes/show/payScale.ts`): a show is played with `payScaledGun(gun)`, the blaster with its coin boost times 0.6, so every pay tick, act and time bonus, padlock, bow, visitor, Dry-ling and Frenzy tap pays 0.6 of before; the economy model (`showEconomy.ts`) uses the same factor. The chest is 0.1 of a win (was a third: `CHEST_SHARE`), and the map's coins stay 30% of the next price. Prices were re-derived from the model with shares 1.3 (rungs 3 and 4) and 2.4 (from rung 5): rung 3 is 3,600, rung 4 5,800, rung 5 8,300, rung 6 13,000, rung 8 22,000, rung 15 57,000, rung 43 about 130,000. The first Garden win pays about 3,600 plus a chest of about 360, and the first purchase is still affordable after it.
3. **Stars harder** (`journeyRamp.ts`): from the second place the star fills 0.8 times as fast (`HARDER_FILL_FACTOR`), never below `HARDEST_FILL` 1.3, the lowest at which the model's middling player still wins in the 30 seconds with the expected blaster; the Garden is unchanged. So from the Workshop on almost every place sits at 1.3 (about 29.5 s of 30 for the model, a thin margin), and one rung short is too slow.
4. **A cue in play** (`AffordCue.ts`, `affordRules.ts`): once a show, the first time the bank (coins held plus this show's haul) reaches the next blaster's price, its picture bursts off the coin counter to the middle with a NEW flag (`celebrateBlaster`), returns to the counter and leaves a small NEW badge there; nothing is bought and play never stops.

**Simulation** (`tests/unit/journeySim.test.ts`, one purchase a show): the middling player needs about 3.7 attempts a place from the fourth (the lock alone makes a stride of rungs cost stride plus one shows, so the old range of 1.5 to 3.5 became 1.5 to 3.8), never affords two new rungs after one show, and stays within four attempts of any rung. Not played by the owner; the balance bot was not re-run.

### Prices re-tuned again (2026-12-09, owner: "way more money than I need but am blocked")

A blaster pressed while affordable but locked (purchase lock, or not the next rung) now does nothing but wobble the button and pop a padlock-and-play mark; the coin pour and balance change run only for a purchase that goes through (`systems/buyDecision.ts`). Prices: `PRICE_SHARE` 1.9 (was 1.3), `LATER_PRICE_SHARE` 3.6 (was 2.4), `MAX_STEP` 2.0 (was 1.6); map coins are 20% of the next rung, not 30%; `ECONOMY_VERSION` 2 cuts a bank once more to 1.5x the next rung. With one blaster a show a simulated middling player unlocks each rung with a bank of 1.2x its price (p90 1.4x), and one earning twice as much 1.6x (p90 2.2x); a middling player needs about 5.4 attempts a place. Prices, old to new: rung 3 3,600 to 5,200; rung 5 8,300 to 12,000; rung 8 22,000 to 37,000; rung 12 37,000 to 55,000; rung 20 86,000 to 130,000 (last rung 5,000,000 unchanged).

### One blaster a place, the first two blasters gone, the lock fixed, a NEW in hand (2026-12-09, `econ3`; owner after playing: a place is one show now, so "80 blasters over 25 places make them feel abundant", and he was offered a second blaster on arrival before playing a show with the one he had just bought)

(1) **Lock:** `purchaseLockShows` was counted down by whichever show ended next, so a blaster bought as one show ended, or on the map before the next, was cleared by the show that had just ended. A purchase now sets the lock **unarmed** (`purchaseLockArmed` false); a show opening with an unarmed lock arms it (`armAndCelebrate` in `ShowScene.create`), and only a finished show with an armed lock lifts it (`unlockAfterShow`). Unit test: buy at the end of show N, arrive (no offer rises), show N+1 starts, finishes, unlocked. (2) **Pace:** a place asks for **one** new blaster (`STRIDE_BANDS`), so a first pass climbs rungs 0 to 24 and the other **53** are prizes beyond it. A rung costs a share of what one win at the place before it pays with the rung before it (`EARLY_PRICE_SHARES` 1 / 2 / 4 for the first three new blasters, then `LATER_PRICE_SHARE` 10), about three middling shows of income once the map coins that come with each show (20% of the price) are counted; the doubling cap (`MAX_STEP`) gives the 3,700 / 7,400 / 15,000 / 30,000 / 60,000 / 120,000 / 220,000 start. Replays already pay their coins in full (only the chest is first-time); the simulation takes, when a rung short, the better of an Almost! at the place or a replay of the place before it. **Simulated middling player** (`tests/unit/journeySim.test.ts`): 1, 1, 1, then 2, 2, 2, then 3 or 4 shows a place, mean 3.1 from the fourth place; the bank never passes 0.99 of the next rung's price (cap 2.3), never two rungs affordable after one show, a whole journey pays about 3.7M (cap 9,999,999). The first new blaster is affordable after the Garden alone. (3) **The Drip Pistol and the Garden Hose are off the ladder** (`RETIRED_GUN_IDS`): new players start on the Shark Soaker; the ladder is 78 blasters; their pictures and mechanics stay and a save that owns them keeps the ids; a selected one is swapped for the default on load. `ECONOMY_VERSION` is 3: an older save's bank is cut once to 1.5 times the price of its next rung. (4) **In hand:** the blaster just bought is already equipped; a show that opens with a fresh purchase plays a sub-second "NEW! name" flourish (chime, confetti, a flag that pops and fades; `NewBlasterFlourish.ts`), never blocking. Replay pay was not reduced. Not seen on screen or played by the owner; the numbers are the simulation's.

### Just enough: a world pays for its blaster (2026-12-31, branch `econfix`)

The owner, on his phone with 41,486 coins at the Beach: "in the first world I generated dramatically more money than required to buy the first gun ... I should be earning just enough to afford the next gun". Prices are unchanged (upright 7,000, 14,000, 18,000, 31,000 ... 5,000,000; sideways 2,900 ... 2,100,000); what a world pays is now measured against them. With the new win switched off (`?reward2=0`) nothing below applies.

**Where the surplus came from** (`tools/reward-check/bank.mjs`: a scripted player from an empty save, phone, a throw every 1.2 s): the Garden's play alone paid 19,000 to 25,000 against a price of 7,000, most of it in the first 21 seconds (the opening's stamped chains), and the win 7,900 more. 27,179 was left after the first purchase and 38,924 after the second. The price model assumed about 80 gold a second upright; the Garden paid 250 to 340. A golden world's doubling (one wheel landing in five) then made it worse (a strong player: 5.3 prices in one world, 716,000 in the bank).

**The rule** (`shop/purse.curve.data.ts`, `purseCurve.ts`, `worldPurse.ts`, `reward/bigwin/winGold.ts`; 1 = the price of the blaster this villain holds):

1. **Play** adds `room x u / (u + half)`, `u` the raw pay so far in prices: `half` 2.3 in the first world, 0.5 later; `room` is 1 less the bank the world began with, between 0.5 and 0.9 (0.25 for a bank already over the price). It always pays at least a coin, slows as the world goes on, and cannot reach the price by itself. A lost fight tried again does not start it over.
2. **The villain** pays 0.75 for a middling fight, 0.4 to 1.1 by hearts, bullseyes, chain and speed (it was a fixed padlock sum with a small part for the fight). A golden world doubles it before rule 3.
3. **What is over the price bends** toward 0.5 of it and never reaches it. A bank that would end at 0.92 or more, and every player's first win, is taken to 1.02.
4. **An older bank is cut once** to the next blaster's price (`carnivalEconomy` 3); blasters owned are untouched. The wheel's pull still pays up to 0.1 of the next price.

**Modelled, 25 worlds, 200 seeds** (`tests/unit/purseJourney.test.ts`, which locks these bands; `PURSE_TABLE=1` prints every world). Earned is in this blaster's prices; left is the bank after the purchase and the wheel, over the next price.

| Player | Earned a world | Buys | Left, mean (most) |
| --- | --- | --- | --- |
| Weak | 0.82 to 1.03 | the first always, then 70 to 90% of worlds, never short twice running | 0.2 (0.92, when short) |
| Middling | 1.02 to 1.17 | every world | 0.08 to 0.20 (0.22) |
| Strong | 0.94 to 1.28 | every world | 0.24 to 0.39 (0.39) |

**Played by the scripted players** (headless Chrome, 560 s from an empty save; left over this world's own price, before the wheel):

| World | Phone, casual: before | after | Phone, child: after | Phone, strong: after | Desktop, casual: before | after |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 27,179 (x3.88) | 433 (x0.06) | 247 (x0.04) | 615 (x0.09) | 7,191 (x2.48) | 124 (x0.04) |
| 2 | 38,924 (x2.78) | 1,846 (x0.13) | 1,319 (x0.09) | 1,898 (x0.14) | 13,566 (x2.34) | 1,444 (x0.25) |
| 3 | 39,625 (x2.20) | 1,891 (x0.11) | 1,503 (x0.08) | 2,370 (x0.13) | 15,921 (x2.12) | 1,784 (x0.24) |
| 4 | 61,348 (x1.98) | 8,819 (x0.28) | 10,917 (x0.35) | 10,276 (x0.33) | 28,717 (x2.21) | 4,341 (x0.33) |
| 5 | 76,158 (x2.00) | 11,055 (x0.29) | 9,201 (x0.24) | 14,949 (x0.39) | 39,256 (x2.45) | 6,145 (x0.38) |

Not checked: a person, a real phone, sound. The players are scripts, one seed each. A save turned from upright to sideways keeps its upright gold (upright prices are 2.4 times the sideways ones), so it starts with a surplus that the bend works off.
