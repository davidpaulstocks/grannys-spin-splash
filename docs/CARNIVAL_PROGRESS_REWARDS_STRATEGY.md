# Carnival progress and rewards: feel it, own it, want the next thing (2026-12-24)

The owner, 23 December: "Do we need a bigger celebration or progress at the end of beating a boss? Smaller celebratory toasts ('awesome', 'well done', 'pro')? Do we need to show you're accomplishing things: achieving/owning parts of the map, accruing characters, collecting guns, building a profile, elevating status: badges? progress? How do we make it feel like progress is advancing? Players must feel rewarded, feel the progress, and WANT TO MOVE FORWARD: maybe treasure chests available, some motivation to look forward and keep playing."

This is a design, written by Claude from the code on `main` at `08fd92f6`, the two Carnival playtest write-ups of 23 December, the win-moment, unlock and economy documents, and a short web search. **Nothing in it is built. Nobody has played it.** The times at which things are said to happen in a first play are read from twenty recordings and the economy's own model, not measured on this design.

## 0. The questions, and the short answers

| The owner asked                             | Short answer                                                                                                                                                                                                                                                   | Section |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| A bigger celebration at the end of a boss?  | Bigger, not longer, and the player does it: the villain's treasure chest crashes down and spills gold that the player splashes into the purse, inside the 2.6 s the villain already takes to fall. The win moment keeps its 3.2 s and says more in one picture | 3       |
| Small toasts ("awesome", "well done")?      | Yes, as stickers: a picture first, at most one short word, one at a time, where the player is looking, then flown to where that progress lives                                                                                                                 | 4       |
| Owning the map, characters, launchers?      | One road at three zooms (the rail in play, the map card at a win, the pass on demand). Granny's flag and the stars go on each freed place, the band rides the bus, the launchers stay in the Line-Up                                                           | 5       |
| Badges, a profile, status that rises?       | Eleven medals, the first five inside about the first half minute. The card icon already in the HUD becomes Granny's tour pass; its metal is the rank and rises with the medals. No new thing in the HUD                                                        | 6, 7    |
| Treasure chests, a reason to look forward?  | The villain's hoard, in sight from a world's first second and paid out in three known parts as he is beaten; a bigger chest at every fifth place. Known contents, no keys, no timers, no luck                                                                  | 8       |
| How does progress feel like it is advancing | Every wave ends with a step you can see where you are looking. In a first play something new arrives about every twelve seconds                                                                                                                                | 9       |

## 1. What the evidence says

**Where players leave.** The two playtests of the Carnival (ten desktop, ten phone recordings, 23 December; `docs/PLAYTEST_CARNIVAL_2026-12-23_desktop.md`, `..._mobile.md`):

- **Desktop: eight of ten left in the middle of waves 3 to 5, between 25 and 63 seconds, doing well** (chains, a first launcher won mostly at 14 to 24 s, hearts full). The reader's words: "This is not a difficulty or confusion problem." Only one of ten reached a boss. Poki's own guide names this pattern: "stuck means a difficulty problem, while drifting away means it's time for a reward or a new challenge" [1].
- **Phones: most left in 11 to 46 seconds without landing a splash** (the pull was not understood). The two who reached the boss fought it for 45 to 70 seconds with its health bar hardly moving, and left on the knock-out card. The reader asked for "a health bar with chunky ticks" and "a clear moment of success before the end".
- **Nobody in twenty recordings was seen to reach a win moment.** One desktop player passed from the Garden to the Kitchen between two sampled frames.

So the end of a boss, which the owner's first question is about, is seen by about one player in ten today. It still deserves to be the peak (it is the story's goal, and the best players are the ones a fit test needs to keep past three minutes), but **the leak this document must answer first is the drift in waves 3 to 5**, where nothing says "you got somewhere" and nothing ahead is promised except the next launcher.

**What already shows progress.** A lot, after 23 December's work:

| What                      | Where                                              | When it is seen                   |
| ------------------------- | -------------------------------------------------- | --------------------------------- |
| Gold and the next present | The chest purse, the bar with its marks, the ring  | All through play (HUD, top right) |
| The waves                 | The rail: five stones, the bus hops one a wave     | All through play (HUD strip)      |
| The fight for the singer  | The corner cage's padlock: gold rises, three gems  | All through play (HUD, top left)  |
| The place freed           | The map card, the singer, the pip "N/25"           | 2.5 s at a win                    |
| Launchers owned           | The Line-Up, behind the card icon (press and hold) | Only if opened                    |
| Stars for a place         | Saved (`carnivalFreed`), **shown nowhere**         | Never                             |
| The villain's gold        | A coin burst as he falls                           | Half a second                     |

**The diagnosis.** Progress is recorded well and felt badly, for four reasons.

