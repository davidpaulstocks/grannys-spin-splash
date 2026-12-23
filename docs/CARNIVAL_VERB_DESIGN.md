# Carnival verb design: one pull, one splash, a chain of pops

22 December 2026, branch `verb-design`. A step back from the details of the Carnival prototype (`?verb=carnival`) to ask what the hand does, whether it is fun for ten seconds, a minute, ten minutes and ten hours, and what would make it so. Written under the owner's hard constraint of the same day: **"It should be beautifully simple."** One verb, one goal on screen at all times, about three things that need attention, nothing to read.

Read first: `docs/CORE_VERB.md`, `docs/BREAKTHROUGH_STRATEGY.md`, `docs/CARNIVAL_RULES.md`, `CARNIVAL_CONTROLS.md`, `CARNIVAL_LAUNCHERS.md`, `CARNIVAL_JEOPARDY_DESIGN.md`, both QA documents of 22 December, `reports/Granny Spin Splash retention levers.md` and its research notes, and the code in `src/scenes/carnival/`. (`CLAUDE.md` has no Carnival paragraphs yet; its fit-test history was read.)

**How it was played, and what that limits.** In the app's browser pane at 414x896 (touch, sling) and 1280x720 (mouse), sound off. The pane does not run animation frames, so the game was stepped by hand at 60 Hz with a virtual clock. Slings were made with synthetic touch events through Phaser's real input, by a script that drags back while watching the preview and lets go when it points at the thing it wants (about one shot every 1.5 s: a slow, fairly accurate child). One whole Garden and the start of the Kitchen were played and looked at frame by frame; a real mouse hover and click were tried at 1280. **No human played, nothing was heard, no real phone was used.** Every number below from "the bot" is that script's, not a child's.

Three of the ideas here are built behind arms, all off by default (section 9). Nothing here has been to Poki.

---

## 0. The answer in one page

**The one-sentence game.** _Pull back, let go, and splash the funny creatures to break the three padlocks and free the singer._

