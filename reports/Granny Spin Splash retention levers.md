# Granny Spin Splash: what the first fit test says, and what would transform the game

8 December 2026. Based on Poki's Player Fit Test of build `08b` (500 plays), Poki's Game Events for the same build (533 plays), the 20 most recent playtest recordings, and research into Poki's own guidance and best-in-class casual games (notes in `research_notes/Granny Spin Splash retention levers/`).

## The verdict

The test failed, and not narrowly. Poki wants a 3-minute average with 25% of players past 3 minutes. We got 1m 30s and 9%.

The data points to one conclusion: **players are not struggling, they are finishing.** They win every gig, collect every prize, and leave anyway, at the same steady rate from the first second. A player who has stayed a minute is *more* likely to leave in the next minute than a brand-new player. The game is used up in about sixty seconds.

That cannot be tuned away. The four changes I proposed this morning were tuning, and they were too timid. The game needs something to push back against the player, something that builds up and can be lost, and something new to do every minute.

## What the data says

### How long people played

| Playtime | Plays | Share |
|---|---|---|
| Under 1 minute | 246 | 49% |
| 1 to 2 minutes | 150 | 30% |
| 2 to 3 minutes | 61 | 12% |
| 3 to 4 minutes | 19 | 4% |
| 4 to 5 minutes | 10 | 2% |
| Over 5 minutes | 14 | 3% |

Of the players still there at the start of each minute, this share left during it:

| Minute | Share who left |
|---|---|
| 1st | 49% |
| 2nd | 59% |
| 3rd | 59% |
| 4th | 44% |
| 5th | 42% |

In a game that hooks people, that second column falls sharply after the first minute, because the ones who stay have found a reason to. Here it rises. To pass, about 63% of players must survive each of the first three minutes; we keep 51%, then 41%, then 41%.

Poki's own guide for reading this chart says a pile-up in the first two bars means players leave before the game has shown them a reason to stay, and a hump in the middle means "interested but losing interest: check whether the core mechanic sustains longer sessions". We have both.

### Where they stopped

| Stage | Share of plays that started it | When it starts |
|---|---|---|
| Garden gig 1 | 89% | 7 s in |
| Garden gig 2 | 77% | 23 s |
| Workshop | 41% | 40 s |
| Kitchen | 14% | about 1m 40s (estimate) |
| Funfair | 5% | — |
| Disco | 2% | — |

Three things stand out.

- **They leave during gigs, not between them.** 417 plays completed gig 1 and 411 started gig 2. Almost nobody leaves at the stepping stones or the hand-over. The exits happen mid-gig: 10% of players leave during gig 1, which lasts 14 seconds, and 16% or more during gig 2.
- **They leave while winning.** Under 2% of gigs are failed. In the 20 recordings, nearly every player left 4 to 15 seconds into a gig they were on course to win. One won four gigs in 46 seconds, got three blasters and a new world, and left 4 seconds into the fifth gig.
- **The loss rate never improves.** About 25 to 30% go at every gig, whether it is the first or the eighth.

### What is not the problem

- **Getting people in.** 89% of plays reach the first gig. Poki quotes 70% as a typical category average.
- **Difficulty.** Nobody is stuck.
- **Rewards.** The first blaster reached 412 plays, the bubble was caught in 293 and missed in 77, and half the plays filled a whole band in gig 1. Players are showered with prizes in the first 40 seconds and half of them still leave within the minute.
- **Performance or crashes.** Median 47 frames a second; no frame errors.
- **The pause between gigs.** See above.

## Why they leave: five causes

In order of my confidence.

**1. Nothing pushes back.** The water fires itself, every instrument fills in a second or two, and the gig is won in 14 seconds whatever the player does. A good player and a careless one get the same result. The one published case I found with numbers (Taxi Run, Azur Games) found a 90% win rate "removed the challenge and drove players away"; they settled on 70 to 80% and first-day retention nearly doubled. Ours is 98%. You asked "where's the jeopardy… can you lose?" on 27 November. That instinct was right, and since then the playtest cycle has removed nearly every piece of jeopardy that was built in answer to it, one sensible-looking step at a time.