1. **It lives at the edge.** All of it is in the HUD strip along the top, and a player's eyes are on the wall and the launcher. Children under about six miss cues at the edge of a screen, and older ones miss small ones (the reading on kids' attention is in the unlock document's sources). The stone that turns gold when a wave is cleared is a dot on the rail at the top of the screen (the stones sit 16 px apart on an upright phone, about 9 px as the phone shows them).
2. **A wave ends without an ending.** The simple flow (the owner's cut of 22 December, right for pace) runs a wave straight into the next: no stamp, no tease. Five waves read as one long stream, which is where desktop players drift.
3. **What you own disappears.** The singer is on screen for a second, the stars are never shown, the launchers are behind a held icon. Nothing says "these are mine, and there are more of them than a minute ago".
4. **Only one thing is promised ahead.** The next launcher. The next villain and his caged singer are on the map card for a second and a half, to one player in ten.

On the same day the owner also said, of the old end of a place, "there's a lot going on on that screen, because it shows two or three different ways of viewing progress... could it be simpler?" That was fixed (one idea a beat, one progress picture, 3.2 s). **Everything below keeps that rule**: more is felt, and nothing is added that makes two progress pictures share the screen.

## 2. Seven rules

1. **One road, three zooms.** Progress is always the same road with the same pictures (stones, places, the bus, gold records, the crown). In play it is the rail; at a win it is the map card; on demand it is the pass. Only one of the three is ever on screen (the win moment's `mostAtOnce` rule already tests this for two of them).
2. **Show it where they look, keep it where it lives.** Every step appears first as a sticker at the wall, where the eyes are, and then flies to its home in the HUD (the stone to the rail, the medal to the pass, gold to the purse). The flight teaches where that progress is kept, as the coins' flight to the purse already does.
3. **Bigger, not longer, and the player does it.** A celebration never adds a second in which the player cannot throw. Poki: "games where the player can constantly perform an action outperform games with waiting and downtime" [1]. The triumph is something to splash.
4. **Celebrate what we measure.** A medal is given at the moment the game already reports to Poki (a chain of three, the first launcher, a world begun). The same call fires both, so the picture of progress and the funnel can never drift apart, and no new event name is needed.
5. **Every reward is known before it is won.** A chest shows what is in it. Nothing is random, nothing needs a key, nothing counts down, nothing is claimed with a button.
6. **Nothing new sits in the HUD.** The HUD holds the pause button, the cage, the rail, the card icon, the hearts, the ring, the bar, the purse and the price. That is full. New things are moments at the wall, or new looks for things already there.
7. **Never block, never punish, never nag.** Nothing waits for a press. A sticker that would cover a warning, the aim or another moment is dropped, not delayed. A medal missed is simply not yet earned: no red dots, no "you failed", no streak that is taken away with a sad face.

## 3. The triumph: the end of a boss

**Today**, from the last hit: the villain freezes (260 ms), staggers (to 1,150 ms) and falls or poofs (to 2,600 ms) while a coin burst pays `villainGold`; the cage comes to the middle and one hit frees the singer (by itself after 8 s); the burst is held 1.4 s; the win moment runs 3.2 s (freed, next, go); the next world's cold open begins. In all that time the player has one thing to hit.

**Proposed: the same clock, and the gold is the celebration.**

| When (ms after the last hit) | What happens                                                                                                                                                                                                                                                                                                                   | New?                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| 0                            | Freeze and white flash, as now. The view punches in 6% and back over 260 ms (not on phones)                                                                                                                                                                                                                                    | The punch                          |
| 260                          | **The hoard breaks loose.** The villain's chest (section 8) drops from him to the middle of the wall, lands at 520 with a bounce and a thud, and its lid springs: closed, ajar, open, overflowing, swapped over 240 ms (the purse's five painted states are one object on one canvas, so the swap does not jump)               | Yes                                |
| 520 to 2,400                 | **The spill.** The gold he had left (section 8: 70% of `villainGold`) flies out as 12 pieces (8 on a phone), coins, bars and bags by their worth, and each hangs in the air over the wall. A splash within 90 px bursts a piece: a ka-ching, and its gold flies to the purse. The villain staggers and falls behind it, as now | Yes; it replaces the coin burst    |
| 2,400                        | Whatever has not been splashed flies to the purse by itself. **Nothing is lost by not splashing.** The chest tips over and fades                                                                                                                                                                                               | Yes                                |
| 2,600                        | The cage comes to the middle; one hit frees the singer                                                                                                                                                                                                                                                                         | As now                             |
| then                         | The burst held 1.4 s; the win moment, 3.2 s                                                                                                                                                                                                                                                                                    | As now, with the card of section 5 |

Why this and not a longer fanfare:

- **The player performs the triumph.** Two seconds of the richest splashing in the game, with a guaranteed result. Candy Crush ends a level by turning what is left over into a spectacle that pays (the Sugar Crush [7]); Peggle's last peg gets slow motion and a fever (the juice document, sources 6 to 8). Here the spectacle is the verb.
- **It pays into the loop.** The purse swells, the bar runs up, and very often the next present is READY as the next world opens, so the first throw of the next world unwraps it. That is the strongest "keep going" the game can make, and it needs no new rule: the READY gate already waits while the stage is busy.
- **The economy does not move.** The total is `villainGold`, to the coin (a pure split, tested to sum exactly). Only its delivery changes.
- **No time is added.** The spill sits inside the 2.6 s the fall already takes.

On `LOW_POWER`: 8 pieces, no punch, no camera shake, the lid's swap in two states.

**The win moment: more in the one picture, nothing beside it.** The beats (`WIN_BEATS`) and the 3.2 s cap do not change. Inside beat 2's map card, which is already the one progress picture:

- **Granny's flag** is planted on the place just freed as its colour floods in (at 260 to 680 ms of the beat): a small pink pennant with a water drop. A freed place wears it from then on, on the card and in the pass. This is "owning parts of the map".
- **The place's stars** (one to three, already saved) are stamped on its tile at 520, 640 and 760 ms with three rising ticks. The stars were taken off the singer on 23 December because they were a second display; on the tile they are part of the one picture. **The owner should say whether they come back** (section 14).
- **The band rides the bus.** The freed singers' faces show in the bus's windows (the four newest and the one just freed, who hops in as the bus sets off at 440 ms). The bus is fuller at every win. This is "accruing characters", with no shelf.
- **The next villain's hoard** stands beside him and the caged singer at the next place, with its gold on a tag (section 8). The card now says three things about the next place: who to beat, who to save, what you win.

## 4. Stickers (the toasts)

A sticker is a small picture that pops at the wall, holds for half a second and leaves. It is the only new kind of thing on screen in this design, and every step of progress uses it.

| Sticker | Picture                           | Word   | When                                                | Then                                  |
| ------- | --------------------------------- | ------ | --------------------------------------------------- | ------------------------------------- |
| Stone   | A gold stepping stone with a tick | none   | A wave is cleared                                   | Flies to the rail's stone, which pops |
| Nice    | The yellow glove, thumb up        | NICE!  | Five throws in a row that each splash something     | Fades                                 |
| Wow     | A grinning gold star              | WOW!   | A wave cleared without a miss                       | Flies with the stone                  |
| Super   | A broken chain link               | SUPER! | A third of the villain's health is gone (section 8) | Flies to his bar                      |
| Heart   | A heart with little wings         | none   | A heart is won back                                 | Flies to the hearts                   |
| Medal   | The medal itself (section 6)      | none   | A medal is earned                                   | Flies to the pass, which swells       |

**Words.** The owner's examples were "awesome", "well done" and "pro". Three things decide the wording. Many Poki players do not read English, and the game has cut its words for that reason (numbers, names and FREE! are what is left). At phone size a sticker has room for about five letters. And the research on praising children favours words about what was done over words about what the child is: children praised for the process kept at a task longer after a failure than children praised as a person [9] (two studies from one laboratory, so a lean and not a law). So: **the picture carries the meaning, the word is a shout of at most five letters about the throw** (NICE!, WOW!, SUPER!), set in the dramatic lettering the launcher names already use. PRO is kept for the rank (section 7), where it names a level reached. "AWESOME!" fits only on a wide screen and is left out. The words can be switched off in one constant if the owner prefers none.

**Rules** (all pure, in one data file):

- One sticker on screen at a time. At least 2.5 s between any two; at least 6 s between two praise stickers (Nice, Wow, Super); at least 8 s between two medals. A medal is never lost: it waits its turn, and one that has waited 20 s goes straight to the pass with a pulse and no sticker. Any other sticker that cannot show is dropped.
- Never during a villain's warning or the red edge, the unlock moment (from the present's drop to the catch), the cage's finale, the win or the gloat, a world's first 3 s, or within 1.5 s after the chain's own counter (the chain has its own celebration; a sticker never doubles it).
- Size: 150 px tall upright, 130 px sideways. In: 160 ms, springing from 0.6. Hold: 500 ms (a medal 900 ms). Out: a 320 ms flight home, or a 200 ms fade.
- Place: 22% of the way down the play area, on the side away from where the player is aiming, never under the play line, never within 120 px of the reticle. Depth 60 (with the floating words: over the creatures, under the HUD).
- Sound: one short note from the band's chord, on the band's grid (the route the unlock sounds use). The stone's note steps up the scale with each wave, so five waves climb.
- `LOW_POWER`: no rays behind a medal, no trail on the flight.