**The one-glance screen.** At any moment exactly three things ask for attention, each in its own part of the screen: **what to splash** (the creatures; at the end, the villain), **the goal** (the cage and its three padlocks) and **my launcher** (Granny's hands, where the pull happens). Everything else is either the short-lived result of a splash (a number, coins, a ring) or it is not there.

**The diagnosis.** The pull-back is right and the first ten seconds are good. After that the verb is _one pull, one pop, forever_:

1. A shot costs a second (pull, release) and returns exactly one creature. The splash is decoration. In the games this is modelled on, the release is the start of the show (a collapse, a cascade, a chain). Here it is the end of it.
2. The chain was built for a hose. Its window is 1.4 s and a sling shot takes 1.2 to 1.7 s, so a sling player's chain sat at 0 to 3 in my run and the "BIGGER SPLASH" tiers almost never came. (Measured before the second QA's fix of the same day, which holds the chain through the game's own pauses; not measured again.)
3. The loop has no engine. Coins buy nothing in the Carnival, and **no launcher can be won**: the 78 launchers, the one reward that has ever changed behaviour in this game (71% of buyers played on against 17%), are not in the loop at all. World two is world one with a new picture and the same shark in her hands.
4. It stops every fourteen seconds. With the wave ceremony (banner, stamp, stars, breather, tease, intro) there was nothing new to splash for **32% of the first minute**, in gaps of about five seconds. Every one of those is a closure, and our players leave at closures.
5. It is not simple. A first world shows about a hundred things to notice: 12 banner words, about 40 floating English words, 9 marks and icons, 11 kinds of target with their own rule, 9 visible meters and counters.

**The ten ideas, ranked** (impact on retention times feasibility; section 5):

| #   | Idea                                                                         | In one line                                                                                                                         | Adds a thing to learn?                         | Pays for itself by removing                                                                             |
| --- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 1   | **Chain Splash** (built, `chain`)                                            | A soaked creature bursts into its own splash, a beat later, and soaks the ones beside it: one shot, five pops, five rising notes    | No: the splash just reaches                    | The chain meter and timer, chain words, power tiers by chain                                            |
| 2   | **The cage pays in launchers** (rescue built, `prize`)                       | Every padlock cracked hands Granny the next launcher: 3 padlocks x 25 worlds is 75 of the ladder's 78                               | No: the goal you already watch gives the prize | Coin prices, the shop, the lent blaster, upgrades                                                       |
| 3   | **The cuts** (built, `simple`)                                               | No wave ceremony, no marks, no English floats, one number: waves flow into each other                                               | Removes about seventy things                   | (it is the removal)                                                                                     |
| 4   | **The first ten seconds are a dunk and a chain** (dunk built under `simple`) | Your release hits the villain; your second release pops five in a row                                                               | No                                             | The WAVE banner over the opening, the press-hits-him mismatch                                           |
| 5   | **One meter, and the MEGA SPLASH**                                           | Splashes pour into the next padlock; full, the next release floods the screen and bursts it                                         | One picture: the padlock fills                 | Wave numbers, pips, rows, stamps, stars, the "lit lock takes two hits and leaks" rule, the dimmed world |
| 6   | **A world's twist is the launcher you just won**                             | Each of the first eight worlds is shaped for one launcher (rows for the bouncer, bunches for the lobber)                            | No: the preview line shows it                  | Launcher stages, POWER numbers, coin boost                                                              |
| 7   | **Hearts, kept to one rule**                                                 | Three hearts, only the villain can take one, a heart to splash gives one back                                                       | One (hearts), which every child knows          | Coin thefts, missile coin costs, "Shhh!", the shield, golden hearts, the coin spill                     |
| 8   | **The band you freed plays with you**                                        | Freed singers stand by Granny and add their part for good; a chain plays the next notes of the tune                                 | No                                             | The hidden band-level meter, wall singers as a separate kind                                            |
| 9   | **Swell**                                                                    | Hold the pull a moment longer and the balloon grows: a bigger splash for a slower shot                                              | A feel, shown by the balloon                   | Power changing bomb size and burst count invisibly                                                      |
| 10  | **A photo, a record, and the next villain interrupts**                       | FREE! shows the singer, the new launcher and "best splash x9"; before the applause ends the next villain crosses with the next cage | No (it is at a stop)                           | The coin tally, the crown trophy and the seam magpie                                                    |

**Built in this branch, each behind an arm** (off by default; `?verb=carnival&arm=v2:on` turns on all three): `simple`, `chain`, `prize`. With the same script playing the same first minute at 414x896, time with nothing to splash fell from 32% to 14% (5 points of both are the cold open), the banners seen fell from seven kinds to one, and one bomb on a row of five popped all five in turn. A rescue put the next launcher in the save and the next world opened with it firing its own way (section 9).

**For the owner to decide** (section 10): whether to play `?arm=v2:on` on his phone and pick which arms go to the next fit test; whether coins stay as a score or go; whether launchers come three a world (one a padlock) or one a world; whether hearts start with the villain only; whether the lent golden blaster in the first seconds stays.

---

## 1. Diagnosis: the verb as it stands

### 1.1 What the hand does

Press anywhere, drag back, let go. A dotted line and a ring show where the bomb will land; gold brackets snap onto the creature it will hit (lead included); the blaster's own ammunition (a fish from the Shark Soaker) flies there in about a quarter of a second and bursts; the creature leaves in one of five dramatic ways; a number and coins come out. The pull is the owner's choice and it is the right one: it keeps the finger off the target, shows the shot before it is made, and has a moment of commitment (Rovio's Peter Vesterbacka: pulling back "adds a vital experience", and players from toddlers to grandparents "intuitively get it"; section 2).

### 1.2 Hour by hour

| For            | Is it fun?            | Why                                                                                                                                                                                                                                                                                            |
| -------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **10 seconds** | **Yes.**              | A villain with a face holds the thing you want; one gesture hits him; the cage flies to the corner. This is the best opening the game has had                                                                                                                                                  |
| **1 minute**   | **Fading.**           | Every shot is the same size: one pull, one pop. Nothing the player does at second 40 is bigger than what they did at second 4. The wave ceremony stops the play every fourteen seconds. The first padlock (about 30 s) is the only new thing, and the world goes dark while it waits to be hit |
| **10 minutes** | **No.**               | World two asks for the same act with the same launcher. Bosses differ by picture. Coins rise and buy nothing. The model is complete by about second 40, and the minute after that is where our fit tests lose people fastest                                                                   |
| **10 hours**   | **Nothing is there.** | No launcher is won, no singer stays with you, nothing is saved, nothing can be done better tomorrow                                                                                                                                                                                            |

### 1.3 Where is each thing a great verb needs?

| Need                     | Today                                                                        | Verdict                                                                    |
| ------------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **Skill**                | Choosing a target and pulling roughly at it; the lock-on does the leading    | Thin. A good shot and a fair one give the same result                      |
| **Surprise**             | New creatures, five exits, a zeppelin, swoopers                              | Good in kind, but it is variety inside one frame: things appear, I pop one |
| **Mastery curve**        | PERFECT! (mostly given by the assist) and a chain a sling cannot hold        | Missing                                                                    |
| **"One more go"**        | Only the boss can be lost                                                    | Missing                                                                    |
| **Cadence**              | Per hit a number; per wave a stamp; per two waves a padlock; per world FREE! | The beats exist, but what they pay is coins, which mean nothing            |
| **Show someone**         | FREE! with the singer                                                        | One, and it shows nothing of yours                                         |
| **Collection, identity** | None in play                                                                 | Missing, with 78 launchers and 25 singers painted and waiting              |

### 1.4 Measured (the bot, a fresh save, 414x896, first 60 s)

|                                 | Today                                                                    | `?arm=v2:on`                                                  |
| ------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Shots / hits                    | 41 / 26                                                                  | 42 / 30                                                       |
| Time with nothing new to splash | **32%**                                                                  | **14%**                                                       |
| The gaps (start s, length s)    | 0.1 (4.9, the cold open); 12.0 (5.5); 28.3 (5.3); 42.1 (1.5); 55.9 (4.4) | 0.1 (5.0, the cold open); 20.8 (1.4); 59.5 (1.9)              |
| Banner kinds seen               | WAVE 1, PERFECT!, WAVE CLEAR!, WAVE 2, NICE!, WAVE 3, WAVE 4             | PERFECT!                                                      |
| Texts on screen, most / average | 7 / 2.1                                                                  | 6 / 1.3                                                       |
| Chain a sling held (time chain) | 0 to 3 for nearly the whole run (before the pause fix on `main`)         | not shown                                                     |
| Longest splash chain            | none exists                                                              | 3 by unaimed play; 5 and 12 when aimed at a bunch (section 9) |
| World one, start to FREE!       | about 130 s                                                              | not re-timed                                                  |

"Nothing new to splash" counts frames with no live creature in view other than a wall singer. One run each: read the direction, not the decimals.

### 1.5 Faults seen while playing

| #   | Seen                                                                                                                                                                                     | Status                                                                                                  |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| V1  | **The villain is hit on touch-down.** The opening teaches pull and release, but the hit comes when the finger lands; the release then pops a bunny instead                               | Fixed under `simple` (the player's own shot leaving is the hit). To make unconditional once tried       |
| V2  | **"WAVE 1" appears over the opening's key moment**, in the middle of the first pull                                                                                                      | Gone under `simple`                                                                                     |
| V3  | **Desktop: the hover fires the first shot**, and the click that follows a moment later can land on nothing (coins still 0 after my first real click)                                     | Not fixed. Give the villain's hit a short deaf time for the hover, or let the click that follows re-aim |
| V4  | **The world goes dark for as long as a padlock is lit.** A slow player leaves it lit for tens of seconds                                                                                 | Not fixed (cage code). Glow the padlock, do not dim the garden                                          |
| V5  | **The chain is out of a sling's reach** (1.4 s window, 1.2 to 1.7 s a shot), so chain words and BIGGER SPLASH rarely fired (before `main`'s fix that holds the chain through pauses)     | Replaced under `chain` and hidden under `simple`                                                        |
| V6  | **About five seconds of ceremony after each wave**                                                                                                                                       | Under one second under `simple`                                                                         |
| V7  | **Coins buy nothing; no launcher can be won**                                                                                                                                            | `prize`                                                                                                 |
| V8  | **A lent golden cannon replaces Granny's launcher for a few seconds** after the first treat, then the shark is back: a third thing in the first quarter-minute, and "which one is mine?" | Left for a decision (section 10)                                                                        |
| V9  | **The boss's bubble is a struck-out music note**, which is a "no" sign; `CARNIVAL_RULES.md` says there is none                                                                           | Not fixed (boss code is another helper's)                                                               |
| V10 | **About forty English words float over the play** ("Soggy!", "Glub glub!", "Cha-ching!"...) in a game meant to be read by a four-year-old and by children who have no English            | Gone under `simple` (numbers stay)                                                                      |
| V11 | The painted loading screen stayed over a running game for about a second at first load                                                                                                   | Seen in the pane only; may be the pane's frozen frames. Check on a device                               |

The second QA of 22 December (`CARNIVAL_QA_FABLE_2026-12-22.md`) lists four unfixed items that the cuts also remove: the boss entrance pile (10), the unreadable wave row (14), the banner over the shooting (15) and a chain word upstaging a payoff (7).

---

## 2. What the best verbs do

Mechanisms, not admiration. Sources are in the appendix; a claim marked (inferred) is mine.

