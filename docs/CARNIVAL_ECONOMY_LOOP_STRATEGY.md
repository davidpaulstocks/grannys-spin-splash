# The whole loop: get rich, save up, splurge, unwrap, feel it (2026-12-23)

**What this is.** The design of record for the Carnival's economy loop as one simple, lavish thing a child can follow: splashing makes gold, the gold piles up, the pile is thrown at a present, the present bursts open on a new launcher with a big loud name, and the next shots feel different. It extends `docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md` (built on `unlock1`, now on `main`), which covered the approach and the reveal but left the money invisible. Strategy and design only; two engineers build it (section 10).

**The owner's brief (2026-12-23, after playing the unlock build).** "You earn money, you spend money, you upgrade the gun, it feels different, then you're working towards the next gun. The working-towards-the-next-gun bit looks quite good, but there's more we could do to show you're gradually building the bar, then you're nearly there, then the big reveal where you get the gun, and then it feels DIFFERENT. Right now it's not clear you're SPENDING the money you've saved up." The ribbon (a blue pill with tier dots) is underwhelming: he wants dramatic, exaggerated lettering for the launcher's NAME, and a clear economy: a purse number, a price on the next launcher, a visible "-price" spend.

**And the feeling he wants (the same day).** "SHOW THE MONEY. This should feel like you're getting RICH: you're earning money, you're spending money, like a kid who's making tons of money, earning cash, then SAVING UP and SPLURGING on this big, elaborate, outrageous present you're buying for yourself."

**Why the money is invisible today** (read from `main` at `0d5d8a45`). With the unlock moment on, `LauncherShop._buy` no longer pours coins or plays a sound: the gold is subtracted in one line, the bar is told `spend()` (a white flash in a corner 101 CSS px wide) and the launcher bursts out of the player's splash. There is no number on screen that could be seen to fall (`CarnivalHud._counterOn` is off while launchers are bought), no price anywhere, nothing that looks like wealth, and nothing travels from "my gold" to "my new launcher". The player is handed something; they do not buy it.

**Not played, heard or seen on a phone by the author.** Sizes are worked out from the layout code; a 414 x 896 phone shows one logical px as 0.575 CSS px. Another helper (`hits3`) is re-pricing the ladder from about 1,000 to about 1,000,000,000 while this is written, so this document speaks in shares of a price and in magnitudes (K, M, B), not in particular prices.

## Contents

0. The answer in one page
1. The money you can see
2. EARN: getting rich
3. SAVE: saving up
4. SPEND: the splurge
5. REVEAL: unwrapping it
6. FEEL, and the next target
7. How it reads in two seconds for a six-year-old
8. What it must never look like
9. How it stays out of the way of play
10. Who builds what
11. Art and sound list
12. Measurement
13. Risks, and decisions for the owner
14. Sources

---

## 0. The answer in one page

**The fantasy.** A kid who is making tons of money, saving it up, and blowing the lot on one big, outrageous present for themselves. Then doing it again, with a bigger number.

**One group on the screen tells the story, left to right:** my money bag and its number, the bar, the next launcher and its price. Beside the launcher in her hands, the stash grows.

```
                                        hearts  hearts  hearts
   (fat money bag) 1.85M   [========gold=======|---]   ( next launcher )
                                                 [ 2.4M ]      3/90
        the purse              the bar, three notches     ring, price tag, pip

   ...

   [stash: stacks, bars, a bag]      (the launcher in her hands)
```

**Five beats.** One idea, one picture and one sound each.

| Beat       | The idea                       | What is seen                                                                                                                                                                                                                                                                                                                       | What is heard                                                                                        | How long                                  |
| ---------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **EARN**   | Splashing makes me rich        | Every splash throws gold with a glint: coins for a little, gold bars for more, money bags for a lot. It all flies to the money bag, which jiggles and gets fatter; the number rolls up like a counter                                                                                                                              | A soft ching for each piece; a brighter one for a bar or a bag                                       | every splash                              |
| **SAVE**   | It is piling up toward that    | The bar passes three notches; the next launcher's dark shape colours in from the bottom; its ring warms; at each notch a stack of gold drops onto the stash beside the launcher. From 60% the launcher glows (built). At 90% the bag trembles with coins poking out; at full it shakes: READY (built)                              | A rising note at each notch, in the band's key; at READY the band's chime climbs a note a beat       | 17 to 90 s and more                       |
| **SPEND**  | I blow the lot on a present    | At the player's own splash a big wrapped present drops in, the launcher's picture on its label, its price on a big gold tag. Gold showers into it from the bag and from the stash; the bag deflates, its number rolls down, a gold "-2.4M" pops from it; the tag counts down to 0 and is stamped with a green tick; the bar drains | A till's ka-ching, deeper the bigger the price; a run of rising tinks; a slam as the tick is stamped | 0.55 s                                    |
| **REVEAL** | I unwrap it, and it has a name | The present bursts: the lid and the bow fly off, paper and confetti everywhere, the price tag spins away. Out springs the launcher over its tier's rays; its NAME slams in under it in huge cartoon lettering; under the name a green up-arrow and a POWER number rolling up from the old launcher's                               | A pop and a rip, then the chime (built)                                                              | 0.52 s held (longer by tier), 0.32 s dive |
| **FEEL**   | It is better                   | The catch and the swell (built); the next shot is the power shot (built); the four after it still land with an extra ring and a heavier splash. Then the ring shows the next dark shape and its price, with the gold left over already in the bar                                                                                  | The ta-DA (built); heavier splashes for five shots                                                   | the next five shots                       |

**The decisions.**

1. **The purse is a fat money bag with a gold number**, inside the reward group at the bar's left end. It is the one number on screen, it rolls, and the bag swells with the bar.
2. **Gold comes in three sizes of thing, never as a bigger number alone**: coins, gold bars, money bags. More money looks like more, and richer.
3. **The price hangs on the next launcher** as a small gold tag on its ring.
4. **Saving is a stash you can see**: stacks, bars and a bag drop onto a little shelf beside the launcher as the bar passes its notches.
5. **Spending is a splurge on a present.** A wrapped box with the launcher's picture on its label; the bag and the stash empty into it in a shower; a tick is stamped on its price; it bursts.
6. **It is a present, never a lucky dip.** The label shows the launcher that has been on the ring all along. Nothing is random.
7. **The "-price" is gold, not red.** Spending saved gold is the good news.
8. **The splurge adds 0.55 s** before the reveal: open to caught is about 1.39 s for a common launcher (it was 0.96 s). Input stays live.
9. **The name replaces the pill**: one baked picture of huge, tilted, outlined, extruded letters in the tier's colours.
10. **"Upgrade" is a picture, never the word**: a Mint Green up-arrow, the lightning bolt the menus already use for POWER, and the POWER number rolling up, with "+N" beside it. **No percent sign** (section 5.3).
11. **Big numbers are celebrated**: the first time the bag's number becomes millions, and then billions, it gets a rosette, a gold shower and a richer bag.
12. **The next target is there within 0.6 s of the catch**, with the leftover gold already in its bar.