Praise for nothing is noise. A study of Candy Crush's feedback warns that too much of it drowns out what the player did (the juice document, source 12). Stickers fire only on the six events above.

## 5. The spine: one road, three zooms

| Zoom         | When                             | Today                                                                         | Added                                                                                                                  |
| ------------ | -------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **The rail** | In play                          | The place before, five stones, the bus, the villain's ring, shadows ahead     | The stone sticker lands on it; the villain's hoard, small, under his ring (section 8)                                  |
| **The card** | 1.5 s at a win; the welcome back | The freed place colours in, the bus drives, the next villain and caged singer | The flag, the stars, the band in the bus, the next hoard and its tag (section 3)                                       |
| **The pass** | Held open (the game is paused)   | The Line-Up: the launchers as cards                                           | The whole road (25 places, flags, stars, gold records, the crown), the band (25 faces), the medals and the rank (6, 7) |

**The pass** is the profile the owner asks about. It is the screen the card icon already opens with a press and hold (the owner's choice of 23 December, after a tap on the ring paused the game by mistake). It gains three shelves above the launchers, swiped like the rest:

- **The rank**: the pass's badge, large, with its title in the lettering, and the medals in a row: earned ones in colour, the next three as shapes with their pictures showing through, the rest as blank discs.
- **The tour**: the road from end to end. Freed places in colour with their flags and stars, the place being played with its villain, the rest as pencil. A gold record on every fifth, the crown on the last.
- **The band**: twenty-five frames; the freed singers in colour, the next one a shadow in a cage.
- **The launchers**: as now.

Numbers are welcome inside the pass ("7/25", "12/90", "9/27"): the only place a count confused the owner was beside the ring, where it read as progress toward the next launcher. No words except names and the rank's title. It is never opened by the game: no screen is put in the player's way.

## 6. Medals

A medal is a round badge on a ribbon with one picture. It is earned once (some have higher tiers), shown as a sticker, and kept on the pass. The first five are a quiet tutorial: each confirms something the game wants a newcomer to have done.

| Medal       | Earned by                                                         | Tiers | A first play gets it at about | Poki already hears it as |
| ----------- | ----------------------------------------------------------------- | ----- | ----------------------------- | ------------------------ |
| Splash      | The first creature splashed                                       | 1     | 3 to 10 s                     | (none)                   |
| Chain       | A chain of 3; of 5; three chains at the screen's cap in one world | 3     | 4 to 19 s; 9 to 30 s; later   | `chain/3`, `chain/5`     |
| Launcher    | Launchers owned: 2, 5, 10, 25, 50, 90                             | 6     | 14 to 24 s; then minutes      | `prize/<n>/complete`     |
| Gem         | The cage's first gem set                                          | 1     | 14 to 24 s                    | (none)                   |
| Roll        | Three waves cleared in one world with no heart lost               | 1     | about 45 s                    | `carnival/wave/<n>`      |
| Rescue      | Singers freed: 1, 5, 10, 25                                       | 4     | 80 to 100 s; then minutes     | `place/..`, `road/band`  |
| Three stars | Places won with three stars: 1, 5, 15                             | 3     | 80 to 100 s if unbeaten       | (none)                   |
| Untouchable | A villain beaten with no heart lost in the fight                  | 1     | later                         | no `jeo/hit/boss`        |
| Comeback    | A villain beaten on the last heart                                | 1     | later                         | `jeo/low/start`          |
| Sharp       | Waves cleared without a miss: 1, 10, 50                           | 3     | 30 s to minutes               | (none in the Carnival)   |
| Rich        | Gold held at once: 100K, 1M, 1B                                   | 3     | minutes                       | (none)                   |

That is eleven medals and twenty-seven steps. (A twelfth, a streak of places without a knock-out, is held back: section 8.)

- **Why these.** The first five fall inside half a minute for a desktop newcomer (the times are from the ten desktop recordings and the economy's pace). The rest are the long goals: more launchers, more singers, cleaner fights. A field experiment on badges found more activity after badges were added to a service, and an earlier study by the same author found the effect mostly among people who looked at their badges [4]; hence the sticker that flies to the pass, and the next three medals shown as shapes.
- **Catching up.** A returning player's save already holds singers and launchers. On load the medals those imply are granted silently, and only the pass's rank is seen to be what it is. No shower of stickers.
- **Phone or desktop.** "The screen's cap" is the longest chain that screen allows (seven sideways, five upright), so the top chain medal is as hard either way.
- **Pictures.** Baked, from shapes the game already draws or holds (a water drop, chain links, a launcher's card, a gem, a stone, a singer's frame, a star, a heart, the gold bar). No download. If the owner wants painted medals later, one sheet of eleven, fetched on demand, 8 KB each at most.

## 7. The rank: the pass rises

The rank is how many medal steps are held. It is shown as the metal of the pass: the card icon already in the HUD, with a frame that changes.

| Rank | Steps held | The pass               | Title (in the pass only) | A first play gets it at about |
| ---- | ---------- | ---------------------- | ------------------------ | ----------------------------- |
| 0    | 0 or 1     | Plain paper (as today) | none                     | the start                     |
| 1    | 2          | Bronze frame           | ROOKIE                   | 12 to 20 s                    |
| 2    | 5          | Silver frame           | PRO                      | 30 to 45 s                    |
| 3    | 9          | Gold frame             | STAR                     | the first villain beaten      |
| 4    | 14         | Gold with gems         | HERO                     | three or four places          |
| 5    | 20         | Gold with a crown      | LEGEND                   | a long way in                 |

**A promotion** takes 900 ms and stops nothing: the medal that caused it flies to the pass; the pass swells to 1.4 times for 300 ms; a ring of the new metal bursts from it; its frame changes; one bell note from the band. A promotion earned inside a moment that owns the screen (a win, the unlock) is shown two seconds into the next stretch of play.

The titles are names, which the game allows itself in English (as it does for launchers and worlds). PRO is the owner's own word. They are seen only inside the pass; the HUD shows only the metal.

**Why not an experience bar.** A bar that fills with every splash and levels up is the usual answer, and it would be a second bar filling from the same throws beside the gold bar: two measures of the same thing on one screen, which is what the owner asked to have less of. Medals are counted from things the player can name, and the rank needs no bar at all.

## 8. Treasure ahead

The player's purse is a treasure chest already (the owner's request of 23 December: five painted states, from latched to overflowing with bars and a bag). The treasure ahead is the same family: **the villain has a hoard, and beating him pours it into yours.**

**The villain's hoard, every place.**

- **In sight from the first second.** A small chest (the painted `chest_icon`) under the villain's ring on the rail, with a glint every six seconds. On the map card it stands beside him at the next place, overflowing (`chest_5`), with its gold on a tag ("12.4K": the purse's own short numbers).
- **On his health bar in the fight.** The bar is cut into three chunky parts, and the hoard hangs from it by two chain links. **At two thirds and at one third of his health a link snaps**, the Super sticker shows, and a fistful of gold falls out of the hoard and flies to the purse (15% of `villainGold` each time). This is the "clear moment of success before the end" the phone playtest asked for, twice, and it makes a slow fight visibly move.
- **At his fall**, the spill of section 3 pays the other 70%.
- **Known and fixed.** The tag shows the whole of it before the fight. The three parts always add up to `villainGold` exactly. No luck, no key, no timer. A link that has snapped stays snapped through a knock-out and a retry: gold already paid is never taken back. When `villainGold` is nothing (every launcher owned) there is no hoard.