| Game                       | The mechanism                                                                                                                                                                                                                                                                          | What we take                                                                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Angry Birds**            | The pull-back "adds a vital experience" and is understood at once; targets were moved further away "to increase anticipation"; star thresholds are set on a score only a skill shot reaches, and tuning them took longer than building the level [1][2][3]                             | Keep the pull. Put the reward on the skill shot (the bunch), and make the flight's consequence the show                        |
| **Peggle**                 | One click, then the ball plays for ten seconds; each peg sounds a note higher than the last; the last peg gets a zoom, slow motion and Ode to Joy; named shots are paid (Long Shot 25,000); the goal was cut to 25 pegs because "getting the last peg was super frustrating" [4][5][6] | Output far bigger than input; rising pitch in a chain; one fanfare at the end of a unit; cut whatever frustrates the last step |
| **Bloons** (the first one) | Darts at balloons; the designer's favourite things were the special bloons and "chain reactions of bloons all pop at once"; it began as "raw mindless fun" and became a puzzle; points were dropped as "pointless" [7]                                                                 | The chain is the fun. A score can go if the next thing is visible                                                              |
| **Fruit Ninja**            | A combo is three or more in one swipe; sixty-second Arcade mode; "quick retry loops are key", three minutes or less [8][9]                                                                                                                                                             | A combo is several in ONE stroke, not strokes close in time                                                                    |
| **Zuma, Puzzle Bobble**    | Chains and gap shots are paid; a visible creeping threat makes a loss read as "almost"; Luxor's rule was no negative power-ups [10][11]                                                                                                                                                | A threat you can watch coming. Nothing that punishes a hit                                                                     |
| **Wii Sports**             | "Everyone fell in love with it as soon as the ball started rolling"; no two throws alike; watchers enjoy it as much as players [12]                                                                                                                                                    | The release must start something worth watching, for whoever is beside the player                                              |
| **Cut the Rope**           | Three stars are optional goals above passing; 60% of the art is the creature's reactions; players "just don't read tutorial messages" [13][14]                                                                                                                                         | Reactions are the reward. No words                                                                                             |
| **Plants vs Zombies**      | "Do, not read"; one new thing a level; at most eight words on screen; a single-use lawnmower saves the first mistake [15]                                                                                                                                                              | One new thing a world. One safety net                                                                                          |
| **Vampire Survivors**      | A chest about every 95 s with a staged reveal; power outruns the threat, then the threat catches up [16]                                                                                                                                                                               | A scheduled peak the player can feel coming                                                                                    |
| **Balatro**                | The score is staged: numbers tick up with rising sound and the multiplier visibly heats [17]                                                                                                                                                                                           | Let a chain count up in the open: x2, x3, x4                                                                                   |
| **Crossy Road**            | 100 coins buys a random character; characters change how the world looks and plays; players ask each other who they have [18][19]                                                                                                                                                      | A collection that changes the play is the social object                                                                        |
| **Pokemon**                | Unseen is a number, seen is a silhouette, caught is colour [20]                                                                                                                                                                                                                        | Show the next launcher and the next singer as silhouettes                                                                      |
| **Stickman Hook, Blumgi**  | "One character, two gameplay elements and one button"; "complexity is a no-go"; a new character at the end of every level [21][22]                                                                                                                                                     | The bar for simple on Poki, and the proof that a collectible a level works there                                               |
| **Poki's own guide**       | Loops of about three minutes; "constantly act" beats waiting; text tutorials fail; show the mechanic [22][23]                                                                                                                                                                          | No dead beats. No words                                                                                                        |

**Five laws taken from these.**

1. **The release starts the show.** Output must be bigger than input, and play out for a moment without the player.
2. **A combo is several in one stroke.** It is paid in the open, counted aloud, with the pitch climbing.
3. **The world sets up the skill shot.** Waiting for the bunch is the skill; the game must make bunches.
4. **One peak a cycle, and you can see it coming.** Build, anticipation, release, prize, about every 40 s.
5. **The prize changes the play.** A new launcher is a new way to make a chain, not a bigger number.

---

## 3. One sentence, one glance

**The sentence** (section 0) is the test for every feature: if a thing on screen is not the creatures, the cage or the launcher, and is not the half-second result of a splash, it needs a very good reason.

**The glance.** Pause on any frame of the first three minutes and count what a new player must look at to know what to do. The answer must be three or fewer, in three separate regions: creatures in the upper two thirds, the cage in a top corner, the launcher at the bottom. Children of four to six take in at most three things at a glance, and preschoolers hold one or two things in mind [24][25]; adults about four [26].

**The five-second test.** A person who has never seen the game watches five silent seconds of a first launch and is asked: what do you do, and what are you trying to get? The answers must be "pull and let go at them" and "get the frog out".

**The rule for every proposal below:** it must deepen the one verb or stand on the one goal; for anything it adds it must name what it removes.

---

## 4. Simplicity audit

### 4.1 What a player meets in the first world today

Counted from the code and from the frames of one played Garden.

| What                                | Count                        | They are                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ways to make a shot                 | 2                            | Pull and release; a plain tap (the first three shots only)                                                                                                                                                                                                                                                                  |
| Things the pull shows               | 5                            | Dotted line; landing ring; limit ring; lock-on brackets with a turning ring and a lead chevron; the pouch (grows, turns gold)                                                                                                                                                                                               |
| Things pull length changes          | 3                            | Distance; bomb size; one to three bombs                                                                                                                                                                                                                                                                                     |
| Always-on HUD groups                | 5 (7 with a boss and hearts) | Coin counter; cage and padlocks; five wave pips; the wave's picture row; chain "xN" and its bar; then the boss bar and name; hearts (now on by default)                                                                                                                                                                     |
| Visible meters and counters         | 9                            | Coins; chain count; chain timer; wave row; wave stars; padlock fill ring; boss health; hearts; the lent blaster's timer bar                                                                                                                                                                                                 |
| Hidden numbers that change play     | 6                            | Gold multiplier; power tier; band level; assist strength; tempo pace; a singer's drench count                                                                                                                                                                                                                               |
| Banner words                        | 12 and a name card           | WAVE n, WAVE CLEAR!, WAVE OVER!, PERFECT!, NICE!, WOW!, SPLASHTASTIC!, UNSTOPPABLE!, BIGGER SPLASH!, BOSS DOWN!, It got away!, FREE!; "Baron Crow-Bar" across the screen                                                                                                                                                    |
| Floating English words              | about 40                     | 26 reaction words, 4 comeback words, Clang!, BULLSEYE!, Got it back!, Mine!, Shhh!, Pop!, SINGING!, SOLO! and the singers' own                                                                                                                                                                                              |
| Kinds of target with their own rule | 11 (13 with hearts)          | Plain and treat; baddie; thief; blocker; giant; shielded; wall singer; swooper; the zeppelin; the boss (weak point, missiles); the cage (lit lock, final lock); then pie throwers and heart balloons                                                                                                                        |
| Marks and icons to learn            | 9                            | Grumpy ring; steam; purse bubble; muted-note bubble; singer sparkle; swooper chevrons; boss tell bubbles; missile landing sign; the dimmed world of a lit lock                                                                                                                                                              |
| Events and pickups                  | 4                            | The first treat lends a golden blaster; the zeppelin; swoopers; the magpie that takes the crown at the seam                                                                                                                                                                                                                 |
| Rules                               | about 14                     | Splash everything; the chain halves after 1.4 s; a thief steals if ignored; a blocker silences; a lock lights after waves 2 and 4; a lit lock takes two hits and leaks; the boss comes after wave 5; hit his weak point; his missiles cost coins or a heart; he gives up after 42 s; the last lock takes one hit; and so on |

About a hundred things. The target is three.

### 4.2 Keep, merge, cut

**Keep** (this is the game): pull and release; the dotted line, ring and brackets (they are the aim); the creatures; the cage with three padlocks; Granny's launcher; one number; the boss and his one bar; "+N" at a splash; PERFECT!, BOSS DOWN!, It got away!, FREE!; the hint hand for the first shots; the idle lure and the tempo lock (neither can be seen).

**Merge** (several things become one):

