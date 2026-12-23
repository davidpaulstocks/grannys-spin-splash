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