Goal-gradient research is the reason to keep the prize in sight and near: effort rises as a goal comes close, and a road that already shows a first step taken is finished more often (a car-wash card that needed ten stamps and came with two was completed by 34% of customers against 19% for a card that needed eight, as the study is usually reported) [2][3]. The stones, the three-part bar and the bar to the next present are all short roads of that kind. Supercell rebuilt Brawl Stars' Trophy Road for the same reason, saying it "guides players into the game" and was "not as exciting as it could be" [5]; Archero, which the owner named, lays each chapter out as stages with an angel in the middle and a boss at the end, so the next good thing is always a few rooms away [6].

**The band's chest, every fifth place** (second phase; needs the owner's word and the economy owner's). The gold record on the road gets a big chest beside it, on the card and in the pass, with its contents on a tag. It opens by itself in the win moment of the fifth place, inside the card. **What is in it is the decision**: either new gold (the economy's pace has to be re-run with it), or gold held back from that band's five villains (a tenth of each, so the total does not change). This document recommends the second: the economy is being re-priced by another helper and should not move under them.

**A streak** (held back). The owner asked about a chest "on a streak". A streak rewards the players who need no help and takes something from a child who fails, which the game's rules avoid (rule 7). If it is wanted later, make it a medal and a gold trail behind the bus after three places without a knock-out, never a reward that is lost.