| These                                                               | Become                                                                                                          | Where                         |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Chain count, chain timer, gold multiplier, power tiers, chain words | **The splash chain**: how many popped from one shot, counted at the splash                                      | `chain` (built)               |
| Wave pips, wave row, stamps, stars, "lit after wave 2 and 4"        | **The padlock fills** as creatures are splashed                                                                 | Idea 5                        |
| Coins as money, prices, the shop, the lent blaster, upgrades        | **The cage gives the next launcher**                                                                            | `prize` (the rescue is built) |
| Plain, treat, baddie, thief, blocker                                | **Creatures**: one splash each. Giant, shielded, zeppelin, swooper, wall singer: **big ones**, several splashes | Idea 3, later                 |
| Thief's theft, missile coin cost, "Shhh!", blocker's silence        | **Hearts**, or nothing                                                                                          | Idea 7                        |
| Boss tell bubbles and missile signs                                 | **One** orange landing sign                                                                                     | Idea 7                        |
| The crown trophy, the seam magpie, the cold open of the next world  | **The next villain crosses the FREE! screen with the next cage**                                                | Idea 10                       |
| Pull length changing distance, size and count                       | **Distance only** (and, as an experiment, Swell)                                                                | Idea 9                        |

**Cut** (each is gone under `simple` unless marked):

1. WAVE n, WAVE CLEAR!, WAVE OVER!; the wave's picture row and its tease; the clear stamp, stars and bonus; the five pips.
2. The four to five seconds of clear, breather, tease and intro between waves (now under one second).
3. The chain "xN" and bar on the HUD; NICE!, WOW!, SPLASHTASTIC!, UNSTOPPABLE!; BIGGER SPLASH!; PHASE n!.
4. Every floating English word. Numbers stay.
5. The grumpy ring, steam, purse and muted-note bubbles and the singer sparkle. "Splash everything" made them unnecessary: if nothing is ever wrong to hit, nothing needs a label.
6. Soak-to-find (the hidden critters and their jars): a second game inside the game.
7. _(not yet)_ The dimming of the world while a padlock is lit.
8. _(not yet)_ The boss's name card across the screen (the name on his bar stays) and his struck-out-note bubble.
9. _(not yet, a decision)_ The lent golden blaster.
10. Already off and to stay off: the fuse fixtures, the props, the little Gong, the Great Gong.

### 4.3 Hearts: should jeopardy be simpler too?

Yes. `CARNIVAL_JEOPARDY_DESIGN.md` is right about the principle (a loss every child understands, a threat that is also a target, healing by doing) and phase 1 is now live. Its full plan adds about fourteen things: three hearts, a bubble shield, a fourth "gentle" slot, a golden heart, heart balloons, a stork, pie throwers, divers, aimed and unaimed bombs, a knock-out card with two buttons and a countdown, spilt coins to pop back, blinking mercy, a rubber band and a gentle mode. Under this document's rule it should be:

| Keep                                                                                                                           | Cut or hold back                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Three hearts**, top right, whole hearts                                                                                      | The bubble shield, the golden heart, the fourth slot (help a struggling child by throwing less, which cannot be seen)                                                          |
| **One thing can take a heart: what the villain throws at Granny**, with one orange sign, and it can be splashed out of the air | Pie throwers and divers in the waves, until the fit test says hearts help at all. "Only the villain can hurt me" is one rule; "some creatures sometimes throw things" is three |
| **One way to get a heart back: splash a heart**                                                                                | The stork and other variants                                                                                                                                                   |
| **The knock-out retries the boss by itself**, with the rewarded clapperboard beside it as Poki requires                        | Spilt coins to pop back (a fourth pickup); any coin loss at all                                                                                                                |
|                                                                                                                                | Thefts, missile coin costs and "Shhh!": with hearts on they must go, so that there is **one** kind of loss                                                                     |

So: one health meter, no shield, one attacker, one heal. That is their phase 1 with the shield taken out, and a stop there.

---

## 5. The ten ideas

Scores are impact on retention (1 to 5) times feasibility (1 to 5): judgement, with the reasons given.

### 1. Chain Splash (25; built behind `chain`)

**What.** One bomb soaks one creature. A soaked creature bursts into a splash of its own, 140 ms later, that soaks every creature its ring touches; they burst in turn. Each link shows its count where it pops (x2, x3...), pays a little more than the last, and the notes climb because each pop is a hit. A long chain ends with the band's flourish.

**Why.** It is the missing consequence (laws 1 to 3). It makes every shot a small lottery with a skill inside it: where are they closest, and is it worth waiting a second for the bunch? Peggle and Bloons are this and nothing else [4][7]. And it is what "splash" means.

**Adds to learn?** Nothing. Nobody is told; the first row of bunnies shows it.

**Removes.** The time chain on the HUD, its words, the power tiers it drove.

**Numbers** (`chain/chain.data.ts`). Reach from a burst creature's centre: 0.7 of its size plus 56 px, times 0.9 upright (a neighbour within about one and a half body widths). 140 ms a link. At most 12 links. Link n pays 6 x n extra. The count shows from 2; the flourish from 4. The boss is never soaked by a chain; a wall singer is soaked but does not pass it on.

**Risk.** Too generous and a wave vanishes in one shot (the cap, and the reach, are the knobs); with a wide or lobbing launcher it compounds. Too stingy and it is never seen. The bot's unaimed first minute made chains of 2 and 3 only: **waves must be shaped to bunch** (idea 4 and 6) or the idea is wasted.

**How we would know.** Share of plays with a chain of 4 or more in the first 30 s (target over half); the `chain` arm's survival at 60 and 120 s.

### 2. The cage pays in launchers (20; the rescue is built behind `prize`)

**What.** The one goal on screen is also the prize machine. Every padlock cracked drops the next launcher up the ladder into Granny's hands, for keeps; the third (after the villain) also frees the singer. 3 padlocks x 25 worlds = 75, and the ladder has 78. Each launcher fires its own way (the eight kinds of `CARNIVAL_LAUNCHERS.md`), and the first eight are all different, so the play changes about every forty seconds at first.

**Why.** Law 5, and this game's own best evidence: blasters are the only reward that ever changed what players did. Stickman Hook's "a new character at the end of every level" is Poki's own example of a goal that works [22]. Collection with visible holes [20].

**Adds to learn?** Nothing: the thing you already aim at gives the thing you already hold.

**Removes.** Prices, the shop, upgrades, the lent blaster, coins as money.

**Built so far.** On the rescue only: the next launcher is written into the save, shown under a NEW flag beside the freed singer, flown into her hands, and the next world opens with it (one a world). Padlocks one and two need the scene to let a part swap the rig in place: one line in `ScenePieces` (`setRig`), left to the lead because `CarnivalBase.ts` is full.

**Risk.** Three a world may be too fast to love each one (the owner's son enjoyed frequent blasters; Poki's strangers have never been given one in the Carnival at all). Start at one a world (built), test three.

**How we would know.** `prize` arm at 120 and 180 s; share of plays that fire a shot in world two.

### 3. The cuts (20; built behind `simple`)

Section 4.2. Removes about seventy of the hundred things and four fifths of the dead time. It adds nothing and costs nothing but the wave-clear coins. **Risk:** older players may miss the stamp's stars as a grade; the answer is idea 10's "best splash" at the one natural stop, not a stamp every fourteen seconds.

### 4. The first ten seconds are a dunk and a chain (16; the dunk is built under `simple`)

**What.** (a) The opening's hit comes from the player's own release, with no banner over it. (b) The first creatures to arrive are five bunnies in one slow, tight row just above the launcher, so that the second release, almost wherever it lands, pops all five: x2, x3, x4, x5. (c) The dunk pays a burst of coins so the counter moves on the very first release (today, under `simple`, it pays nothing).