**2. Every gig is the same gig.** Gig 2 is gig 1 with one more instrument on the same fence. The Workshop is a new picture and a new band, but the player does exactly the same thing. New blasters look different and play identically. Blumgi, who make Poki's biggest one-button games, say they want players asking "what is the next surprise?" Ours can predict the next ten minutes after twenty seconds.

**3. Nothing builds up that can be lost.** Each gig starts from zero: empty wall, silent band, coin counter back at 0. A player who leaves at any moment loses nothing. The games that hold people give them something in progress (a run, a build, a streak, a rival to beat) that makes leaving cost something.

**4. The best moment is the shortest.** The whole game points at Splash Frenzy: the full band playing. Players reach it in ten seconds, get 2.6 seconds of it, and then the wall is torn down and the music restarts from silence. The band never gets to play. The thing that makes Incredibox work (106 million web players, by its publisher's count) is a mix that keeps building for minutes.

**5. The audience on Poki is not the audience the game was built for.** The game is tuned for a four-to-eight-year-old who must never fail. Poki's players "behave more like TikTok viewers" (Poki's words), play two or three games in a sitting, and leave the moment a game stops asking anything of them. Your son played for two hours with you beside him; a stranger on Poki gives it ninety seconds. Many will also have the sound off, so the music, the game's best asset, does not reach them at all. I found no reliable figure for how many.

## What the best games do that this one does not