---

## 1. The money you can see

Wealth must be something to look at, in pictures that get richer as the amounts do. All gold, no currency symbols, no banknotes.

| Piece           | Looks                                                                                      | Means                                           | Flies from                             |
| --------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------- | -------------------------------------- |
| **Coin**        | The painted gold coin (as now)                                                             | a little: under 3% of the next launcher's price | every splash                           |
| **Gold bar**    | A chunky ingot with a gloss, ink outline                                                   | more: 3% to 15%                                 | a long chain, a big creature, a treat  |
| **Money bag**   | A small round sack with a gold coin on it                                                  | a lot: 15% or more                              | a padlock breaking, a villain beaten   |
| **The purse**   | The fat money bag in the reward group, with the number                                     | everything I have                               |                                        |
| **The stash**   | Stacks of coins, bars and a bag on a shelf beside the launcher                             | how near I am                                   | drops in at the bar's notches          |
| **The present** | A big wrapped box with a bow, the launcher's picture on its label, the price on a gold tag | what I am buying                                | drops in where the player's shot lands |

**Sizes are by share of the price, so they keep meaning as prices grow.** A splash that pays a hundredth of the next launcher throws coins at launcher 2 and at launcher 80; a padlock always throws bags.

**The number.** `formatCount(value, 5)`: "950", "12.4K", "1.2M", "3.4B", never more than five characters, on the purse, the price tag and the "-price" alike. It rolls like a counter: the figure eases to the true amount and every digit that changes hops 4 px and settles.

**Magnitudes are milestones.** The first time in a session that the purse's number becomes millions, and then billions, while the player is playing:

| What          | K (thousands)           | M (millions)                                                         | B (billions)                                     |
| ------------- | ----------------------- | -------------------------------------------------------------------- | ------------------------------------------------ |
| On the number | the K pops with a glint | a gold rosette is pinned under the M and stays for the session       | a bigger rosette under the B                     |
| The purse     | the cloth bag           | becomes a bigger sack with a gold band                               | becomes a treasure chest, spilling coins         |
| The screen    |                         | gold rains across the top for 1.2 s (20 pieces), the edges glow gold | the same with 30 pieces and bars among the coins |
| The band      |                         | its fanfare accent                                                   | its fanfare accent, twice                        |

Never within 2 s of READY or of a splurge (it waits its turn); half the pieces on a phone. A price that is the first in millions or billions wears the same rosette on its tag, so a million-gold launcher is seen coming a whole bar ahead. The letter is the number's own unit, not a word.

---

## 2. EARN: getting rich