**Why.** "Aha in ten seconds." The first shot teaches the gesture; the second teaches the whole game. PvZ's and Mario's rule: the first obstacle forces the verb and cannot be failed [15][27].

**Removes.** The banner, the mismatch between press and hit.

**Cost.** Half a day: a scripted first formation in the director, the coin burst, the desktop hover fix (V3).

### 5. One meter, and the MEGA SPLASH (15)

**What.** No waves to count. Every creature splashed sends a drop of water into the next padlock, which fills like a glass (a chain sends more). Creatures simply keep coming, in shapes. When the padlock is full it glows, and so does the balloon in the pouch: **the next release is the MEGA SPLASH**, whichever way it is pulled: a flood across the whole screen for about a second, everything on it pops in one great chain, the padlock bursts, the launcher inside flies to Granny. Then the next padlock starts to fill.

**Why.** Law 4. It is the calm, build, peak, reward rhythm on a 35 to 45 s cycle, caused by the player, visible from the start, with the peak reserved for the one verb. It is also the owner's "water level" and "signature power move" in one object, and it puts progress on the goal instead of beside it.

**Adds to learn?** One picture, the padlock filling. It replaces five (pips, row, stamp, stars, the lit-lock ring).

**Numbers.** Padlock one needs 14 drops in world one, padlock two 20; plus 2 a world; a chain of n gives n drops plus (n - 1). It never leaks. For the bot's pace (about 0.8 creatures a second with chains) that is a first MEGA at 20 to 28 s and a second at about 70 s. The flood pops at most 12 and is a tinted layer on slow phones. The villain comes when the second padlock has burst.

**Cost.** A day and a half: the cage's progress source, the release hook, reuse of the fuse lane's `payoffs/Flood.ts`. Behind an arm `mega`.

**Risk.** A scheduled peak can become the Concert's "celebration every second" if it comes too often: one a padlock, never more.

### 6. A world's twist is the launcher you just won (12)

**What.** The first eight worlds each have one formation that makes one launcher sing, and that launcher is the one the last rescue gave: the rapid meets streams of singles; the triple meets three abreast; the puddle meets a path everything walks along; the bouncer meets rows a hop apart; the lobber meets tight bunches; the wide one meets a scattered cloud; the piercer meets a line nose to tail. Things that ride (a creature hanging from balloons, a parachute) fall when their ride is popped and knock what is below: a chain by gravity. From world nine, formations combine.

**Why.** "Each world adds one twist", with nothing to explain: the dotted line already shows what this launcher does. Level Devil and PvZ ramp by one new thing at a time [15][22].

**Removes.** Launcher stages by rarity, POWER, coin boost: a launcher is what it does.

**Cost.** A day and a half of data in `waves/waveThemes.data.ts` (a table per place) and three or four new shapes.

### 7. Hearts, kept to one rule (12)

Section 4.3. Its place in this list is as a simplification of work already merged: jeopardy answers "nothing to lose by leaving", but it must arrive as one rule.

### 8. The band you freed plays with you (9)

**What.** A freed singer does not vanish after FREE!. It stands small beside Granny in every world after, bobbing, and its part is in the music for good, so world five opens with five parts already playing. A chain plays the next notes of Granny's tune, one a pop, so a chain of eight plays a phrase and the band answers it. The wall singers are simply big ones that burst into song instead of popping.

**Why.** The music becomes the progress and the collection becomes company: the owner's "band forming as you free singers". A tune completed by your own shots is the one reward that follows a child out of the tab. It reaches only players with sound on, which we have never measured.

**Removes.** The hidden band-level meter.

**Cost.** A day (the Show's rescued row and the orchestra's seats exist).

### 9. Swell (9)

**What.** After the pull, holding still for a moment swells the balloon in the pouch (it visibly grows and wobbles); a swollen balloon makes a wider first splash. Quick small pops against a slow big one: a choice inside the one gesture.

**Why.** It gives the pull a meaning beyond aiming, which the lock-on has largely taken over, and it is the one place a twelve-year-old can be better than a five-year-old without the five-year-old being worse off.

**Adds to learn?** A feel, discovered by accident, shown by the balloon. It replaces the invisible rule that pull length changes bomb size and count.

**Cost and risk.** A day in the sling's own files, which another helper holds. It slows the rate of fire; test it only after chains are in.

### 10. A photo, a record, and the next villain interrupts (9)