- **Stickman Hook, Drive Mad, Level Devil** (Poki's biggest level games): you can fail every few seconds, restart is instant, and each level has a new twist. Drive Mad's makers: "Failing is part of the fun."
- **Subway Surfers, Crossy Road**: one endless run that gets harder until you lose, then "one more go" to beat your best.
- **Archero, Survivor.io, Vampire Survivors**: the weapon fires by itself, as ours does, but the player is building something during a run that lasts minutes, with a boss every so often.
- **Incredibox and Sprunki**: a band that keeps growing, with secret combinations that unlock a special animation.
- **Smash Karts**: three-minute matches against rivals; it averages 9½ minutes a play on Poki.
- **Poki's own guide**: loops of about 3 minutes perform best. Ours is 14 seconds.

A caution: my research found Poki's guidance and a few case studies, but no detailed breakdowns of these games' opening minutes. Those descriptions are from my own knowledge of the games.

## What I would change

### Five big bets

**A. The Show: one growing band instead of eight tiny gigs.**
A show starts with three musicians. Fill them and, instead of the gig ending, two more walk on and the music adds their parts without stopping. Then two more. The instruments wind down as they do now, so the bigger the band, the harder it is to keep everyone playing. It is plate-spinning, which is what the game has always been about. A crowd meter is the life bar: it drains while musicians are silent, and if it empties the show ends. The score is how big your band got. A show lasts one to three minutes and gets longer as you get better and your blaster gets stronger.

This answers causes 1, 3 and 4 at once: there is something to lose, it grows with every second, and the music finally builds. It also makes blasters matter, because a stronger one lets you hold a bigger band. For small children, the first show cannot end before eight musicians, the game eases off when it sees someone struggling, and Jam mode remains the no-fail toy. Most of the parts exist (the wall builder, the band's joining order, the groove meter). Several days of work; the highest potential of anything here.

**B. Battle of the Bands: race a rival granny.**
The game is a fairground water-gun race with no race in it. Put a rival granny's band at the top of the screen as a tug-of-war bar: whoever fills their band first wins the round. The rival is a simple timer I can tune so players win about three times in four. Losing means "rematch", never "you failed". It gives the other five grannies a job, and beating one could be how she joins you. About a day; it works inside today's gigs or inside The Show.

**C. Open with the best blaster, then take it away.**
The first eight seconds: Granny holds the OMEGA SOAKER and a twelve-piece band is in full Frenzy. Then a seagull steals it and flies off across the map. Now the player knows what the game becomes and has someone to chase. Poki's own staff recommend exactly this ("show powerful abilities for ten seconds before taking them away"). About a day; the code that lends Granny a blaster for a few seconds already exists.

**D. One new thing to do in every world, brought forward.**
Thieves to shoot, moving instruments, the rolling deck and the Golden Spinner are all built, but they sit in worlds that 5 to 14% of players reach. The Garden and Workshop, where everyone is, have none of them. Reorder so the first three minutes contain four different things to do. Satisbox raised its average session from 4:50 to 6:23 on Poki by reordering its early content alone. A day for the reorder; more for new tricks.

**E. Tap on the beat.**
A ring closes on the instrument you are aiming at, in time with the music. Tap as it lands for a PERFECT: double power and a combo that climbs. A mistimed tap still counts as a normal blast, so small children lose nothing. It gives skilled players something to master, and it ties the player to the music even with the sound off. About two days.

### Fifteen smaller changes

| # | Change | Why | Size |
|---|---|---|---|
| 1 | Frenzy becomes 8 to 10 seconds of frantic tapping for coins, then the band grows | The best moment is 2.6 s long | Small |
| 2 | Each blaster tier does something new: two streams, splash to neighbours, freeze | Today a new blaster changes a number nobody sees | Medium |
| 3 | A chest at the end of each show, opened with a short reveal | Your son loved the anticipation; it was cut for interrupting 14-second gigs | Small |
| 4 | Two bubbles drift past, shoot the one you want | A choice with no menu | Small |
| 5 | The coin counter shows your whole bank and never resets | It drops to 0 every 14 seconds today | Small |
| 6 | "Best band: 11" on screen, and "one more for a record!" at the end | Near-misses bring people back | Small |
| 7 | Encore: watch a video to keep your band when a show collapses | The natural home for the rewarded ad; one was watched in 533 plays | Small, after A |
| 8 | Lock the mouse inside the game on desktop | A Poki game went from 2 to 10 minutes this way: players were clicking other games by accident. Desktop loses 15% in gig 1 against 8% on phones. A hypothesis, not proven for us | Small |
| 9 | Secret combinations: all the strings at full speed triggers a named solo | Incredibox's hook; something to discover | Medium |
| 10 | Granny and visitors react: soaked gnomes, a dancing granny, a comic collapse | Humour holds children; almost none on screen now | Medium |
| 11 | A show map across the top: three acts, a boss, a chest | Replaces a star bar that fills in ten seconds | Small |
| 12 | Three stars need skill (nobody dropped, ten perfects) | Everyone gets three today | Small |
| 13 | A boss visitor at the end of each show | A change of pace every few minutes, as Survivor.io does | Medium |
| 14 | Report every gig separately, and report the moment of leaving | The Workshop is one lump in the funnel; we cannot see where in a gig people go | Small |
| 15 | Report whether sound is running | We do not know how many players hear the music | Small |

## The order I would build in

1. **A quick test of the diagnosis (one to two days).** Inside today's structure: the rival race (B), thieves from gig 2 (D), the long Frenzy (1), the coin bank (5), the mouse lock (8) and the better reporting (14, 15). Run a fit test. If the second-minute loss falls, the diagnosis is right and the bigger work is justified.
2. **The Show (three to five days).** A, with the chest (3), the map (11), the boss (13) and Encore (7). You and your son play it before anything is uploaded.
3. **Depth.** The stolen-blaster opening (C), tap on the beat (E), blasters that play differently (2), secret combinations (9).

## What I would keep

Tap-to-blast, play that never stops for a menu, the bubble, the blaster celebration, the art and the music.

## What I cannot tell you

- **How much any of this will move the number.** The evidence says these are the right kinds of change. Only fit tests will say how far each goes.
- **Whether a game for four-year-olds can pass Poki's bar at all.** The changes above keep a gentle floor for small children, but they do make the game one you can lose. If the choice is between the best game for a five-year-old and a game that passes Poki, those may not be the same game, and that choice is yours.
- **How many players have the sound off.**
- This is one test of 500 plays.