## 9. A first play, second by second

What a desktop newcomer sees in the first 100 seconds, with this design on top of what is built (the present, the marks on the bar and the name are the economy loop's; times from the recordings and the model):

| At about   | What arrives                                                                 | Kind                  |
| ---------- | ---------------------------------------------------------------------------- | --------------------- |
| 0 s        | The cold open: the villain, the singer snatched; his hoard on the rail       | The goal, the prize   |
| 4 s        | First splash: the Splash medal flies to the pass                             | Medal 1               |
| 8 to 12 s  | A chain of three: the Chain medal; the pass turns bronze                     | Medal 2, **rank 1**   |
| 14 s       | Wave 1 cleared: the stone sticker lands on the rail                          | Step                  |
| 14 to 24 s | The cage's first gem and its gold; the first present, its name, its power    | Launcher; medals 3, 4 |
| 28 s       | Wave 2's stone                                                               | Step                  |
| 30 s       | A chain of five; the pass turns silver                                       | Medal 5, **rank 2**   |
| 40 s       | Wave 3's stone                                                               | Step                  |
| 45 s       | Three waves with no heart lost: the Roll medal; for a quick player a present | Medal 6, launcher     |
| 55 s       | Wave 4's stone; the cage's second gem                                        | Step                  |
| 65 s       | Wave 5's stone; the bus is at the villain                                    | Step                  |
| 75 s       | The villain: his bar in three parts, the hoard hanging from it               | The fight             |
| 85 s       | A link snaps: gold                                                           | Reward                |
| 92 s       | The second link: gold                                                        | Reward                |
| 100 s      | He falls: the spill; the cage; the singer; flag, stars, the bus fuller       | **The peak**          |
| 105 s      | The next world; often the next present on the first throw; rank 3            | Launcher, **rank 3**  |

Between 25 and 65 seconds, where eight of ten desktop players left, about nine things now arrive where two or three did (a gem, and a present for a quick player). None of them stops a throw.

This does not replace pace. The playtest's reader asked for the villain before 45 seconds on desktop, and that is still the larger lever; this design makes the road to him visible and paid, and it would make a shorter road better too.

## 10. What it must never look like

- No luck: no spinning wheel, no card flip, no box whose contents are not shown, no rarity roll.
- No keys, no timers ("opens in 3 hours"), no "claim" button, no red dots, no daily calendar.
- No second currency. Gold is the only money; medals and rank are counted, never spent.
- No real-money look: plain gold coins with no symbols, as the purse art already is.
- No screen between worlds beyond the 3.2 s moment, and no screen the game opens by itself.
- No loss: a streak never breaks with a sad picture, a chest never shrinks, gold not splashed in the spill still arrives.
- Gold is never shown in red.

## 11. What to measure

No new event names (a plain build names 119 of 120). Poki's Game Events table can be filtered by version, so a build with this design is read against the build before it.

| Question                                | Read from (existing names)                                                            | Hoped for                                |
| --------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------- |
| Do fewer players drift in waves 3 to 5? | `carnival/wave/<n>`: the share of runs that start wave 3, 4, 5; `carnival/boss/<n>`   | More runs reach wave 5 and the villain   |
| Do winners go on?                       | `place/<bucket>/complete` against the next `place/<bucket>/start`; `world/2..4/start` | A higher share start the next world      |
| Do more presents get unwrapped?         | `prize/1..6/complete`                                                                 | More plays reach prize 3 and 4           |
| Is skill hurt by the stickers?          | `chain/3`, `chain/5`; `jeo/hit/wave`, `jeo/ko/<bucket>`                               | No fall in chains, no rise in knock-outs |
| Do long plays reach a band of five?     | `road/band/complete`                                                                  | Not expected to move in a first test     |
| The fit test itself                     | Average playtime; the share at three minutes or more                                  | The bar is 3 minutes and 25%             |

For the ten-player playtests (read for where players struggle, never for numbers), **console lines** are free and appear in each recording's data file with their time: `[progress] sticker <kind>`, `[progress] medal <id> <tier>`, `[progress] rank <n>`, `[progress] spill splashed=<n>/<n>`, `[progress] link <1|2>`. They show, player by player, what had just arrived when someone left.

A switch for test links only, `?arm=progress:off`, in the pattern of the other undealt arms (it costs no names).

## 12. Budget, pictures, the save

- **Start-up.** On 24 December `npm run budget` on the `econ5` branch shows 2.35 MB under Poki's cap after `main`'s diet (it was 16 KB over that afternoon). All of this design's code still belongs in the Carnival's late chunk (`src/scenes/carnival/late/lateCarnival.ts`, fetched after the first frame and counted as on demand): none of it is needed in the first second. If the chunk does not load, the game plays as it does today with no stickers and no medals.
- **Pictures.** Phase one needs no new painting: stickers and medals are baked; the hoard is the purse's painted chest (`chest_icon`, `chest_5` and the states between, already fetched on demand); the glove is the painted hint hand; the gems, the stone, the crown and the faces exist. The flag is baked (a pennant and a drop).
- **The save.** One new field, `carnivalMedals?: Record<string, number>` (medal id to the tier reached; absent reads as none). The rank is worked out, never stored. The stars and singers are already in `carnivalFreed`.
- **Performance.** One sticker at a time, baked; the spill's pieces come from the coin pool; the pass is built when opened and destroyed when closed.

## 13. Build plan (for one engineer, next)

Branch from `main` once `econ5` is in it (the late chunk and the gold pieces come from there). Everything goes in the late chunk except the seam of R0. The full files stay untouched: `CarnivalScene.ts`, `CarnivalBase.ts`, `CarnivalHits.ts`, `SlingControl.ts`, `waveDirector.ts`, `main.ts`, `ArcStage.ts`, `CarnivalMusic.ts`, `LauncherPrize.ts`, `LauncherShop.ts`, `UnlockMoment.ts`.

| Task                     | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Tests and checks                                                                                                    |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **R0. The seam**         | `src/systems/milestones.ts`: a dependency-free list of nullable listeners. One line in each small funnel helper that already reports a milestone (`funnelVerb.chainMade`, `prizeWon`, `worldStarted`; `funnelCarnival.carnivalWave`, `carnivalBoss`, `carnivalEnded`; `funnelRoad.bandCompleted`; `funnelJeopardy`'s hit and heart). For the three with no report (first splash, a gem set, a wave cleared without a miss): a nullable callback in the small file that knows (`chain/ChainSplash.ts`, the `goal/` padlock, `waves/WaveShow.ts`), as `shop/barCues.ts` does | The listeners fire once each; with none set nothing changes; the event-name count test still says 119               |
| **R1. Stickers**         | `progress/stickers/`: `stickerRules.ts` (the queue, the gaps, the busy list, the place away from the aim: pure), `stickers.data.ts`, `StickerStage.ts`, `stickerArt.ts` (baked). The stone sticker on a wave cleared, flying to the rail's stone; Nice, Wow and Heart                                                                                                                                                                                                                                                                                                      | Rules unit-tested (never two at once, never within 120 px of the aim, dropped while busy). Seen at both sizes       |
| **R2. The hoard**        | `progress/hoard/`: `hoardRules.ts` (the three parts sum to `villainGold` exactly; pieces by worth, reusing `purse/goldPieces.ts`), the chest under the villain's ring on the rail, the two links on the boss bar with their leaks and the Super sticker, the spill at the fall with its auto-collect. It replaces the villain's coin burst and nothing else                                                                                                                                                                                                                | The sum, for every launcher and both orientations. The economy's pace test unchanged. Last hit to cage: still 2.6 s |
| **R3. The card**         | In the win moment's card: the flag, the stars on the tile (behind one constant), the band in the bus, the next hoard and its tag. No beat or cue is lengthened                                                                                                                                                                                                                                                                                                                                                                                                             | `tests/unit/winMoment.test.ts` unchanged and green (one progress picture, 3.2 s)                                    |
| **R4. Medals**           | `progress/medals/`: `medals.data.ts` (the table of section 6), `medalRules.ts` (pure over the save and the session's counts; the catch-up), the save field in `src/types/save.ts` and `SaveManager`, the Medal sticker                                                                                                                                                                                                                                                                                                                                                     | Every medal's rule; catching up is silent; an older save reads as none                                              |
| **R5. The rank**         | `rankRules.ts` (steps to rank), the pass's frame on `lineup/LineUpPip.ts` (a small file), the promotion moment, deferred while a moment owns the screen                                                                                                                                                                                                                                                                                                                                                                                                                    | Thresholds; the icon's press zone and hold are unchanged                                                            |
| **R6. The pass**         | The three shelves above the Line-Up's cards (`lineup/openLineUp.ts` and new files): the rank and medals, the tour, the band. Built when opened                                                                                                                                                                                                                                                                                                                                                                                                                             | Layout at 720x1558, 720x1280, 1040x1280, 1280x720, 1560x720; nothing under 96 px to press                           |
| **R7. The band's chest** | Only on the owner's word (section 14)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | The economy's simulated journey re-run                                                                              |

Order: R0, R1, R2, R3, then R4 to R6. **R0 to R3 are the first build** (the stone, the stickers, the hoard and the card): they answer the drift and the triumph and need no save change. R4 to R6 are the second.

For every task: unit tests for the pure rules; `npx vitest run`, `npx tsc --noEmit`, `npx eslint .`, Prettier, `npm run build`, `npm run budget`; headless Chrome at 414x896 with touch and 1280x720 with a mouse, one browser at a time and closed after, a world played to its win with the debug hooks, frame sheets in `reports/progress1-*.jpg`; the console lines of section 11. Limits as always: no `src` file over 300 lines, no new event name, baked pictures, pooled pieces, fewer of them on `LOW_POWER`.

**Three things that stop a merge:** the time from the villain's last hit to the next world's first possible throw has grown; a sticker has been seen over the reticle, a warning or another moment; anything new sits permanently in the HUD.

## 14. Risks, and what the owner should decide

**Decide:**

1. **Words on stickers**: the three short shouts (NICE!, WOW!, SUPER!) as recommended, or none.
2. **Stars back on the map tile** at a win. He took them off the singer on 23 December for simplicity; on the tile they share the one picture.
3. **The hoard on the villain's health bar** (three parts, two links). It changes the bar another helper built.
4. **The band's chest**: gold held back from five villains (recommended), new gold, or not at all.
5. **Rank titles in English** (ROOKIE, PRO, STAR, HERO, LEGEND), seen only inside the pass.

**Risks:**

- **It answers the smaller leak best.** The triumph is seen by the one player in ten who reaches a villain. The stickers, the medals and the hoard in sight are aimed at the drift in waves 3 to 5, but a visible road is not a shorter one: the villain before 45 seconds (the playtest's advice) is not in this document and matters more.
- **Phones.** Half the phone players never landed a splash, and the two who met the villain could not beat him. No medal fixes aim. The three-part bar with its two payouts makes the fight read as progress, but its length is someone else's to fix.
- **Noise.** Six sticker kinds on top of the chain's juice and the unlock moment. The gaps and the busy list are the defence, and the playtests' console lines will show whether a sticker was on screen when a player left.
- **The HUD is full.** Nothing is added to it, but the rail gains a small chest and the pass a frame. Both must be looked at on a 414-wide phone.
- **Economy.** The hoard is the same gold delivered differently, with a test that it sums. The band's chest is the only part that could move the pace.
- **Unknown.** Whether children of six notice a frame changing colour on a 40 px icon. The promotion's flight and burst are there for that; if it is still missed, the rank should be shown once, large, at the next win, inside the card.

## 15. Sources

1. Poki for Developers, engagement guide (developers.poki.com/guide/engagement), as quoted in `CLAUDE.md` on 7 December 2026.
2. Laws of UX, the goal-gradient effect: https://lawsofux.com/goal-gradient-effect/
3. J. Nunes and X. Drèze, "The Endowed Progress Effect", Journal of Consumer Research 32(4), 2006: https://ideas.repec.org/a/oup/jconrs/v32y2006i4p504-512.html ; the figures as reported at https://www.coglode.com/nuggets/endowed-progress-effect (read second-hand, not from the paper); applied to game quests: https://gamedeveloper.com/game-platforms/the-psychology-of-games-the-endowed-progress-effect-and-game-quests
4. J. Hamari, "Do badges increase user activity? A field experiment on the effects of gamification", Computers in Human Behavior 71, 2017, summarised at https://webpages.tuni.fi/gamification/2018/09/20/badges-increase-user-activity-a-field-experiment-on-the-effects-of-gamification/ (a marketplace, one year before and one year after: not a game, and not a same-time comparison).
5. Supercell, Brawl Stars, on reworking the Trophy Road: https://supercell.com/en/games/brawlstars/blog/news/rip-masteries
6. Game Developer, "Finding the fun: Archero, part 2: progression": https://gamedeveloper.com/design/finding-the-fun-archero-part-2---progression
7. Candy Crush Saga Wiki, Sugar Crush (the mechanic only): https://candycrush.fandom.com/wiki/Sugar_Crush
8. This repository: `docs/PLAYTEST_CARNIVAL_2026-12-23_desktop.md`, `docs/PLAYTEST_CARNIVAL_2026-12-23_mobile.md`, `docs/CARNIVAL_WIN_MOMENT.md`, `docs/CARNIVAL_JUICE_STRATEGY_2026-12-23.md` (Peggle, Candy Crush and the feedback study, with their links), `docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md` (children's attention, the peak-end rule, with their links), `docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md`, `docs/PURSE_ART.md`, `docs/PADLOCK_ART.md`.
9. C. Mueller and C. Dweck, 1998: https://www.columbia.edu/cu/psychology/courses/3615/Readings/Mueller_Dweck.pdf ; M. Kamins and C. Dweck, 1999: https://people.uncw.edu/hungerforda/Infancy/PDF/Person%20versus%20process%20praise%20and%20criticism.pdf ; the American Psychological Association on using praise: https://www.apa.org/education-career/k12/using-praise

## Built on prog1 (2026-12-24): R0 to R3

Built from `main` at `24f15193` with the owner's delegated decisions (words of at most five letters, stars back on the map tile, the hoard on and near the villain's bar from a world's first second, three known parts, no English rank titles). **Nobody has played it, nothing was heard, no phone was used.** Medals, the rank and the pass (R4 to R6) and the band's chest (R7) are not built.

- **Where the code lives.** Everything new except four tiny seams is in the Carnival's late chunk (`late/lateCarnival.ts` calls `progress/lateProgress.ts`), so the start-up download is unchanged (5.66 MB, 2.34 MB under the cap; the late chunk grew from 52.6 to 76.5 KB). The late chunk is now also loaded when the unlock moment is off, if the progress arm is on. The seams: `src/systems/milestones.ts` (the funnel helpers `chainMade`, `prizeWon`, `carnivalWave`, `carnivalBoss`, `carnivalEnded`, `heartGot` and the chain's link counter tell it; no new event name), `progress/hoard/hoardSeam.ts` (one line in `LauncherShop._villain`), `win/cardSeam.ts` (five lines in `WinMoment`, three accessors on `JourneyCard`) and `progress/progressArm.ts` (`?arm=progress:off` in a test build; on wherever the Carnival is played).
- **R1, stickers** (`progress/stickers/`). One at a time, at least 2.5 s apart and 6 s between praise, never in a world's first 3 s, within 1.5 s of a chain link's counter, during the cold open, a knock-out, the gloat, the cage's finale, the villain's fall or the win, a villain's arrival or a bomb aimed at Granny, the calm before him, or the unlock moment (the prize on show; READY's glow alone does not count). One that waits too long is dropped; one that would come within 120 px of the aim is dropped. It stands 22% down the play area on the side away from the aim, springs in, holds 0.5 s and flies home (the cage for a wave, the hearts for a heart, the hoard for a link) or fades. Kinds: a stone with a tick (a wave cleared), WOW! (a wave with no miss), NICE! (five splashes in a row), COOL! (the session's first chain of three), GREAT! (a chain at the screen's cap, once a world), SUPER! (a hoard link snapped), a winged heart (a heart won back), PRO! (three waves without losing a heart, once a world). Baked pictures, the floating words' glyphs, one note of the band's chime (the stone climbs a step a wave). Console: `[progress] sticker <kind>`. There is no rail in the HUD (it was taken out on 23 December), so a wave's stone flies to the corner cage. A near-miss is not praised (praise follows success).
- **R2, the hoard** (`progress/hoard/`). The purse's painted chest icon stands where the boss bar's left end will be from the moment the cold open lets go (glint every 6 s; none when every launcher is owned). In the fight the bar has two notches and two gold links at two thirds and one third; each snaps as his health passes it and pays 15% of `villainGold` from the chest to the purse. At his fall the shop hands the rest to the spill: the chest drops to the stage (260 to 520 ms), its lid swaps through the five painted states, 12 pieces (8 on `LOW_POWER`) hang in an arch under the boss bar, bags first; a throw aimed within 90 px of one, a bomb passing within 60 px or landing within 90 px bursts it; at 2.4 s the rest fly home by themselves; done by 2.6 s. The parts sum to the shop's `villainGold` at the fall exactly (unit-tested; a launcher bought mid-fight raises it and the spill pays the difference). Console: `[progress] link <n> gold=`, `[progress] fall total= paid= spill=`, `[progress] spill splashed=<n>/<n>`. The camera punch of section 3 was not built.
- **R3, the card** (`progress/card/`). Granny's flag (baked pink pennant with a drop) planted on the place just freed with its colour and on the places freed before; its stars stamped at 520, 640 and 760 ms of the card's beat (gold won, pale missed) with three rising notes; up to four earlier singers' faces and the one just freed (hopping in at 440 ms) riding the bus; the next villain's overflowing chest with its gold on a price tag. All inside the card's container and its beat (`cuesInsideBeats`), so the moment is still 3.2 s; no new tap.
- **Checked** in headless Chrome, hand-stepped at 60 Hz, sound off, at 1280x720 (mouse) and 414x896 (touch, a save with five places freed), driven by debug hooks: a wave cleared by setting the counter, the boss started and hurt by `hurtBoss`, one spill piece hit by a real bomb from `CarnivalFire.shootAt` (a synthetic mouse press during the fall did not throw in this harness; why was not found). Frames: `reports/prog1-{1280,414}-{sticker,hoard,spill,win}.jpg`. Tests: `tests/unit/progressRewards.test.ts`.
- **Seen and left.** The spill's hanging pieces share the screen with the villain's own coin rain, so which ones to splash is not obvious; upright the launcher's bar and purse show over the boss bar while he falls (the shop's, not changed); the before-the-boss chest floats alone near the top of the wall sideways.