**What.** FREE! holds one frame worth calling someone over for: the singer, Granny, the new launcher and "best splash x9" (the world's longest chain, in place of the coin tally). Before the applause has finished, the next villain crosses the frame carrying the next cage and the backdrop changes behind him.

**Why.** A record of the verb's own measure is the "one more go"; a villain who interrupts is the open loop at the seam (people leave at closure). It replaces three things: the tally, the crown trophy and the magpie.

**Cost.** A day.

**Below the line.** A golden creature that turns a chain gold (cheap, later). Today's Carnival, one date-seeded world for everyone (return only; nil on a fit test). Limited bombs a wave, as Angry Birds and Peggle ration theirs: **rejected**, because it adds a counter and a fail state and stops the constant action a small child and Poki both want; restraint is paid by the chain instead.

---

## 6. Core loop v2

### 6.1 The first three minutes, second by second

Times are targets for a slow child (a shot every 1.3 s, six in ten on target). "Built" marks what an arm already does.

| t          | On screen                                                                                                                                                                                      | The hand       | In the head                                                                                                                            |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 0.0        | The thumbnail's frame, moving: the villain in mid-air with the caged frog; a hand shows the pull; a dotted line reaches him                                                                    |                | "Get him"                                                                                                                              |
| 1 to 3     | The pull; **the release hits him** (built): hit-stop, his crown flies, coins burst out of him, he tumbles away and the cage lands in the corner with three padlocks                            | Pull 1         | "I did that"                                                                                                                           |
| 3 to 4     | Five bunnies hop in as one slow, tight row just above the launcher                                                                                                                             |                |                                                                                                                                        |
| 4 to 8     | The second release: pop, ring, pop, pop, pop, pop; **x5** (built), five notes climbing, water arcing from each pop into the first padlock (a third full)                                       | Pull 2         | **"One splash, five pops."** The aha, inside ten seconds                                                                               |
| 8 to 22    | Bunches keep coming: a V of three, a pair that crosses a single, a ring of four. Each is tightest for a second, every three seconds or so                                                      | Pulls 3 to 12  | "Wait... now!"                                                                                                                         |
| 22 to 28   | The padlock is full and glowing; the balloon turns gold. Release: **MEGA SPLASH**, the screen floods, everything pops, the padlock bursts                                                      | Pull 13        | The first big moment, inside half a minute                                                                                             |
| 28 to 30   | Out of the padlock: the Bubble Blitz, NEW, into her hands; creatures are already arriving                                                                                                      |                | "It gave me that" (the first collectible, well before 45 s)                                                                            |
| 30 to 70   | The second padlock, with a launcher that throws three small bombs: streams of singles to rake. A balloon-borne piggy drifts over at about 50 s; pop the balloons and it falls on the row below | About 30 pulls | "This one does something else"                                                                                                         |
| 70 to 76   | Second MEGA; the Squirter (a fan of three)                                                                                                                                                     |                |                                                                                                                                        |
| 76 to 82   | The wall empties. A shadow. He is back, patched, with his hat on crooked                                                                                                                       |                | "Him"                                                                                                                                  |
| 82 to 112  | The villain: one bar, one weak point, three hearts, one orange sign for what he throws; his crows are a bunch to chain                                                                         |                | The only time anything can be lost                                                                                                     |
| 112 to 120 | He falls; the last padlock, one release: the cage bursts, **FREE!**, the frog leaps to Granny's side, the fourth launcher pops out; "best splash x9"                                           | Pull           | The photo                                                                                                                              |
| 120 to 126 | Before the applause ends the chef crosses the frame with the next cage; the garden wipes to the kitchen behind him. The frog is still there, playing                                           |                | "After him"                                                                                                                            |
| 126 to 180 | The Kitchen: a short dunk, things in rows on shelves (lines to chain), the new launcher's twist, the first padlock at about 150 s                                                              |                | At three minutes: four launchers, one singer, two villains met, a padlock two thirds full, a launcher's silhouette waiting in the next |

At no second of this is more than one meter moving, and at every second one is: the padlock in front of the villain.

### 6.2 The middle (a world, about two minutes)

Two padlock cycles of 35 to 45 s (fill, MEGA, launcher), the villain (25 to 35 s), the rescue (8 s). One new formation, two or three new creatures, one new singer in the band. The villain's health rises a little each world as now (14, plus 0.6 a place); padlocks need two more drops a world; from world four the villain's throws come a little faster. Nothing else changes: difficulty is how the creatures move, never a new rule.

### 6.3 The long game

- **The journey:** 25 worlds at about two minutes is fifty minutes to an hour, which is the scope Poki recommends [23].
- **The collection:** 78 launchers (the next one always a silhouette on the cage), 25 singers standing in the band. One screen for both, later, reached from a pause; never in the way of play.
- **Mastery:** the best splash of each world, kept in the save and shown at FREE!. Beating it is the reason to play a world again.
- **After the journey:** the Grand Finale's whole band, then Today's Carnival.
- **Ads, by Poki's rules:** a commercial break only at a world's seam, never before the third world or 150 s. Rewarded video (gold clapperboard, never green, beside an equal green button, never chained, nothing happens if no video played): at FREE!, "the launcher after this one as well", once a world; and the knock-out's revive.

---

## 7. Arms and telemetry

### 7.1 The arms

The prototypes read their own switch (`src/scenes/carnival/verb/verbArms.ts`: `?arm=simple:on`, `chain:on`, `prize:on`, or `v2:on` for all three; off without a link). To deal one in a fit test it becomes a factor in `src/systems/btFactors.ts`: add its definition to `BT_EXPERIMENTS` in `experiments.data.ts` and its name to `BtFactor`, and have `verbArms.ts` return `btOn(name)`. Three lines each; left undone here because the jeopardy helper was changing those two files the same afternoon.

**The factorial I would run first** (500 plays, each factor read on about 250 against 250, as `BREAKTHROUGH_STRATEGY.md` E1): `chain`, `prize`, `simple`, `jeop`, with `open` and `tempo` on for everyone and `fuse` off. What 250 against 250 can see: about nine points at the 60 s mark, about six at 180 s.

| Factor   | Off                         | On                 | Read first                                          |
| -------- | --------------------------- | ------------------ | --------------------------------------------------- |
| `chain`  | One pop a shot              | Chain Splash       | Alive at 60 s and 120 s                             |
| `prize`  | No launcher is ever won     | One at each rescue | Alive at 180 s; shots fired in world two            |
| `simple` | Today's screen and ceremony | The cuts           | Alive at 30 s and 60 s; first-minute leaving        |
| `jeop`   | Coin losses                 | Hearts             | Alive at 120 s and 180 s; leaving after a knock-out |

Later arms, one at a time: `mega` (idea 5), `shape` (idea 6), `swell` (idea 9).

### 7.2 Events

Short fixed names, through `funnelBreakthrough.ts`, inside the 120-name budget (about 14 new):

| Name                                                            | When                                        |
| --------------------------------------------------------------- | ------------------------------------------- |
| `chain/3/start`, `chain/5/start`, `chain/8/start`               | The first chain of that length in a session |
| `prize/1/complete` ... `prize/4/complete` (4 and over together) | The nth launcher won                        |
| `lock/1/complete`, `lock/2/complete`, `lock/3/complete`         | Padlocks of the first world                 |
| `mega/1/complete`                                               | The first MEGA SPLASH                       |
| `world/2/start`, `world/3/start`, `world/4/start`               | A first shot in that world                  |

The prototypes already write `[verb] chain N` (for 4 or more) and `[verb] prize <id>` to the console, which every playtest recording's data file keeps, so the first playtest can be read without a new event name.

**What to watch in recordings:** does a hand start waiting for the bunch (a pause before release that was not there before)? When the new launcher lands, is the next pull quicker? Does anyone look at the corner cage before it glows?

---

## 8. The build, in phases for helpers

Each phase is shippable behind its arm; none needs new paintings.

| Phase | What                                                                                                                                                                                                                       | Arm                        | Size          | Notes                                                         |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------------- | ------------------------------------------------------------- |
| 0     | The cuts; Chain Splash; the launcher at the rescue                                                                                                                                                                         | `simple`, `chain`, `prize` | **Done here** | Section 9                                                     |
| 1     | Chain made to happen: the scripted first row; tight formations in wave one; the bot taught to wait for a bunch and a distribution of chain lengths per launcher at both sizes; reach and cap tuned; the three chain events | `chain`                    | 1 day         | The bot must model chains before any number is trusted        |
| 2     | Launchers at padlocks one and two, in place: `setRig` on `ScenePieces` (the lead's one line), the slam, art fetched ahead; the lent blaster off under the arm; the rewarded "one more" at FREE!                            | `prize`                    | 1 day         |                                                               |
| 3     | One meter and the MEGA SPLASH                                                                                                                                                                                              | `mega`                     | 1.5 days      | Cage progress from splashes; `Flood` reused; no world dimming |
| 4     | The opening: the dunk unconditional, coins from it, no banner; desktop hover fix                                                                                                                                           | `open`                     | 0.5 day       |                                                               |
| 5     | Formations for the first eight worlds; riders that fall                                                                                                                                                                    | `shape`                    | 1.5 days      | Data and three or four shapes                                 |
| 6     | The band stands with you; the tune in a chain                                                                                                                                                                              | `band`                     | 1 day         |                                                               |
| 7     | Hearts brought down to one rule                                                                                                                                                                                            | `jeop`                     | 0.5 day       | With the jeopardy helper                                      |
| 8     | The FREE! photo, best splash, the next villain crossing; trophy and magpie off under the arm                                                                                                                               | `seam`                     | 1 day         |                                                               |
| 9     | Swell                                                                                                                                                                                                                      | `swell`                    | 1 day         | In the sling's files                                          |

Rules for every phase, as before: a pure rules file with a unit test, every number in a data file, no file over 300 lines (`CarnivalScene.ts`, `CarnivalBase.ts`, `waveDirector.ts` and `ColdOpen.ts` are at the limit: hook through `CarnivalExtras.ts`), off is exactly today, screenshots at both sizes.

---

## 9. What was built, and what was seen

On `verb-design` (not pushed), with `main` as it stood late on 22 December merged in twice (hearts on by default, the painted catapult launchers, the second QA's fixes, the performance pass).

**Code.**

- `src/scenes/carnival/verb/verbArms.ts`: the switches. `simpleRules.ts` (pure): which floats and banners survive, and the beats between waves.
- `simple` gates: `CarnivalHud.ts` (banners filtered, no pips, no chain meter), `CarnivalFx.ts` (only numbers float), `impact/showImpact.ts` (the count of hits close in time is not floated under `simple` or `chain`), `TargetMark.ts` (no marks), `waves/WaveShow.ts` (no row, meter, stamp, stars or bonus), `waves/WaveFlow.ts` and `waveDirector.ts` (the beats are a setup option), `CarnivalExtras.ts` (soak-to-find sits out), `coldopen/ColdOpen.ts` (the player's shot is the hit).
- `chain`: `chain/chain.data.ts`, `chainRules.ts` (pure: reach, who is soaked, the book of chains), `ChainSplash.ts` (watches creatures through the blaster's own list and delivers a soaking as a hit through the blaster's host, so reactions, pay and sounds are the game's own).
- `prize`: `prize/prizeRules.ts` (pure: the next launcher, the save after it, the show's beats), `LauncherPrize.ts` (writes the save at the cage's burst, shows the launcher with the FREE! wrap-up, fetches its pictures ahead).
- Tests: `tests/unit/verbSimple.test.ts`, `carnivalChain.test.ts`, `launcherPrize.test.ts` (22 tests). On the merged tree: `tsc` and eslint clean, vitest 3,262 passed in 294 files, `npm run build` and `npm run budget` pass (7.45 MB initial, 558.8 KB under the cap), no `src` file over 300 lines. (`prettier --check` flags one test file that came with `main`, `tests/unit/launcherRules.test.ts`; nothing of this branch.)

**Seen in the pane, hand-stepped, sound off** (pictures in `reports/verb1-*.jpg`):

- `simple`, 414x896: the screen is the coin counter, the cage, the creatures and Granny's hands (`verb1-414-simple-hud.jpg`); against today's busiest frame (`verb1-414-today-busy-35s.jpg`) and an empty wall nine seconds in (`verb1-414-today-empty-wall-9s.jpg`). The first-minute figures are in section 1.4.
- The opening under `simple`: the villain hung through a pull of nearly a second and was hit by the release (seen in state and on screen); the bomb's stain was on his chest.
- `chain`, 414x896: five cupcakes placed 105 px apart; one bomb on the first; they popped left to right about 150 ms apart with rings, and "x4", "x5" showed (`verb1-414-chain-mid.jpg`, `-end.jpg`). At 1280x720 a staged row of six bunnies and whatever stood near went to x12, the cap (`verb1-1280-chain-*.jpg`): too generous there, to be tuned in phase 1.
- `prize`, 414x896: from a fresh save, the first rescue wrote `bubble_blitz` into the save as owned and selected; the Garden then opened with it in her hands (its launcher read as the rapid kind, three small bombs a shot; the bombs themselves were not watched); the second rescue showed the Squirter under NEW beside the frog, flew it to her hands (`verb1-414-prize-held.jpg`, `-landed.jpg`), and the Kitchen opened with it in her hands, its launcher reading as the triple kind (`verb1-414-next-world-new-launcher.jpg`).
- With no arm in the link: pips, banners and marks as before, no part made, no save written.

**Not done, not checked.**

- Nobody played it. No sound. No phone. The chain was seen on staged rows; in unaimed play the bot only made chains of two and three.
- The boss and the rescue were reached by debug commands in the `prize` checks, so the play between was not looked at again with the arms on.
- `simple` drops the wave-clear coins, so coin totals fall; nothing is priced in coins in the Carnival.
- With hearts on by default (after the merge) `v2` was looked at once: counter, three hearts, cage, creatures and the catapult, and a staged row of five bunnies going x3 then x5 (`verb1-414-v2-chain-hearts-*.jpg`). No knock-out, heart balloon or boss was played with the arms on.
- The chain's count is small on a phone; a long chain's flourish was not heard.
- Under `prize` a player's real save is written (a launcher owned and selected). That is the point, but it means a tester's own save changes.
- On desktop the hover still fires the opening's shot (V3); under `simple` only the press was changed.
- `CLAUDE.md` was not touched: it has no Carnival paragraphs yet and others were writing the same afternoon.
- Commits carry "Co-Authored-By: Claude Fable 5.2", the model that wrote them, not the Sonnet line asked for.

---

## 10. For the owner to decide

1. **Play `?verb=carnival&arm=v2:on` on the phone**, then each arm alone. A thing that cannot be felt by the person who asked for it will not be felt by a stranger.
2. **Which arms go into the next fit test.** My order: `chain`, `prize`, `simple`, with `jeop`.
3. **Coins.** With launchers coming from the cage, coins are only a score. Keep the number (children of seven and up like it rising) or replace it with "best splash" and have no currency at all. I would keep it for one test and then decide.
4. **Three launchers a world, or one.** One is built. Three makes the first collectible arrive inside 45 s and uses the whole ladder in 25 worlds.
5. **The lent golden blaster** in the first quarter-minute: it is a taste of the far end, and also a third thing on screen and a moment of "which is mine?". With a launcher for keeps at the first padlock I would take it out.
6. **Hearts from the villain only**, with no shield, until a fit test says hearts help (section 4.3).
7. **The words that stay.** I kept PERFECT!, BOSS DOWN!, It got away! and FREE!. All four could go; none is needed to play.

---

## 11. Adopted (22 December 2026, evening, branch `v2adopt`)

The owner played `?verb=carnival&arm=v2:on` ("plays great, feels fun") and decided: **go with all of this document's recommendations**. This section records what that changed in the code; sections 0 to 10 above are kept as written, so where they say "off by default", "not fixed" or "for the owner to decide", this section wins.

### 11.1 Core loop v2 is the Carnival

- `chain`, `prize` and `simple` are **on** for every `?verb=carnival` link. They are now factors like the others (`src/systems/btFactors.ts`, definitions in `experiments.data.ts`; `verb/verbArms.ts` reads `btOn(...)` and caches it). `?arm=chain:off`, `prize:off`, `simple:off` switch one off; `?arm=v2:off` switches all three off (one named beside it still wins for itself: `?arm=v2:off,chain:on`).
- **The factorial a fit test deals is now `chain`, `prize`, `simple`, `jeop`** (`BT_EXPERIMENTS`), as section 7.1 proposed. `open`, `tempo` and `fuse` are settled (`BT_SETTLED`): the cold open and the tempo lock are on for everyone and the static fixtures are off; a test link can still force them, but `?bt=deal` and `BT_TEST` no longer deal them. Four dealt factors is also the most the event-name budget holds (each costs two names a survival mark).
- What every Carnival player gets when nothing is forced or dealt is one table, `CARNIVAL_ARMS`: chain, prize, simple, jeop, open and tempo on; fuse off.

**What a plain build does.** A plain `npm run build` (the zip that goes to Poki) has no test links: `pageSearch()` is empty there, `carnivalLink` answers null, and `BootScene` starts the Carnival only for that link. So **a plain build cannot reach the Carnival at all**: it launches the Colour-In Tour as before, and every Carnival factor reads `off` there (`PLAIN_BUILD_ARM`) with nothing asking. Nothing in this branch changes that. Putting the Carnival in front of Poki's players takes two switches, both the owner's call and neither built:

1. **A launch switch** (none exists): `BootScene` must start `CarnivalScene` without the link. If it is made inside `carnivalLink` (the one place that says "the Carnival is the game"), the factors follow by themselves and everyone gets `CARNIVAL_ARMS`.
2. **`BT_TEST`** in `experiments.data.ts`: `true` deals `chain`, `prize`, `simple` and `jeop` at 50% each (the factorial of section 7.1, with `open` and `tempo` on and `fuse` off for everyone) and reports each player's arms; `false` with the launch switch gives every player the whole of core loop v2 with hearts.

Tests: `tests/unit/btArmsWiring.test.ts` (the link, forcing, `v2`, dealing, the plain build, a fit-test build), `verbSimple.test.ts`, `experimentsFactorial.test.ts` (the four dealt factors are independent and inside the name budget).

### 11.2 What was built on the branch

- **Coins are score only.** Hearts are three; only a villain, the boss or a minion takes one (no shield, no golden heart, no coin spill, thefts or missile coin costs); a heart balloon heals; a gold revive once a world and the green auto-retry stay. PERFECT!, BOSS DOWN! and "It got away!" are cut (FREE! remains only as the `win:off` fallback).
- **Launchers: three a world** (one per padlock, `prize/`; 75 of 78, the last three at the Finale). The lent golden blaster goes once the first launcher is won; a save that owns blasters is given the next un-owned in ladder order.
- **Faults of section 1.5**: no hit on the villain's touch-down, no WAVE banner over the opening, a desktop hover never fires, the world is not dimmed while a padlock is lit, no "no" bubble on the boss, the Great Gong's word outranks BIGGER SPLASH!. The boss entrance is one thing at a time (the band slips away, his shadow looms over an empty stage, he lands in the pose his cold open used); a lost boss keeps the padlocks already broken (the `win` gloat replaces the lost-boss beat; with `win:off` he leaves upright and the cage stands as it was).
- **Chain caps** 7 sideways and 5 upright (`maxLinksFor`); a chain only pops creatures wholly in view. **Formations** (`waves/formations.ts`, `formationRules.ts`): with chain on, a wave's creatures arrive as whole groups that move in step and are hurried onto the stage (a row or fan for bombs, a line for a piercer, a crowd for a puddle or lob), and waves throw 1.5 times as many, in whole groups.
- **Cold open** (`coldopen/`): the villain arrives with menace, snatches the singer, leaves by himself with a look back, the small cage stays in the corner and wave 1 begins; a splash only makes him flinch and glare; a tap skips; shorter on repeats and later worlds. The boss at the end echoes the pose.

### 11.3 Resume

A freed world is saved (`carnival/resume.ts`: `keepFreed` records three stars, so `isPassed` and `nextPlace` agree). A launch starts at `nextPlace(save)` with its cold open, not the Garden, unless a `?place=` names one. The teaching hand shows only while no world has ever been freed. Not changed: a plain build still cannot reach the Carnival (11.1).

---

## Appendix: sources

Read by research helpers on 22 December 2026 unless marked; quotations are as returned to them and should be checked before being used anywhere public.

1. Peter Vesterbacka on the pull-back, Discover: https://www.discovermagazine.com/72-the-bird-watcher-13041
2. Angry Birds, development notes (structures moved away to raise anticipation; early testers "clueless" until the slingshot): https://en.wikipedia.org/wiki/Angry_Birds_(video_game)
3. Making an Angry Birds level (star thresholds on a skill shot), Pocket Gamer: https://www.pocketgamer.com/angry-birds/exclusive-the-making-of-an-angry-birds-level/
4. Peggle's patent (rising pitch, Extreme Fever, named shots and their scores): https://patents.google.com/patent/US8128476
5. How Extreme Fever began, Gamezebo: https://www.gamezebo.com/news/peggle-how-a-spark-started-a-fever/
6. The making of Peggle (the goal cut to 25 pegs), PC Gamer: https://www.pcgamer.com/the-making-of-peggle/2
7. Stephen Harris on Bloons, Engadget, 2007: https://www.engadget.com/2007-04-20-in-the-flash-bloons.html
8. Fruit Ninja beginner's guide (a combo is three or more in a swipe), Halfbrick: https://www.halfbrick.com/blog/the-ultimate-beginners-guide-to-fruit-ninja
9. Luke Muscat on quick retry loops, Game Developer: https://gamedeveloper.com/business/making-prettygreat-mobile-games-with-the-creator-of-i-fruit-ninja-i-
10. Zuma: https://en.wikipedia.org/wiki/Zuma_(video_game) ; Puzzle Bobble: https://en.wikipedia.org/wiki/Puzzle_Bobble
11. Luxor post-mortem (no negative actions), Game Developer: https://www.gamedeveloper.com/pc/casuality-i-luxor-mah-jong-quest-fish-tycoon-i-devs-talk-postmortems
12. Iwata Asks, Wii Sports: https://iwataasks.nintendo.com/interviews/wii/wii_sports/0/2/ and /0/3/
13. Efim Voinov on Cut the Rope, PocketGamer.biz: https://www.pocketgamer.biz/zeptolab-cto-efim-voinov-on-how-its-million-selling-cut-the-rope-was-inspired-by-a-yo-yo-ninja
14. Semyon Voinov interview, Game Developer: https://gamedeveloper.com/business/interview-i-cut-the-rope-i-gets-a-not-sequel-with-i-experiments-i-
15. George Fan's ten tutorial tips, GDC 2012, Game Developer: https://gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan
16. Vampire Survivors wiki, Mad Forest and Evolution (boss chests at 19 of 30 minute marks is the helper's count): https://vampire.survivors.wiki/w/Mad_Forest
17. Balatro's staged scoring, Game Maker's Toolkit: https://gmtk.substack.com/p/balatros-cursed-design-problem
18. The making of Crossy Road, PocketGamer.biz: https://www.pocketgamer.biz/making-of-crossy-road/
19. Crossy Road, sharing and retention: https://www.pocketgamer.biz/crossy-road-sharing-retention/
20. Pokemon GO's Pokedex states: https://scopelyexplore.helpshift.com/hc/faq/1089-viewing-the-pokedex/
21. Blumgi developer spotlight, parts 1 and 2, Poki: https://poki.com/blog/developer-spotlight-blumgi-games-part-1
22. Poki, building web games in 2026: https://poki.com/blog/building-web-browser-games-2026
23. Poki's engagement guide: https://developers.poki.com/guide/engagement ; rewarded-video rules: https://developers.poki.com/guide/requirements-quality
24. Jansen and others, 2014 (ages four to six recognise at most three items at once): https://dare.uva.nl/id/b6f11c84-f4d8-46e9-804f-59beb41c9f29
25. Simmering and Perone, 2013 (one to two items in the preschool years): https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2012.00567/full
26. Cowan, 2001 (about four chunks in adults): https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/magical-number-4-in-shortterm-memory-a-reconsideration-of-mental-storage-capacity/44023F1147D4A1D44BDC0AD226838496
27. Super Mario Bros World 1-1: https://en.wikipedia.org/wiki/World_1-1
28. Nielsen Norman Group on children's physical development (targets of 2 cm, dragging is hard under five): https://www.nngroup.com/articles/children-ux-physical-development/
29. Voodoo's guide to simple games, GameAnalytics: https://www.gameanalytics.com/blog/voodoo-guide-mobile-game-design-keep-things-simple

Not found by the helpers, and so not claimed here: any study comparing hearts with bars for children; Angry Birds' instant retry and level lengths; what share of Poki players have sound on.