| What                                      | Decision                                                                                                                                                       | Numbers                                                                                              |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Where the purse is**                    | Inline at the left end of the gold bar, in the same group under the hearts. The old top-left counter stays off                                                 | Bag about 56 px; number at the `displayM` tier (32 px), Sunny Gold on Ink, `GlyphRow` (baked glyphs) |
| **The bag swells**                        | Its girth follows the bar: the fuller the bar, the fatter the bag                                                                                              | Width x1.0 at empty to x1.3 at full; height to x1.12                                                 |
| **Every arrival**                         | The bag jiggles and the number rolls                                                                                                                           | Squash 8% over 120 ms; glyphs refreshed at most every 50 ms; the bar's own 180 ms ease               |
| **Every splash throws gold with a glint** | The coins of a splash burst out as now, with one gold four-point glint where it landed. Bigger pay throws bigger pieces (section 1)                            | Glint 180 ms; at most 8 coins a splash (as now); a bar or a bag in place of the coins it is worth    |
| **Chains throw bursts**                   | From the third link of a chain the burst is wider and brighter; at the chain's marks (5, 10, 20, 35) a gold bar flies with the coins                           | Burst 1.4 times as wide; one bar a mark                                                              |
| **A padlock or a villain**                | Money bags, bars and coins fly to the purse, and a gold "+N" pops from it (the mirror of the spend's "-N")                                                     | Padlock: 2 bags, 4 bars, 10 coins. Villain: 3 bags, 6 bars, 12 coins                                 |
| **Where it all goes**                     | To the bag, a fixed home the eye can learn. Gold taken (a thief, a missile) leaves from the bag, which flinches, so a theft reads as "he took MY gold"         |                                                                                                      |
| **The "+N" at a splash**                  | Stays where the splash is (as now), in the purse's colour, which ties the two together [1]                                                                     |                                                                                                      |
| **Upright, sideways**                     | The same group. Upright the bar narrows from 176 to about 150 px so the purse clears the cage's column; the HUD's no-overlap test covers it at every view size |                                                                                                      |

Why a number at all, when the bar was approved as "the coin feedback" this morning: a bar shows how near; a number shows how much, and that something was _taken away_. A fall from 2.65M to 250K is a spend. A bar going from full to a tenth is a bar being reset.

---

## 3. SAVE: saving up

The owner: "there's more we could do to show you're gradually building the bar, then you're nearly there." Five things make the saving visible. Four are in the reward group or on the launcher; the fifth is the stash.

### 3.1 The shape colours in

Today the next launcher is a dark shape until 75% and then, all at once, in colour (`BAR.silhouetteUntil`). **New: its colour rises from the bottom with the gold.** Two pictures in the ring, the dark shape and the coloured one, the coloured one cropped to the bar's share from the bottom up. The line between dark and colour is the gold's level, drawn again where the prize is.

### 3.2 Three notches, and what happens at each

| Share           | In the reward group                                                                                                                                              | The stash, beside the launcher                    | At the launcher                                         | Sound (3.5)            |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------- | ---------------------- |
| **25%**         | The first notch pops into six sparks of the tier's colour; the bar's frame flashes; the ring swells 1.15 times and settles over 260 ms; the ring's glow steps up | a stack of coins drops onto the shelf and bounces |                                                         | the scale's first note |
| **50%**         | The same at the second notch                                                                                                                                     | two more stacks, taller                           |                                                         | its third              |
| **60%**         |                                                                                                                                                                  |                                                   | WARM begins: it glows in the next tier's colour (built) |                        |
| **75%**         | The same at the third notch; the price tag begins a slow nod                                                                                                     | two gold bars laid across the stacks              |                                                         | its fifth              |
| **90%**         | A sheen sweeps the bar; the bag trembles, two coins poking out of its mouth                                                                                      | a money bag lands on top                          | sparks rise from the fork (built)                       | fifth, then the octave |
| **100%: READY** | The price tag takes a Mint Green rim; tag and bag shake together at 3 Hz                                                                                         | the whole stash gleams (a glint every 300 ms)     | the flare (built)                                       | the riser              |

A notch is crossed once a bar. A burst of gold that crosses two at once plays them 120 ms apart, low to high.

### 3.3 The ring warms

The ring's glow, in the tier's colour, steps with the notches: 0.12 below a quarter, 0.20, 0.30, 0.42 from three quarters, 0.55 from 90%, then READY's pulse (today it is 0.12 until full).

### 3.4 The stash

A little wooden shelf at the launcher's side with her gold on it: the picture of saving up, down where the launcher is.

| What           | Decision                                                                                                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Where          | Upright: at the launcher's left, its base 24 px above the bottom edge, at most 170 px wide and 200 tall. Sideways: 300 px left of the launcher. Behind the launcher's own picture (depth 39) |
| What           | Up to ten baked pictures: coin stacks, bars, a bag. They arrive at the notches (3.2), each dropping 60 px with a bounce and a clink                                                          |
| At READY       | It gleams; nothing else moves                                                                                                                                                                |
| At the splurge | **It is thrown.** Every piece leaps off the shelf into the present, as a second stream from below while the bag pours from above (section 4)                                                 |
| Afterwards     | The shelf is empty. If the gold left over is already a quarter of the next price, the first stack drops straight back                                                                        |
| On a phone     | The same pictures, no gleam                                                                                                                                                                  |
| Which side     | Left, where a right thumb does not cover it. Mirrored for a left thumb later (the unlock strategy's placement rule 5)                                                                        |

It is the fifth way the same progress is shown (the bag's girth, the bar, the shape, the ring's glow, the stash), which is why it is the first thing to cut if the screen reads busy (section 13).

### 3.5 The band leans in

The approach should be heard in the band's own voice, in time and in key.

- **Notch notes** are played by the band's own chime (the palette role `chime`, as the coins' song is) on the next half beat, through `audioOrchestra.cue`: degrees 1, 3 and 5 of the key at 25, 50 and 75%, and 5 then 8 at 90%.
- **READY's riser** is the same chime climbing the scale one note a beat (two a beat from the fourth beat) from the moment READY begins until the present opens, at most 2.6 s. The synthesised riser stays under it at half its gain. When the present bursts, the reveal's chime lands on the chord: the run resolves.
- No change to `CarnivalMusic.ts`: the hooks are `audioOrchestra.cue` and `beatPhase()`, both public.

---

## 4. SPEND: the splurge

The beat that is missing today. `t0` is the landing of the shot that opens the prize (or the pouch opening); real milliseconds.

| At (ms after `t0`) | At the player's splash (where the eyes are)                                                                                                                                                                 | The purse and the stash (where the gold was)                                                                                        | Sound                                                                                    |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 0                  | **A big wrapped present drops in** with a bounce (200 ms): the box in Cloud, its lid, ribbon and bow in the tier's colour, **the launcher's own picture on a white label**, **its price on a big gold tag** | A gold **"-2.4M"** pops out of the bag, tilted, rises 30 px, gone by 900 ms. The HUD's own price tag hides                          | **Ka-ching**: a till's two-note ring over a click, lower and longer the bigger the price |
| 60 to 500          | **The gold shower lands in it.** At each arrival the present jiggles and swells 2%, and its tag counts down                                                                                                 | **The bag pours** along arcs from above and **the stash leaps** from below. The bag deflates, its number rolls down; the bar drains | A run of **tinks**, each a step higher; a falling **whoosh** as the bar drains           |
| 520                | The tag reads **0** and a **Mint Green tick is stamped on it**: the tag squashes flat and springs back                                                                                                      | The bag is thin, the shelf is bare                                                                                                  | A **slam**: a thud with a bell on it                                                     |
| 550                | **REVEAL** (section 5): the present bursts                                                                                                                                                                  | The ring is empty until the next shape pops in (section 6)                                                                          | A pop and a rip of paper, then the chime (built)                                         |

**How much gold is in the shower** (by the price, so a dearer launcher is paid for more richly):

| The price   | From the bag                     | On a phone      |
| ----------- | -------------------------------- | --------------- |
| under 1M    | 14 coins                         | 8 pieces in all |
| 1M to 1B    | 10 coins and 5 gold bars         | 8               |
| 1B and over | 8 coins, 4 bars and 3 money bags | 8               |

plus whatever is on the stash (up to ten pieces; five on a phone).

**Decisions inside the beat.**

- **It is one transfer seen from both ends.** The purse falls by exactly what the tag counts down by, and the gold in flight joins them. A child needs neither number: my gold flies out of my bag and off my shelf into the present, and the present wakes up.
- **The present is known.** Its label carries the launcher that has been on the ring through the whole bar. It is a thing bought, not a thing won.
- **The "-price" is gold with an ink outline, not red.** Red in this game is a heart lost.
- **The ka-ching's pitch is the price.** Its bell starts at C6 for a price of a thousand and falls an octave for every thousandfold (C5 at a million, C4 at a billion), moved to the nearest note of the band's chord; from a million a soft thump sits under it; its rattle runs from 200 ms to 500 ms. A dear launcher sounds dear.
- **The world is slowed for the first 300 ms** (as the opening is now) and running again before the burst, so the burst lands at full speed.
- **A press cannot skip the splurge**: the earliest a press sends the launcher on is 700 ms, after the name has been seen.
- **The save is written at `t0`**, before any of this (as now). The show is a show, not the transaction.
- **An older save buying a launcher below the one in her hands** (a gap in its ladder) plays the purse's part only: no present and no reveal (as `_buy` returns early today).

---

## 5. REVEAL: unwrapping it

`t0` + 550 ms.

### 5.1 The burst

| What                    | Decision                                                                                                                                  |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| The present             | The lid flies up and off, spinning; the bow flies off; six shards of paper in the tier's colour; about 30 confetti (15 on a phone)        |
| The price tag           | Flies off toward the top of the screen, spinning, the price still readable: the last look at what was paid                                |
| The launcher            | Springs out of the box, from 0.6 of its size to 1.12 and back to 1, over its tier's rays                                                  |
| Moved here from the pop | The rays, the edge glow, the creatures' hop and the chime (all built)                                                                     |
| The picture             | The same picture as on the label, the same as on the ring: the card when the launcher program has painted it, the side picture until then |

### 5.2 The name

| What           | Decision                                                                                                                                                                                                                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| What it is     | The launcher's name in huge cartoon lettering, in place of the pill and its dots. Names are the one kind of word the Carnival allows                                                                                                                                                                                            |
| How it is made | **One baked picture a name**: the letters drawn once to an off-screen canvas, never a text object a letter. Baked when the bar passes 90% (or at READY), never in the reveal's own frame                                                                                                                                        |
| The letters    | UPPERCASE Fredoka 700. Each letter tilted about 4 degrees one way then the other, bouncing about 6 px off the line; an ink outline about 12% of the letters' height; a block of depth about 10% down and right in a dark shade of the tier's colour; a fill that runs from Cloud at the top to the tier's colour; a small gloss |
| Its size       | The widest line is 86% of the view's width upright and 46% sideways; letters between 56 and 96 px tall (32 to 55 CSS px on a phone). Two lines when the name is longer than twelve characters ("ROCKING CHAIR" over "FLINGER")                                                                                                  |
| By tier        | Pocket and Backyard: plain. Workshop and Wild: four glints. Quest and Deep: six glints and a swoosh under the name. Storm and Titan: eight glints and a starburst behind. The Ultimate: a crown on the first letter and a rainbow fill. Glints are pooled sparks, not baked                                                     |
| Its entrance   | Slams in under the launcher from 2.4 times its size to 1 in 160 ms with an overshoot, and a 6 degree wobble that dies in 300 ms                                                                                                                                                                                                 |
| Its life       | Stays under the launcher while it is held up (520 ms, plus 60 ms a tier to +360, plus 500 for a tier's first or the first ever); during the dive it shrinks to 55% and docks where the pill docked; 2,000 ms; fades in 300 ms                                                                                                   |
| Its manners    | Depth 65: under the lock-on brackets and the aim's ring. Gone at once if a heart is lost or a villain's warning begins; never while a boss is out                                                                                                                                                                               |

### 5.3 The upgrade chip

Under the name, 180 ms after it lands: a Mint Green pill that rises into place with a small overshoot.

```
   ( o )   ^   [bolt] 260   +30
  growing  up    POWER, rolling up from 230
   ring   arrow
```

| Part                        | What                                                                                                                                                                                                                                      |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The growing ring**        | A small Cloud disc (the old launcher) and, growing out of it over 300 ms with an overshoot, a ring in the tier's colour (the new one): 9 px to 16 px. A moving picture of "bigger" that needs no reading. It is a sign, not a measurement |
| **The up-arrow**            | Mint Green, bounces once                                                                                                                                                                                                                  |
| **The bolt and the number** | The lightning bolt the menus use for POWER, and the new launcher's `powerRating`, rolling up from the old launcher's over 400 ms (`GlyphRow`, `displayM`, `formatCount(power, 5)`) with a soft tick                                       |
| **"+N"**                    | The difference, in Mint Green, pops as the roll ends and fades in 900 ms                                                                                                                                                                  |
| Its life                    | Docks with the name (at 70% of its own size) and fades with it                                                                                                                                                                            |
| When there is none          | A launcher that is not a step up from the one in her hands (an older save's gap) shows no chip                                                                                                                                            |

POWER is the catalogue's own figure (`launcherPowerAt`: 200 at the first launcher, 15% more at each): 200, 230, 260, 300, 350 ... 5,000 at the Castle Crasher, about fifty million at the Macaron Blaster. So the "+N" itself grows up the ladder.

**Why a number and not "+15%".** Percent is not read at six; the step is always fifteen, so the chip would never change; and a POWER number that keeps getting bigger is a score a child can say out loud, like the gold. (The collection strategy kept POWER out of the Line-Up's panel; this puts it only in the reveal, where it is news.)

---

## 6. FEEL, and the next target

### 6.1 The first five shots

| Shot           | What is different                                                                                                                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1**          | The power shot (built): the same payload, bomb 1.6 times the size, splash at least 170 px, the bigger zone in the aim, the mega-splash                                                                                                  |
| **2, 3, 4, 5** | **The shine.** Each lands with one extra ring in the tier's colour and six more droplets; hits look 1.25, 1.2, 1.15 and 1.1 times as big (`state.punch`); the splash sounds heavier (`setLauncherPower` raised by 0.25, 0.2, 0.15, 0.1) |
| **6 on**       | The launcher as it is                                                                                                                                                                                                                   |

After one giant shot, an ordinary shot feels like a loss. Four shots that step down turn a cliff into a slope, and the launcher's own difference (it throws three, it hops, it leaves a puddle) is met while the shine is still on it.

**In the aim, once** (optional, last in the queue): while the power shot is being aimed, a small dashed circle the size of an ordinary splash sits inside the power shot's zone: the old size inside the new.

### 6.2 The next target

At 600 ms after the catch, in the reward group:

1. The next launcher's dark shape **pops into the ring** from nothing (260 ms, with an overshoot), the ring already in its tier's colour.
2. Its **price tag drops onto the ring** and swings once (with a rosette if it is the first price in millions or billions).
3. The **gold left over pours into the empty bar** from the purse's end over 300 ms, with a sparkle at its edge, and the bag takes that much of its girth back: the new bar never starts at nothing (a bar that starts part-filled is finished more often [5]).

Three small moves, 0.6 s, in the corner, while the player is already firing the power shot. They answer the dip that follows any reward on a fixed schedule [6]: the next thing to save for is on screen before the last one has finished celebrating.

---

## 7. How it reads in two seconds for a six-year-old

Children place numbers evenly on a line from 0 to 100 only at about seven or eight, and on a line to 1,000 between then and eleven or twelve [4]. A six-year-old **cannot compare 1.85M with 2.4M**, and must never need to. What a six-year-old does know is that a fat bag is more than a thin one, that a pile is more than a coin, and what a present is. So every beat has a reading that uses no number:

| Beat   | The picture-only reading                                                               | What the numbers add, for those who can read them |
| ------ | -------------------------------------------------------------------------------------- | ------------------------------------------------- |
| EARN   | Gold flies out of everything I splash, into my bag, and my bag gets fat                | It went up by that much                           |
| SAVE   | My pile grows, the gold creeps toward the thing, the thing turns from dark to colour   | I have 1.85M; it costs 2.4M                       |
| SPEND  | I throw all my gold into a present with that thing's picture on it                     | I paid 2.4M; I have 250K left                     |
| REVEAL | The present bursts and it jumps out with a big loud name and a green arrow pointing up | Its POWER is 260, 30 more                         |
| FEEL   | My shot is huge                                                                        |                                                   |

Rules that keep it to two seconds:

1. **One currency, one number, one place for it** (currencies that multiply or hide cost lose a player's trust; when a game asks a player to spend, it should show what they have left [3]).
2. **More is bigger and richer, not just a longer number**: bag, stash, bars, bags.
3. **Numbers change by rolling, never by jumping**, and the thing they belong to moves as they change [1].
4. **No word but the name.** No "BUY", no "NEW", no "UPGRADE", no "%". K, M and B are the number's own units.
5. **Nothing is ever lost by doing nothing**, and nothing is offered that could be refused.

---

## 8. What it must never look like

The fantasy is a child's pocket money, a piggy bank and a present. It is not a shop, a bank or a casino.

1. **No real money.** No currency symbols, no banknotes, no cards, no prices in anything but the game's gold. Gold is only ever earned by playing (Poki's rule, and the game's).
2. **No lucky dip.** The present's label shows what is in it, and it is the launcher that has been on the ring for the whole bar. No reels, no wheels, no boxes of unknown rarity, no "you might get".
3. **No near-miss.** The bar is never shown almost-full by design, and once READY the gold cannot be taken back below the price (the unlock strategy's task U10).
4. **No pressure.** No timer on the present, no offer that expires, no "only today".
5. **No debt, no refusal.** The game never shows something the player cannot afford with a button to press; the purchase makes itself when the gold is there.
6. **Rich, not greedy.** The pile is thrown at a present for herself and the old launcher is kept in the Line-Up; nobody is beaten for it and nothing is hoarded past the next present.

---

## 9. How it stays out of the way of play

Everything in section 8 of the unlock strategy still holds (nothing waits for a press, nothing is modal, 30 s between unlocks, never while something has the stage, never over a warning, no white, phones get no shake). What this adds:

1. **The splurge is 550 ms and cannot grow.** The pieces are capped; the times are fixed.
2. **The present, the shower and the name are drawn under the aim's marks** (depth 61 to 65): the lock-on is never hidden.
3. **The present and the name are one group at one place**; at their biggest they cover about a fifth of the field for about a second, then the name docks at 55%.
4. **The stash stands in the launcher's own band**, where nothing is ever aimed at, behind the launcher's picture, on the side away from most thumbs.
5. **The reward group does not grow in height.** The bag is beside the bar and the tag is on the ring. The HUD's no-overlap test covers the new boxes at every view size, 640 x 360 included.
6. **A gold rain for a new magnitude** is 1.2 s, at the top of the screen, twice in a whole game, and never within 2 s of a splurge.
7. **Budget.** Everything baked or pooled, nothing traced per frame: coins from the effects' own pool (46), 8 bars, 4 bags, the stash's ten pictures, the present's five and six shards, one name, one chip. On a phone (`LOW_POWER`): half the pieces in every shower and rain, no trembling, no gleam, 15 confetti.
8. **Sounds stay under the band** (each at 0.2 gain or less, on the `unlock` bus; the earn's ching at 0.04 and at most eight a second), and the musical cues are the band's own instrument.
9. **With `?arm=unlock:off`** the old reveal and the old purchase rule play; the purse, the tag, the notches and the stash still show (they are the HUD's and the launcher's, not the moment's).

---

## 10. Who builds what

`CarnivalScene.ts`, `ArcStage.ts` (300 lines), `waveDirector.ts`, `main.ts`, `CarnivalMusic.ts` (299), `LauncherPrize.ts` (298), `CarnivalHits.ts` (297), `CarnivalBase.ts`, `SlingControl.ts` (296) and `LauncherShop.ts` (283) are full or nearly: hooks of a few lines only. No funnel names (the build names 119 of its 120).

### 10.1 `econ4` (in progress when this was written; directed by two messages to adopt these decisions)

| #   | Task                                                                                                                                                                                                                                                                                                                                                      |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | **The purse and the price tag** (sections 1 and 2): the fat bag that swells and jiggles, the rolling `GlyphRow` number, the tag on the ring, gold flying to the bag, READY's shake, the HUD's test                                                                                                                                                        |
| B   | **The splurge, without its sounds** (section 4): the present with its label and tag, the "-price", the shower from the bag, the roll-down, the drain, the stamped tick, the burst with lid, bow, paper and the tag flying off; the reveal moved to `t0` + 550; the seam `unlock/spendCues.ts` (`open(price, rank, at)`, `coin`, `paid`, `drain`, `burst`) |
| C   | **The name** (section 5.2), with an anchor under it for the chip                                                                                                                                                                                                                                                                                          |

### 10.2 `econ5` (starts from `main` once `econ4` has landed there)

| #   | Task                                                   | What                                                                                                                                                       | Files (new unless said)                                                                                                               | Size    | Risk                                                                        |
| --- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------- |
| E1  | **The shape colours in; notches; the ring warms**      | Sections 3.1 to 3.3                                                                                                                                        | `shop/barMilestones.ts` (pure), `shop/BarMilestones.ts`; edits in `shop/NextLauncherBar.ts`, `shop/shopRules.ts`, `shop/shop.data.ts` | 0.6 day | low; `NextLauncherBar` must stay under 300 lines                            |
| E2  | **The upgrade chip**                                   | Section 5.3, hung on the name's anchor                                                                                                                     | `unlock/PowerChip.ts`, `unlock/powerChipRules.ts` (pure), `unlock/chipArt.ts`                                                         | 0.5 day | low                                                                         |
| E3  | **The splurge's sounds, and the earn's ching**         | Section 4: ka-ching by price, the tinks, the slam, the pop and rip, the whoosh, filling `spendCues`; section 2: the ching                                  | `unlock/spendSynth.ts`, `unlock/spendSound.ts`, `unlock/spendSoundRules.ts` (pure)                                                    | 0.4 day | low, unheard                                                                |
| E4  | **Gold in three sizes**                                | Sections 1 and 2: bars and bags by share of the price, the glint at a splash, the chain's wider burst, a padlock's and a villain's bags, "+N" at the purse | `shop/goldPieces.ts` (pure), `shop/GoldPieces.ts`, `shop/goldArt.ts`; a few lines in `shop/LauncherShop.ts`                           | 0.6 day | medium: it sits beside the coin effects; pooled, capped                     |
| E5  | **The stash**                                          | Section 3.4, and its leap into the present through `spendCues.open`                                                                                        | `unlock/Stash.ts`, `unlock/stashRules.ts` (pure), `unlock/stashArt.ts`                                                                | 0.5 day | low; first to cut if the screen reads busy                                  |
| E6  | **The band leans in**                                  | Section 3.5                                                                                                                                                | `unlock/riserCue.ts`, `unlock/riserRules.ts` (pure); a few lines in `unlock/ReadyCues.ts`                                             | 0.4 day | low to build, unheard                                                       |
| E7  | **The shine**                                          | Section 6.1: shots 2 to 5                                                                                                                                  | `unlock/NewShine.ts`, rules in `unlock/unlockRules.ts`; a few lines in `unlock/UnlockMoment.ts`                                       | 0.3 day | low; it sets `punch` and the launcher's sound weight and must put both back |
| E8  | **The next target**                                    | Section 6.2                                                                                                                                                | `shop/NextLauncherBar.ts`, the tag's own file from `econ4`                                                                            | 0.3 day | low                                                                         |
| E9  | **Millions and billions**                              | Section 1: the rosette, the richer purse, the gold rain, the accent; the rosette on a price                                                                | `shop/magnitude.ts` (pure), `shop/MagnitudeShow.ts`; the purse's own file from `econ4`                                                | 0.4 day | low; rare, so it must be driven by the debug hook to be seen                |
| E10 | **The old size inside the new, in the aim** (optional) | Section 6.1, last paragraph                                                                                                                                | a few gated lines in `controls/aim/Reticle.ts`                                                                                        | 0.2 day | low                                                                         |

Order: E1, E2, E3, E4, E5, E6, E7, E8, E9, E10. Each with unit tests of its pure rules; the whole checked in headless Chrome at 414 x 896 with touch and 1,280 x 720 with a mouse, sound off, one browser at a time.

---

## 11. Art and sound list

**Nothing needs painting or downloading to build this**: every new picture is baked in code first, in the game's ink outline and flat colour.

| Picture                            | Baked from                                                      | Worth painting later (Flow, one sheet, white where it is tinted) |
| ---------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------- |
| The money bag (three richer skins) | a round sack, a drawstring, a coin emblem; a gold band; a chest | yes: the purse is on screen all the time                         |
| The gold bar                       | a slanted block with a gloss                                    | yes, with the bag                                                |
| The present: box, lid, bow         | rounded blocks and a ribbon cross, tinted to the tier           | yes: it is the picture of the splurge                            |
| The price tag                      | a gold tag with a hole and a string                             | no                                                               |
| The rosette                        | a scalloped disc with two tails                                 | no                                                               |
| The shelf and its stacks           | a plank; stacked coin ellipses                                  | perhaps                                                          |
| The name                           | Fredoka on a canvas (section 5.2)                               | no: it is lettering, and there are ninety                        |
| The chip's ring, arrow and bolt    | discs, a triangle, the menus' bolt                              | no                                                               |

**Sounds** (all synthesised, in the pattern of `unlock/unlockSynth.ts`; none heard yet): the earn's ching; the ka-ching by price; the tinks; the slam; the pop and rip; the bar's whoosh; the chip's tick-up; the stash's clink. **Musical cues** on the band's own chime: the notch notes, READY's riser, the fanfare accent at a new magnitude.

---

## 12. Measurement

No funnel names. Console lines for the recordings' data files, beside the unlock moment's four:

- `[unlock] spend <id> price=<n> left=<n>` (at `t0`; `econ4`)
- `[econ] notch <25|50|75|90> <id>` (once a bar; `econ5`)
- `[econ] magnitude <K|M|B>` (`econ5`)

**What to watch in the next recordings.**

1. At `spend`: are the present and the shower in the frame, and is the purse's number mid-roll? On a phone, can the "-price" be read in a still?
2. After the catch: does the player fire the power shot inside two seconds (the `power` line's `ms`), as before the splurge was added? If that time has grown, the splurge is too long.
3. Between `notch 75` and `ready`: do shots come faster (effort rising as the goal nears)? Compare the gaps between shots in the ten seconds before READY with the ten before that.
4. Does anyone leave in the two seconds of splurge and reveal?
5. Does the stash get looked at: on a desktop, does the cursor dip to it; on a phone, is it under the hand in the frames?
6. Sideways at 640 x 360: can the purse's number and the price be read at all?

**In a fit test** (by build, since the switch is not dealt): the share of plays with `prize/1` that reach `prize/2` and `prize/3`.

---

## 13. Risks, and decisions for the owner

| Risk                                                                                                                                                                                | What is done about it                                                                                                                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The HUD was cut to three groups this morning; a bag, a number and a tag come back, and a stash appears by the launcher                                                              | The bag, number and tag are inside the reward group, which does not grow in height. The stash is in the launcher's band, where nothing else lives. If it reads as busy, the stash goes first, then the tag shows only from half-way |
| The same progress is shown five ways (bag, bar, shape, ring, stash)                                                                                                                 | They are in two places, not five, and each says it in a different sense (how much, how near, what for). Watch whether a child talks about "my pile" or ignores it                                                                   |
| The climax is 0.43 s longer                                                                                                                                                         | The splurge is the part he asked for. It is fixed at 550 ms, the world is already slowed for 300 of them, and measurement item 2 watches for harm                                                                                   |
| A present could read as a mystery box                                                                                                                                               | The label shows the launcher; the same picture is on the ring through the whole bar; section 8                                                                                                                                      |
| **Prices differ by how the phone is held**: every price and payment upright is 2.4 times the sideways one (`PORTRAIT_PRICE`), which did not matter while "the price is never shown" | Within one way of holding it everything agrees. A player who turns the phone sees the price change under a purse that does not. Follow-up for whoever owns the prices (`hits3` is re-pricing now): one unit both ways               |
| The POWER number is the catalogue's figure, not a measure of splash                                                                                                                 | It is honest about what it is, and the power shot and the payload are the felt difference. The growing ring is a sign, not a scale drawing                                                                                          |
| Millions mean nothing at six                                                                                                                                                        | Section 7: every beat reads without a number; the bag, the pile and the present carry it                                                                                                                                            |
| Two engineers in the same files                                                                                                                                                     | `econ5` starts only after `econ4` is on `main`; the seams are named (the purse's point, the SPEND numbers, `spendCues`, the name's chip anchor)                                                                                     |
| None of the sounds has been heard                                                                                                                                                   | Recipes are starting values; someone must listen before a fit test                                                                                                                                                                  |

**For the owner.**

1. **The stash beside the launcher.** Recommended: build it and look. It is the strongest picture of "saving up", and the first thing to remove if the bottom of the screen feels crowded.
2. **POWER as a number in the reveal.** Recommended: yes (section 5.3). It is the only place it appears.
3. **Gold "-price", not red.** Recommended: gold.
4. **The price tag always on, or only from half-way.** Recommended: always.
5. **One unit of gold whichever way the phone is held.** Recommended: yes, as a follow-up, now that prices are on screen.
6. **Painted money** (the bag, the bar, the present). Recommended: after he has seen the baked ones in play, one Flow sheet.

---

## 14. Sources

1. "Clicking and rewards in Empires and Allies", Game Developer (rewards travel to their own counter; "HUD elements should react visually when added to (pulsing larger)"; floating numbers in the counter's colour): [gamedeveloper.com](https://gamedeveloper.com/design/clicking-and-rewards-in-empires-and-allies)
2. "MarbleMaze: Bézier Curve Currency Animations" (an arc, eased; the batch capped whatever the amount; "The HUD counter updates as soon as the first icon lands"): [sstyles93.github.io](https://sstyles93.github.io/blogs/mmgs_bezier)
3. Edd Coates, "Currency confusion reduces player trust", PocketGamer.biz (one currency; show what is left when asking a player to spend): [pocketgamer.biz](https://www.pocketgamer.biz/comment-and-opinion/78654/currency-confusion-reduces-player-trust-f2p-edd-coates/)
4. Number-line estimation in children: evenly spaced estimates on 0 to 100 by about the second year of school, on 0 to 1,000 between then and the sixth. Booth and Siegler (2006): [cs.cmu.edu](https://www.cs.cmu.edu/~jlbooth/booth-sieg06.pdf); a review: [link.springer.com](https://link.springer.com/content/pdf/10.1186/1744-9081-8-1.pdf)
5. The goal gradient and endowed progress (effort rises near a goal; a card that starts part-stamped is finished more often): [lawsofux.com/goal-gradient-effect](https://lawsofux.com/goal-gradient-effect/); Kivetz, Urminsky and Zheng (2006), via [Columbia Business School](https://business.columbia.edu/insights/chazen-global-insights/goal-gradient-hypothesis-resurrected-purchase-acceleration)
6. John Hopson, "Behavioral Game Design" (the pause after a reward on a fixed schedule): [gamedeveloper.com/design/behavioral-game-design](https://www.gamedeveloper.com/design/behavioral-game-design)
7. Poki for Developers, "Engagement" (celebrate milestones; a goal always in sight; no downtime): [developers.poki.com/guide/engagement](https://developers.poki.com/guide/engagement)

And the twenty-five sources of `docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md`, which this document builds on (among them: the chest of Vampire Survivors, earned by play and opened in light and sound; Supercell's Brawler Blast, a fixed order with the next unlock shown; and the guidance on chance-based reveals and children).

---

## Built on econ5 (2026-12-23)

**econ4's layout wins over this document where they differ (the owner's choice):** the money is ONE ROW under the bar and the ring (the money bag and its rolling gold number under the bar's left end, the price tag under the ring, tilted -8 degrees, with a Mint Green rim at READY), not a bag beside the bar or a tag on the ring.
There is no N/90 pill in the HUD (a number-free card icon left of the hearts opens the collection), the bar is 176 px wide and its fill follows the purse's shown number; sections 0, 2 and 3 are read with that layout.

**What is built** (branch `econ5`, tasks E0, E1, E3, E2, E6, E8 and E4 of section 10.2, in that order; E5, E7, E9 and E10 are not built). Every number is in a data file, every pure rule unit-tested, no funnel name added (console lines only), nothing takes input or waits for a press.

- **E0, the late chunk.** The unlock moment (READY's glow and sounds, the splurge, the name, the catch, the power shot) and everything new below that is not needed in the first second load from `src/scenes/carnival/late/lateCarnival.ts` by a dynamic import (`late/lateLoader.ts`), asked for at the end of the Carnival's second frame, once its first has been on screen. In a build it is its own file, `assets/lateCarnival-<hash>.js`, which `tools/budget-check.ts` counts as fetched on demand and prints separately. Until it arrives, and for good if it fails (`[late] not loaded`, logged once), the shop buys by its old path: the pour into the picture, the golden accent and the prize shown at once (`LauncherShop.onUnlock` null). A scene destroyed before the chunk arrives builds nothing; a second scene shares the one request. READY's rule and its numbers stay eager in two small modules (`unlock/readyRules.ts`, `unlock/shared.data.ts`, re-exported by `unlockRules.ts` and `unlock.data.ts`), so the rest of those two files moved into the chunk too. `__unlockDebug` and `__econDebug` now appear a moment after the scene: scripts wait for them.
- **E1, saving up you can see** (`shop/NextLauncherBar.ts`, `shop/BarMilestones.ts`, `shop/milestoneRules.ts`, `shop/barArt.ts`, `MILESTONE` in `shop/shop.data.ts`). The next launcher's picture colours in from the bottom with the gold the bar draws (a cropped coloured copy over the dark shape), in place of the all-at-once colour at 75%. The bar's frame is marked at a quarter, a half and three quarters (baked into the frame, in the tier's colour). As the drawn gold first passes 25, 50, 75 and 90%, the bar and the ring swell 12% over 220 ms, glints fly from the notch (three on a phone) and the ring's glow steps up 0.12, 0.20, 0.30, 0.42, 0.55. Each notch pulses once a launcher, 120 ms apart, never while the stage is taken or the bar has stepped aside (one line in the shop sets the bar's `busy`), never within 600 ms of a purchase. Console: `[econ] notch <25|50|75|90> <id>`. The seam for late code is `shop/barCues.ts` (`onNotch`).
- **E3, the splurge makes sound** (`unlock/spend/spendSound.ts`, `spendSynth.ts`, `spendSoundRules.ts`, `spendSound.data.ts`). econ4's silent `spendCues` are filled from the late chunk and put back on destroy: `open`, a whoosh down and a boxy thud as the present lands; `coin`, a bright tick a step up the band's own scale (`coinScale`) for each piece that lands, at most one every 35 ms; `paid`, a till's ka-ching (a click and two detuned bells) at C6 under a million, C5 from a million, C4 from a billion, with a soft thump from a million; `drain`, a quiet glide down an octave over the drain; `burst`, a pop and a rustle of paper (the unlock moment's chime stays the musical answer). Oscillators and noise only, from `unlockSynth.ts`'s blocks (now exported), through the unlock bus, every gain 0.12 or less.
- **E2, the upgrade chip** (`unlock/chip/`). At the catch a chip pops in under the docked name: on an Ink plate with a Mint Green rim, a ring in the tier's colour grows from 9 to 16 px over 300 ms round a Cloud disc of the old size and a Mint Green up-arrow that hops once; the menus' lightning bolt; the POWER number rolling from the old launcher's to the new one's over 400 ms (baked glyphs, `RollingNumber`); then "+N" in Mint Green beside the plate for 900 ms. It follows the name's place and scale (its own size while the name is docked) and leaves with it. Console: `[econ] chip <old>><new> power=<a>><b>`.
- **E6, the band leans in** (`unlock/notchNotes.ts`, `notchRules.ts`, `notch.data.ts`). On each notch the band's own chime plays degree 1, 3 and 5 of its key at 25, 50 and 75%, and 5 then the octave two steps later at 90%, on the next step (`audioOrchestra.cue` with the coins' song's `playCoinNote`). This replaces the unlock moment's synthesised cue at 90%, which now plays only when no band is playing. Never `onFrenzyNear`; `CarnivalMusic.ts` and `AudioOrchestra.ts` untouched.
- **E8, the next target** (`purse/NextTarget.ts`, `purse/nextTargetRules.ts`, `NEXT` in `purse/purse.data.ts`). What econ4 did: the ring showed the next launcher from the moment of purchase, beside the present showing the one being bought, and the bar drained only to the leftover share of the new price. Now, through a staged purchase the ring is empty and the bar drains to nothing; 250 ms after the catch the next shape pops into the ring (260 ms, back ease), its price tag drops onto it and swings once, and the gold left over pours into the bar over 300 ms (coins fly from the bag to the bar, a sparkle rides the gold's edge, `purse/PourFx.ts`; the bag, and econ6's painted chest, take their fill back), so the bar never simply jumps. The notches the leftover passes pulse and sing as it pours.
- **E4, gold in three sizes** (`purse/goldPieces.ts`, `GOLD_PIECES` in `purse.data.ts`). A burst flying to the purse is drawn by what each piece is worth against the next price: under 3% coins, 3 to 15% gold bars, 15% or more money bags (the purse's own baked pictures, or econ6's painted bar and bag once they are in, as the splurge's shower uses them). `CarnivalFx.coins` takes the gold a burst carries (an optional argument passed by `CarnivalHits.pay` and the shop's padlock and villain bursts, on their existing lines) and asks the purse's classifier (`fx.pieceKind`).

**The late chunk and the budget.** Measured with `npm run build && npm run budget`: on `46217832` (the start) 16.2 KB over the 8 MB cap; after merging `main` (the `hits3` work) 21.3 KB over; with E0, 18.2 KB under, the late chunk 42.5 kB (41.5 KiB counted). It is 52.6 kB (51.4 KiB) at the end, with everything above and econ6's painted gift (which came with the present) in it. Since then `main` freed about 2.3 MB of its own (licence comments gathered once, a start-up diet), so the branch's final figure is **2.35 MB under the cap**.

**Where this departs from the brief, and why.**

1. **The merge with `hits3`.** Its bar ticker (a gain shows when its first coin lands) and econ4's purse both drive the bar: the bar shows the purse's number, never ahead of the coins that have landed (`ShopPurse.barShare`).
2. **The import starts after the second frame**, not in the constructor, so the request is unambiguously after the first frame has been on screen (seen on the built page: two frames after the loading screen went). The old pour and golden accent now play on the fallback path, so a purchase without the chunk is the old purchase in full.
3. **A launcher first seen with gold already saved never pulses** for the notches it is past (a world change would otherwise fire a burst of pulses and notes at every start). A notch passed while the stage is taken waits and pulses when it comes free. The 90% notch has no mark on the bar. `Sparkles.burst` is back (main's econ4 clean-up had removed it while unused).
4. **EARN's coin tick was not added**: every coin reaching the purse already sings the band's chime up the scale (`coinArrived` to `audioOrchestra.coinLanded`, one note at most every 250 ms); a second tick would double it.
5. **POWER is the catalogue's `powerRating`** (`launcherDef`), not `launcherPower()`, which is the hits' 0 to 1 sound weight. Every rung is a step up (unit-tested). The chip has a plate for legibility over the play, and its "+N" floats beside it.
6. **The sounds wait for a running audio context**: the shared `soundEnv` (now also used by the unlock moment's own sounds) and the band's notch notes do nothing while the context is suspended, instead of queuing notes that would play all at once on resume.
7. **The READY riser is left as it is**: it is a continuous noise sweep with a gliding sine, not one note a beat, so the doubling did not apply; the chime climbing a note a beat (section 3.5) is not built.
8. **E8 empties the ring from the purchase to the catch** (the doc's "the ring is empty until the next shape pops in"), which econ4 did not do.

**How it was checked.** `npx vitest run` (the whole suite), `npx tsc --noEmit`, `npx eslint .`, Prettier on every changed file, `npm run build`, `npm run budget`. In headless Chrome, one browser at a time, the sound off as far as the ear goes (Chrome muted):

- **The built page** (`npm run build`, `npx vite preview`): the late chunk was requested 140 ms (two frames) after the loading screen went, never before; a first purchase played staged (`[unlock] open bubble_blitz by=shot big`, `[unlock] spend ...`); with the chunk blocked (`Network.setBlockedURLs`) `[late] not loaded` was logged once, `[shop] bought squirter for 1800` happened by the fallback and nothing threw.
- **The dev server** at 414 x 896 with touch emulation and 1280 x 720 with a mouse (`?verb=carnival&place=kitchen&arm=idle:off`, gold set with `__unlockDebug.fill` and a few coins thrown so the bar takes it): `reports/econ5-414-loop.jpg` and `reports/econ5-1280-loop.jpg` show the bar from 12% to READY (the picture colouring in from the bottom, the marks, a pulse and glints at each notch) and then the splurge frame by frame (the "-price", the present and its tag counting down to the stamped 0, the burst and the name), the chip rolling 200 to 230 with "+30", and the next target's entrance. `__econDebug` counted every cue (open, coin, paid, drain, burst, chip, and four notches all played by the band) with the audio context running. With no gesture at all (the context suspended throughout, play forced live) every cue still ran and nothing threw.

**Not checked.** No sound has been heard by anyone (the cues were counted, not listened to). No real phone or real touch (touch events in a desktop Chrome only). Not played by the owner. The frame timings in the sheets are approximate (screencast frames picked by the console lines' arrival). E5 (the stash), E7 (the shine), E9 (millions and billions) and E10 are not built.
