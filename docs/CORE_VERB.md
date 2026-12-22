# The core verb: what is our Fruit Ninja?

2026-12-22. A strategy paper for the owner. Nothing in it is built. It answers his brief of the same day: "innovating around the core verb... something that just feels amazing to do and it is innovative and is distinct to other games."

Evidence read: `docs/FINAL_STRATEGY.md`, `reports/data/summary.md` (447 recordings, nine fit tests), `reports/Granny Spin Splash retention levers.md`, `docs/DRY_SPELL_PLAN.md`, `docs/BANDS.md`, `src/scenes/restore/` (the Colour-In Tour), every earlier verb in the code (`src/scenes/show/gestures.ts`, `show/pressure/`, `show/juice/`, `concert/verb/`, `concert/motion/wave/`), the water and its effects (`src/entities/waterParticle/`), and the audio engine (`src/audio/`).

How to read the numbers in sections 4 and 5: every one is a **starting value** chosen by reasoning, not by play. None has been felt in a hand. They are written down so a helper can build without asking, and each lives in one data file so it can be changed in a minute.

---

## 0. The answer in one page

**The spine** (the owner, 22 December): "the trick is making the player feel POWERFUL and GOOD AT THIS, and making it feel fun from the FIRST SQUIRT." Section 1A turns that into six laws and one shared, invisible aim assist, and every candidate is scored against it.

**The diagnosis.** In fifteen days this game has had one verb: *point, and water goes there*. Everything added to it (tap-blast, hold / tap / sweep, pressure pumping, a FIRE button, a thumb stick, bullseyes, hit chains, PERFECT on the beat, thrown musicians, and now a wash of colour) was an **adverb**, a way of pointing better. Pointing is a state, not an act. It has no beginning, no commitment, no release and no consequence larger than itself, so there is nothing in it to do well, nothing to get wrong and nothing to do again. And what it was pointed at was a small disc with an instrument on it. That is why nine fit tests of five different structures share one half-life. Players do not leave the structure. They finish with the verb, and with the discs, in about a minute.

**What the great verbs share.** A *stroke*: a wind-up the world provides, an instant of commitment, and a result bigger than the hand movement that caused it, different every time, readable with the sound off (section 1).

**Thirty-one candidates** are in section 2, scored in section 3. Four are designed to the last number in section 4. In order of recommendation:

1. **CARNIVAL** (the owner's candidate; 4.4 and 4.5). A shooting gallery. **One press is one shot.** The first things on screen are funny baddies who pay gold: Dust Bunnies, Plug Imps, a pigeon mime, a thieving magpie. One shot flings a whole row. Every creature leaves in its own ridiculous way, and the better the shot the funnier (fourteen reactions; a signature a creature). The band is no longer discs: it is **eighteen caricature singers whose bodies are their instruments** (a tuba-bellied walrus, a violin-necked flamingo diva, a harp-haired great-aunt), dried out by Sir Blowdry, whom you drench awake a yelped note at a time and who then sing for good. Prize bottles make the blaster stronger at twelve seconds. A boss at the end of every world carries the caged bandleader, and its three phases are the cage's three padlocks. Nothing ever ends the run.
2. **SPLASH SLICE** (4.1). The band lobs bubbles into the air in the shape of its own tune: height is pitch, the peak is the beat. Your pointer is a whip of water, with no press. Cut a bubble and it bursts into paint that stays, and sounds its note. *Fruit Ninja where the fruit is a melody.* Its best idea (the tune thrown in arcs) is also one of Carnival's wave types.
3. **RICOCHET** (4.2). Aim once, release a volley of bouncing droplets through the band; every bounce a note one step higher; the cascade grows as the band wakes. *Peggle on an orchestra.* The best structure for minute four; the slowest first second of the three.
4. **TOP UP** (4.3). Hold to pour, release at the line; the bottle plays your note, true or sour. *Stack on a glass harp.* Original, and **out of the build**: it marks the player's accuracy, which is the opposite of the spine.

**Build tonight: CARNIVAL**, as a stand-alone test scene behind `?verb=carnival` (the recipe is 5.6A: it reuses the blasters' projectiles, the painted visitors and Dry-lings, the orchestra and the wash layer, and needs no new art for a first night; the walrus can be a stand-in for a day). **Build SPLASH SLICE beside it**, because it is the only design in which a mouse that never presses still plays, and because the two share the same doubt from the record (flying targets have been tried here twice and did not hold) and only a head-to-head test will settle it. Ricochet third. New paintings (42 characters in two or three states each, and the bosses: 152 pictures on about 29 Flow sheets, of which only 0.3 MB joins the first download; prompts and budget in 4.4.7, 4.5.8 and 4.5.11) follow whichever wins.

**How to find out.** One build that deals each new player an arm at random and reports to Poki's Game Events under the arm's name, so a single fit test compares them (5.8, 5.9).

**Honest odds** (judgement; every earlier report's odds were too high): that the owner, on his phone, finds Carnival clearly more fun than the hose in its first ten seconds, about eight in ten. That one of the three beats the best average on record (1m35s), a little better than one in two. That one reaches two minutes, about one in three. That one passes both of Poki's bars at its first fit test, about one in seven; within two tuning rounds, about one in four. Section 6 says why they are no higher. The gig game was a shooting gallery of a kind, and it failed four fit tests; 4.4.1 sets out the eight differences this design is betting on.

---

## 1. First principles: why one action can carry a game

### 1.1 Fourteen verbs, taken apart

| Game | The stroke | What pays in the first second | Where the skill goes | The micro-failure |
|---|---|---|---|---|
| **Fruit Ninja** | A swipe through a thing at the top of its arc | The fruit parts **along the line you drew**; two halves tumble; juice stays on the wall | Three or more in one swipe; waiting for arcs to cross | A dropped fruit; a bomb (a bang and a white screen, over in a second, funny) |
| **Angry Birds / Cut the Rope** | Pull back (the elastic shows the force), let go | A body flies on an arc you authored; then things fall for three seconds that you caused | Angle and force; the second shot corrects the first | The near miss: one pig left, wobbling |
| **Bejeweled / Candy Crush** | A swap | A pop, then a cascade you did not plan, each step higher in pitch | Seeing the four and the five; setting up cascades | No move; the board mocks nobody |
| **2048 / Suika** | Drop or slide | Two things become one bigger thing with a squash | Planning space; the chain merge | The pile creeping to the line |
| **Subway Surfers** | A swipe that is a dodge | The body obeys in 80 ms; speed never stops | Later reading of the track at speed | The stumble, then the grab |
| **Stack** | One tap at the right instant | The slab drops; the overhang is **sliced off and falls** | PERFECT, which is audible (a rising note per perfect) | The tower getting thinner: your error made visible and carried forward |
| **Guitar Hero / Beat Saber / Tap Tap** | A hit on a mark that travels to a line | The song gains a part you played; miss and the part drops out | Density and accuracy | The missing note: the music itself gets worse |
| **Slime / ASMR toys** | A squeeze | Deformation exactly proportional to the hand, and a sound to match | None, which is why they are toys and not games | None |
| **Vampire Survivors** | Walking (attacks are automatic) | Things die round you in dozens; numbers and gems | Where to stand; what to pick | Being touched; the red edge |
| **Cookie Clicker** | A click | The cookie squashes, a number flies, the total is one bigger | None in the click; all in what to buy | None; the cost is only time |
| **Flappy Bird** | A tap that is a hop | The bird obeys; gravity argues back at once | Rhythm of taps against gravity | Death in the first three seconds, restart in one |
| **io games** | Steering | You are bigger than you were ten seconds ago | Cutting others off | Being eaten, and seeing who did it |
| **Peggle** | Aim, click | One ball, twenty pegs, a scale climbing a note a peg | The bank shot | The ball that misses the last orange peg by a pixel, in slow motion |
| **Stickman Hook / Blumgi** | Hold, release | Momentum; the body goes much further than a finger did | Release timing | The splat, restart in under a second |

### 1.2 What they have in common

**Every one is a stroke, and none is a state.** A stroke has three parts.

1. **Anticipation** the world provides (the fruit rising, the elastic stretching, the block sliding in, the note travelling to the line). The player's attention is collected before the act.
2. **Commitment**: one instant after which it cannot be taken back.
3. **A consequence out of proportion to the input**, which plays out without the player for 0.3 to 3 seconds: the halves fall, the tower crumbles, the cascade runs, the ball bounces. This is the reward, and it frees the eyes to find the next target.

Pointing a hose has none of the three. The water is always on, so nothing collects attention; the aim can be changed at any time, so nothing is committed; and the result (a thing spins, a blot spreads) is exactly as large as the time spent, so nothing is ever a windfall.

### 1.3 The checklist

A core verb earns its place when it passes these twelve. The first six are about the first second; the last six are about the hundredth.

| # | Test | The question to ask of a build |
|---|---|---|
| 1 | **It is a stroke** | Can you point to the instant of commitment? |
| 2 | **The answer comes inside 100 ms** | Does something change shape (not only colour) on the very frame of the hit? |
| 3 | **Your gesture is visible in the result** | Could a watcher reconstruct your movement from what is on screen afterwards? (The cut line in the fruit; the arc of the bird.) |
| 4 | **Output is bigger than input** | Does one act cause at least three things you did not individually do? |
| 5 | **It reads with the sound off, and sings with it on** | Mute it. Still satisfying? Unmute. Does each hit have a pitch, and do successive hits climb? |
| 6 | **Nothing to learn** | Does a four-year-old's first random movement do the right thing? |
| 7 | **It varies** | Are two strokes in a row ever identical? (Arcs cross differently; boards differ; timing drifts.) |
| 8 | **A skill a player can feel growing** | Is there a thing a beginner does by luck and an expert on purpose (three in one swipe, the bank shot, the PERFECT)? |
| 9 | **A juicy small failure** | When it goes wrong, is it funny, over in a second, and plainly the player's own doing? |
| 10 | **Something stays** | After the stroke, is the world different for good, so that leaving abandons something? |
| 11 | **The next chance is already in the air** | At the moment of reward, is the next target visible? (Never a gap, never a menu.) |
| 12 | **A natural "again"** | Is there a unit short enough to retry in one breath and long enough to be proud of? |

**This game's verbs against the list.** The hose passes 6 and (since the wash) 10, and fails the other ten. The tap-blast of 7 December added 2 and nothing else. PERFECT on the beat added 8 on paper, but nobody could see it. The thrown musicians of 18 December (`concert/motion/wave/`, the owner's own "Fruit Ninja" note) added 1, 7 and 11, but they were hit by *aiming a jet with 0.1 to 0.6 seconds of flight*, so there was no instant of commitment under the hand; they arrived unasked on top of another task; and they came three at a time. They were among the events players most often left at. That is evidence against a slicing game bolted on to a hose. It is not evidence against a slicing game. Section 4.1 is built on the difference, and section 6 prices the risk that the difference is not enough.

### 1.4 Three things the data adds that the classics do not say

1. **A sixth of desktop players never press anything** (15% take more than five seconds over a first input; 13% of early recordings never started play). The verb must do something wonderful on bare mouse *movement*. A blade does. A sling does not.
2. **Most Poki desktop players begin in silence**, because browsers hold the sound until a press. Test 5's first half is not a nicety.
3. **Speed of reward is not the lever; it is the trap.** The fastest build lost players fastest. What stayers had was a task that took them thirty seconds and a thing they wanted. A verb that is fun to do badly and better to do well gives pace a reason, which no amount of tuning the hose ever could.

---

## 1A. The spine: powerful, and good at this, from the first squirt

The owner's governing principle (22 December): **"from a game-feel perspective, the trick is making the player feel POWERFUL and GOOD AT THIS, and making it feel fun from the FIRST SQUIRT."**

Everything after this section is held to it. It sharpens the checklist of 1.3 into six laws, and it settles an apparent quarrel with the data, so that first.

**Power is not progress.** `FINAL_STRATEGY.md` found that the build which handed things out fastest lost players fastest: a padlock at 2.2 seconds, a place at 9.8. That was *progress* arriving unearned: places finished, prizes given, by a game playing itself. What the owner asks for is *power in the hand*: the size of what one press does. The two are opposites in practice. A player whose single shot has just sent three ducks spinning off the screen has been given nothing and feels like a champion. A player handed a freed bandleader after two seconds has been given everything and feels nothing. So: **the hand escalates within seconds; the journey does not.** Padlocks, bosses and places keep the slow pace the data asked for. Shots get bigger almost at once.

### 1A.1 The six laws

| | Law | The test of a build |
|---|---|---|
| **a** | **The first squirt is already a delight.** The first input of any kind, from anyone, anywhere on the screen, produces the biggest response the first minute contains | Hand it to someone who has never seen it. Did they laugh, or lean in, inside one second? With the sound off? |
| **b** | **The game quietly makes you a sharpshooter**, and makes a spectacle out of very little effort | Does a four-year-old's wild jab hit something and get a fanfare? Does the result look like more skill than went in? |
| **b2** | **The hand gets stronger within seconds**, and is always one beat from unstoppable | Count the seconds to the first time a shot does something the last one could not. Under fifteen? |
| **c** | **Failure is soft and funny** | When it goes wrong, does the player smile? Is anything ever taken that cannot be taken back? |
| **d** | **Everything dies differently.** Making things fly is a toy in itself | After a minute, is the player shooting a thing *to see what it does*? |
| **e** | **The first sixty seconds are written, second by second** | Is there a table? (4.4.13) |
| **f** | **A four-year-old and a twelve-year-old both feel brilliant**, at the same moment, in the same build | Play it badly on purpose, then well. Did both feel good, and did the second feel better? |

### 1A.2 The competence illusion: one shared assist

Built once, in the kit (`assistRules.ts`, pure), and used by every verb. It runs on a single number, **skill** `s`, from 0 to 1, which the game estimates and never shows.

**How `s` is read.** From the last 20 shots: the share that would have hit **without help** (weight 0.6) and the share of those that were true bullseyes (0.4). It starts at 0, cannot move for the first 10 shots, and is eased toward its reading at 0.15 a second, so nothing ever lurches. Three unaided misses in a row pull it down by 0.2 at once: help returns in two seconds and is never announced.

| Help | At `s` = 0 (a first launch; a four-year-old) | At `s` = 1 (a twelve-year-old on form) | Why it is invisible |
|---|---|---|---|
| **The magnet.** A shot landing near a target bends to hit it | Within 90 px of its edge (120 px for a finger) | 20 px | The bolt's flight is 70 ms; a curve in it reads as the water's own arc |
| **The big bullseye.** The centre zone that counts as a bullseye | 0.6 of the radius | 0.3 | Nobody can see a zone |
| **The first three hits** of a first launch are bullseyes wherever they land, and the **first shot of all hits the nearest target wherever it lands** | on | (spent) | The player has no idea what a normal shot looks like yet |
| **Friction.** Targets within 120 px of the crosshair or the finger slow down | by 25% | 0 | It reads as the target hesitating |
| **Leading.** A mover is tested where it will be when the bolt lands | always | always | It is simply correct |
| **Lucky chains.** A flung target's path bends toward the nearest other target | by up to 25 degrees | 5 degrees | A bounce has no "true" angle to compare with |
| **Size.** Hit circles against drawn radius | 1.4 (finger 1.6) | 1.15 (1.4) | |

**Keeping it honest for the skilled.** An **unaided true bullseye** (the shot would have been inside 0.3 with no help at all) is the only thing that earns **PERFECT!**: the word on the wall for 500 ms (`BigMessageStage`, which already shows one shout at a time), 250 ms of slow motion at a third speed, the camera in 6%, the crowd (the band's `cheer` accent with a shouted "hey!" from the synthesised voices, `voxVoices`). An aided bullseye gets every firework except that word. So the small child sees fireworks constantly, and the big one learns within a minute that there is a word the game only says when they really did it. Both are being told the truth they need.

### 1A.3 Spectacle out of proportion, and power within seconds

- **One shot, a whole row.** Convoys fly nose to tail on purpose; a fling chains through them; the lucky-chain help bends it to make sure, early. The first shot of the game is built to do this (4.4.10).
- **Slow motion** on every PERFECT, every chain of four, every giant's last hit, every boss phase. Never longer than 400 ms. Never twice inside three seconds.
- **Prize pick-ups: power in ten seconds.** Gift-wrapped bottles of pop float through the gallery (the built `powerup/` entity and its five effects). Shoot one and for eight seconds the blaster is something else: **TRIPLE** (three bolts in a fan of 24 degrees), **BIG SPLASH** (the landing radius times 2.5: everything near it is hit), **RICOCHET** (the bolt bounces off the first target to the next nearest, twice), **PIERCE** (it goes through everything on its line), **FIRE HOSE** (hold for ten shots a second). The rig glows in the prize's colour, the bolts change, the hiss rises a fifth. The first arrives at 12 seconds. They are temporary, so they cost the ladder nothing and can come often: about one every 20 seconds in the first three minutes.
- **The permanent ladder** then makes those feelings stick: each new blaster keeps a little of one of them for good (4.4.6). The player is always one prize from feeling unstoppable and one blaster from being so.

### 1A.4 The four designs against the laws

| Law | Splash Slice | Ricochet | Top Up | Carnival |
|---|---|---|---|---|
| **a** First squirt | The first hand movement cuts a bubble that waits for it: halves, a 150 px streak of colour. **Strong** | The first volley is a 15-note cascade, but it needs an aim and a release first. **Good after two seconds** | A bottle fills. The payoff is a note. **Weak** | The first press anywhere flings three ducks. **Strong** |
| **b** Sharpshooter | The hit segment is fat, a slow hand still pops; one stroke takes four. **Strong** | Luck does most of the work, which *is* the illusion. **Strong** | It is a precision test; the game is judging you. **Against the law** | The whole of 1A.2. **Strongest** |
| **b2** Power in seconds | The ribbon thickens with the streak; whips by blaster. **Fair** | Volley size grows; blasters change the droplets. **Good** | A faster pour is harder, not stronger. **None** | Prizes at 12 s, blasters felt in every shot. **Strongest** |
| **c** Soft failure | A plop and a grey patch. **Good** | A drained droplet; a free volley. **Good** | A sour note and a soaked frog: the funniest failure of the four. **Strong** | A blot, a level of streak, gold you can shoot back. **Strong** |
| **d** Dies differently | Bubbles burst much alike. **Weak**, unless creatures ride the arcs | Musicians pop back alike. **Fair** | One vessel. **None** | Fourteen reactions and a signature a creature. **Strongest** |
| **f** Four and twelve | Tap to pop; wait to take four in a stroke. **Good** | Any shot works; bank shots exist. **Strong** | Windows widen, but it is one skill. **Fair** | The assist fades with skill; PERFECT is real. **Strongest** |

**What this changes.** Top Up does not survive the principle: it asks for accuracy and marks you on it, which is the opposite of feeling powerful. It stays in this paper as a design and leaves the build list. Splash Slice's weakness under law d is cured by letting creatures as well as bubbles ride its arcs, and by then it has become one of Carnival's wave types, which is where section 6 ends up.

---

## 2. Thirty-one candidate verbs

Grouped by the kind of stroke. Each has its one-line pitch and its most likely way to fail.

### A. Slashes and flicks

1. **SPLASH SLICE.** The pointer is a whip of water; the band lobs bubbles of colour on the beat, their heights tracing the tune; slash them into paint and notes. *Fails if:* it reads as a Fruit Ninja skin; if bubbles that fall unslashed feel like punishment; if the earlier thrown-musician result was about flying targets and not about how they were hit.
2. **FLICK-SPIN.** Every musician sits on a pinwheel. Swipe across its rim and it whirls as hard as you flicked, flinging a spiral of spray that colours the ground and nudges its neighbours round. The game's own name as a verb; a fidget spinner you can hear. *Fails if:* it is plate-spinning again (wind-down is what nothing-stays-done was made of); a swipe at a fixed disc has no anticipation, since the target is not going anywhere.
3. **FLICK AND CATCH.** Flick a water balloon up; catch it on the way down in Granny's bucket to keep it; each catch bigger. *Fails if:* two objects to track is one too many for a five-year-old; with a mouse there is no flick, only a click.
4. **WET BATON.** Draw the conductor's shapes (down-up, a circle, a zig-zag) and that section of the band comes in. *Fails because:* gesture recognition is the most hated input on the web; a misread shape is the game's fault, never the player's.
5. **SQUEEGEE.** Drag a rubber blade down a soapy window in one clean pull; the world behind is in colour; a wobble leaves streaks. *Fails if:* it is the current wash with a different brush; ASMR without a goal is a toy (test 8).

### B. Pull, aim, release

6. **RICOCHET.** One aimed volley of bouncing droplets through the band; a note a bounce, climbing; spinning musicians fling them on. *Fails if:* watching the cascade feels like waiting; the first aim is fiddly on a phone; boards take tuning we do not have days for.
7. **WATER-BALLOON SLING.** Pull back on Granny's catapult, let fly, a balloon bursts into a splat of colour that knocks musicians awake. *Fails if:* one shot every two seconds is too slow for the web; it needs a press-and-drag from the first second; sling games are everywhere.
8. **PUMP AND POP.** Hold to swell a balloon on the blaster's nozzle; let go to fire it; bigger is better; too long and it bursts over Granny. *Fails if:* charging is waiting with a meter; it is still pointing, with a delay.
9. **SKIMMING STONES.** Flick a flat drop across a pond of lily-pad drums; each skip a note; the angle sets how many. *Fails if:* one result per flick and no board; a mouse cannot flick.
10. **GEYSER.** Musicians ride past on a carousel; tap to fire the geyser under the one overhead. *Fails if:* it is a timing game with one lane and nothing to look at between taps.

### C. One button, good timing

11. **TOP UP.** Hold to pour, release at the line; the pour's pitch rises with the water; the bottle plays your note, true or sour. *Fails if:* it is too quiet a pleasure for a first second in silence; one bottle after another has no spectacle.
12. **RHYTHM SPLASH.** A ring closes on a musician; splash as it lands (the *osu!* circle). *Fails if:* browser audio delay on phones makes "on the beat" a lie; most players are muted; the genre punishes exactly the casual player we have.
13. **PUDDLE HOP.** Granny bounces from puddle to puddle across the stage; hold to crouch, release to jump; every landing a splash and a note. *Fails because:* it is a platformer, and we have no art, no levels and no physics for one.
14. **SPRINKLER.** A lawn sprinkler turns by itself in the middle of the band; one button reverses it; keep the arc of water on whoever is drying out. *Fails if:* indirect control frustrates the young; it is a known hyper-casual shape (*aa*, *Circle*).
15. **DRIP.** A tap drips in strict time; tap to release each drop so it falls on a musician passing below. *Fails if:* it is Geyser upside down.
16. **FLAPPY DROP.** Tap to keep a water drop aloft through a pipe organ's pipes. *Fails because:* it is Flappy Bird, and has nothing to do with a band.

### D. Draw and pour

17. **BEND THE STREAM.** Draw a curve and the jet follows it like a garden hose laid on the ground; the tune's pitch follows the curve's height. *Fails if:* nobody knows what a good curve is; a toy with no goal.
18. **PAINT A MELODY.** The wall is a stave; drag across it and what you paint is played back, round and round (Chrome Music Lab's Kandinsky). *Fails if:* it is a delight for ninety seconds and has no reason to continue; no skill, no stakes.
19. **TIPPING CAN.** Drag to tilt a watering can; the arc of the pour is real; fill the flowerpot drums to their lines. *Fails if:* fluid that looks right costs a week; analogue tilt with a mouse is mush.
20. **GLASS-HARP TOY.** Pour freely into a row of jars; each rings at the pitch of its level; make your own tune. *Fails as:* 18 does.
21. **PIPELINE.** Rotate pipe pieces so the water runs from the tap to the tuba. *Fails because:* it is a puzzle; puzzles do not have a first second.
22. **RAIN CLOUD.** Drag a cloud; it rains where it hangs; tap for lightning. *Fails as:* the hose with a different picture.
23. **RIBBON.** A ribbon of water follows the finger and may not cross itself while it collects notes (Snake). *Fails if:* death by self-crossing is fiddly on a small screen; nothing of ours is in it.
24. **SPONGE.** Mash or pinch to wring a sponge over the band. *Fails because:* mashing is tiring and a mouse cannot pinch.

### E. Other shapes of game

25. **KEEPY-UPPY.** A wobbling blob of water falls; tap under it to bounce it back up through the musicians; each pass wets them; juggle two, then three. *Fails if:* juggling is stressful rather than joyful below the age of eight; the blob's path is hard to read.
26. **BUBBLE WRAP.** The grey world is under a skin of bubbles; pop them one by one or drag to rip a row; each a note and a spot of colour. *Fails if:* it is a fidget toy; finite and identical every time (test 7).
27. **MERGE DROPS.** Drop blobs of colour into a jar; two the same merge into a bigger instrument (Suika). *Fails because:* it is Suika, and the physics of soft bodies is a week by itself.
28. **WATER SLIDE.** Granny surfs a stave on a jet of water, three lanes, collecting notes (Subway Surfers). *Fails because:* it is an endless runner with all the art an endless runner needs.
29. **AUTOPILOT.** Granny walks the stage; the blaster fires by itself; pick an upgrade every thirty seconds (Vampire Survivors). *Fails because:* the Concert was already most of the way to it, and scored the worst results on record.
30. **TILT.** Tilt the phone to slosh a tray of water over the band. *Fails because:* half the players are on a desk.

### F. The owner's candidate (22 December)

31. **CARNIVAL.** A shooting gallery. One press is one shot. Ridiculous creatures of every size cross, pop up, bounce and orbit; baddies pay gold, thieves take it, giants soak up a whole pour; each one leaves in its own funny way, and the better the shot the funnier. The band is a row of caricature singers you drench awake. A boss at the end of every world. *Fails if:* it is the gig game again (which had visitors, thieves and a press that blasted, and failed four fit tests); if "crazy things from the first frame" becomes the "slamming them with everything" the owner himself diagnosed on 21 December; if pointing and clicking is, for this audience, still pointing.

---

## 3. The scores

Eight criteria, 1 to 5 each. **Power** is the spine (1A): does the first input feel powerful, does the game make the player feel good at it, and does the hand get stronger within seconds. **1s** = feels amazing in the first second with the sound off. **Skill** = a ceiling and a reason for one more go. **Input** = one thumb on a phone and a bare mouse. **Ours** = distinct from other games. **World** = fits granny, water, music, colour and ages four to twelve. **Day** = a Sonnet helper can prototype it in about a day on the existing engine and art. **25** = it stretches across the 25 worlds without new art. The first second and Power count double: every fit test has been lost in or just after the first, and the second is the owner's governing principle.

| # | Verb | 1s (x2) | **Power (x2)** | Skill | Input | Ours | World | Day | 25 | **Total / 50** |
|---|---|---|---|---|---|---|---|---|---|---|
| 31 | **Carnival** | 4 | 5 | 5 | 5 | 4 | 5 | 5 | 5 | **47** |
| 1 | **Splash Slice** | 5 | 5 | 4 | 5 | 3 | 5 | 5 | 5 | **47** |
| 6 | **Ricochet** | 4 | 5 | 5 | 4 | 3 | 5 | 4 | 5 | **44** |
| 2 | Flick-Spin | 4 | 3 | 3 | 4 | 4 | 5 | 4 | 5 | 39 |
| 7 | Balloon Sling | 3 | 4 | 4 | 3 | 2 | 5 | 4 | 5 | 37 |
| 11 | Top Up | 3 | 2 | 4 | 5 | 4 | 5 | 4 | 4 | 36 |
| 8 | Pump and Pop | 2 | 3 | 3 | 4 | 3 | 5 | 5 | 5 | 35 |
| 26 | Bubble Wrap | 4 | 3 | 1 | 5 | 2 | 4 | 5 | 3 | 34 |
| 5 | Squeegee | 3 | 3 | 2 | 4 | 3 | 4 | 4 | 4 | 33 |
| 12 | Rhythm Splash | 2 | 2 | 5 | 4 | 2 | 5 | 4 | 5 | 33 |
| 18 | Paint a Melody | 3 | 3 | 1 | 4 | 3 | 5 | 4 | 4 | 33 |
| 25 | Keepy-Uppy | 3 | 2 | 4 | 4 | 3 | 4 | 4 | 4 | 33 |
| 14 | Sprinkler | 2 | 2 | 4 | 5 | 2 | 4 | 5 | 4 | 32 |
| 10 | Geyser | 2 | 2 | 3 | 5 | 2 | 4 | 5 | 4 | 31 |
| 3 | Flick and Catch | 3 | 2 | 3 | 2 | 3 | 4 | 4 | 4 | 30 |
| 9 | Skimming Stones | 3 | 3 | 3 | 2 | 3 | 3 | 4 | 3 | 30 |
| 15 | Drip | 2 | 2 | 3 | 5 | 2 | 4 | 5 | 3 | 30 |
| 17 | Bend the Stream | 2 | 2 | 2 | 4 | 5 | 4 | 3 | 4 | 30 |
| 29 | Autopilot | 2 | 4 | 3 | 5 | 1 | 3 | 2 | 4 | 30 |
| 22 | Rain Cloud | 2 | 2 | 1 | 5 | 1 | 4 | 5 | 5 | 29 |
| 20 | Glass-Harp Toy | 2 | 2 | 1 | 4 | 4 | 5 | 3 | 3 | 28 |
| 4 | Wet Baton | 1 | 2 | 3 | 2 | 4 | 5 | 2 | 4 | 26 |
| 13 | Puddle Hop | 3 | 3 | 4 | 4 | 1 | 3 | 1 | 1 | 26 |
| 23 | Ribbon | 2 | 2 | 4 | 3 | 2 | 2 | 4 | 3 | 26 |
| 28 | Water Slide | 3 | 3 | 4 | 4 | 1 | 2 | 1 | 1 | 25 |
| 19 | Tipping Can | 2 | 2 | 3 | 2 | 3 | 4 | 1 | 3 | 24 |
| 24 | Sponge | 2 | 2 | 1 | 2 | 3 | 3 | 4 | 3 | 24 |
| 27 | Merge Drops | 2 | 3 | 4 | 4 | 1 | 2 | 1 | 2 | 24 |
| 16 | Flappy Drop | 2 | 1 | 4 | 5 | 1 | 1 | 4 | 1 | 22 |
| 30 | Tilt | 2 | 2 | 2 | 1 | 2 | 3 | 3 | 3 | 22 |
| 21 | Pipeline | 1 | 1 | 3 | 4 | 1 | 3 | 3 | 3 | 21 |

**Reading the table.**

- **Carnival and Splash Slice tie at the top**, and Ricochet is three points behind. Nothing else is within five. The sum cannot separate the first two; section 6 does, on which of them has more to show a player in the second minute.
- **Carnival's 4 for the first second** is for the press it needs (the first-launch dwell shot covers a hovering mouse, but only for five hits). Slice's 5 is for needing none.
- **Slice's and Ricochet's 3 for "ours"** are honest: each has a famous parent. Carnival's 4 is for its cast, which nobody else has.
- **Top Up falls to sixth under the spine.** It was third before Power was a column. A precision test makes a player feel judged, not powerful (1A.4). It is designed in 4.3 because it was promised and because its joke is good; it is not in the build.
- **Flick-Spin is fourth** and is not built as a verb of its own: its targets do not move, so there is no anticipation, and a spun wheel slows, which is the plate-spinning of the first week. Its best idea survives as the turntable under every singer (4.5.2) and the whirl a whip gives a musician in Slice (4.1.4).
- **Balloon Sling is fifth** and is the natural fourth lane if one were wanted: it is Ricochet's cousin with one projectile instead of many, and less music.

---

## 4. The designs, in implementable detail

Four designs: 4.1 Splash Slice, 4.2 Ricochet, 4.3 Top Up, 4.4 Carnival, and 4.5 the cast of characters that applies to all of them. They are in the order they were written, not the order of recommendation: **Carnival (4.4, 4.5) is first.** The musicians in 4.1 to 4.3 are described as they stood before the owner's note on characters; read "musician" there as "singer" (4.5.9).

Common to all:

- **The world.** A place opens as the Colour-In Tour's pencil sketch. Colour that the player puts down stays (`WashLayer.create(scene, worldId)` and its stamps are reused as they are). Faded musicians, the caged bandleader with three padlocks, the bus: all stay. Only the hand changes.
- **Sound.** The place's band plays its bed and hums its tune from the first frame (`showMusic`, `HumDirector`, built). The verb adds **immediate** notes: a hit must sound on the frame it lands, so these notes are *not* held for the next sixteenth as accents are. They go through one new small player, `VerbVoice` (5.2), which calls `sampleBank.play` at the audio clock's present time, in the place's key (`scaleDegree`, `coinScale` from `theory.ts` and `coinLadder.ts`), on the place's own chime or lead instrument (`palette.ts`). Because every pitch is drawn from the key, nothing a player does can sound wrong, except in Top Up, where wrong is the joke.
- **No words.** Digits are allowed (a streak count, volleys left as pictures).
- **Low power.** On `LOW_POWER` every particle count below is halved and there is no full-screen flash and no camera shake.
- **Coordinates** are the 1280 x 720 design box; upright values are given where they differ. Sizes read `view.left/right/top/bottom`.

### 4.1 SPLASH SLICE

*Your pointer is a whip of water. The band throws its tune into the air. Cut it.*

#### 4.1.1 Input

| | Mouse / trackpad | Finger |
|---|---|---|
| The whip | Always follows the pointer. **No press.** It is *live* (it cuts) while the pointer moves faster than `LIVE_SPEED_MOUSE` 450 px/s, measured over the last 50 ms | Live while a finger is down and moving faster than `LIVE_SPEED_TOUCH` 300 px/s |
| A slow hand | A pointer resting on or moving slowly through a bubble **pops** it after `DWELL_MS` 140 ms of contact (so nobody can fail to hit one), but a pop is worth less than a cut (below) | A **tap** on a bubble pops it (reach: its radius x 1.45) |
| A press | Sound starts (the browser's rule). Nothing else: there is no button in this game | |
| Keys | None in play. Space and ESC pause | |

A **stroke** begins when the whip goes live and ends when it has been slower than the live speed for `STROKE_END_MS` 120 ms, or the finger lifts.

**The hit test** is the segment from the pointer's last position to this one against each bubble's circle, radius `HIT_SCALE` 1.25 times its drawn radius (1.45 for a finger). It is exact at any frame rate: a fast hand cannot pass through a bubble between frames.

#### 4.1.2 The bubbles

A bubble is a wobbling ball of coloured water, 44 px in radius (52 upright; the first three of a first launch 60), with the painted instrument of the musician it belongs to floating inside (`sprites/instruments/`, 48 pictures, already loaded for the cast). It is drawn from one baked sphere texture, tinted, plus the instrument picture; no new art.

**It is thrown so that its flight is the music.**

| Rule | Value |
|---|---|
| Gravity `G` | 900 px/s² sideways, 1,100 upright; the Garden's first verse 700 |
| Launch point | 60 px below the bottom edge |
| **Height is pitch** | The lowest note of the verse peaks at y = 520, the highest at y = 150 (upright: 900 and 300), straight line between by scale degree |
| **The peak is on the beat** | A note due at beat time `T` is launched at `T - sqrt(2h / G)`, where `h` is its climb. Climbs take 0.76 to 1.18 s |
| **Left to right is time** | Note `i` of an `n`-note phrase peaks at `x = left + (i + 0.5) / n x width`, with 40 px of scatter and up to 60 px/s of sideways drift. A phrase reads across the screen as it would on a stave |
| In the air | 1.4 to 2.3 s. At the Garden's 96 BPM an eighth-note is 0.31 s, so four to six notes of a phrase are in the air together, and a rising run hangs as a staircase |
| Wobble | Scale breathes 4% at 3 Hz; it stretches 10% along its velocity |
| The glow | For 120 ms round its peak a bubble wears a thin gold ring: that is "now" for anyone who wants to play in time, and nobody is told |

So the first thing a player ever sees in a phrase such as the theme's `5 - 3 5 1'` is a shape: up, down a little, up, higher. One diagonal stroke through the last three plays `3 5 1'`.

**What throws them.** The tune is the place's own: the lead seat's bars from its score, compiled with `compileBars` (`pattern.ts`). The engine already holds three densities of every part, and they become the three verses:

| Verse | Notes | In the Garden | Padlock |
|---|---|---|---|
| 1 | The part's `light` version (`GRANNY_THEME_LIGHT`) | 2 a bar: one every 1.25 s | 1 |
| 2 | `thinToBeats` of the full part | 3 to 4 a bar | 2 |
| 3 | The full part | 5 to 6 a bar | 3 |
| Chorus | A shower: every note of the band's Frenzy line, 40 bubbles in 8 s, nothing can be dropped | | the cage opens |

A verse is the tune once through, eight bars: 20 s in the Garden. A verse **repeats** until `VERSE_PASS_SHARE` 60% of its bubbles were burst in one pass; the Garden's first verse passes at any share. A place is therefore about 75 to 90 seconds for someone who never misses and two to three minutes for a small child. Nobody can finish it in ten seconds, because **the song is the clock**: the one pace this game has never had is a pace the player cannot outrun.

#### 4.1.3 What one cut does (the whole feel)

On the frame a live whip touches a bubble:

| What | Numbers |
|---|---|
| **Hit-stop** | The bubble and the whip freeze for 40 ms (70 ms for the third and later bubble of one stroke). The band does not stop |
| **Squash, then burst** | In those 40 ms it squashes to 1.35 along the cut and 0.7 across it. Then the skin splits into **two halves that fly apart at right angles to the cut** at 420 px/s, spinning 540 degrees a second, falling under `G`, fading over 500 ms |
| **Spray** | 12 droplets in a 70-degree fan **in the direction of the stroke**, 300 to 700 px/s, 380 ms, from the one capped pool (`impactPoolFor`) |
| **Paint that stays** | A splat is stamped on the wash layer at the bubble's position: `SPLAT_PX` 90 px radius, **stretched 1.4 times along the stroke**, plus three satellite blots thrown 60 to 140 px further along it. The picture comes back in colour there, for good. Your gesture is in the paint (test 3) |
| **The note** | The bubble's own pitch, at once, on the place's lead instrument, gain 0.5, panned to its x. Under it a wet pop (`WaterSound.blast`, strength by size) |
| **In time** | Cut within `BEAT_WINDOW_MS` 90 ms of its beat (while the gold ring shows): the burst is gold, the splat 1.5 times as wide, and the note is doubled an octave up. No word appears. It is a thing a player notices in the second minute |
| **Camera** | A 3 px nudge along the stroke, back in 70 ms (`cameraNudge.ts`) |
| **Haptics** | 10 ms on a phone that has them |
| **A pop** (slow hand or tap) | The same without hit-stop, halves or stretch: a round splat of 70 px, the note at gain 0.4. Correct, and visibly smaller than a cut. That gap is the tutorial |

**One stroke, many bubbles.** Bubbles cut in one stroke sound 35 ms apart, so two are a grace note and four are a run. From the third, each splat is 12% wider than the last (to 2.2 times), and when the stroke ends a ring 200 px wide opens at its last hit with the count inside it (a digit: 3, 4, 5), the band answers with its `combo` accent at that level, and the freeze is 90 ms. This is the three-fruit combo, and it is the skill: **wait for the arcs to line up, then take them in one.**

**The whip itself.** A ribbon through the pointer's last 140 ms of positions, 14 px wide at the hand and nothing at the tail, Water Blue with a Cloud core, shedding one droplet every 24 px of travel. Below the live speed it thins to 5 px and loses its core: the player can *see* whether it will cut. With a blaster further up the ladder the ribbon takes that blaster's colours and trail (the Rainbow Rocket's ribbon is a rainbow); a new blaster is 15% more splat radius a rung to a cap of 2.2. Eighty blasters become eighty whips at no cost in art.

#### 4.1.4 The streak, the miss, and the villain

- **Streak.** Bubbles burst in a row without one dropped. At 10 the ribbon gains a second, gold strand; at 20 a third, and every splat is 1.3 times as wide. A digit by the whip's tail shows it from 5 up. It is the "score", and there is no other.
- **A dropped bubble** falls out of the bottom with a low, soft *plop* (a floor tom at gain 0.3), leaves a grey puddle on the stage's front edge for two seconds, and ends the streak. Its patch of the world stays grey. Nothing else is taken. In a first-ever Garden, verse one, bubbles do not fall at all: each **hangs at its peak, bobbing, until it is burst** (the player's act starts the next beat; the tune waits). That is the first ten seconds.
- **Musicians.** Each two-bar phrase belongs to one faded musician, whose instrument is inside its bubbles. Burst 60% of a phrase and that musician is soaked back (`BACK_POP`, built), plays the phrase it was owed in full while the next is already rising, and is in the band for good. Miss it, and it comes round again in the next pass.
- **A whip across a musician who is back** makes it whirl once and throw a ring of eight droplets that leave small blots (Flick-Spin's gift). No score. It is there because it feels nice between phrases.
- **Dry-lings** (from the third place; the painted hairdryers and sun lamps in `sprites/drylings/`). One bubble in eight, later one in five, is a Dry-ling riding the same arc. Cut it and it blasts a puff of steam: the whip is **dry** for `DRY_MS` 1,200 ms (it turns to a grey wisp and cannot cut), and the streak ends. Let it fall and nothing happens. It is the bomb, without the death.
- **Sir Blowdry** (the last verse of every third place) blows across the screen for four bars: bubbles drift sideways at up to 220 px/s. A wind you can see in the arcs.
- **No game over.** A verse that fails to reach 60% simply comes round again with the patches still in colour. Stars for a place are the share of bubbles burst over the whole song: 1 at any finish, 2 at 80%, 3 at 95%. A place with fewer than three stars shows its grey patches on the map picture, and that is the pull to return.

#### 4.1.5 The first ten seconds (first-ever launch)

| t | What happens |
|---|---|
| 0.0 | The Garden as a pencil sketch. The band hums. Granny's hands and blaster at the bottom; the whip already trails the pointer if it moves |
| 0.4 | One big pink bubble (radius 60) rises slowly to the middle of the screen and **hangs there, bobbing**. A flute is inside it. The painted hand swipes through it once, every 2.5 s, until it is burst |
| ~1.5 | The player's hand crosses it, by intent or by accident. Freeze, squash, halves, a 150 px streak of the Garden in full colour along the line of the cut, and the theme's first note. (A bare mouse movement did this. No press was needed.) |
| 2.5 | Two bubbles rise and hang, side by side at different heights: notes two and three |
| 4.5 | Three rise in a climbing line. The hand shows one stroke through all three. Whether or not the player copies it, each still bursts when touched |
| 6.5 | The band's first real phrase, in time, falling if missed from here on: four bubbles in 5 s |
| ~10 | The phrase is done; the frog with the flute pops into colour and plays it back; nine or ten bubbles have been cut, about a sixth of the Garden is in colour, and the next phrase is already in the air |

Padlock one falls at about 30 seconds (the end of verse one), which is inside the window the data asks for (not before 20; stayers took 30).

#### 4.1.6 Across 25 worlds

Nothing is authored per world except one row of numbers. The tune, key, tempo and metre come from the score that already exists; the instruments in the bubbles from the cast; the backdrop from the place.

| Knob | From the Garden to the Mountains |
|---|---|
| Tempo and metre | The score's own: 96 BPM in 4/4, the Pirate Ship's lilt, waltzes in 3/4 (bubbles in threes), the Space Station at 124 |
| Gravity | 700 to 1,300 px/s² |
| Bubbles in the air at once | 2 to 7 |
| Dry-lings | none, then 1 in 8, then 1 in 5 |
| Pass share for a verse | 60% rising to 75% |

One twist a world, each a few lines of code on the same flight rule, brought in by place:

| Place | Twist |
|---|---|
| Kitchen | Bubbles come in pairs a third apart (the jazz voicing): two notes, one cut |
| Workshop | Drum bubbles are big (radius 70) and split into two small ones when cut: two more notes |
| Toy Shop | Some bubbles bounce once off the floor before they are lost |
| Pirate Ship | The whole flight field rolls with the deck (`deckRoll.ts`) |
| Under the Sea | Bubbles rise and do not fall: catch them before the surface |
| Haunted House | Bubbles are invisible until 0.3 s before their peak |
| Space Station | Gravity 350: long, slow arcs, eight in the air |
| Antarctica | Frozen bubbles need two cuts: the first cracks the ice |
| Disco | Only an in-time cut leaves gold paint; the floor lights in the pattern of the tune |
| Later places | Combinations of two |

#### 4.1.7 What the music does

- Before any cut: bed and pale hum, as now.
- Each cut: its note, at once. A whole phrase cut is the tune, played by the player, a little raggedly, over the band. A missed note is a hole in the tune. The player hears their own accuracy, as in Guitar Hero.
- Each musician back: its real part joins, for good (`AudioOrchestra.updateMix` with that seat held at full).
- A stroke of three or more: the `combo` accent at that level.
- The chorus: the band's Splash Frenzy arrangement (`onFrenzyStart`), bubbles on every note of it.
- With the sound off: the arcs *are* the tune. Its contour is drawn in the air before it is played.

#### 4.1.8 Ads

- A commercial break may be asked only on the bus between places, never before the third place, and never in the first 150 seconds (the existing `breakAllowed` rule).
- One rewarded offer, on the bus card: a gold clapperboard button beside the equal-sized green play button gives **the next blaster on the ladder now** (a wider, different whip) instead of at the place it would arrive. Declining costs nothing and nothing happens if no video plays.
- Poki's events: `gameplayStart` on the first bubble burst (a real input), `gameplayStop` when the bus doors open, `start` again on the first burst of the next place.

#### 4.1.9 How it sits in the current build

It replaces one port and nothing else. In `RestoreScene` the `hose/` module (point and it sprays) gives way to `whip/`; bursts go out on the bus as `land` events with a radius, so `wash/`, `cast/`, `leader/`, `script/`, `travel/`, `gifts/` and `sound/` hear paint landing exactly as they hear water now. The gift box becomes a big wrapped bubble that takes three cuts. The prototype (section 5) does not need any of that: it is a scene of its own.

---

### 4.2 RICOCHET

*Aim once. Let go. Listen to what you did.*

#### 4.2.1 Input

| | Mouse / trackpad | Finger |
|---|---|---|
| Aim | A dotted line runs from the blaster's muzzle toward the pointer, **always**, with its first bounce shown as a second, fainter leg (two legs only; the rest is the surprise) | Touch and drag anywhere: the line points from the muzzle through the finger |
| Fire | Click (or Space) | Lift the finger |
| First two volleys of a first launch only | If the pointer has moved 200 px and then rested 600 ms, the volley fires by itself (the mouse player who never presses still sees a cascade); a small mouse picture with a lit button then invites the click | A painted hand drags and lifts, once |
| During the cascade | The line is live again as soon as the last droplet has left the muzzle. **Click or tap while droplets are in the air: every one of them bursts where it is** (4.2.3). The next volley can be fired when two or fewer droplets remain | |

The aim is clamped to between 12 and 168 degrees, so a shot can never be level.

#### 4.2.2 The table

- **Granny's blaster** (the barrel rig, built) at the bottom centre, muzzle at (640, 640). Upright: (360, bottom - 130).
- **The band** is the place's own wall (`wallBuilder`), in the region x 140 to 1,140, y 90 to 470 (upright: x 60 to 660, y 200 to 860). Each musician is a disc on its spinner, radius 48 to 64 by its size, faded.
- **Walls**: left, right and top reflect. The bottom is open.

**A volley** is `VOLLEY` 5 droplets (one more for every third musician brought back in this place, to 12), 70 ms apart, each a wobbling ball of water 11 px in radius.

| Droplet rule | Value |
|---|---|
| Speed | `SPEED` 820 px/s, constant; no gravity |
| Off a wall | Mirror reflection; squash to 0.6 along the normal for 60 ms |
| Off a musician | Mirror reflection about the line of centres, **plus the musician's spin**: add `FLING` 0.25 of its rim speed, at a tangent, to at most 300 px/s, then restore the speed to 820. A whirling musician throws the droplet on round it |
| Never level | If the upward or downward part of its velocity is under 120 px/s after a bounce, it is turned until it is 120 |
| Life | `BOUNCES` 14 bounces off musicians, or 7 s; then it bursts in a small splat. A musician who is already back gives **2 bounces back** to each droplet that hits it |
| Lost | Out of the bottom: a small plop |
| Caught | Into the muzzle (within 40 px of it): a gulp, and **the next volley has one more droplet** |
| Stuck | The same two musicians five times running: it bursts with a splat worth two hits |
| Collision | Swept: the droplet's path this frame as a segment against each disc grown by the droplet's radius, nearest first, at most three bounces a frame |

#### 4.2.3 What one bounce does

| What | Numbers |
|---|---|
| **Thirst** | A musician needs `THIRST` hits to come back: small 4, medium 6, large 8 in the Garden (the front-centre one 3), growing 8% a place to 1.8 times. Its picture colours in by that share at each hit, from the side it was struck |
| **Squash and spin** | The musician squashes 12% along the hit for 120 ms (`HitSquash`), and its spinner gains 55 of speed (the tap-blast's figure) with a turn in the direction the droplet struck it |
| **The note** | **Each hit of a volley is one step higher** up two octaves of the place's scale (`coinScale`: 15 steps, then it trills between the top two), played at once **on the struck musician's own instrument** (`seatInstrument`), at most one note every 55 ms, the rest dropped. A volley of thirty bounces is a run up the key that hops from violin to tuba to glockenspiel. A new volley starts again at the bottom |
| **Paint** | A blot of 40 px on the wash layer at the point of contact |
| **Spray** | 5 droplets along the reflected direction |
| **Back** | At the last hit: 60 ms of hit-stop, `BACK_POP`, a 2.6-radius bloom of colour for good, its entrance call (`EntranceDirector`), and it is now a **gold-ringed bumper that spins by itself** and feeds droplets (two bounces back, and the fling). The board gets livelier as it is won |
| **The burst** (a press during the cascade) | Every droplet in the air bursts: a 70 px splat that gives one hit to every musician inside it, and a chord of those notes. It spends the droplets, so it is a choice: now, in the middle of three thirsty musicians, or let them run |
| **The last musician** | When one musician is left and a droplet is within 150 px and closing: time runs at 0.25 for up to 900 ms, the camera eases in 15% toward it, the band plays its lean-in roll (`onFrenzyNear`). A hit: flash, the Frenzy fanfare, every droplet still in the air becomes a flood of colour. A miss by a few pixels: a collective "ooh" (the `goldenMissed` accent) and the game goes on. This is Peggle's last peg, and it is the best moment in that game |

After 3.5 s of cascade the droplets move 1.5 times as fast (nobody waits long), and from then the bottom third of the screen shows a faint upward arrow where the next aim line is already live.

#### 4.2.4 Volleys, stars and failing

A place gives a row of volleys, shown as water drops along the bottom (pictures, not a number): `ceil(1.6 x par)`, where par is the place's total thirst divided by 3.2 hits a droplet (a figure to be measured by the robot in lane V). In the Garden: 8 musicians, 44 hits, about 3 volleys of par, **6 given**.

- All back with 3 or more volleys left: three stars. With 1 or 2: two. With none: one.
- Out of volleys with musicians still faded: in the first three places Granny shrugs and one free volley arrives, with 12 droplets, and again if needed (nobody fails the opening). From the fourth place: "Almost!" with the faded ones ringed, a green retry (the board resets, the colour on the backdrop stays) and beside it, the same size, a gold clapperboard: three more volleys for a video.
- The padlocks fall at a third, two thirds and all of the band, as now.

The Garden should take six to eight volleys of about six seconds: 40 to 60 seconds. Later places with 14 to 18 musicians and things in the way, two to three minutes.

#### 4.2.5 The first ten seconds

| t | What happens |
|---|---|
| 0.0 | The Garden in pencil. Five faded musicians in a wide V above the blaster, the nearest straight ahead and thirsty for only 3. The dotted line is on, pointing straight up, breathing |
| 0.5 | The pointer moves; the line swings with it. (Phone: the hand drags and lifts once) |
| ~2 | Click, lift, or the first-launch rest: five droplets leave, 70 ms apart |
| 2.3 | First bounce: a note. By 3.5 s, about fifteen bounces: a run climbing from the bottom of G major across five instruments; blots of colour at every contact; the nearest musician pops back and starts to spin |
| ~5 | The last droplets drain or are caught. The line is already live. Four volleys show along the bottom |
| ~7 | The second volley, into a band with a spinning bumper in the middle of it. It goes further than the first did |

#### 4.2.6 Across 25 worlds

This verb gives the game's oldest assets a job each.

| Asset | What it becomes |
|---|---|
| The 25 walls and band sizes | 25 boards, as they are |
| Visitors (138 painted) | Things on the table: a **blocker** is a soft wall (the washing line, the sail: droplets bounce off it, eight hits wash it away); a **thief** swallows droplets until hit three times, then spits them all back at once; a **treat** crossing the board is a multiball (three more droplets from where it was hit) |
| Dry-lings | A peg that evaporates the droplet that touches it (a hiss, a puff of steam) |
| Sir Blowdry | A wind on the droplets' paths that changes side every four seconds; he takes 12 hits |
| Moving targets (the Funfair), the rolling deck (the Pirate Ship) | As built |
| The Golden Spinner | The free-ball bucket: it crosses the bottom, and a droplet that lands in it is a volley back |
| **The 80 blasters** | **A real ladder at last: each changes the volley.** More droplets (one every two rungs); the Bubble Blitz's droplets split in two at the first bounce; the Shark Soaker's bite for two hits; the Blizzard Blaster's freeze a spinner so the next droplet goes straight on; the Rainbow Rocket's pass through the first musician they meet; MEGA CANNON fires one enormous droplet worth five. Sixteen behaviours by projectile style cover all eighty |

Difficulty is the board: thirst, gaps, things in the way, how many volleys. The first star is always within reach of luck; the third needs a bank shot.

#### 4.2.7 What the music does

The run. Every volley is a rising figure through the band's own instruments, in key, and no two are alike. As musicians come back their written parts join underneath, so by the end of a place the player is throwing runs over the full band. The last musician's slow motion lands on the fanfare. With the sound off it is still a pinball table lighting up.

#### 4.2.8 Ads, and how it sits in the build

- Commercial breaks: between places only, under the same rule as 4.1.8. Rewarded: three more volleys on "Almost!"; and on the bus card, the next blaster early.
- Poki: `gameplayStart` on the first volley fired, `stop` at the last musician or "Almost!".
- In `RestoreScene` it also replaces only `hose/` (with `volley/`): each bounce is a `land` on the bus with a soak worth one hit. The cast's `soakSecondsFor` becomes a hit count. Everything else stands.

---

### 4.3 TOP UP

*Hold to pour. Listen. Let go.*

#### 4.3.1 Input

One button: press and hold anywhere (mouse button, finger, Space). Water pours while it is held. Let go and the bottle is played. That is all of it. There is no aim.

#### 4.3.2 The bottles

A faded musician stands behind a row of glass bottles, one for each note of its phrase (four in the Garden; drawn in code, baked: 90 px wide, 200 tall, a neck, a highlight). One bottle at a time is under Granny's nozzle. Each has a **line**.

| Rule | Value |
|---|---|
| The line | At level `0.25 + 0.06 x degree`: the tune's lowest note near a quarter full, its highest near 0.85. **A fuller bottle is a higher note**, as when you blow across one |
| Fill rate | `FILL_S` 1.6 s from empty to brim in the Garden, falling 4% a place to 0.8 s |
| **The sound of pouring** | Filtered noise (the `WaterSound` spray) with a sine under it whose pitch **slides up with the level**, passing through each note of the scale. The line is where the slide reaches the right note. The ear knows before the eye does |
| The eye | The line is a bright band; a bracket closes on it as the water nears; the meniscus glows Mint Green inside the window |
| **PERFECT** | Released within `0.05` of the line (80 ms either side in the Garden): the water snaps level, flashes gold, the bottle rings its exact note on the glockenspiel with a shimmer, a ring opens, 25 ms of hit-stop |
| **Good** | Within `0.12` (190 ms): the right note, 15 cents out, no shimmer |
| **Sour** | Outside that: the note the bottle actually holds, up to a tone and a half flat or sharp (`detuneCents`, already a note option). The musician winces, ears back. It is funny, and it is yours |
| **Overflow** | Level reaches 1.0: the bottle erupts over the musician, who shakes like a dog for 500 ms. Counts as sour |
| Next bottle | Slides in over 220 ms. A bottle every 1.3 s or so |

**The phrase.** When the row's last bottle is released, the musician plays the whole phrase on the bottles, in tempo, *with your tuning* (1.25 s in the Garden), while the next row is already sliding in. All good or better: the musician pops back into colour and takes up its real instrument. Any sour: it stays half-coloured, and that row will come round again at the end with only the sour bottles empty.

**The streak.** Each PERFECT in a row turns the water a shade more gold, pitches the PERFECT chime one scale step higher (Stack's rising note), and pours 6% faster, to 1.8 times. Anything less resets it. Faster is harder and prouder: the player sets the difficulty by being good.

**The place.** Three verses of rows (a third, two thirds, all of the band: the three padlocks), then the chorus: every bottle in the place on stage at once and one long held pour that sweeps along them, releasing nothing, a glissando up the whole key into the band's Frenzy. Stars by the share of bottles that were perfect: any, 50%, 85%.

#### 4.3.3 The first ten seconds

| t | What happens |
|---|---|
| 0.0 | The Garden in pencil. One big bottle under the nozzle, its line at the middle, a faded frog behind it. A hand presses and holds on the bottle, once |
| ~1 | The player presses. Water pours; the pitch climbs. If they hold to the brim it overflows, the frog shakes, and the bottle is simply emptied and offered again (the first two bottles of a first launch cannot be failed, only repeated) |
| ~2.5 | A release near the line: gold, a pure note, the frog's ear pricks |
| 3 to 9 | Three more bottles: the theme's first phrase |
| ~10 | The frog plays the four bottles back as the player tuned them, pops into colour, and lifts its flute. The next row slides in |

#### 4.3.4 Across 25 worlds

The tune, key and tempo are the score's. The vessels are drawn per family of world in code (bottles, jam jars in the Kitchen, oil cans in the Workshop, coconut shells on the Beach, test tubes on the Space Station): six shapes cover twenty-five places. Twists by place: a bottle that leaks (the level sinks while you are not pouring), a moving line, two lines (pour, release, pour again: a two-note bottle), a row that slides past without stopping (release in time or miss it), Sir Blowdry evaporating a filled bottle so it must be topped up.

#### 4.3.5 Honest limits

It is the least spectacular of the three and the one that most needs its sound; a muted player has a timing bar and a wincing frog. It has no aim, so nothing of the blasters or the barrel view matters to it. Its strength is that its input cannot be got wrong by anyone on any device, and that its joke (a band playing your mistakes back at you) is the most original musical idea in this paper. It is in the top three as the control: if one-button timing beats both gesture verbs with real players, we will have learned that this audience wants less hand, not more.

#### 4.3.6 Ads, and the build

Breaks between places under the same rule; the rewarded offer is a "golden funnel" for the next place (windows 1.5 times as wide). Poki: `gameplayStart` on the first press. In `RestoreScene` it replaces `hose/` and feeds `cast/` one `land` per bottle.

---

### 4.4 CARNIVAL (the owner's candidate, 22 December, designed in full)

*Everything on the screen is a target. Every target does something funny when you hit it. The better the shot, the funnier it gets.*

His words: "a conventional, fun shooting-range / carnival game, where from the very beginning crazy things fly around the screen and you blast them all... unexpected objects and creatures at all sizes moving in different ways and speeds and directions. Baddies give extra gold; some steal your gold, some block the music, some are massive (e.g. Granny's knickers)... a wild, unpredictable, addictive skill-based shooting game that happens to have a musical element."

#### 4.4.1 The verdict first

**It is worth building, tonight, and it goes to the front of the queue beside Splash Slice.** It ties with Splash Slice at the top of section 3's table (47 of 50), and it beats Slice where every fit test has actually been lost: the second minute. Slice has a tune to offer in minute two. Carnival has a hundred and thirty-eight painted creatures, eighty blasters and a boss.

**The evidence for it, from this game's own players.**

- **Players shoot a thing that moves when there is one.** Sir Blowdry was soaked in 93% of the plays that met him. The bubble carrying the next blaster was caught in 293 plays and missed in 77. These are the two highest take-up rates of anything optional this game has ever offered.
- **The only reward that ever changed behaviour was a blaster.** 71% of map buyers played on against 17% of the rest; the owner's son "got super excited about the guns". A gallery is the one design in this paper where a blaster is the hand itself, seen and felt in every shot.
- **Nothing has ever pushed back**, and players left while winning. A gallery has a miss.
- **The art is already paid for.** 138 visitors, 5 Dry-lings, 50 bandleader pictures, 48 instruments and 80 projectile styles are sitting in `public/sprites/`, most of them seen by almost no player.

**The evidence against it, which is just as real.**

- **The gig game was a version of this, and it failed four fit tests** (08b: 1m30s, 8.6% at three minutes). From 7 December it had a press that blasted (`TapBlast.ts`), visitors from the first gig, thieves that stole coins, treats that paid, blockers that silenced instruments (`VisitorDirector.ts`), and a bubble to chase.
- **The Concert's flying musicians and "surprises" were the events players most often left at** (19%, 19% and 32% of plays that met surprises 1, 3 and 4; 12 to 18% at the pop-ups).
- **The owner's own diagnosis of 21 December** was "you're slamming them with absolutely everything in quick succession. They just have no idea what they're supposed to be doing." A screen of crazy things from the first frame is one careless director away from that sentence.

**Why the gig game failed, and what this design does differently.** These are the causes this design is built against, one by one.

| # | What the gig game did | Why it lost players | What Carnival does |
|---|---|---|---|
| 1 | **The water fired by itself**; a press only added a boost | There was no shot. Nothing was ever committed, so nothing was ever hit or missed | **One press is one shot.** It lands where the pointer is, once. There is no stream |
| 2 | The targets were **instruments that stood still and wound down** | No anticipation, and nothing done stayed done | Most targets move and leave. The instruments stay, as the bandstand: shooting them is how the music is made, not the whole game |
| 3 | Visitors were **interruptions "in the way"** of the instruments | The fun things were framed as obstacles to the dull thing | The fun things are the game. Nothing is in the way of anything |
| 4 | **Every hit looked the same** (a splash, a wobble) and was worth the same | No reason to shoot well; no surprise in the result | **The reaction is the reward** (4.4.4): fourteen of them, graded by the quality of the shot |
| 5 | **Nobody failed** (0 to 1.4% of gigs) and nobody could do well in a way they could see | "Drifting away": the fit test's players left 9 s into gigs they were winning | A miss costs the streak; a thief takes gold off the counter in front of you; a boss shoots back. Nothing ends the run |
| 6 | **Every gig was the same gig** with one more spinner | The second minute was the first minute again | The director (4.4.5) owes the player one thing they have never seen every 12 to 15 seconds for the first three minutes, and a boss at the end of every world |
| 7 | Twenty-second gigs with a seam after each | Players left at the seams | One unbroken gallery a world, about two and three quarter minutes, boss included |
| 8 | Coins bought things in a shop nobody visited | The reward was a number | Gold fills one bar to the next blaster, which is slammed into the hand mid-play |

**And against the 21 December diagnosis:** wild in *variety over time*, never in *number at once*. The first twenty seconds never have more than three targets on screen, and a new kind of creature only ever arrives alone, with a second of clear air round it. The Concert logged 1.3 celebrations a second that the player had not asked for. Here every celebration is the direct result of a press.

**The honest position.** Carnival and Slice share the same shadow (flying targets have been tried here and did not hold). Carnival is the nearer of the two to what was tried, and the richer of the two in what it can show a player after the first minute. They should be tested against each other, not argued about. Section 6 gives the odds.

**One decision it forces.** On 7 December the game was filed under Skill and Arcade, and Shooting was left out on purpose "to avoid drawing players who expect a shooter". A carnival gallery *is* a shooter of the gentlest kind. If this verb wins, the category should follow it, because a player who clicks a tile hoping to blast things would then find exactly that. The word stays "blaster".

#### 4.4.2 Input: the shot

| | Mouse / trackpad | Finger |
|---|---|---|
| Aim | A crosshair follows the pointer (the built `FreeAimMarker` ring with four ticks) | None: the shot goes where the finger lands |
| **Shoot** | **Click.** One fat bolt of water leaves the blaster (the barrel rig turns to it and kicks back 14 px) and lands at the crosshair `SHOT_FLIGHT_MS` 70 ms later. Space does the same | **Tap** |
| Hold | Repeats at `HOLD_RATE` 4 shots a second (for a giant; for a small child who just holds) | The same; the finger may drag |
| Fastest | One shot every `SHOT_GAP_MS` 140 ms. Clicking faster is not faster | |
| No press at all (first launch, first place only) | A crosshair resting on a target for `DWELL_MS` 350 ms fires one shot at it, for the **first five hits only**. Then a small mouse picture with a lit button shows until the first click. Nobody is locked out of the first laugh; nobody is given a hose | |

The bolt is the equipped blaster's own projectile, drawn once from muzzle to target with its own renderer (`waterParticle/projectiles/`), so the Shark Soaker throws a shark and the Banana Blaster a banana, every shot. Where it lands it leaves a blot of colour on the pencil backdrop (40 px on a miss, more on a hit: the world still comes back to colour, now as the mess left by a shooting gallery).

**What a shot hits.** The nearest target whose hit circle contains the landing point: its drawn radius times `HIT_SCALE` 1.15 (1.4 for a finger), never under 34 px (46 for a finger). A mover is tested where it will be when the bolt lands (70 ms ahead), so the player aims at the thing they see.

**The assist of 1A.2 sits on top of all of this**: the circle here is the least it ever is, and for a new player the magnet, the big bullseye and friction make it far more generous.

**Shot quality** is the distance from the target's centre as a share of its drawn radius (after the assist), and it decides everything that follows:

| Quality | Where | Share of shots, a guess to be measured |
|---|---|---|
| **Bullseye** | within 0.3 (0.6 for a new player) | 40% early, 15 to 25% unaided |
| **Solid** | within 0.75 | 50% |
| **Graze** | to the edge of the hit circle | 25% |
| **Miss** | nothing there | |

A **snap shot** is any hit on a target moving faster than 320 px/s, and a **long shot** any hit on a target drawn under 26 px in radius. Each lifts the quality one step (a solid snap shot counts as a bullseye).

#### 4.4.3 What is on the screen

- **The gallery.** The whole view above the stage's front edge. Targets cross it, rise into it, pop up along its bottom and hang in it.
- **The stage.** Four to eight **singers** (4.5): big caricature characters whose bodies are their instruments, standing on a shallow arc low in the picture (y 430 to 560; upright, across the lower third). They arrive dried out, one at a time, from 18 seconds in. They are friendly targets: every hit makes one yelp its next note and brings more of it back to colour; fully soaked, it sings its part in the band for good and pays gold each half second (`gigPay.ts`). The whole band soaked is **Splash Frenzy**: six seconds in which everything on screen is gold and worth double, every turntable whirls, and the director empties its pockets (twelve targets in six seconds, nothing dangerous). Then the boss comes. The music is the consequence of blasting well among everything else: the owner's "happens to have a musical element". (This paragraph was first written for discs with instruments on them; 4.5 replaced them the same day.)
- **Granny's hands and blaster** at the bottom centre (the barrel rig).
- **The gold counter** top left, with one bar under it to the next blaster's picture (`BarPrizes`' idea, one bar only). **The streak** beside the crosshair as a digit from x2.
- **The cage**, top right, with the world's boss perched beside it: the player watched it slam shut in the first four seconds (4.6, 4.7). Its bars come off a singer at a time; its three padlocks are the boss's three phases.

#### 4.4.4 Hit reactions: the catalogue

This is where the game is. A reaction is a small data-driven sequence of the same eight primitives (squash, spin, fling, bounce, fall, shrink, split, puff), so adding one is a row, not a class. Every target names its **signature** (what it does on a bullseye or its last hit) and falls back to the stock reaction for lesser shots.

**The scale, by quality.** Every row below adds to the one above.

| Quality | The target | The world | Sound | Music | Gold |
|---|---|---|---|---|---|
| **Graze** | Rocks 12 degrees and back in 180 ms; sheds 4 droplets; **carries on** (a one-hit target loses half its health instead: it comes back round wet and cross) | Blot 40 px | A light slap of water | A soft pluck on a tone of the current chord, gain 0.3 | 1 coin |
| **Solid** | 30 ms of hit-stop on the target alone; squash 0.75 along the shot for 90 ms; then its **stock exit** (below) | Blot 70 px; 8 droplets; camera nudge 2.5 px | A fat splat (`WaterSound.blast`) and the creature's own voice | Its note, in key, one step up the streak's ladder | 3 coins that pop out and fly to the counter, each singing the next step of the coin ladder (`CoinSong`) |
| **Bullseye** | 60 ms of hit-stop **on everything**; a white flash on the target; a gold ring snaps shut on its centre; then its **signature exit**, at 1.4 times the speed and with a trail | Blot 110 px, gold-edged; 14 droplets; nudge 4 px; haptic 14 ms | The splat with a bell on top | The note doubled at the octave on the place's chime, then the `full` accent from the band | 8 coins in a fan |
| **Snap or long shot** | As its lifted quality, plus a streak of speed lines behind the exit | | A rising whistle | | x2 |

**The stock exits** (chosen by the target's family when it has no signature):

| # | Reaction | What happens, in numbers | Sound and music | Used by |
|---|---|---|---|---|
| 1 | **Knock-down** | Tips backward about its base through 90 degrees in 160 ms with a bounce of 12 degrees, lies flat 300 ms, sinks | A wooden clack; a low drum on the chord's root | Pop-ups, anything standing |
| 2 | **Fling** | Flies off along the line from the shot's landing point through the target's centre, 900 px/s on a solid hit, 1,400 on a bullseye, spinning 720 degrees a second, with a water trail; **bounces off the screen's edges** (0.7 of its speed kept) up to 3 times, a clang and a squash at each; then leaves. **Anything it touches takes a solid hit** (4.4.4, chains) | A cartoon whizz falling in pitch; each bounce a tom, descending | Anything round or light |
| 3 | **Twinkle** | Flies *into* the picture: shrinks to nothing in 700 ms along a rising curve, and a four-point star glints where it vanished, with a tiny delayed *ting* | The *ting* is the chime, two octaves up, 500 ms later | Birds, small flyers |
| 4 | **Pop** | Swells 1.3 in 60 ms and bursts into 16 pieces of confetti in its own colours, and its coins | A cork pop; a rim shot | Balloons, bubbles, treats |
| 5 | **Deflate** | Shoots off backwards along a tightening spiral for 1.1 s, shrinking, wobbling, to land flat as a pancake and slide off | A long raspberry falling a full octave, which never fails with anyone under twelve | Anything inflated; the giants |
| 6 | **Flip** | Thrown up 160 px turning one and a half somersaults, **lands on its feet**, holds its arms out for 250 ms (the band plays two notes: "ta-da"), then runs off at double speed | A slide whistle up; the two-note cadence, dominant to tonic | Anything with legs |
| 7 | **Sneeze** | Freezes, leans back for 350 ms (the tell), sneezes: a cone of spray that **soaks every target within 200 px in front of it** (a graze each), and blows itself backwards off the screen | "Ah... ah..." rising, then a cymbal | Furry and feathered things |
| 8 | **Wobble** | Does not leave. Rings like a struck bowl: scale and angle ring down over 900 ms. Each further hit while it rings adds 15% to the next payout | A boing whose pitch is the chord's fifth | Heavy things, shields, giants between health marks |
| 9 | **Slide** | Splats flat against "the glass" (scale 1.5, squashed, face pressed), holds 250 ms, slides down the screen with a squeak, leaving a clean, coloured streak on the pencil backdrop | A squeegee squeak descending | Jellies, frogs, anything soft |
| 10 | **Split** | Bursts into 2 to 4 small copies that scatter at 500 px/s and are themselves targets (long shots) for 2.5 s | A scatter of high plucks, one a copy | Jelly, flocks, the yarn ball |
| 11 | **Undress** | Its outer layer flies off (fling) and what was inside it stands blinking, then bolts: a second, smaller, faster target worth triple | A gasp; a muted trumpet "wah" | The tea-cosy ghost, the dust sheet, anything wearing something |
| 12 | **Shatter** | Freezes solid white for 120 ms, cracks, falls as 10 shards that tinkle down the screen | Glass tinkle: six random high notes of the scale | Ice, snow globes, anything brittle |
| 13 | **Drop the loot** | Drops what it carries (a swag bag, your coins): the bag bursts into its coins plus half again, and the thief does a stock exit, empty-handed, shaking a fist | A cash-register ring; the coin ladder runs | Every thief |
| 14 | **Jackpot** | A giant's last hit: 400 ms of slow motion at a quarter speed, the camera eases in 10%, it swells, and it goes off as a fountain of 40 coins and confetti that rains for 2 s; everything else on screen is knocked into a graze | The band's lean-in roll resolved in its crash and fanfare (`onFrenzyNear` into the `cheer` accent) | Giants, bosses' phases |

**Chains.** A flung target that touches another gives it a solid hit, and that one is flung in turn if fling is its exit. Each link sounds **one scale step higher** than the last and shows a digit (2, 3, 4...) at the point of contact; each link pays as a hit times its number. A chain of three or more ends with the `combo` accent at that level and 90 ms of hit-stop. One perfect shot at the lead duck of a line of five is the best thing a player will do in their first minute, and they will try to do it again.

**The streak.** Hits in a row without a miss: x2 at 3, x3 at 7, x4 at 12, x5 at 20 (the Groove, `Groove.ts`, reused). A miss takes it down **one level**, not to nothing, with a soft "aw" from the band. The crosshair's ring thickens and turns gold with it. From x3 every bolt leaves a brighter trail.

**A miss** is a blot of colour on the backdrop and a small splash. It is pretty. It is also a lost level of streak. That is the whole of this game's punishment, and it is enough to make a player slow down for half a second before a shot, which is what skill is.

**Giants** (sustained fire). A giant has health marks (5, 10 or 20 hits). Each hit is a Wobble and a coin; held fire plays a timpani roll that climbs a step each hit; at each quarter of its health a seam splits and it lurches (a mini-Deflate of 300 ms). Its last hit is the Jackpot. **Granny's bloomers** (the painted `bloomers` visitor, drawn four times its size, 300 px across, drifting like an airship on a sine) is the first giant a player meets, at about forty seconds.

#### 4.4.5 Trajectories and the director

**Paths** are pure functions of time (`paths.ts`), so they are unit-tested and a robot can lead them.

| Path | The motion | First seen |
|---|---|---|
| **Cross** | A straight line edge to edge, 140 to 420 px/s | 0 s |
| **Bob** | A cross on a sine, 40 to 90 px high, period 1.2 s | 0 s |
| **Pop-up** | Rises from the stage's front edge in 180 ms, stays 900 to 1,600 ms (its eyes dart for the last 300 ms: the tell), drops | 8 s |
| **Lob** | Thrown from below on an arc (gravity 900), peak at a chosen point; from the Kitchen on, lobs come in the shape of the tune (4.1.2's rule: height is pitch, the peak is on the beat), carrying instruments | 15 s |
| **Zig-zag** | Straight runs of 0.4 to 0.8 s with sharp turns of 60 to 120 degrees | place 2 |
| **Bounce** | Falls, bounces along the stage like a ball, three or four bounces | place 2 |
| **Orbit** | Circles a musician or another target at 110 px, 2.2 s a turn | place 2 |
| **Hover and dart** | Hangs still 1.2 s, darts 300 px in 200 ms, hangs again | place 3 |
| **Fade** (ghosts) | Any path, but visible for 1.1 s in every 2.4; can only be hit while more than half visible | place 3 |
| **Shield** | Carries a lid, umbrella or tray on one side; a hit on that side clangs off (and the bolt's splash ricochets as a harmless spark); hit the other side, or knock the shield off with a bullseye on its handle | place 4 |
| **Convoy** | Five to seven on one path, nose to tail (the chain shot) | 25 s |
| **Formation** | A V, a ring or a line that turns together | place 4 |
| **Parachute** | Drifts down slowly, swinging; a hit on the canopy drops the passenger (a fast faller), a hit on the passenger leaves the canopy to float off | place 5 |
| **Peek** | Leans out from a screen edge for 700 ms | place 3 |

**Families** (what a target is for):

| Family | What it does | Why it is fun to shoot |
|---|---|---|
| **Fodder** | Crosses and leaves. Most of what is on screen | The reaction |
| **Treats** | Rare, quick, golden; worth ten | Greed |
| **Thieves** | Fly to the gold counter, **visibly take coins off it** (the counter ticks down, coins trail behind them), and make for an edge on a zig-zag. Shoot one before it leaves: Drop the loot, and it all comes back with half again. Let it go: the gold is gone | Indignation, then revenge |
| **Blockers** | Settle on a musician, who stops playing (the part drops out of the band: you can hear what was taken). Three hits or one bullseye shifts them | The music gets better when you do it |
| **Giants** | Slow, huge, many hits, a coin a hit, a Jackpot | The long pour |
| **Tinies** | 18 to 24 px, 450 to 650 px/s, worth five | The long shot |
| **Friends** (from place 3) | Granny's cat Biscuit asleep on a cushion, drifting through the middle of everything. **Do not shoot.** Hit: a soaked, furious cat shakes itself over the stage, and the streak drops a level. Let three go by unsoaked: it wakes, stretches, and coughs up a present | Restraint; the comedy of failing at it |
| **Singers** | The dried-out characters on the stage (4.5), and lobbed instruments in the tune's shape | The music |

**The director** (`waveRules.ts`, pure and seeded, so a recording can be replayed). It thinks in **beats** of 6 to 10 seconds. A beat is one *pattern* (a path, a family, a count, a spacing) drawn from the place's deck.

| Rule | Value |
|---|---|
| Targets on screen at once | At most 3 in the first 20 s of a first launch; 5 for the rest of the Garden; rising to 9 by the last places. Giants count as 2 |
| **Something new** | In the first three minutes of a session, every second beat introduces a creature or a path the player has never met. It arrives **alone**, slow, in clear air, and nothing else is launched for 1.2 s. The save remembers what has been met |
| Never the same twice | No pattern repeats inside four beats |
| Breathing | After a beat with a thief, a giant or a chain of four or more, the next beat is fodder only |
| **Caused, not scheduled** | A beat does not begin while more than two of the last beat's targets are still on screen. A player who is behind is not buried. A player who clears the screen gets the next beat 400 ms later: the pace follows the hand |
| Rubber band | If the last ten shots hit under 40%, speeds fall 15% and sizes rise 10% for two beats; over 85%, the reverse, and a Tiny is added |
| Baddies | Thieves and blockers are 10% of launches in the Garden (none in its first 25 s), rising to 35% |
| The stage's prompt | If no dried-out singer has been hit for 12 s, one of them snores loudly and its thought bubble glows once. No more than that |

**A world is three waves and a boss.** A wave is five or six beats (about 40 s) and ends on its own small event (a giant, a convoy of gold, a tune-lob), and the cage's **bars** come off through the waves, one a singer soaked (4.6.1). The three padlocks are the boss's (4.4.8). What a wave's end gives besides is the gold bar: gold has been filling it, and somewhere in wave two of the Garden the next blaster arrives (4.4.6).

#### 4.4.6 Gold, blasters, stars

- **Gold** comes from hits (by quality, times the streak), from musicians while they spin, from chains and Jackpots. Thieves take it. Bosses knock it out of Granny (4.4.8). It is never spent in a shop.
- **One bar** runs from the counter to a picture of the next blaster. When it fills, the blaster is **slammed into Granny's hands mid-play** (the built `BlasterSlam`, under a second, no pause): the bolts change shape on the next shot. The bar empties and the next blaster's picture appears. The first arrives at about 60 to 75 seconds (not before 45: the data's rule that nothing worth having comes in seconds), the second at the end of the Garden's boss, then about one a world.
- **What a blaster does here**, by its projectile style: a wider splash (hits everything within its radius: the Bubble Blitz 50 px), a bolt that passes through the first target (the Rainbow Rocket), a pair of bolts (twin barrels), a bolt that bursts into three on landing (the Kraken), a freeze that holds a target still for a second (the Blizzard Blaster). Five behaviours across sixteen styles cover the ladder. Power is felt as the size of the fling.
- **Stars** for a world, shown only on the bus card: one for freeing the bandleader, a second for 65% of shots hitting, a third for the boss beaten without Granny being hit more than twice. They open nothing. They are for the player who wants to come back and do it properly.

#### 4.4.7 The roster

**Tonight, from art already on disk** (one row each in `targets.data.ts`; ids are the painted visitors'):

| Target | Family | Path | Signature |
|---|---|---|---|
| `rubber_duck` | Fodder | Convoy on a bob | Fling (it squeaks) |
| `balloons` | Treat | Rises slowly | Pop |
| `bloomers` | **Giant** (x4 size, 10 hits) | Bob, slow | Deflate, then Jackpot |
| `pigeon`, `seagull`, `magpie`, `jackdaw` | **Thieves** | To the counter, then zig-zag | Drop the loot, then Twinkle |
| `mole` | Fodder | Pop-up | Knock-down |
| `gnome` | Blocker | Walks to a musician | Flip |
| `cat` | Blocker (and, renamed, the Friend from place 3) | Settles | Sneeze |
| `bumblebee` | Tiny | Zig-zag | Twinkle |
| `hedgehog` | Fodder | Bounce | Flip |
| `teddy_bear`, `windup_mouse`, `spinning_top` | Fodder | Cross, bounce | Flip, Fling, Wobble |
| `ghost`, `dust_sheet` | Fodder | Fade | Undress |
| `snow_globe`, `iceberg` | Fodder | Lob | Shatter |
| `pufferfish`, `beach_ball`, `inflatable_ring` | Fodder | Bob | Deflate |
| `piggy_bank` | Treat giant (5 hits) | Cross, high | Jackpot |
| `umbrella`, `knight_shield` | Shield for another target | With its carrier | Fling |
| `golden_*` (26 of them) | Each world's Treat | Hover and dart | Pop |
| `hairdryer`, `sponge`, `sunlamp`, `towel` (Dry-lings) | Blockers that also dry the blots off the backdrop | Hover and dart | Deflate, Slide |

That is enough for the prototype and for the Garden, Kitchen and Workshop. Every world's six painted visitors slot into the same families by their existing `kind` (treat, thief, blocker), so all 25 worlds have a cast without one new picture.

**New paintings** (allowed by the owner; made by Claude in his Flow project by the route in the memory note; cut with `npm run visitors -- --only <sheet>`, sheets added to `tools/visitor-sheets.json` with `dilate: 3`). They are **regulars**: creatures that turn up in every world, so each painting is seen by every player. Each is painted in two states, idle and flung (4.5.11), so each "sheet" below is in fact a pair, A and B, of three characters each.

**Sheet R1: the regulars.**

| Name | Silhouette | Personality | How it moves | Size | Signature |
|---|---|---|---|---|---|
| **Sock Puppet Pete** | A striped sock standing on its cuff, button eyes, a felt tongue | Cheeky; blows a raspberry at you if it survives | Pop-up, in threes and fives (the Whac-a-Mole beat) | 48 px | **Inside-out**: turns inside out with a *fwip* (a fluffy pink lining, eyes on the inside, now cross-eyed) and droops out of sight |
| **Rubber Chicken** | Long, yellow, limp, an outraged beak | Perpetually appalled | Lob, tumbling end over end | 60 x 26 | **Stretch**: stretches to three times its length toward the shot, pings back and catapults itself off the far edge (a Fling that never fails to chain) with a honk that drops an octave |
| **Chatter Teeth** | Wind-up dentures on two little feet, a key in the back | Manic | Bounce along the stage, fast | 34 px | **Fall apart**: the top and bottom sets fly different ways, land, hop back together and sprint off the wrong way |
| **Balloon Dog** | A twisted-balloon dachshund, glossy | Proud, dim | Rises slowly on a bob | 56 px | Deflate, with one segment popping at a time (four pops up the scale, then the raspberry) |
| **Jelly** | A wobbling pink jelly on a plate, a cherry on top | Nervous; it is already shaking | Slides along on a cross | 52 px | **Split** into four mini-jellies; a bullseye sends the cherry off as a Tiny worth ten |
| **Tea-Cosy Ghost** | A knitted tea cosy with eye holes and a bobble, hovering | Trying very hard to be frightening | Fade | 50 px | **Undress**: the cosy flies off and a very small mouse in a sheet stands there, squeaks and bolts |

**Sheet R2: the baddies.**

| Name | Silhouette | Personality | How it moves | Size | Signature |
|---|---|---|---|---|---|
| **The Magpie Bandit** | A magpie in a burglar's mask with a striped swag bag | Smug | Swoops to the counter, takes gold, zig-zags for an edge; looks back over its shoulder | 46 px | Drop the loot: the bag splits, the mask slips over its beak, it flies into the screen's edge and slides down it |
| **Hairdryer Hornet** | A tiny hairdryer with wasp stripes and wings, a hot orange glow at the nozzle | Spiteful | Hover and dart, in twos; blows a musician quiet from a distance | 24 px (a Tiny) | Its flex whips round, wraps it up, and it drops like a stone with a *bzzt* |
| **Sponge Knight** | A square yellow sponge with stubby legs, a dustbin lid for a shield and a colander helmet | Pompous | Marches across; the lid faces the player and turns to face the last shot | 58 px | The lid is knocked spinning (a Fling that chains), and the next hit **wrings him out**: he twists, sprays, and shrinks to a quarter of his size, then scuttles |
| **The Grump** | A small, dry, grey cloud with heavy eyebrows | Sulking | Drifts over the bandstand and parks; the musicians under it go quiet | 90 px, 5 hits | **Cheers up**: sustained fire fills it; it turns white, then pink, then *rains* on the bandstand (every musician under it spins to full) and floats off smiling |
| **Moth Squad** | Seven small brown moths in goggles, flying in a V | Hungry | Formation; where they land on the backdrop they eat the colour back to pencil | 16 px each | One shot scatters all seven (a Split); every one hit after that is a long shot; get all seven for a Jackpot of their own |
| **Piggy Zeppelin** | A huge pink piggy bank with a propeller tail and a basket slung under | Serene | A slow cross, very high | 240 px, 20 hits | A coin drops at every hit (shoot the falling coin for double); Jackpot |

**Sheet R3: Granny's washing** (the comic giants; the owner's "Granny's knickers", made a family).

| Name | Silhouette | Personality | How it moves | Size | Signature |
|---|---|---|---|---|---|
| **The Great Bloomers** (boss size; see 4.4.9) | Enormous frilly spotted knickers filled with wind like a kite, a peg at each hip | Majestic | A kite's figure of eight | 420 px | 4.4.9 |
| **Long Johns** | Red one-piece long johns running by themselves, the back flap unbuttoned | Embarrassed | Runs across the stage, high-kneed; 6 hits | 150 px tall | **Flip**: trips, somersaults, lands on its feet, holds the pose, buttons its flap and runs off the way it came |
| **The Wig** | A lilac-rinse wig with curlers, pulsing through the air like a jellyfish | Vain | Bob, slow, trailing hair nets | 70 px | **Slide**: soaked flat, it splats on the glass and slides down, leaving a lilac streak |
| **String Vest** | A string vest hung between two flying pegs | A goalkeeper | Hovers in front of other targets; **bolts pass through the holes or are caught** (a third of shots, shown as a wobble of the net) | 130 px wide | Shoot a peg (a Tiny): it sags; shoot the other: it falls over whatever is below and tangles it (the tangled thing sits still for 2 s) |
| **Tea-Tray Saucer** | A flowered tin tray flying flat, four teacups orbiting it | Fussy | Hover and dart, the cups on an Orbit | 110 px; cups 22 px | Each cup is a Shatter (a note of the chord each: four cups are the chord); the bare tray then wobbles, tips, and frisbees off the edges (Fling, 3 bounces) |
| **Ball of Wool** | A fat ball of pink wool with two needles through it | Unstoppable | Bounces off all four edges, leaving a line of wool behind it that blocks bolts for 3 s | 54 px | **Unravel**: it spins on the spot, shrinking, as the wool on screen is all pulled back into nothing; a tiny woolly sheep is left, which bleats and trots off |

**Flow prompts** (one a sheet; the reference picture is the owner's jungle visitor sheet, found in the picker by searching "jungle obj"; settings 3:2, 2K, two a go; put his settings back afterwards):

> **R1.** "A sheet of six separate toy-like cartoon characters for a children's game, arranged in a tidy grid of three columns and two rows, each centred in its own cell with clear empty space all round it and nothing overlapping. Hand-painted watercolour with thick dark-ink outlines, soft shading, one light from the upper left, warm and friendly, in exactly the style of the reference picture. Pure white background, no ground, no shadows on the background, no text, no numbers, no borders. Top row, left to right: (1) a striped red-and-blue sock puppet standing upright on its cuff, two button eyes, a pink felt tongue sticking out, cheeky; (2) a long limp yellow rubber chicken with an outraged open beak, lying diagonally; (3) a set of wind-up chattering false teeth on two small feet with a brass key in the back, grinning madly. Bottom row: (4) a glossy sky-blue balloon dog, twisted from one long balloon, proud; (5) a wobbling pink jelly on a small plate with a red cherry on top and a worried face; (6) a knitted cream tea cosy with a bobble on top, floating like a ghost, two round eye holes, trying to look scary. Every character fully shaded in colour: no character may be pure white."

> **R2.** The same first three sentences, then: "Top row: (1) a magpie wearing a black burglar's mask and carrying a striped swag bag in its beak, smug, wings spread; (2) a very small hairdryer with yellow-and-black wasp stripes, little wings and an orange glow at its nozzle, angry eyes; (3) a square yellow bath sponge with short legs and arms, wearing a metal colander as a helmet and holding a dustbin lid as a shield, pompous. Bottom row: (4) a small dry grey storm cloud with heavy frowning eyebrows and folded arms, sulking; (5) a small brown moth wearing flying goggles, wings out, seen from above; (6) a huge pink piggy bank flying like an airship, a propeller for a tail and a little wicker basket slung underneath, serene smile. Every character fully shaded in colour: none pure white; the cloud is mid-grey."

> **R3.** The same first three sentences, then: "These are an old lady's laundry come to life. Top row: (1) an enormous pair of old-fashioned frilly bloomers, cream with red spots, billowing full of wind like a kite, a wooden clothes peg at each hip and a short trailing ribbon; (2) a pair of bright red one-piece long johns running by themselves, knees high, the buttoned back flap hanging open; (3) a lilac permed wig with pink hair curlers, floating like a jellyfish with a hair net trailing under it. Bottom row: (4) a beige string vest stretched wide between two wooden clothes pegs with tiny wings; (5) a flowered tin tea tray flying flat like a flying saucer with four small china teacups in the air round it; (6) a fat ball of pink knitting wool with two knitting needles through it and a determined face. Every object fully shaded in colour: no object may be pure white; the bloomers are cream."

> **B1 (bosses; a 2 x 2 sheet, so each is cut at about 1,000 px; the reference is `public/sprites/drylings/boss.webp`, uploaded once).** "A sheet of four separate large cartoon boss characters for a children's game, in a grid of two columns and two rows, each centred in its own cell with clear empty space all round it. Hand-painted watercolour with thick dark-ink outlines, in exactly the style of the reference picture; funny, never frightening. Pure white background, no ground, no text. (1) A huge red crab wearing a small gold crown and a pirate's eyepatch, both big claws raised, each claw with a clearly visible pale soft spot on its inner side; (2) a tall, old, dark wooden wardrobe with a carved face, its two doors as a mouth, slightly open with one striped sock hanging out, and two brass door knobs as eyes; (3) a chunky retro robot DJ with a boombox for a chest, two big round loudspeakers for shoulders, headphones, and one arm raised over a turntable; (4) an enormous pair of frilly cream bloomers with red spots flying as a kite, with a cheeky magpie in a flying helmet riding on top holding the strings. Every character fully shaded: none pure white."

A boss's weak points and parts are not painted separately: they are zones named in data over the one picture, lit by a drawn gold ring when open.

#### 4.4.8 Bosses: the framework

**Every world ends with one.** The boss caged the bandleader in the world's first seconds and has sat beside the cage ever since (4.6). When the band is whole it comes down, and wears, carries or sits on the cage for the whole fight. **The cage's three padlocks are the boss's three phases.** Break a phase, a padlock bursts (the built comet and `padlockBreak`); break the third and the cage shatters, the bandleader leaps out (`ShowClimax`'s pieces), and the boss makes its exit. So the rescue the game already has becomes the thing every fight is *for*, and it is on screen from the first frame of the world.

**The loop every boss shares** (`BossRig.ts`; a boss is a data row):

| Step | What happens | Length |
|---|---|---|
| **Intro** | The music drops to bass and drums. A shadow, then the boss in silhouette, then a spotlight. It grabs the cage. Its one-bar motif plays (the band's lowest instrument, the place's key, a tritone in it). Any shot skips to the fight | 1.8 s |
| **Tell** | The boss winds up, visibly and audibly, in the same way every time for the same attack: it leans, inhales, glows, or raises a claw; a rising note | 0.6 to 0.9 s, never shorter |
| **Attack** | It throws things. **Everything it throws is a target**: shoot it out of the air for gold and a reaction, or let it land | 2 to 4 s |
| **Open** | It is winded. One or more **weak points** glow gold. Hits there count; hits elsewhere are grazes that wobble it | 2.5 to 3.5 s |
| **Stagger** | The weak points have taken the phase's hits: 90 ms of hit-stop, a padlock bursts, the boss reels across the screen, the band comes back in with one more section. The next phase begins, with a new attack added to the old | 1.5 s |
| **Outro** | The third padlock: slow motion, the cage shatters, the bandleader leaps to Granny and dances; the boss does its signature exit; gold rains; the place floods with colour; the bus horn | 4 s, skippable after 2 |

**Being hit.** Whatever lands on Granny's side of the stage "hits" her. She is drenched or blown about (the rig rocks back), and **gold bursts out of the counter**: a tenth of what this world has earned so far, at least 5 coins, as real coins that bounce along the stage for three seconds. **Shoot them to get them back.** (This is Sonic's rings: the loss is real, visible, funny, and mostly recoverable by doing the game's own verb.) The streak drops a level. One musician is knocked quiet for four seconds. **That is all that can ever happen.** There is no health, no lives, no clock, no fail, no "Almost!".

**Mercy, late and quiet.** A phase still unbroken after 40 seconds opens its weak points 30% wider and for a second longer. A second forty, the same again. No boss can hold anyone for more than about three minutes, and nobody is told they were helped.

**Six archetypes carry 25 worlds.** An archetype is the code (its movement and its kinds of attack); a boss is a picture, a motif and about twelve numbers.

| Archetype | How it fights | Worlds (a first assignment) |
|---|---|---|
| **Blower** | Hovers; blows gusts that push your targets and your bolts off line; sends small Dry-lings | Garden (Sir Blowdry), Desert, Mountains, Antarctica, Speedboat |
| **Floater** | A huge slow thing on a kite's path; pieces of it are the targets | Kitchen (the Great Bloomers), Beach, Funfair, In the Car |
| **Scuttler** | Runs along the stage's front; armoured from the front, soft from the side or behind | Pirate Ship (the Crab King), Under the Sea, Jungle, Dinosaur Valley, Wild West |
| **Spitter** | Stands still, opens, throws things out; closed, it cannot be hurt | Haunted House (the Wardrobe), Workshop, Office, Toy Shop, On the Train |
| **Beat machine** | Attacks in the rhythm of the place's music; its weak points open on the beat | Disco (the Robot DJ), Space Station, Stadium, Bowling Alley |
| **Burrower** | Is in several places at once: pops up from holes, one of them the real one | Castle, Cricket Pitch |

A boss's data: `picture`, `archetype`, `phases[3]` each with `hits`, `attacks[]` (from the archetype's list, each with a count, a speed and a tell), `weakPoints[]` (zones on the picture, radius, when open), `openMs`; `motif` (four scale degrees); `exit` (a reaction from 4.4.4). Health grows along the journey: 6 / 8 / 10 weak-point hits a phase in the Garden to 14 / 18 / 22 at the end. Twenty-five bosses need twenty-one new pictures (Sir Blowdry and the four of sheet B1 exist or are specified here): five more 2 x 2 sheets.

#### 4.4.9 Five bosses in detail

**1. Sir Blowdry (Garden; a Blower; the painted `drylings/boss.webp`).** The first boss anyone meets, so he teaches the loop and can hardly hurt.

- *Intro:* he sails in from the right on a gust, cape flapping, plugs his flex into nothing, snatches the frog's cage and hangs it from his handle.
- *Phase 1 (6 hits).* **Tell:** he leans back and his coil glows orange for 0.9 s with a rising whine. **Attack:** one long gust across the bandstand: the musicians stop spinning and three small hairdryers ride the gust in a row (a convoy: one good shot chains all three). **Open:** he pants, nozzle drooping; the weak point is the **glowing coil** in his mouth, 70 px.
- *Phase 2 (8 hits).* Adds: he blows your **bolts** off line while he inhales (they curve toward him: aim to the far side). His flex whips across the stage once (shoot the plug, a Tiny, and it wraps round him: a free two seconds of Open).
- *Phase 3 (10 hits).* He overheats: the tell is steam from his vents. He spins on the spot throwing heat-waves in four directions (wavy bands that dry the colour off the backdrop where they pass; a shot dissolves one). The coil is open only as he stops, dizzy, stars round his head.
- *Blasts back:* gusts and heat-waves that reach the bottom rock Granny and spill gold.
- *Exit:* the cage bursts; he short-circuits (a blue zig-zag), his hair stands on end, and he **Deflates** round the whole screen twice before twinkling into the sky. The frog lands on Granny's shoulder and plays.
- *Music:* his motif is the Garden's tonic, flat second, tonic, tritone on the double bass. Each phase broken, the band regains a section; the third lands on the Garden's Frenzy.

**2. The Great Bloomers (Kitchen; a Floater; sheet B1).** Granny's knickers have escaped the washing line, and a magpie in a flying helmet is steering them.

- *Intro:* a shadow covers the whole kitchen. A washing line goes *twang*. They rise past the window, vast, and the cage is pegged to the waistband.
- *Phase 1 (8 hits).* The bloomers fly a slow figure of eight. **Weak points: the two pegs** at the hips (Tinies, 26 px, moving with the kite). **Tell:** the magpie blows a whistle. **Attack:** it throws **socks** in pairs, lobbed; a sock that lands hops about as a Sock Puppet (a pop-up target). Each peg takes 4.
- *Phase 2 (10 hits).* With the pegs gone the bloomers sag open like a sack and start to **suck**: targets, coins and your bolts curve toward the leg holes for 3 s (the tell is the legs flaring). Then they **sneeze** everything back out at once, a fan of eight (shoot them: it is a shower of gold). Weak point: **the frilly bow** at the front, only while they are inhaling.
- *Phase 3 (12 hits).* The magpie loses his temper, climbs down the strings and pecks at Granny's counter himself (a thief at four times the speed, dropping a tenth of the loot each time he is hit), while the bloomers, unpiloted, bounce round the screen's edges like a beach ball. Weak point: **the whole of the bloomers, but only from behind** (the patched seat: a big darned patch, 140 px, facing away as they travel, so the shot is at where they have just been).
- *Blasts back:* socks and the sneeze.
- *Exit:* the last hit is a Jackpot and the longest **Deflate** in the game: four laps of the screen, the raspberry falling two octaves, ending draped neatly over the washing line with a peg dropping onto each hip, *tick, tick*. The magpie, wearing a sock, Twinkles.
- *Music:* the jazz combo's walking bass walks faster each phase; the sneeze is a cymbal choke.

**3. The Crab King (Pirate Ship; a Scuttler; sheet B1).** Crown, eyepatch, and the cage held aloft in one claw.

- *Intro:* a claw comes over the rail, then the other, then the crown. He clacks the shanty's rhythm at you. The deck is rolling (`deckRoll.ts`).
- *Phase 1 (8 hits).* He scuttles side to side along the rail. His shell rings like a bell if shot (Wobble; no damage; a different note each time, and the notes are the shanty's). **Tell:** he raises one claw high and it glints. **Attack:** the claw slams the deck: a wave of **barnacles** rolls along it toward Granny (a convoy on a bounce path). **Open:** the slammed claw is stuck in the planks for 3 s, and its **soft inner side** (the pale patch, 60 px) is showing.
- *Phase 2 (10 hits).* He blows **bubbles** with small crabs inside them (pop the bubble and the crab drops and scuttles for your gold: a thief). He now guards with the free claw: it follows the crosshair for 1.5 s then tires. Shoot where the claw is not.
- *Phase 3 (12 hits).* He turns sideways and **rolls** across the deck like a wheel, back and forth, faster each pass. The weak point is his **belly**, which faces you for a third of each turn: a rhythm shot, and the roll is in time with the shanty.
- *Blasts back:* barnacles, crab-thieves, and the roll itself if it reaches the near rail.
- *Exit:* flipped on his back, legs cycling, crown rolling away; he rights himself, bows stiffly (a **Flip** and the ta-da), hands the cage's key to the parrot by mistake, and walks sideways off the plank. A small splash, a beat late.
- *Music:* every shell-hit is the next note of the shanty; a player who keeps shooting his shell plays the tune.

**4. The Haunted Wardrobe (Haunted House; a Spitter; sheet B1).** It is locked from the inside. The cage is on top, under a dust sheet.

- *Intro:* the lights go out. Two brass doorknobs open as eyes. A creak that slides down an octave. One sock falls out.
- *Phase 1 (8 hits).* Closed, it is wood: every shot is a knock (and the knocks are a woodblock in the chord). **Tell:** the doors rattle three times, in tempo. **Attack:** they burst open and **coat hangers** fly out spinning (boomerangs: they go out, curve, and come back to it; shoot one and it clatters into the next: chains), then **moths**. **Open:** for 3 s the doors hang wide and **something is glowing inside**: a lantern-eyed heap of clothes, 110 px.
- *Phase 2 (10 hits).* It **hops** to a new spot in the dark between attacks; only its eyes show (the Fade path) and the creak says where. It throws **shoes**, in pairs, which land and walk toward the bandstand to stand on a musician (blockers).
- *Phase 3 (12 hits).* The thing inside comes out: a tall figure of piled coats and scarves with a hat, which lunges at the screen (it grows from 100 to 400 px in 1.2 s: the tell is the lunge itself). **Each hit knocks one garment off it** (a Fling each: twelve garments, twelve notes down the scale) and it gets thinner and smaller, until the last hit...
- *Blasts back:* hangers that come home through Granny, shoes, the lunge if it arrives fully dressed.
- *Exit:* ...reveals what was under it all: the Tea-Cosy Ghost's very small mouse, standing on another mouse. They look at you. They look at each other. They run back into the wardrobe, which slams, locks itself, **tiptoes** off the screen on its four feet, and comes back for the sock. (**Undress**, twelve times, and the best joke in the game.)
- *Music:* the house's harmonic-minor band plays only on the off-beats while the doors are shut; when they open, the full chord.

**5. DJ Dry-Bot (Disco; a Beat machine; sheet B1).** A robot DJ who has swapped the band's music for a dry click track. The cage is his record box.

- *Intro:* the band cuts out mid-bar. A needle scratch. A click track at the Disco's 118 BPM, and nothing else. He rises behind the decks, lit from below.
- *Phase 1 (8 hits).* His two **loudspeakers** throw rings of sound outward on beats one and three (they push targets and bolts away from him; the floor lights show the beat, so it reads with no sound). **Tell:** the speaker cone draws in for one beat. **Open:** each cone is open **on beats two and four**, glowing, 60 px. Shoot on the backbeat. Each speaker hit puts one instrument of the real band back over the click.
- *Phase 2 (10 hits).* He throws **records** like frisbees (Fling them back at him and they count as two hits on whatever they strike: the first time a player's chain can hurt a boss). His chest equaliser shows five bars bouncing: **shoot the tallest bar** as it peaks. A row of five small targets in his chest is also a riff: hit them left to right inside two bars and the band plays the disco's hook and he staggers at once.
- *Phase 3 (12 hits).* He spins the mirror ball: it sprays **light-beams** that sweep the floor (a beam across the bottom spills gold; a shot at the ball turns it for two seconds). His head is now the weak point and it turns in time: it faces you on beat one.
- *Blasts back:* sound rings, records, beams.
- *Exit:* his needle skips; he repeats the same half-second of a move eight times, faster and faster; springs burst out; and the full band crashes in on the Disco's Frenzy. He is left as a neat **stack of speakers that still nods to the beat**. The bandleader takes the decks.
- *Music:* the fight is the song being put back together. With the sound off it is a light show on a dance floor in time.

#### 4.4.10 The first ten seconds

Baddies first (4.5.3), and gold from the first press. The beat-by-beat table for the whole first minute is 4.4.13; in short:

| t | What happens |
|---|---|
| 0.0 | The Garden, in pencil. The frog in its cage, top right. **Three Dust Bunnies are already hopping across** the middle of the screen in a line. The crosshair is on (desktop). Nothing else: no singers yet, no bandstand |
| ~1 | The first press, anywhere. The bolt bends to the lead bunny, which is flung spinning into the second, and that into the third: **2, 3**, three notes up the scale, fifteen coins in a fan, three blots of colour on the garden |
| 2.5 | Three Plug Imps. Each ties itself in a bow |
| 5 | Sock Puppet Pete, three times. Inside out |
| 8 | A Magpie Bandit takes five coins off the counter in plain view. The player shoots the magpie |
| ~10 | A Penny Pincher is caught creeping. Sixty-odd gold on the counter, and a wrapped bottle is floating in from the left |

Then: the triple shot at 12 seconds, Wally the walrus at 18, the bloomers at 40, the first new blaster at 55 to 60, Sir Blowdry at about two minutes, the frog freed at about two and three quarters, the bus, and the Kitchen opening with the Great Bloomers' shadow already on the wall.

#### 4.4.11 Across 25 worlds

| Knob | From the Garden to the Mountains |
|---|---|
| Speeds | x1 to x1.8 |
| Sizes | x1 to x0.7 |
| On screen at once | 5 to 9 |
| Baddies | 10% to 35% of launches |
| Friends | none, then one a wave, then two |
| Boss hits a phase | 6 / 8 / 10 to 14 / 18 / 22 |
| A new path or family | One a world for the first eight worlds (the table in 4.4.5), then pairs |
| The place's own cast | Its six painted visitors, by their kinds |
| The place's own boss | An archetype, a picture, twelve numbers |
| The place's own music | Its band as singers on the stage, cast from its score; its tune in the lobs; its key in every hit |

A world is about two and three quarter minutes. Three worlds are past eight minutes, with three bosses, three or four new blasters and thirty-odd creatures met. That is a second and a third minute this game has never had.

#### 4.4.12 Ads, and how it sits in the build

- **Commercial breaks:** on the bus only, never before the third world, never in the first 150 seconds.
- **Rewarded** (the gold clapperboard, never green, beside an equal green play button, on the bus card only): the next blaster now. Nothing in a fight or a wave ever asks.
- **Poki:** `gameplayStart` on the first shot; `gameplayStop` when the cage shatters; `start` on the next world's first shot.
- **In the code** it is a scene of its own tonight (5.6A). If it wins, it becomes the game: `RestoreScene`'s wash, travel (the bus), row (the rescued bandleaders) and leader pieces are reused, and its cast becomes the bandstand.

#### 4.4.13 The power-fantasy ramp: the first sixty seconds, beat by beat

A first-ever launch. `s` is 0 throughout, so every help of 1A.2 is at its strongest. "Sound off" is what a muted desktop player gets; "sound on" is added to it.

| t (s) | What the game does | What the player does | The answer, sound off | Added with sound on | What they now feel |
|---|---|---|---|---|---|
| 0.0 | The Garden in pencil; **three fat Dust Bunnies hopping nose to tail**, mid-screen, 140 px/s; crosshair on | | | The band hums the tune, pale | "What are *those*?" |
| 0 to 1.5 | Waits. The bunnies slow by a quarter near the pointer. A mouse that hovers on one for 350 ms fires | **First press, anywhere** | The bolt bends to the lead bunny. **60 ms freeze.** White flash, gold ring. The bunny squashes and is flung into the second, that into the third: digits **2, 3**. Three trails off three edges, bouncing. Fifteen coins fan to the counter. Three gold-edged blots of colour on the garden. Camera in 4%, back | Splat and bell; three *poffs*; three notes up G major; the coin ladder runs; the band's `full` accent | **"I did that."** One press, a row |
| 2.5 | Three Plug Imps hover in, 200 px apart, saluting | Three presses, however wild (the magnet is 90 px) | Each is tied in a bow by its own flex, drops, and hops off like a sack race; gold from each; three blots | Three notes: G, B, D. The band holds the chord a beat | "I can't miss" |
| 5 | Sock Puppet Pete pops up, looks left and right (the tell), blows a raspberry. Then two more | Presses | Each turns inside out with a *fwip* and droops away. The third is a real bullseye or an aided one: flash and ring either way | Woodblock clacks on the beat | "Things react to me differently" |
| 8 | A Magpie Bandit swoops to the counter and takes five coins, in plain sight | Outrage, then a press | The bag bursts: the five back and three more; the mask slips; it hits the edge and slides down | A cash register; a muted "wah" | "Nobody robs me" |
| 10 | A Penny Pincher scuttles for the counter whenever the crosshair is away, and freezes when it comes back | Catches it out | The clasp pops, coins fountain, it runs off inside out | The register again, a step higher | "I'm sharp" |
| 12 | **A wrapped bottle floats across**, glinting | A press | It fizzes over. The rig glows orange. **TRIPLE**: three bolts a press, for 8 s | The hiss jumps a fifth; a rising whoosh | **"I just got stronger"** (law b2, at twelve seconds) |
| 13 to 20 | A convoy of seven Dust Bunnies, a V of five bumblebees, four Plug Imps on parachutes: sixteen targets in seven seconds, the densest moment yet, timed for the triple | Sprays | Everything goes. Chains of 4 and 5: the first **slow motion** (300 ms), and the first shout on the wall: **WOW!** | Runs of five notes; the crowd | **Unstoppable** |
| 18 | The triple ends. Clear air. **Centre stage: a huge walrus in pencil, snoring, a Dust Bunny asleep on his head** | A press at the bunny | The bunny is flung; the splash catches the walrus: his eyes snap open, the tuba belly flares, colour floods his chest | **A honk**: the first note of the bass line | "Who is *that*?" |
| 19 to 26 | Sock puppets pop up round him, five in a row | Shoots both | Dominoes; and four more hits on Wally: honk, honk, honk, honk, more of him in colour each time | The bass line, a note a hit; five clacks | "I'm waking him up" |
| 26 | **Wally is soaked: his showpiece.** Spotlight, hit-stop, a belly-flop spin on his turntable, the hat lands back on. Gold starts ticking out of him by itself | Watches for a second, still shooting | He is in full colour, for good, mouth opening on every note | The band has a bass, and it stays | **"I made the music"** |
| 27 | The first **Tiny**: one bumblebee, fast. Friction slows it near the pointer | A press or two | Twinkle: it shrinks into the sky and a star glints. Worth five | A whistle; a *ting* half a second late | "I'm quick" |
| 30 | Dame Fenella appears, dried out, stage left; a gnome is walking over to sit on Wally | Presses | The gnome flips, lands, bows, runs. Fenella takes two hits: "aaAH!", a leg kicks out | A violin slide, twice | "There are more of them" |
| 34 | A second bottle: **BIG SPLASH**, 8 s | A press | Every landing is a 90 px burst that hits all inside it | A deeper thump a shot | Stronger, differently |
| 35 to 40 | Moths in a V (seven); a line of balloons | One press scatters all seven; the rest pop in the splash | A Split, then seven twinkles | | "One shot, seven things" |
| 40 | A shadow. **Granny's bloomers**, 300 px across, sail in | Holds the button down (the first time holding is worth it) | Each hit a wobble and a coin; a seam splits at each quarter; the last hit: **slow motion, Jackpot**, forty coins, and the longest deflate yet, twice round the screen | A timpani roll climbing a step a hit; the raspberry falling an octave; crash and fanfare | The biggest laugh of the minute |
| 47 | Clear air, two seconds. The bar to the next blaster is four-fifths full and pulsing | | | | They can see what is coming |
| 44 to 49 | Fenella's last three hits fall in among the coins | | Her showpiece: a held note, her neck wobbling, a rose at her feet | Bass and tune together: it is a song now | "My band" |
| 49 | The first unaided bullseye of most players' session falls about here (ten shots in, the assist has just begun to read them) | | **PERFECT!** on the wall; slow motion; camera in | "Hey!" | **"I'm good at this"** |
| 52 | A treat: the golden record, darting | Chases it | Pop; twenty coins | | |
| 55 to 60 | The bar fills | | **The blaster slam**: the Bubble Blitz lands in Granny's hands with a flash and a kick, under a second, play not paused. The very next shot is a cluster of bubbles with a wider splash, for good | A chord; the hiss changes voice | Powerful, and kept |
| 60 | A convoy of nine, straight into the new splash | | Nine go at once | | Ready for whatever is making that noise off-screen (Sir Blowdry's whine, 60 seconds away) |

In sixty seconds: about 70 presses, 80 targets, no failure, two temporary powers, one permanent one, a giant, two thieves, two singers soaked awake with a third arriving, one honest PERFECT, and nothing on the journey yet won. The first padlock is a boss phase two minutes away.

#### 4.4.14 Four and twelve, in one build

| | A four-year-old | A twelve-year-old |
|---|---|---|
| What they do | Jab near things; hold the button | Lead movers; pick shots; go for the convoy's lead duck |
| The assist | Stays near `s` = 0: the magnet at 90 px, big bullseyes, friction, lucky chains | Fades over about forty seconds to 20 px and true zones |
| What they see | Fireworks for nearly every press; chains that "just happen" | The same fireworks when earned, and **PERFECT!**, which the little one almost never sees |
| Where their gold comes from | Volume: fodder, giants, the bandstand ticking | Multipliers: the streak at x5, snap shots, Tinies, chains |
| The director | Their hit rate without help is low, so the rubber band keeps speeds down 15% and sizes up 10% | Speeds up, sizes down, a Tiny added to each beat |
| Thieves | Leave slowly, and drop the loot to any hit | Leave fast on a zig-zag; a snap shot |
| A boss | Weak points wide and long; mercy opens them wider at 40 s; gold spilt is easy to shoot back | Weak points small and brief; the third star asks for two hits taken or fewer |
| What "better" means | The next blaster | PERFECT, x5, three stars, the chain of seven |

Nothing in this table is a setting. It is one build reading one number.

### 4.5 The cast: characters, not instruments

The owner, 22 December: "Shooting musical instruments isn't that fun. A small icon of an instrument you have to spin around is just boring. Make each target a RIDICULOUS CARICATURE, a CHARACTER: when you hit it, it spins or sings or does something, and it makes music because it is a character... more human, more fun, more ridiculous, more personal. And make the FIRST FEW things people shoot at baddies... they get GOLD for blasting."

He is right, and the data has been saying it since `FINAL_STRATEGY.md` 1.10: "Nobody to care about... the musicians are discs." Twenty-three days of builds have asked players to love a circle. **This section replaces the bandstand of 4.4.3 and applies to whichever verb wins.**

#### 4.5.1 What changes

| Was | Is |
|---|---|
| A musician is a spinner disc with a small painted instrument on its hub | A musician is a **singer**: a big, ridiculous animal or person **whose body is the instrument**, 130 to 190 px tall, with a face |
| You spin it up; it winds down | It is **dried out**: a pencil sketch, slumped, snoring or sulking. You **drench** it. Each hit it yelps a note and a bit more of it comes back in colour. Fully soaked, it stays soaked and sings for good |
| A hit plays "the instrument" | A hit makes **the character sing**: its mouth (bell, beak, trunk) flies open on the note |
| The first targets are the instruments | **The first targets are baddies, and they pay gold.** The first singer appears at about 18 seconds, with a baddie sitting on its head |
| The band is a wall of discs | The band is a row of characters you personally soaked awake, each one different, all of them singing at you |

**Why a drenched singer is not a victim.** They are parched. Sir Blowdry dried them out. Water is what they want: every hit is a gasp of delight, and a soaked singer is a happy one. The player is never shooting *at* a friend. They are watering one. That is the line that keeps a shooting gallery kind.

#### 4.5.2 How a singer works

| State | Looks | Sounds | Numbers |
|---|---|---|---|
| **Dried out** | A pencil sketch of itself (the built `addSketchTexture`), slumped 8 degrees, eyes shut, a slow snore-bob; a small "z" is *not* drawn (that framing was dropped) but a dust bunny or a cobweb may be sitting on it | Silent | |
| **Hit** | Eyes snap open; it jolts upright; its **mouth pose** shows for the length of the note; colour floods in from where the water struck, by the share of its soak; 12% squash and a wobble that rings down over 400 ms; it sheds droplets | **It yelps the next note of its own written part**, at once (`VerbVoice`), on its own instrument, doubled by a short sung vowel from the synthesised voices (`voxVoices`) so that it reads as a voice and not a sample. The orchestra's own squirt rule (`onSpinnerHit`) follows on the next sixteenth with the spotlight | A singer needs `SOAK` 5 hits in the Garden (a bullseye counts 2), 8 by the last places |
| **A third soaked** | Sits up; one eye open | Joins the band on the thin outline of its part (the engine's `light` tier) | |
| **Two thirds** | Standing; sways on the beat | Its full part | |
| **Fully soaked: the showpiece** | A spotlight; 60 ms of hit-stop; it does its **showpiece** (below): a two-bar solo with a move and a costume touch only it has. Then it bows | Two bars of its part alone at the front of the mix (the spotlight the engine already has), the band ducking under it | About 5 s, never pausing play: targets keep coming |
| **Singing (for good)** | In full colour on a little turntable that turns with the music; **its mouth opens on every note it actually plays** (the engine already reports each seat's notes as they sound, `pollNotes`); it bobs on the beat | Its part with its ornament, held at full. It does not wind down. What you soak stays | Pays gold every half second, as a playing musician always did (`gigPay.ts`) |
| **Tickled** (hit again while singing) | A giggle-wobble; it sings louder and throws a flourish | An ad-lib: the next three notes of its part as a quick run; 4 s of spotlight | 2 coins. Never needed. People will do it anyway |
| **Gagged** (a baddie's doing) | A sock in its mouth, a dust bunny on its head, a lampshade over it; eyes cross | **Its part drops out of the band.** You hear what was taken | Shoot the gag off (it is a target, with its own reaction) |

**The spinner.** Retired as the musician. It survives in three places: as each singer's **turntable** (the pinwheel under its feet, spinning as it sings, so "Spin" is still in the picture); as the **Golden Record** treat; and in **Splash Frenzy**, when the whole band is soaked and every turntable whirls at once, flinging rings of spray. The 48 painted instrument pictures become the **tune-lobs** (the melody thrown in arcs, 4.1.2) and the thought-bubble over a dried-out singer that shows what it will sing.

**How the music still works.** Nothing in the engine changes. A score's seat still has a part; a seat is now *worn* by a character instead of a disc. `characterFor(instrument)` (one small table over `families.ts`) picks the singer for each seat's instrument, so a world's band is cast automatically from its score: the Kitchen's jazz combo is the bear, the hippo, the seahorse and the crab; the Space Station's is mostly toasters. Soak share drives the same charge tiers the spinner's speed did. Eighteen singers cover every instrument in all twenty-five scores. In later worlds they wear the place's hat (one sheet of hats, later; not needed for a prototype). **A full band of characters is the finale**, and it is what the boss comes to spoil.

#### 4.5.3 Baddies first

The opening is pure target practice at funny baddies who pay gold. Then the singers arrive as the friends you drench. So the band is assembled out of the middle of a brawl, by the player, one character at a time.

| t | |
|---|---|
| 0 to 18 s | **Baddies only.** Dust Bunnies, Plug Imps, Sock Puppets, a Magpie Bandit, the first prize bottle. Gold from the first press (4.4.13) |
| 18 s | **The first singer.** Centre stage, a huge walrus in pencil, snoring, with a Dust Bunny asleep on his head. A press on the bunny flings it; the splash catches the walrus: his eyes open and he **honks** |
| 18 to 30 s | Five hits, between baddies: honk, honk, honk (the bass line's first notes), colour pouring into him. **Showpiece.** The band now has a bass |
| 30 s to the boss | One new singer about every 20 seconds, each arriving dried out and usually in some trouble a baddie has caused, while the gallery carries on around them |
| The boss | Arrives when the last singer is soaked and the band is whole, gags half of them with its first attack, and the fight is to get them singing again |

#### 4.5.4 The singers (18; sheets S1 to S9, three painted states each)

Each is painted three times: **dormant**, **singing** and **showpiece** (4.5.11 has the states, the transitions, the sheets and the budget). Pictures swapped on real notes are a Muppet, and a Muppet is enough. The dried-out pencil look is made in code from the first.

| # | Name | Covers | Silhouette: the body *is* the instrument | Personality | Hit: what it yelps | Showpiece when fully soaked |
|---|---|---|---|---|---|---|
| 1 | **Wally the Tuba Walrus** | Tuba, low brass, sousaphone | A vast walrus whose belly is a brass tuba bell facing you; tusks; a tiny bowler hat | Sleepy, dignified, easily startled | A honk from the belly (the bell flares, his cheeks balloon, the hat jumps) | Belly-flop spin on his turntable; the hat lands back on |
| 2 | **Dame Fenella Flamingo** | Violin, viola, fiddle | A pink flamingo whose long neck is a violin's neck and scroll, strings down her front; she bows herself with one wing; pearls | A diva; pretends not to notice you | A swooping "aaAH!" slide up to the note; one leg kicks out | A high held note with vibrato so wide her whole neck wobbles; a rose lands at her feet from nowhere |
| 3 | **Crash the Crab** | Drum kit, snare, cymbals | A red crab whose shell is a snare drum, cymbals for claws, a hi-hat on one eye-stalk | Cannot keep still | A rim-shot and a cymbal *tss*; he jumps sideways | A four-bar fill up and down his own body, ending by crashing both claws and falling over backwards |
| 4 | **Professor Peep** | Flute, piccolo, tin whistle | A tall grey heron in half-moon spectacles whose long beak is a flute with finger holes | Fussy, precise, mortified to be wet | A startled *peep*; spectacles fly up and land crooked | A trill so fast his beak blurs; he takes a bow so deep he falls into the puddle |
| 5 | **Great-Aunt Glissanda** | Harp, bell tree | A tiny old lady whose enormous swept-up white hair is a harp, strung from fringe to bun; she plays it with knitting needles | Sweet, deaf, unstoppable; Granny's sister | A glissando down the hair as the water runs through it | A two-handed sweep; the hair stands on end and rings; her glasses steam up |
| 6 | **Toots the Elephant** | Trumpet, cornet, bugle | A small round elephant whose trunk is a trumpet with three valves along it and a flared end | Over-keen; comes in too early | A blast that blows his own ears back | He sprays the note *and* a fountain of water back out of the trunk, into the air, and stands under it |
| 7 | **Mr Pipes** | Organ, accordion, squeezebox | An organ-grinder monkey in a fez who *is* the barrel organ: organ pipes down his back, a handle in his side that he cranks himself, bellows for a chest | A showman | A wheeze-chord as the bellows squeeze; the fez pops up on a spring | Cranks himself so fast he lifts off the turntable; coins fall out of the fez |
| 8 | **Big Bernard** | Double bass, bass guitar, cello | A great brown bear shaped like a double bass: f-holes on his tummy, strings from chin to belt, a scroll for a quiff | Shy; ticklish | A deep *boing* as he plucks his own tummy string, and a giggle | A walking bass line done as an actual walk on the spot, hips going |
| 9 | **Sax the Seahorse** | Saxophones, clarinet (jazz) | A golden seahorse whose curled body is a saxophone, keys down the spine, shades | Far too cool | A lazy bent note; the shades slip | Leans back until horizontal for a long smoky phrase; one bubble rises |
| 10 | **Ivory the Hippo** | Piano, electric piano, clavinet | A lilac hippo whose enormous grin is a piano keyboard: black and white teeth; she plays by drumming her fingers on her own smile | Delighted by everything | A chord and a guffaw; the keys ripple | A run from one end of the grin to the other and back; a tooth pings out and she puts it back |
| 11 | **Xylo the Stegosaurus** | Xylophone, glockenspiel, vibes, marimba | A small green stegosaurus whose back plates are rainbow xylophone bars; he plays them with the ball on his tail | Earnest; counts out loud | *Ting* on whichever plate the water hits (it is a real scale: left is low) | Tail blurs along the whole back and round again; he ends on the wrong plate, checks, hits the right one |
| 12 | **El Twango** | Guitars, banjo | A guitar-shaped cactus with a sound-hole tummy, six strings, a moustache and a sombrero, in a pot | Romantic | A strummed chord; a flower pops open on his head | A flamenco flourish; every flower opens at once; he throws one |
| 13 | **Slide the Giraffe** | Trombone | A giraffe whose neck is a trombone slide: it shoots out and in as the pitch falls and rises | Clumsy; knocks things | A *waaah* as the neck shoots up and her head leaves the top of the screen | The longest slide in the game: her head goes off the top and comes back down holding a bird's nest |
| 14 | **Coilin the Snail** | French horn | A snail whose shell is the coiled brass of a French horn, bell and all; a monocle | Grand, slow | One round noble note; the shell glows | Holds a single note for two whole bars while turning slowly purple, then exhales |
| 15 | **The Bellyboom Frogs** | Timpani, bass drum, toms, congas | Three fat frogs, big, middle and small, with drum-skin bellies, who play themselves and each other | A team; they argue | *Boom*, on the belly of whichever was hit; the other two look at him | A roll passed along the three and back, then all three belly-bump |
| 16 | **Shake and Rattle** | Shakers, tambourine, maracas, sleigh bells | Twin meerkats standing bolt upright, their round heads painted as maracas; a tambourine for a ruff | Nervous; always in unison | Both heads shake; *tch-tch* | They swap heads. (They look at you to see if you saw) |
| 17 | **Lickety the Anteater** | Oboe, bassoon, clarinet (orchestral) | An anteater whose long snout is a black clarinet with silver keys; a bow tie | Mournful; means well | A reedy *mwah*; the tongue shoots out the end and back | A sad tune that turns into a happy one halfway; the bow tie spins |
| 18 | **Bleep the Toaster** | Every synthesiser, theremin, robot voice, turntable, drum machine | A chrome toaster on bendy legs with a dial for a nose and an equaliser for a mouth; toast pops on the notes | Literal-minded | A bleep and one slice of toast | Fires eight slices in rhythm, juggles them, catches all but one; that one lands on a baddie |

Voices are the instruments already recorded or synthesised, so there is **no new download**; the sung vowel under them is a formant voice the engine already has.

#### 4.5.5 The baddies (12: sheets R0 and R2)

Naughty, never evil. Every one of them leaves under its own steam, wet and embarrassed and unhurt. Sheet R2's six are in 4.4.7. The six below are **the first things anyone shoots**, so they are the slowest, the roundest and the funniest to hit.

| Name | Silhouette | Personality | How it moves | Size | Hit reaction | Note | Gold |
|---|---|---|---|---|---|---|---|
| **Dust Bunny** | A round grey ball of fluff with long ears, big worried eyes and two feet | Timid; they travel in lines for company | Hops across in convoys of three to seven; sits on dried-out singers | 44 px | **Fling**: flung spinning into the next, shedding fluff; a bullseye and it comes apart into a cloud that sneezes itself back together off-screen, pink and clean | A soft *poff* on the chord's root, one step up a link | 3 |
| **Plug Imp** | A three-pin plug with stubby arms and legs, a wicked grin, trailing a short flex like a tail (Sir Blowdry's footmen) | Gleeful; salutes badly | Hover and dart; from place 2, on parachutes | 40 px | Its own flex whips round and ties it in a bow; it drops, bounces, and hops off like a sack race | *Bzzt* and a pizzicato | 4 |
| **The Mime** | A stripy-shirted, white-gloved, beret-wearing pigeon, silent, walking against an invisible wind | Pretentious; "traps" singers in invisible boxes (they stop singing and feel the walls) | Walks the stage; the Peek path from the edges | 70 px | He mimes not being wet. Then he is: the make-up runs, he gives up, says "oh, *honestly*" (the only spoken sound he makes: a muted-trumpet "wah-wah") and stalks off; the invisible box shatters like glass | The Shatter's six high notes | 6 |
| **Moaning Mop** | An old string mop standing on its handle, strings over its eyes like a fringe, a turned-down mouth | Everything is too wet for it | Shuffles to a blot of colour and **mops it back to pencil** | 90 px tall | **Wrung out**: it twists like a towel, sprays, and springs back as a bright, fluffy, delighted mop that then mops *colour on* for five seconds | A long groan that turns up at the end | 5 |
| **Tumbles** | A small tumble dryer on castors with a porthole face, glowing warm | Greedy | Rolls along the stage front and **swallows coins and small targets**; its drum turns | 110 px, 6 hits | Each hit the door bulges; the last: it bursts open and everything it ate comes out at once (a shower of gold and a dozen odd socks), and it rolls off, door flapping, hiccuping bubbles | A rising *thunk-thunk* a hit; a cymbal | all it ate, and half again |
| **Penny Pincher** | A fat leather purse with a snapping brass clasp for a mouth, crab legs, shifty eyes | Sneaky; freezes when looked at | Scuttles for the gold counter only **while the crosshair is far from it**; stops dead when the crosshair is near (grandmother's footsteps) | 48 px | The clasp pops, coins fountain, and it runs off inside out | The cash register | what it took, and 5 |

#### 4.5.6 Surprise guests (12: sheets R1 and R3)

The regulars and Granny's washing of 4.4.7: Sock Puppet Pete, Rubber Chicken, Chatter Teeth, Balloon Dog, Jelly, the Tea-Cosy Ghost; the Great Bloomers, Long Johns, the Wig, String Vest, the Tea-Tray Saucer, the Ball of Wool. They pay gold too. With the 18 singers and 12 baddies that is **42 new characters**, each in two or three painted states: about 29 sheets with the bosses (4.5.11).

#### 4.5.7 Existing art

| Art on disk | Use |
|---|---|
| 138 painted visitors | Each world's own six, as fodder, treats, thieves and blockers by their existing kinds. No repainting. The plainest objects (`road_map`, `pitch_cover`, `swing_doors`, `pin_rack`) are props and shields for characters, not targets |
| 50 bandleader pictures (sad and happy) | The caged friend each boss carries; the row of the rescued |
| 5 Dry-lings | Baddies, as they are; Sir Blowdry is the first boss |
| 48 instruments | Tune-lobs and thought bubbles. No longer the musicians |
| Six grannies | Granny is the hands. **Repaint wanted:** none tonight. Later, a small Granny face in the corner who reacts (laughs at the bloomers, cheers a PERFECT) would do more for "personal" than anything else on this list; one sheet of six expressions |
| Spinner discs (drawn in code) | Turntables under the singers |

#### 4.5.8 Flow prompts for the cast

**The singers.** The sheet prompt, with three states a character and two characters a sheet, is in 4.5.11. These are the descriptions it is filled with (reference: the owner's jungle visitor sheet for style; once S1 is right, its first cell as a second reference so the rest match; 3:2, 2K, two a go):

| Character | Description for the prompt | Two fixed colours |
|---|---|---|
| Wally | a huge sleepy walrus whose round belly is a shiny brass tuba bell facing forward, small tusks, a tiny bowler hat | grey-brown hide, gold bell |
| Dame Fenella | a pink flamingo diva whose long neck is a violin neck with a scroll at the top and four strings down her front, holding a bow in one wing, a pearl necklace | flamingo pink, chestnut scroll |
| Crash | a red crab whose shell is a snare drum, with a brass cymbal for each claw and a small hi-hat on one eye-stalk | tomato red, brass |
| Professor Peep | a tall grey heron in half-moon spectacles whose long straight beak is a silver flute with finger holes | slate grey, silver |
| Great-Aunt Glissanda | a tiny smiling old lady whose enormous swept-up white hair is a golden harp strung with strings, holding two knitting needles | lavender cardigan, gold harp frame (hair shaded cream, not white) |
| Toots | a small round grey elephant whose trunk is a brass trumpet with three valves and a flared bell at the end | soft blue-grey, brass |
| Mr Pipes | a monkey in a red fez who is also a barrel organ: brass organ pipes rising from his back, a crank handle in his side, an accordion bellows for a chest | ginger fur, red fez |
| Big Bernard | a big brown bear shaped like a double bass, with f-holes on his tummy, four strings from his chin to his belt and a curled scroll for a quiff | honey brown, dark varnish |
| Sax | a golden seahorse whose curled body is a saxophone with keys down its spine, wearing dark glasses | gold, black shades |
| Ivory | a lilac hippo with an enormous grin whose teeth are black and white piano keys | lilac, ivory keys (shaded) |
| Xylo | a small green stegosaurus whose back plates are rainbow-coloured xylophone bars, with a round ball on the end of his tail | leaf green, rainbow plates |
| El Twango | a green cactus shaped like a guitar, in a terracotta pot, with a round sound hole, six strings, a black moustache and a sombrero | cactus green, terracotta |
| Slide | a giraffe whose long neck is a brass trombone slide, with a trombone bell behind her head | giraffe yellow with brown patches, brass |
| Coilin | a snail in a monocle whose shell is the coiled brass tubing of a French horn with its bell opening to one side | pale green body, brass shell |
| The Bellyboom Frogs | three fat green frogs in a row, large, medium and small, each with a round drum skin for a belly | frog green, cream drum skins |
| Shake and Rattle | twin meerkats standing bolt upright side by side, their round heads painted like red-and-yellow maracas, sharing a tambourine as a ruff | sandy fur, red and yellow |
| Lickety | an anteater in a bow tie whose long snout is a black clarinet with silver keys | grey fur, black snout |
| Bleep | a shiny chrome toaster on bendy legs with a round dial for a nose, a row of coloured lights for a mouth and two slices of toast popping out | chrome (shaded blue-grey), toast brown |

> **R0 (the first baddies).** The first three sentences of prompt R1 (4.4.7), then: "These are naughty, funny little villains, never frightening. Top row: (1) a round ball of grey fluff with long rabbit ears, two big worried eyes and two small feet; (2) a three-pin electric plug with a wicked grin, stubby arms and legs, and a short curly flex for a tail, saluting; (3) a pigeon dressed as a mime artist: black-and-white striped shirt, white gloves, black beret, white face, pressing its wings against an invisible wall. Bottom row: (4) an old grey string mop standing upright on its wooden handle, the strings hanging over its eyes like a fringe, a sulky turned-down mouth; (5) a small cream tumble dryer on castor wheels with a round glass door for a face, glowing warm orange inside, greedy smile; (6) a fat brown leather purse with a brass snap clasp for a mouth, six crab legs and shifty sideways eyes. Every character fully shaded: none pure white; the tumble dryer is cream with grey shading."

#### 4.5.9 What the characters do to the other designs

- **Splash Slice.** The stage holds the same dried-out singers. Bubbles carry baddies as well as notes (a Dust Bunny in a bubble falls out and bounces when it is cut); a burst near a singer drenches it; a phrase of the tune cut cleanly is that singer's showpiece. Its law-d weakness (everything bursts alike) is gone.
- **Ricochet.** The pegs are the singers, big and few (six to ten a board, not eighteen discs), each yelping its own note as droplets bounce off its belly, with baddies as the things in the way. It is a better game for it: fewer, larger, funnier pegs.
- **Top Up.** The frog was already a character. Nothing else changes, and it is still out of the build.

#### 4.5.10 Tone: zany, and kind

**The register is cartoon slapstick at a seaside carnival**: things get wet, fly off, deflate, lose their hats, land on their feet and bow. Tex Avery timing, Aardman warmth, nobody over the age of twelve entirely sure the bloomers were appropriate.

What must stay calm and kind, for four to twelve:

1. **Nothing is ever hurt.** Wet, dizzy, embarrassed, inside out, undressed to a vest: yes. Bruised, frightened, crying because of the player: never. Every exit ends with the creature all right and going somewhere.
2. **Baddies are naughty, not wicked.** They steal coins, sit on heads and blow raspberries. They do not threaten. The scariest face in the game is a tea cosy.
3. **Friends are watered, not shot.** Singers want the water. The only friend who does not, the cat, is a joke about restraint, and the cat is merely furious.
4. **Granny is in on it.** The bloomers are hers and she thinks it is hilarious. The laugh is with her, never at an old woman.
5. **No failing.** No lives, no clock, no game over, no "Almost!". Gold lost can be shot back.
6. **The word is blaster, the stuff is water**, and every bolt is a splash of something daft (bubbles, bananas, a rubber shark). Nothing looks like a weapon firing.
7. **Loudness and light.** No flash faster than three a second, no full-screen white for more than 80 ms, no sound that jumps more than the band's own Frenzy does. Slow motion, never strobe. (The Concert's 1.3 celebrations a second is the thing not to rebuild.)
8. **One new thing at a time**, with clear air round it (4.4.5). Zany over the minute, legible in the second.
9. **Kind to the small player.** The assist never tells. Nobody is shown a percentage. Stars are on the bus card, not the stage.

#### 4.5.11 Painted states: a hit visibly transforms the character

The owner's addition: every character has two or three painted states, so that a hit changes *what it is*, not only where it is. Painting stays cheap because each state is one still picture and every transition is a tween.

**The states.**

| Kind | State 1 | State 2 | State 3 |
|---|---|---|---|
| **Singer** (18) | **Dormant**: slumped, eyes shut, mouth closed. (Shown as a pencil sketch, made in code from this picture) | **Singing**: upright, eyes huge, mouth or bell wide open, arms out, its instrument-body flared. Shown from the first hit, flashed on each yelp; then swapped with a closed-mouth tween of itself on the notes it plays | **Showpiece**: the instrument-body grown enormous, a crown, cape or spotlight costume, one foot off the ground, drenched and ecstatic. Shown for the solo, and again in every Splash Frenzy |
| **Baddie** (12) and **guest** (12) | **Idle**: up to no good | **Flung**: the same creature soaked and undone, in its signature way (tied in its flex, inside out, make-up run, door flapping) | none |
| **Boss** (25) | **Fighting** | **Staggered**: reeling, dizzy, something of its costume knocked askew; shown at each phase break and in the outro | none |
| **The 138 existing visitors** | Their one picture | Code only (below) | |

So a singer is 3 pictures, a baddie or guest 2, a boss 2.

**The transitions** (three, in the kit's `stateSwap.ts`; all swap the picture at the instant it cannot be seen):

| Transition | How | Used for |
|---|---|---|
| **Cross-squash** | Squash to 0.55 wide and 1.2 tall in 60 ms, swap the picture at the narrowest frame, spring out to 1.18 wide, settle in 180 ms | Dormant to singing (every first hit); idle to flung |
| **Spin-up** | A full turn on the turntable in 240 ms, the picture swapped as it passes edge-on, landing 12% larger and easing back | Singing to showpiece |
| **Puff** | A burst of 16 pieces in the character's two main colours and a ring, 120 ms, covering the swap; the new picture grows out of it from 0.8 | Showpiece back to singing; a boss's stagger |

A singer's "mouth shut while singing" between notes is not a fourth picture: it is the singing picture squashed 6% in height with its lower third masked by a drawn chin-line, which at 60 frames a second reads as a mouth closing. If that looks cheap on screen, the fix is a fourth cell on the sheet, not a redesign.

**What changes, character by character.**

| Singer | Dormant | Singing | Showpiece |
|---|---|---|---|
| Wally | Slumped on his flippers, hat over his eyes | Reared up, belly-bell flared gold, cheeks ballooned, hat in mid-air | The belly-bell twice the size and gleaming, a tiny crown on the bowler, mid belly-flop |
| Dame Fenella | Head under her wing, on one leg | Neck at full stretch, beak wide, bow sawing, one leg kicked out | Neck in an S, tiara, feather boa, a rose in her beak, both wings flung wide |
| Crash | Claws folded over his eyes | Mid-jump, both cymbals apart, sticks flying | Upside down in the air, cymbals crashing, a starburst painted on the snare |
| Professor Peep | Beak tucked into his chest, spectacles on the end of it | Beak up and open, fingers on the holes, spectacles flying | On one leg, mortarboard, the flute-beak twice as long, a ribbon of water curling out of the end |
| Great-Aunt Glissanda | Asleep in a chair, the hair-harp sagging | Needles a blur, hair-harp upright and shining | The hair standing on end as a full concert harp, a tiara, her glasses steamed white |
| Toots | Sitting, trunk coiled in his lap | Trunk raised and flared, ears blown back | Trunk-trumpet huge, a fountain out of it, a bandleader's cap |
| Mr Pipes | Curled up asleep on his own crank | Cranking, pipes puffing, fez on a spring | Lifted off the ground by his spinning crank, pipes like a peacock's tail, coins falling from the fez |
| Big Bernard | Sitting, chin on his chest | Plucking his tummy string, giggling | Dancing, quiff uncurled into a great scroll, sunglasses |
| Sax | Drooped in a curl, shades on | Leaning back, cheeks out | Horizontal, a second pair of shades on top of the first, a gold glow down his keys |
| Ivory | Mouth shut (no keys showing), eyes closed | The keyboard grin wide, fingers on it | The grin twice as wide, candelabra on her head, a white tie |
| Xylo | Curled nose to tail, plates folded flat | Tail raised over upright rainbow plates | Plates fanned out huge like a sunrise, tail a blur, a bow tie |
| El Twango | Flowers shut, sombrero over his face | One flower open, strings buzzing, moustache curled | Every flower open, a frilled mariachi jacket, a rose flying |
| Slide | Neck folded down in a zig-zag | Neck shooting up, cheeks out | Neck at twice its length with a bird's nest on her head, a sash |
| Coilin | Inside his shell; only the monocle shows | Head out, shell-bell gleaming | Shell grown to twice his size, glowing gold, him purple in the face and proud |
| The Bellyboom Frogs | A sleeping pile of three | In a row, each mid-slap on his own belly | A pyramid, the top one with a crown, all bellies mid-boom |
| Shake and Rattle | Back to back, heads drooping | Bolt upright, heads a blur | Wearing each other's heads, tiny sequinned waistcoats |
| Lickety | Snout on the floor | Snout up, tongue out of the end | Standing on his hind legs, top hat, the clarinet-snout garlanded |
| Bleep | Dial at zero, lights off, legs folded | Lights on, toast half out | Eight slices in the air, lights rainbow, antennae sparking |

Baddies and guests: the flung picture is named in each one's hit reaction (4.4.7, 4.5.5): the Dust Bunny as a clean pink puffball with crossed eyes; the Plug Imp tied in a bow by its flex; the Mime with his make-up run and his arms folded; the Mop fluffy and delighted; Tumbles with his door open and a sock on his head; the Penny Pincher inside out; Pete inside out; the Chicken stretched to three times its length; the Teeth in two halves; the Balloon Dog flat; the Jelly as four small jellies; the Ghost as a mouse in a sheet; and so on. Each is the last thing the player sees of it, spinning away.

**The fallback for the 138 existing visitors** (no repainting; `stateFallback.ts`):

| Effect | In code |
|---|---|
| Activated | Scale 1.15 with an overshoot; two drawn white "shock" marks beside its head for 200 ms; a 2 px gold outline (the picture drawn once behind itself, tinted, 4% larger) |
| Soaked | Tint multiplied to 0.85 blue-grey; a baked sheen highlight across its upper third; three drips falling from its lowest edge every 300 ms |
| Flung | The picture spinning with four speed lines behind it and a ring of three drawn stars orbiting where its head would be |

It will not be as good as a painted second state. It is good enough that all 25 worlds have a cast on day one, and the recordings will say which of the old visitors are seen often enough to deserve a second painting.

**Sheets, and how they are cut.** `tools/slice-instrument-sheet.py` already works the grid out from where the painted blobs sit and reads the ids row by row, so a state sheet is an ordinary sheet whose ids carry a state suffix. Nothing in the tool need change except, for singers and bosses, the output size (a `size` field per sheet in the json, if it is not already there: the helper should look before adding it).

| Sheet kind | Grid | Reads as | Ids | Cut at | Sheets |
|---|---|---|---|---|---|
| **Singers** | 3 columns x 2 rows | **One character a row**: dormant, singing, showpiece | `wally_0`, `wally_1`, `wally_2`, `fenella_0`... | 384 px | 9 (S1 to S9) |
| **Baddies and guests** | 3 x 2 | **One character a column**: idle above, flung below | `dustbunny_0`... `dustbunny_1`... | 256 px | 8 (R0 to R3, each now two sheets, A and B) |
| **Bosses** | 2 x 2 | One boss a row: fighting, staggered | `boss_crab_0`, `boss_crab_1` | 512 px | 12, plus Sir Blowdry's staggered picture |

New files go in `public/sprites/cast/` (singers), `public/sprites/visitors/` (baddies and guests, alongside the old ones, listed in `tools/visitor-sheets.json` with `dilate: 3`) and `public/sprites/bosses/`.

**Two things that go wrong with state sheets, and the prompt's answer to each.** The painter drifts, so the same animal has different colours in each cell: the prompt says "the same character" three times, names its two fixed colours, and after the first good sheet that sheet's own first cell is added as a second reference picture. And loose sparkles round a showpiece are cut off as separate blobs: the prompt forbids anything not touching the character.

> **The singer sheet (S1 to S9).** "A character sheet for a children's cartoon game. A grid of three columns and two rows on a pure white background. **Each row shows one character three times: the same character, the same colours, the same size, in three states.** Left: asleep, slumped, eyes shut, mouth closed. Middle: wide awake and singing as loudly as it can, standing tall, eyes huge and delighted, mouth wide open, soaking wet with a few drops of water on it. Right: its grand finale pose, the same character even more excited, its instrument-body grown much bigger and shining, wearing {a finale costume}, one foot off the ground, dripping wet. Each character is a ridiculous caricature whose **body is a musical instrument**, with a big expressive face. Full body, facing the viewer, each centred in its own cell with clear empty space round it; nothing overlaps; **no loose sparkles, stars, notes or water drops floating apart from the character**. Hand-painted watercolour with thick dark-ink outlines, soft shading, light from the upper left, warm and silly, exactly the style of the reference picture. No ground, no cast shadows, no text. No character may be pure white. Top row: {character A, with its two fixed colours, and what changes in each state}. Bottom row: {character B, the same}."

The fill-ins are the rows of the table above and the descriptions of 4.5.8: S1 Wally and Dame Fenella; S2 Crash and Professor Peep; S3 Great-Aunt Glissanda and Toots; S4 Mr Pipes and Big Bernard; S5 Sax and Ivory; S6 Xylo and El Twango; S7 Slide and Coilin; S8 the Bellyboom Frogs and Shake and Rattle; S9 Lickety and Bleep. **Paint S1 first and stop**: Wally and Fenella, three states each, on a phone, soaked by hand, is the test of this whole section.

> **The baddie or guest sheet (R0A, R0B ... R3B).** The opening sentences of prompt R1 (4.4.7), with this in place of its grid sentence: "A grid of three columns and two rows. **Each column shows one character twice, the same character in the same colours and at the same size**: in the top row, up to mischief and pleased with itself; in the bottom row, a moment after being hit by a big splash of water: soaking wet, dizzy, comically undone, tumbling through the air, clearly unhurt and funny." Then the three characters, each with its idle and its flung description.

> **The boss sheet.** Prompt B1 (4.4.7) with: "A grid of two columns and two rows. Each row shows one boss twice, the same character in the same colours: on the left, grand and menacing in a silly way; on the right, the same boss staggered and dizzy, soaking wet, something of its costume knocked crooked, clearly beaten and funny."

**The art budget.**

| Art | Pictures | Size | About, each | Total | When it is fetched |
|---|---|---|---|---|---|
| Singers, 18 x 3 | 54 | 384 px | 34 KB | 1.8 MB | Wally with the game; each other singer's three in the background, one singer ahead of the director |
| Baddies, 12 x 2 | 24 | 256 px | 21 KB | 0.5 MB | Five of them with the game (below); the rest in the background from the first frame |
| Guests, 12 x 2 | 24 | 256 px | 21 KB | 0.5 MB | In the background, in the order the director will introduce them |
| Bosses, 25 x 2 | 50 | 512 px | 60 KB | 3.0 MB | A world's boss when its second wave begins |
| **New art in all** | **152** | | | **about 5.8 MB** | |
| **Of that, in the first download** | 13 | | | **about 0.3 MB** | Dust Bunny, Plug Imp, Sock Puppet Pete, Magpie Bandit and Penny Pincher (two states each: 210 KB) and Wally (three: about 100 KB) |

(The per-picture figures are from what is on disk: the 256 px visitors average 20 KB, a 347 px bandleader is 31 KB, the 328 px Sir Blowdry 23 KB.)

The initial download last stood at 5.87 MB on a recorded measure (5 December), 2.13 MB under Poki's 8 MB cap; it has not been measured since the Concert and the Colour-In Tour were added, so **the first act of the art lane is `npm run build && npm run budget`**. Against whatever that says, this cast adds about 0.3 MB to the first download and can give some back: the Garden's six old visitors named in `tools/initial-art.json` (about 120 KB) are no longer the first things on screen and can move to the background queue. Everything else is fetched on demand through the loaders that already do this for worlds, visitors and blasters (`onDemandArt.ts`, `visitorArtLoader.ts`), and the director never launches a creature whose pictures have not arrived: it launches the code-only fallback of an old visitor instead, so a slow connection gets a plainer gallery and never a blank one.

**Painting time.** About 29 sheets. At Flow's observed pace (a usage limit after roughly 22 generations of four on the better model, then two a go on the other) that is two evenings, not one. In order of what a player sees first: S1; R0A and R0B; the boss sheet with the Great Bloomers; S2 to S4 (the Garden's and Kitchen's bands); R1 and R2; the rest. **None of it is needed for tonight's prototype**, which runs on the old visitors with the code fallback and stand-in singers (5.6A).

### 4.6 The story: a clear enemy in every world, told without a word

The owner: "every world needs a clear narrative arc with a visible enemy and tension... a creature is free and happy, then the world's boss arrives and cages it; now the player knows 'I am here to free this creature'... Figure out what the narrative should be."

`FINAL_STRATEGY.md` 1.10 named the same hole from the data's side: "There is no goal a stranger can see." A cage that was already shut when the player arrived is furniture. A cage they *watched being slammed* is a grudge.

#### 4.6.1 The grammar: five wordless beats, the same in every world

| Beat | When | What is shown | What the player now knows |
|---|---|---|---|
| **1. The party** | 0 to 1.5 s | The place in **full colour**. Its bandleader (the painted happy picture) dancing centre stage, the band's tune playing whole, two singers bopping beside it | "This is nice. That one is the star" |
| **2. The snatch** | 1.5 to 4 s | A **shadow** falls across the stage. The music wobbles flat. The boss arrives in silhouette, then in the light; a cage drops over the bandleader with a clang and three padlocks snap shut, one, two, three (three clacks, falling in pitch); the boss hoists the cage to the top right corner and **perches beside it, looking smug**. It blows, sucks or stamps: **the colour drains out of the picture into pencil, and the music drains with it**, part by part, to a thin hum. The singers slump, dried out. The bandleader's picture swaps to its sad one. The boss points at the player and sends in its minions | "That one is the baddie. It took my friend. And it is still *sitting there*" |
| **3. The scrap** | 4 s to about 1 m 50 s | Blast the minions for gold. Drench the singers awake. **Each singer soaked snaps one bar off the cage** and puts one layer of the music and one patch of colour back, and makes the boss a little crosser: it stamps, sends a nastier minion, comes down to gag a singer itself and scuttles back | "I am winning it back, a piece at a time, and it knows" |
| **4. The showdown** | about 1 m 50 s to 2 m 40 s | The last singer is soaked: the band is whole, the picture is in colour, the music is full. **The band's power-up** (below). The boss, furious, comes down with the cage. Three phases, three padlocks (4.4.8) | "Now I get *you*" |
| **5. The party again** | 4 s | The cage bursts. The bandleader leaps out and dances with the band. The boss's comic defeat. Gold rains. The bus pulls up; the bandleader gets on; **through the bus's back window, a shadow is already falling across the next place** | "One more" |

Beats 1 and 2 are four seconds and are never waited through: the first press from 1.5 s on (the moment the shadow appears) is a real shot, and it hits something. In a first-ever launch the first minion is in range as the cage is still rising. A returning player's later worlds play beats 1 and 2 in 2.5 s.

**The player always sees how far they have come.** One object carries it: **the cage, top right, with the boss sitting next to it.**

| On the cage | Means | Changes when |
|---|---|---|
| **Its bars**: one a singer (four to eight) | The scrap | A singer is fully soaked: a comet flies from the singer to the cage, a bar snaps off with a *twang* on that singer's note, and the bandleader inside hops |
| **Its three padlocks** | The showdown | A boss phase is broken (the built comet and `padlockBreak`) |
| **The bandleader inside** | Hope | Sad and sketched at first; gains colour with each bar; rattles the bars in time with the music once half are gone |
| **The boss beside it** | The enemy's mood | Smug, then annoyed, then stamping, then hopping mad (the same picture, tweened: a lean, a shake, a red tint, steam puffs). A cross boss is the best progress bar there is |

**The music is the power.** Every soaked singer is a layer of the place's real score. When the last one joins:

- **The band's power-up: the Big Note.** Splash Frenzy, renamed by what it does. The whole band hits one chord; a visible ring of sound rolls out from the stage and **blows every minion off the screen at once**, knocks the boss off its perch and its hat (crown, helmet, mask) off its head, and Granny's blaster glows gold: for the rest of the world every bolt is doubled in size. This is the player's reward for the scrap and the reason the boss must now come down and fight.
- **In the showdown**, the band is the health bar the boss attacks: its attacks gag singers (their parts drop out; you can hear the fight going badly), and the player shoots the gags off. **Each phase is finished by the band, not the blaster**: when a phase's weak-point hits are in, the band plays a one-bar tutti, the ring of sound hits the boss, and *that* bursts the padlock. The more singers ungagged at that instant, the bigger the ring and the more gold. The player sets it up; the music delivers it.
- With the sound off: colour is the music's twin. Every layer that returns is a patch of the picture; a gagged singer goes grey; the Big Note is a ring you can see.

#### 4.6.2 What is reused

| Already built | Its part in the story |
|---|---|
| The caged bandleader with three padlocks, sad and happy pictures for all 25 (`restore/leader/`, `show/climax/`, `sprites/bandleaders/`) | The friend, the cage, the padlock comet, the shatter, the leap. Bars are new: thin baked strips over the existing cage front |
| The opening gust: Sir Blowdry blows the coloured Garden grey (`restore/opening/`) | Beat 2, as it stands, with the cage drop added |
| The wash layer and colour that stays | The colour draining (drawn once) and returning |
| The orchestra's layers by seat, the hum, the entrance call, Splash Frenzy, the closing chord | The music draining and returning; the Big Note |
| The bus, the map moment after the third place, the row of rescued bandleaders at the stage's front | Beat 5, and the growing crowd of friends who cheer from the front edge in every later world |
| Dry-lings and `sprites/drylings/boss.webp` | Sir Blowdry and his household |

#### 4.6.3 The arch-villain, and why he does it

**Sir Blowdry cannot stand noise, and he cannot stand damp.** He has a headache and a magnificent hairdo, and both are ruined by bands and by water. He does not want to hurt anyone. He wants everybody **dry, grey and quiet**, and he has a household of like-minded grumps to help him: each world's boss is one of his relations or hired hands, with its own smaller reason for wanting that particular place shut up.

- **He is the first boss** (the Garden), and he is beaten, and he flies off frazzled.
- **He is in every world after that**, for two seconds, in beat 5: through the bus's back window, or on the horizon of the map, watching through a telescope, **his hair one stage more ruined and his temper one stage worse** (six stages: a stray curl; a frizz; a singed quiff; a bird's nest; a bald patch with one hair; a paper bag). A returning player reads the whole campaign in his hairdo.
- **He comes back in person at every fifth place** (the 5th, 10th, 15th, 20th) in a bigger machine each time (a hairdryer on wheels; a hairdryer airship; a hairdryer with legs; a hairdryer the size of the screen with him as a dot in the window), and the bosses between are his lieutenants.
- **The last world is his castle of towels**, and the Grand Finale is all 25 bandleaders and every singer against him.
- **The ending is kind.** Soaked through at last, his hair flat to his head, he opens his mouth to scream and what comes out is a rather lovely tenor note. He stops. He tries another. The band picks up his key. He joins it. (The headache was the hairdo.) He is on the bus in the last picture, driving.

This is the Dry Spell the game already has, given a face that changes, a motive a four-year-old can read (he puts his fingers in his ears) and an end.

#### 4.6.4 The first eight worlds

Journey order: Garden, Kitchen, Workshop, Toy Shop, Funfair, Haunted House, Under the Sea, Disco. Archetypes are 4.4.8's; music is each place's existing score (`docs/BANDS.md`).

| # | Place and its caged friend | The boss, and what it wants | Why it cages the friend (shown in beat 2) | Its minions | How it fights (three phases, in a line each) | Its comic defeat | The music's part |
|---|---|---|---|---|---|---|---|
| 1 | **Garden.** Frogzilla Fern | **Sir Blowdry** (Blower). Peace and quiet for his nap | He is asleep in a deckchair in the first frame; the frog's solo wakes him; he stuffs his fingers in his ears, then cages the frog and blows the garden dry | Plug Imps, Dust Bunnies, Hairdryer Hornets | Gusts with hornets riding them; bends your bolts as he inhales; overheats and spins (4.4.9) | Short-circuits, hair on end, deflates round the screen | Chamber orchestra in G. His motif: the double bass, tonic to tritone. The Big Note blows his nightcap off |
| 2 | **Kitchen.** Chester Chops | **The Great Bloomers**, flown by **Captain Peg the magpie** (Floater). Shiny things | The magpie sees Chester's gleaming saxophone, swoops, and cages him *with* it, pegging the cage to the bloomers' waistband | Sock Puppets, Magpie Bandits, Clothes-peg crabs (the Penny Pincher's cousins) | Socks thrown in pairs; the bloomers suck things in and sneeze them out; the magpie comes down to rob you himself (4.4.9) | Four laps of deflating, landing pegged neatly on the line; the magpie twinkles, wearing a sock | Jazz combo in C, swung. The walking bass walks faster each phase. Each bar off the cage is a note of the head |
| 3 | **Workshop.** Buzzsaw Barney | **Baron von Vac** (Spitter): a tall, thin, old upright vacuum cleaner with a monocle and a bag like a paunch. Tidiness | Barney's band makes sawdust. The Baron cannot bear it: he hoovers up the sawdust, the notes off the page, and then Barney, whole, into the bag; the cage is the bag's wire frame | Dust Bunnies (escaping from him, to his fury), Robot Vacuums (the painted `robot_vacuum`), Moaning Mops | Phase 1: he sucks (targets and bolts curve to his nozzle), then **coughs it all back** as a cloud of fluff-balls. Weak point: the bulging bag, while he coughs. Phase 2: he rolls about on his flex; shoot the plug from the wall and he stops dead, wide open. Phase 3: he switches to "blow": the bag inflates like a balloon and he rises off the floor; shoot the bag's patches | The bag bursts: a snowstorm of fluff, every sock in the world, and Barney. The Baron, a thin stick with a nozzle, sneezes himself backwards out of the door | Garage rock in A minor. His sucking drags the band's pitch down (the engine's wobble); every hit on the bag snaps it back up |
| 4 | **Toy Shop.** Teddy Thunder | **Major Tantrum** (Burrower): a jack-in-the-box in a general's hat. Attention | He was the favourite toy. Then the shop got a band. He pops up mid-song, nobody looks, his face goes scarlet, and he shuts Teddy in a toy box and sits on the lid | Chatter Teeth, Wind-up Mice (the painted `windup_mouse`), tin soldiers in convoys, Jelly | Phase 1: five boxes on the stage; he pops from one (the lid rattles first: the tell). Whack-a-general. Phase 2: decoy heads on springs pop from the others, blowing raspberries. Phase 3: he launches himself across the screen on his spring, bouncing off the edges; shoot the spring's coil as it compresses on landing | His spring goes *sproing* and stretches to the ceiling; he dangles, hat over his eyes; Teddy winds him back into his box, and he peeks out to watch the band, tapping the lid in time | Music-box and toy band. The tell is the first three notes of "pop goes..."-style rising figure in the place's key, and he pops on the fourth |
| 5 | **Funfair.** Mayhem Max | **Madame Fluff** (Floater): an enormous pink candyfloss cloud with a beehive hairdo, on a stick. Staying dry: **water melts her** | Max's band has a splash ride. One drop lands on her; a hole appears; she shrieks, cages Max, and has Sir Blowdry's fans dry the whole fair. (**The second time Sir Blowdry visits in person: the fifth place.** He hovers behind her in his hairdryer-on-wheels; the fight is hers until phase 3) | Candyfloss puffs (the painted `candyfloss`), balloons, dodgems that ram the singers (`dodgem`), toffee-apple yo-yos | **Every hit dissolves a piece of her.** Phase 1: she is the size of a third of the screen; she throws sticky gobs that gum up singers. Phase 2: half the size and twice as fast, she rides the carousel round the edge. Phase 3: tiny, furious, she climbs into Sir Blowdry's machine and the two of them fight together: his gusts, her gobs | She is left as one small pink puff with a hairdo, who tastes herself, finds she is delicious, and floats off quite cheered up. Sir Blowdry's machine backfires and blows his own hair off (stage three of the hair) | Brass band in F, oom-pah. She shrinks, so her voice rises: her shriek climbs an octave a phase |
| 6 | **Haunted House.** Vamp Bertie | **The Haunted Wardrobe** (Spitter). To be left in peace | Bertie's organ makes its coat hangers rattle. It creaks open, a sleeve reaches out, and Bertie is pulled inside; the cage is glimpsed on its top shelf whenever the doors open | Moths, the Tea-Cosy Ghost, shoes that walk, the painted `bat` and `cobweb` | Hangers that boomerang; it hops about in the dark; the heap of coats that lunges and is undressed a garment a hit (4.4.9) | Two mice, one on the other's shoulders; the wardrobe tiptoes out and comes back for its sock | Harmonic-minor band, off-beats only while the doors are shut. Twelve garments are twelve notes down the scale |
| 7 | **Under the Sea.** Inkster Olive | **Admiral Sponge** (Floater, with a twist): a huge yellow sea-sponge in an admiral's hat. A dry sea-bed to sunbathe on | He pulls the plug. The sea level visibly drops down the screen in beat 2, leaving Olive in a puddle, and he pops a diving bell over her as a cage | Pufferfish, hermit crabs, jellyfish (all painted), small sponges that soak up your blots | **He absorbs water: every hit makes him bigger.** That is the fight: he *wants* you to stop. Phase 1: he swells from a third of the screen toward half; he squeezes himself to squirt jets back. Phase 2: so heavy he sinks to the floor and rolls after the singers. Phase 3: he fills two thirds of the screen, wobbling, hat tiny on top, begging; every hit a deeper slosh | **The Jackpot of the game:** he is wrung out by his own weight, the whole sea pours back out of him and refills the screen from the bottom, and he is left palm-sized, floating happily on the surface in sunglasses. The plug goes back in with a *pop* | Under-the-sea band with the engine's tape wobble. The sea level is the mix's low-pass: as it refills, the band's sound opens |
| 8 | **Disco.** Fierce Flora | **DJ Dry-Bot** (Beat machine). Only his own music | Flora is mid-spin under the mirror ball. A needle scratch: he swaps her record for a click track, drops his record box over her, and the dance floor's lights go out square by square | Records that frisbee, speaker-bots, the painted `robot` | Speakers that open on the backbeat; the equaliser's tallest bar and the five-target riff; the mirror ball's beams (4.4.9) | His needle skips; springs; a stack of speakers still nodding. Flora takes the decks | Four-on-the-floor in D minor. The fight is the song being put back over the click, an instrument a hit |

#### 4.6.5 The other seventeen: one row each

The scheme: **a boss wants one thing that this place's music spoils**, cages the bandleader because of it, and is undone in a way that gives it the thing it wanted after all, or something better. That last clause is what keeps every defeat kind.

| Place (friend) | Boss | Archetype | Wants | Cages because | Undone by |
|---|---|---|---|---|---|
| Pirate Ship (Captain Squawk) | The Crab King | Scuttler | The treasure | Squawk knows where it is | Flipped on his back; hands the key to the parrot by mistake (4.4.9) |
| Jungle (Tropic Tilly) | The Sloth Sultan, on a vine hammock | Floater | To sleep till Thursday | The drums | Rocked so hard by hits he falls asleep mid-fight, smiling |
| Castle (Sir Spikealot), **the 10th place: Sir Blowdry again**, in a hairdryer airship | Sir Blowdry and the Dry Knight (a suit of armour full of towels) | Blower | The castle's echo is unbearable | The fanfares | The armour rusts solid in a bow; hair stage four |
| Beach (Clawsome Cleo) | Lord Parasol, a vast striped beach umbrella | Scuttler (shield) | Shade, and no splashing | The steel band splashes | Turned inside out by a gust of the Big Note; becomes a boat and likes it |
| Wild West (Dusty Ada) | The Tumbleweed Kid | Burrower | To be the only thing rolling through town | The honky-tonk draws a crowd | Unravelled to one twig with a hat, who joins the line dance |
| Dinosaur Valley (Rex Rumble) | Professor Fossil, a skeleton who prefers things extinct | Spitter | Silence, as in a museum | The roaring | Bones play as a xylophone; he finds he is an instrument |
| Space Station (Robo Rebel) | The Vacuum of Space, a black hole in a dressing gown | Spitter (sucks) | No sound, as physics intended | Sound in space offends it | Fed so many notes it burps a nebula and turns into a star |
| Football Stadium (King Leo Roar) | The Referee, a giant whistle | Beat machine | Rules | The crowd sings out of turn | Blows itself; plays kazoo in the band |
| Antarctica (Frostbite Pippa) | The Big Chill, a snowman with a scarf of icicles | Blower | Everything frozen still | Dancing melts him | Melts to a puddle with a carrot, and is re-rolled by the penguins, smaller and dancing |
| Desert (Sandstorm Cora), **15th: Sir Blowdry**, hairdryer with legs | Sir Blowdry and the Sand Witch | Blower | A place already dry: his favourite | Cora's rain dance | The first rain in a hundred years; his machine sprouts flowers; hair stage five |
| Speedboat (Slick Sully) | Commodore Wake, a furious swan | Scuttler | A flat calm lake | The boat band makes waves | Surfs her own wake by accident and whoops |
| Office (Ozzy Hoot) | The Photocopier | Spitter | Order; it copies minions of itself | Humming in the office | Jams on a sheet of music and prints the score for everyone |
| Cricket Pitch (Clive Chirp) | The Heavy Roller | Burrower | A perfectly flat, perfectly quiet pitch | The brass at tea | Rolls itself into a hole and becomes the band's bass drum |
| Bowling Alley (Bruiser Bruno) | The Pinsetter, a machine with ten grinning pins | Beat machine | A strike every time | The band puts players off | Scores a strike on itself |
| In the Car (Shaggy Sadie) | Sat Nag, a sat-nav on a suction cup | Beat machine | To be the only voice in the car | The sing-along | Recalculating... recalculating... joins in on the chorus |
| On the Train (Bandit Basil) | The Quiet Coach, a carriage with a "shh" face | Spitter | Quiet, obviously | Basil's banjo | Its own snoring is the loudest thing on the train |
| Mountains (Gruff Gus), **the last: Sir Blowdry's castle of towels** | Sir Blowdry himself | All six, a phase each | Dry, grey and quiet, for ever | It is where the echo is best | 4.6.3: he sings |

Each needs one boss picture in two states (4.5.11), a row of about twelve numbers on its archetype, a motive staged in beat 2 with existing tweens, and a minion deck drawn from its world's painted visitors and the regulars.

#### 4.6.6 Escalation for a returning player

- **The same grammar, tightened.** From the second world beats 1 and 2 take 2.5 s. The player knows the form; the fun is what *this* villain does with it.
- **The boss gets ahead of you.** In the Garden the cage has four bars and the boss sits still. By the fourth world it comes down during the scrap to gag singers; by the eighth it steals a soaked singer back (a bar *re-attaches*: the one thing in the game that can be un-won, and only ever one bar at a time).
- **Minions graduate.** A world's boss leaves behind its minions as regulars in the next worlds' decks, so the gallery fills with an expanding household: you are always fighting old acquaintances and one stranger.
- **The friends pile up.** Every freed bandleader rides the bus and stands at the front of the stage in the next world (the built row), cheering and flinching. From the fifth world on, the Big Note is theirs too: each rescued bandleader adds a ring to it.
- **Sir Blowdry's hair.** One look a world; in person every fifth.
- **The bus's back window** is the cliffhanger: the last thing seen of every world is the next villain's shadow falling on the next friend.

#### 4.6.7 The wordless staging devices

| Device | What it says | How it is made |
|---|---|---|
| **The shadow first** | "Something is coming, and it is big" | A dark ellipse sliding across the stage half a second before the boss; the music's pitch sags a semitone (the engine's wobble) |
| **Silhouette, then light** | "This is the villain" | The boss's picture tinted to Ink for 400 ms, then a spotlight |
| **The clang and three clacks** | "Locked in. Three locks" | The cage drop; the padlocks snapping shut one at a time, each lower than the last: the same three sounds, rising, will open them |
| **Colour drains, colour returns** | "It took the life out; I am putting it back" | The wash layer, drawn once from the boss's position outward |
| **Music drains, music returns** | The same, for the ear | Seats dropping out one at a time in beat 2; each returning with its singer |
| **Sad face, happy face** | "My friend" | The two bandleader pictures every world already has |
| **The boss's temper** | "I am getting to it" | Lean, shake, red tint, steam: four tweens on one picture |
| **The cage on the HUD, with bars and padlocks** | "This far to go" | 4.6.1 |
| **The cage's shadow on the stage** | "It is still up there" | A faint barred shadow that swings across the stage floor on a slow pendulum all through the scrap, and stops dead when the boss comes down |
| **Pointing** | "You. Them" | The boss points at the player before sending minions; the bandleader points at the boss from inside the cage; rescued friends at the front point at whatever the player should look at. Nobody ever needs an arrow |
| **Fingers in ears** | "He hates the noise" | Sir Blowdry's one gesture, in every appearance |
| **The comet** | "That did this" | Every bar and padlock is broken by a light that visibly travels from its cause (a singer, the band) to the cage |

**Zany but kind, here too.** Nobody is in danger in the cage: the bandleader is cross and bored, not frightened (it taps its foot; by half way it is conducting through the bars). Every villain wants something small and human, loses in a way that is funny rather than humiliating, and leaves better off. The cage is never dark, never small, and never shut on a child's-eye view.

### 4.7 The Drama Rig

The owner: "a core visual mechanism around the creature getting caged and the moment of drama, then swap in and out different creatures, bosses and cages."

The story of 4.6 is one small film played 25 times with different actors. So it is built once, as a rig with slots, and a world is **a row of data and three to six pictures**.

#### 4.7.1 The slots

| Slot | States or parts | Pictures | Where they come from |
|---|---|---|---|
| **Creature** (the bandleader) | `happy` (dancing), `scared` (frozen, eyes wide), `caged` (sad, behind bars), `free` (leaping, arms up) | 2 painted today for all 25 (`<id>.webp`, `<id>_sad.webp`); **`scared` and `free` are tweens of those two** (scared: the happy picture squashed 8%, shaking 3 px at 20 Hz, with two drawn sweat drops; free: the happy picture at 1.2, rotated in a leap arc, with baked rays behind). A painted third state is optional and comes last | On disk |
| **Boss** | `silhouette`, `intro`, `attack`, `hurt`, `beaten` | 2 painted (`_0` fighting, `_1` staggered, 4.5.11). `silhouette` is `_0` tinted Ink; `intro` is `_0` scaled from 1.3 with a spotlight; `attack` is `_0` leaning 10 degrees with a squash; `hurt` is `_0` flashed white and knocked back 20 px; `beaten` is `_1` | The boss sheets |
| **Cage** | A **type** (below); `open` (lifted, door up), `shut` (bars and N padlocks), `rattle`, `shatter` | 3 painted layers a type: `back`, `front` (bars), `lid`; plus one generic padlock and one generic sheet of shatter pieces | `cage_back` and `cage_front` with three padlocks exist for the birdcage; three more types to paint |
| **Backdrop treatment** | `colour`, `drain` (to pencil, radiating from a point), `dark` (a multiply layer at 0 to 60%), `spotlight` (a cone on a point), `lightning` (two white frames, 60 ms apart), `vignette`, `flood` (colour back) | 0 painted: the wash layer, and four **baked** gradients (a radial vignette, a cone, a soft disc, a horizontal band) | Code |
| **Music treatment** | `sag` (pitch down a semitone, then back), `dropSeats` (seats leave in order), `close` (the low-pass to 400 Hz), `suck` (the notes fly visibly into the sucker), `hum`, `returnSeat`, `open`, `bigNote`, `resolve` (the closing chord) | 0 | `AudioOrchestra.setFullness`, `updateMix`, the score's `wobble`, `finish()` |
| **Music-sucker** | The thing the boss takes the music away in: a jar, a vacuum bag, a record box, a wardrobe drawer | 1 generic painted jar with a cork (tintable); a boss may name its own picture | New: one picture |
| **Camera** | `push` (zoom to 1.0 + z on a point), `shake` (px, ms), `lockZoom` (to the padlock), `pull` (back to 1), `nudge`, `slow` (time scale, ms), `stop` (hit-stop ms) | 0 | `cameraNudge.ts`, the scene camera, `VerbJuice` |
| **Effects** | `shadow` (the sweeping ellipse), `shock` (a ground ring), `dust` (puffs), `glint` (a bar-by-bar highlight), `notes` (drawn notes flying), `comet`, `rays`, `fireworks`, `confetti`, `coins` | 2 painted (a dust puff, a shockwave ring: both tintable); the rest baked or pooled | Mostly built (`climax/`, `impactPool`, `noteShapes.ts`) |

#### 4.7.2 The script format

A scene is a list of rows. Each row is a time, an action and its parameters. Times are ms from the scene's start; `dur` defaults per action. Rows with the same `t` run together. Any press from the scene's `skipFrom` on jumps to its `skipTo` label with every state set as if it had played.

```ts
// src/scenes/verbs/rig/rig.types.ts
export interface RigRow {
  readonly t: number;                 // ms from the scene's start
  readonly do: RigAction;             // 'creature' | 'boss' | 'cage' | 'backdrop' | 'music' | 'camera' | 'fx' | 'sucker' | 'label'
  readonly p: Readonly<Record<string, number | string | boolean>>;
}
export interface RigCast {            // a world's row
  readonly creature: string;          // bandleader id
  readonly boss: string;              // boss id (pictures <id>_0, <id>_1)
  readonly cage: CageType;            // 'birdcage' | 'crate' | 'bell' | 'box'
  readonly padlocks: 3;
  readonly bars: number;              // one a singer: 4 to 8
  readonly sucker: string;            // 'jar' or a picture key
  readonly tint: number;              // the boss's colour: dust, shockwave, vignette, sucker glow
  readonly enter: 'swoop' | 'rise' | 'roll' | 'drop' | 'open';   // how the boss arrives
  readonly drainFrom: 'boss' | 'top' | 'floor';
  readonly motif: readonly [number, number, number, number];     // four scale degrees
  readonly beaten: ReactionId;        // its signature exit, from 4.4.4
}
```

Three scripts are shared by every world (`caging.script.ts`, `freeing.script.ts`, `defeat.script.ts`); a world may override single rows by label. That is the whole of "a new world".

#### 4.7.3 The caging, as a shot list (4.0 s; any press from 1.5 s shoots, from 2.6 s skips to the end)

| t (ms) | Shot | Rows |
|---|---|---|
| 0 | **The party.** Full colour. The creature dances centre stage (`happy`, bobbing on the beat), two singers beside it. The whole tune | `backdrop colour` · `creature happy at centre` · `music full` |
| 900 | **On the horizon.** A small dark shape rises behind the far skyline, and one low note of the boss's motif sounds under the tune | `boss silhouette at horizon scale 0.2` · `music motif 1` |
| 1,300 | **The shadow.** A dark ellipse sweeps across the stage left to right in 500 ms. The band's pitch sags a semitone. A cool vignette closes to 30% | `fx shadow sweep` · `music sag` · `backdrop vignette 0.3 tint` |
| 1,500 | **It freezes.** The creature stops mid-step, looks up: `scared`. One beat of near-silence (the band drops to the hum for 300 ms). The camera pushes in 6% on the creature | `creature scared` · `music hush 300` · `camera push 0.06 on creature` |
| 1,900 | **The arrival.** The boss comes in by its `enter` (swoops from the top, rises from behind the stage, rolls in from a side, drops, or bursts out of a door), in silhouette for 300 ms, then **lightning** (two white frames) and it is lit, in its `intro` pose at 1.3 easing to 1.0. Its motif, whole, on the band's lowest instrument | `boss enter` · `backdrop lightning` · `boss intro` · `music motif 4` |
| 2,400 | **The slam.** The cage (`open`, lid up) drops from above the frame onto the creature in 140 ms. **70 ms of hit-stop** on landing. A ground **shockwave** ring rolls out 400 px; four **dust** puffs in the boss's tint; the camera shakes 6 px for 180 ms; the singers are bounced 20 px into the air. A clang (`WaterSound.impact('metal')`) | `cage drop` · `camera stop 70` · `fx shock` · `fx dust 4` · `camera shake 6 180` |
| 2,650 | **The locks.** The camera zooms 10% toward the cage door. The bars **glint** left to right (40 ms a bar). Padlocks snap shut, 120 ms apart: *clack, clack, clack*, each a tone lower. The creature inside: `caged` | `camera lockZoom 0.1` · `fx glint` · `cage lock 1/2/3` · `creature caged` |
| 3,050 | **The music is taken.** The boss holds up the sucker. Drawn notes peel off each singer in turn and **stream into it**, 150 ms apart, each singer slumping as its notes leave and its seat dropping out of the band. The sucker glows brighter with each. The low-pass closes | `sucker show` · `fx notes from singer N to sucker` · `music dropSeats` · `music close` |
| 3,350 | **The colour is taken.** Colour drains to pencil in a ring spreading from the boss (500 ms). The singers go to their sketch pictures as the ring passes them | `backdrop drain from boss 500` |
| 3,700 | **Up it goes.** The boss corks the sucker, hoists the cage to the top right corner on a chain and perches beside it, smug. The camera pulls back. The cage's barred shadow starts its slow swing across the stage | `boss perch` · `cage hoist` · `camera pull` · `fx cageShadow on` |
| 3,900 | **"Get them."** The boss points at the player. The first minions hop in. The hum, alone | `boss point` · `label play` |

Sound off, the same four seconds read as: a shadow, a freeze, a slam, a drain.

#### 4.7.4 The freeing, and the defeat

**Padlocks one and two** (each inside 1.5 s of play that does not stop): the band's one-bar tutti; a ring of sound rolls from the stage to the boss (`hurt`); a comet flies from the band to the padlock; 120 ms hit-stop; the padlock swells 3.4 times, cracks white, bursts in gold shards (the built `padlockBreak`); the cage rattles; the creature hops and a third of its colour returns; the boss reels across the screen and its temper goes up a stage.

**The third padlock: the freeing** (4.2 s; skippable from 2 s; the timings are the built climax's, `climaxTimeline`, kept):

| t (ms) | Shot |
|---|---|
| 0 | The last weak-point hit. **Slow motion at 0.25 for 400 ms.** White flash (80 ms). Every singer turns gold |
| 150 | The Big Note. A ring of sound, the largest yet, from the whole band. The comet rides it |
| 630 | The padlock: zoom 15% onto it, hit-stop 120 ms, crack, burst |
| 1,180 | **The cage explodes**, still at half speed for 300 ms: 24 pieces from the shatter sheet fly outward spinning; a shockwave; the camera shakes 8 px. The sucker's cork pops |
| 1,300 | **The music comes back out**: the drawn notes that went in at the caging stream back out of the sucker to their singers, in the reverse order, and each seat rejoins as its notes land. The low-pass opens |
| 1,400 | **The leap.** The creature (`free`) arcs from the corner to the centre of the stage in 600 ms, rays behind it, lands with a squash and a ring of dust, and dances |
| 1,500 | **Colour floods back** from where it landed (`backdrop flood`, 1,400 ms). Fireworks: six bursts in the place's palette. Gold rains (the built shower) |
| 2,000 | **The defeat** (below) plays over the party |
| 4,200 | The band and the creature bow. The bus horn |

**The defeat** is the boss's `beaten` picture and its signature exit from 4.4.4 (Deflate for the Bloomers, Undress for the Wardrobe, and so on), always in three beats that the script enforces: **a take** (it looks at the empty cage, then at the camera: 400 ms, a muted trumpet), **the fall** (its exit), and **the button** (one last small joke after it has gone: the hat that lands a beat late, the sock it comes back for). The button is what a child retells.

#### 4.7.5 What to paint for the rig

| Sheet | Layout | Contents | Generic? |
|---|---|---|---|
| **Cages** (one sheet a type; 4 types) | 3 x 1, wide | `back` (floor and rear bars), `front` (front bars, **painted in neutral steel so they tint**), `lid` (the top with a ring for the chain). Types: **birdcage** (exists; round, ornate), **crate** (slatted wood, nailed), **bell** (a glass diving bell or cloche: a dome with a brass rim), **box** (a toy box or trunk with a barred window) | Each type serves six or so worlds by tint: steel-blue, brass, rust, ice, candy pink, bone |
| **Padlock and shatter** | 3 x 2 | A big padlock shut; the same open; four shatter pieces (a bent bar, a curved bar, a corner, a chain link) | Fully generic; tinted to the cage |
| **Stage effects** | 3 x 2 | A dust puff; a ground shockwave ring seen at a low angle; a soft cloud of smoke; a splash crown; a starburst; a cork | Painted light grey, tinted to the boss |
| **The sucker** | 3 x 1 | A glass jar with a cork, empty; the same with a swirl of glowing notes inside; the same cracked open | Generic; the glow takes the boss's tint. A boss with its own (the Baron's bag) names it instead |
| **Bosses** | 2 x 2, two bosses a sheet | `_0` fighting, `_1` staggered (4.5.11). **A consistent layout**: facing the viewer, feet or base on the bottom third line, the head in the top third, so the rig's anchors (hat point, hand point, perch point) are the same shares of every boss's picture and need no per-boss numbers beyond three | One a world |
| **Creatures** | none new | The 50 bandleader pictures | On disk |
| **Not painted** | | Silhouettes (tint), shadows (a baked ellipse), spotlight cones, vignettes, rays, glints, the cage's bars for the HUD (baked strips), lightning | Code |

So the rig itself costs **about 8 sheets once** (three cage types, padlock and shatter, effects, the sucker, and two spares), and then one boss picture pair a world.

> **Cage sheet prompt (per type).** "Three separate parts of one {birdcage / wooden crate / glass diving bell / toy trunk} cage for a children's cartoon game, side by side in a row on a pure white background with clear space between them, all at the same scale and seen from the same slightly raised front view. Left: the back half only: the floor and the rear bars. Middle: the front half only: the front bars and the door, with three round empty lock plates across the door, nothing behind the bars. Right: the lid only, with a ring on top for a chain. Hand-painted watercolour with thick dark-ink outlines, in the style of the reference picture; the bars in plain mid-grey steel with soft shading so they can be coloured later. No creature inside, no shadows on the background, no text. Nothing pure white."

> **Effects sheet prompt.** "Six separate cartoon effect shapes for a children's game, in a grid of three columns and two rows on a pure white background, each centred in its cell. Hand-painted watercolour with soft dark outlines, all in **light grey with mid-grey shading only** (they will be coloured later), nothing pure white. Top row: a round puff of dust; a flat ring-shaped shockwave on the ground seen from a low angle; a soft billowing smoke cloud. Bottom row: a crown-shaped water splash; a pointed starburst; a wine-bottle cork."

#### 4.7.6 Making it look expensive, cheaply

| Trick | What it is | Cost |
|---|---|---|
| **Five layers with parallax** | Far backdrop, the stage, the cast, the cage and boss, the foreground row of rescued friends: on a camera push each moves by its own share (0.2, 0.6, 1, 1.1, 1.4), so a 6% zoom has depth | Five containers and one function |
| **Baked light** | Four gradient textures (radial, cone, disc, band) made once with `bakeGraphics`, drawn with multiply for dark and **additive** for glow. A spotlight is a cone, additive at 35%, over a multiply layer at 50% | Four textures |
| **Colour grading** | One full-screen rectangle on multiply, tweened between tints: neutral; cool blue-grey as the shadow falls; the boss's tint at the slam; warm gold at the freeing | One rectangle |
| **Rim light** | The boss and the creature each drawn twice: once behind, 4% larger, tinted white (or the boss's tint), additive at 40%. It reads as lighting | One extra image each |
| **Hit-stop and slow motion** | 70 to 120 ms freezes at the slam, the locks and each break; 0.25 speed for under 400 ms at the explosion | `VerbJuice` |
| **Shake with decay** | Offsets from a decaying sine, not noise: 6 px falling to nothing over 180 ms | `cameraNudge.ts` |
| **Anticipation frames** | Every big move is preceded by 80 to 120 ms of the opposite: the cage lifts 12 px before it drops; the boss leans back before it lunges; the creature crouches before it leaps | Rows in the script |
| **Smear** | A fast mover is stretched 1.6 along its path for the two frames of peak speed | A scale tween |
| **Sound is half of it** | The clang, the three clacks, the hush before the slam. The hush is the cheapest effect in the film and the strongest | Rows |
| **On `LOW_POWER`** | No additive layers, no full-screen flash, no shake, 8 shatter pieces, grading kept | A flag the rig reads |

Nothing sits on screen as a live `Graphics` object (the 7 December finding): every shape is baked.

#### 4.7.7 The rig test scene

`?rig=<boss>&creature=<id>&cage=<type>&scene=<caging|freeing|defeat|all>&speed=<0.25..2>&low=1` (test-link builds only). Any combination plays, including ones no world uses. On screen, small and out of the way: the current script time, the label of the row just fired, and three round buttons (replay, step one row, next scene). `window.__rigDebug` has `seek(ms)`, `rows()`, `cast()`, and `set(slot, value)`. A missing picture is replaced by a labelled grey stand-in so timing can be tuned before the art exists; a helper iterating on a sheet reloads and sees it in the film at once.

---

## 5. The build plan

### 5.1 Shape

Each verb ships first as a **stand-alone test scene** that owes nothing to `RestoreScene`, so they can be played head to head and a loss costs nothing. Carnival goes first and can start tonight without waiting for the shared kit (its recipe, 5.6A, says what it inlines); the kit follows and the others stand on it.

```
tonight            lane C1  ?verb=carnival: the shot, 12 old visitors, 8 paths, 8 reactions, the assist, three waves (no boss, stand-in singers)
                   lane ART-1  paint S1 (Wally, Dame Fenella) and R0 in Flow; npm run build && npm run budget first
day 1, morning     lane K   the kit (lifting what C1 inlined)          lane RIG-1  the Drama Rig's player and ?rig= scene, on stand-ins
day 1              lane C2  the cast (singers with states), director, prizes, all 14 reactions
                   lane C3  the boss rig and Sir Blowdry               lane S  Splash Slice
                   lane RIG-2  caging, freeing and defeat scripts      lane V  Ricochet (if there are hands)
day 1, evening     the lead plays each by hand at 1280x720 and 414x896, sound on; then the owner's phone
day 2              lane X  arms and events; lane R robots; ART-2 (the Great Bloomers, S2 to S4, cages and effects)
                   one build, the arms dealt at random -> playtests (where a hand hesitates), then one fit test (numbers)
```

Lane F (Top Up) is specified below and **is not built** (1A.4, section 3).

### 5.2 Rules for every lane

1. Work in a worktree made by hand (`git worktree add .claude/worktrees/<lane> -b <lane> main`), with `node_modules` linked from the main checkout.
2. No file over 300 lines; no `any`; every number in the lane's own `*.data.ts`; pure rules in `*Rules.ts` with unit tests; anything that sits on screen during play is baked (`src/utils/bake.ts`).
3. Only the scene calls Poki, through `startPlay` / `stopPlay` in `src/scenes/show/showState.ts`.
4. No words on screen. Digits are allowed.
5. Never edit a score, the orchestra's engine, `RestoreScene` or anything under `src/scenes/restore/`. Import from them freely.
6. Hand back with: what was built, what was seen on screen and at which sizes, what was not checked, every constant that was guessed.

### 5.3 Lane K: the kit (`src/scenes/verbs/kit/`)

| File | What it is |
|---|---|
| `verbRouting.ts` | `verbLink(search)`: the verb `?verb=<slice|volley|fill>` names, or null; only where test links work (`TEST_LINKS_ENABLED`, `pageSearch()`); `&place=<id>` picks the place, default the Garden. `BootScene` starts the named scene before any other routing |
| `VerbStage.ts` | What all three stand on: the place's backdrop, the pencil sketch over it (`WashLayer.create(scene, worldId)`, with `ColourBloom` as its fallback), `stamp(x, y, radius, stretch, angle)`, `coverage()` (share of grid cells in colour, from `WashGrid`), and the place's band started and humming (`showMusic`) |
| `tune.ts` | Pure. `tuneOf(score, verse)`: the lead seat's notes for verse 1 (`light`), 2 (`thinToBeats`) and 3 (full) as `{ step, midi, degree, phrase }[]`, through `compileBars` and `scaleDegree`; `beatTime(step, bpm, stepsPerBeat)`. Works for every score in `SCORES`, in 4/4, 3/4, 6/8 and 12/8 |
| `VerbVoice.ts` (`src/audio/verb/`) | Immediate notes: `note(midi, instrument, pan, gain, detuneCents?)` plays now through `sampleBank.play` on a `verb` bus of `audioBus` (so ads and mute silence it); `ladder(tonic, mode)` returns a `CoinLadder`-style climber with a 55 ms gap; never more than 12 voices |
| `VerbJuice.ts` | `hitStop(ms)` (a flag the scene's update reads, as `ShowClimax.frozen` does), `spray(x, y, angle, count)` and `halves(...)` from `impactPoolFor(scene)`, `nudge(dx, dy)` over `cameraNudge.ts`, `haptic(ms)`, `comboRing(x, y, count)` |
| `verbFunnel.ts` (`src/systems/`) | The events of 5.8, through `PokiSDK.measure` in `poki.ts` |
| `VerbCast.ts` | The faded musicians of a place as simple discs with their painted instruments, `soak(seat, share)`, `bringBack(seat)` with `BACK_POP`, and the caged bandleader with three padlocks as a plain picture (no climax: a pop and a hop) |
| `assistRules.ts`, `Assist.ts` | 1A.2, pure and tested: the skill estimate `s` from the last 20 shots; `magnetPx(s, finger)`, `bullseyeShare(s)`, `friction(s)`, `chainBend(s)`, `hitScale(s, finger)`; `resolveShot(point, targets, s)` returning the target, the bent landing point, the quality, and whether it was unaided (for PERFECT) |
| `stateSwap.ts`, `stateFallback.ts` | 4.5.11: the three transitions between painted states; the code-only activated, soaked and flung looks for the 138 old visitors |
| `characterFor.ts` | Pure: the singer for each instrument, over `families.ts`; every instrument in every score resolves to one of the 18 |
| `VerbScene.ts` | A base class: loads the place's art through `artGate`, builds the stage and cast, handles pause, turn of the phone and shutdown, exposes `window.__verbDebug` (`state()`, `step(ms)`) in dev builds |

**Acceptance.** `?verb=slice` (an empty subclass) shows the Garden's sketch with the band humming and no console error at 1280x720 and 414x896; `stamp` leaves colour that survives a resize; `tests/unit/tune.test.ts` shows every score yields a non-empty verse 1, 2 and 3 whose notes are all in key and whose verse 1 is never denser than verse 3; `tests/unit/verbVoice.test.ts` shows the ladder climbs and respects its gap; `npm run lint && npm run test && npm run build && npm run budget` pass.

### 5.4 Lane S: Splash Slice (`src/scenes/verbs/slice/`)

| File | What it is |
|---|---|
| `slice.data.ts` | Every number of 4.1 |
| `sliceRules.ts` | Pure: `launchFor(note, view, gravity)` (position, velocity and launch time so the peak is on the beat at the pitch's height); `segmentHitsCircle`; `strokeState` (live, ended); `splatFor(strokeCount, streak, inTime)`; `versePassed` |
| `Bubble.ts`, `BubblePool.ts` | The pooled bubble: flight, wobble, the peak's ring, hang mode, burst and pop |
| `Whip.ts` | The ribbon and its live test, from pointer samples; mouse and touch |
| `SliceDirector.ts` | Schedules a verse's launches from `tuneOf` against the orchestra's clock (`beatPhase`, the score's tempo when no sound runs); the hang-until-burst opening; repeats and passes |
| `SliceFeel.ts` | 4.1.3 in one place: the calls into `VerbJuice`, `VerbStage.stamp`, `VerbVoice` |
| `SliceScene.ts` | The scene: three verses, chorus, the hand for the first bubble, stars |

**Acceptance.**
- Unit (`tests/unit/sliceRules.test.ts`): a launch's peak is within 1 px of its target height and 1 ms of its beat for every note of the Garden, the Pirate Ship (6/8) and the Space Station; a segment that jumps clean over a bubble in one frame still hits it; a stroke of four reports four; a verse of 16 with 9 burst fails and with 10 passes.
- On screen, driven by `__verbDebug`: a first launch's first bubble hangs until crossed; a bare mouse movement with no press bursts it; a slow pointer pops and a fast one cuts, and the two look different; a diagonal stroke through three leaves three stretched splats and a "3"; the paint is still there after the verse.
- A robot (`src/dev/sliceBot.ts`) that swipes through each bubble at its peak with 80 ms of jitter finishes the Garden with three stars; one that never moves finishes verse one (the hang) and no further.
- Frame work under 4 ms on the dev machine with seven bubbles in the air and a stroke in progress.

### 5.5 Lane V: Ricochet (`src/scenes/verbs/volley/`)

| File | What it is |
|---|---|
| `volley.data.ts` | Every number of 4.2 |
| `volleyRules.ts` | Pure: `reflect`, `flingFrom(spin)`, `sweepDroplet(pos, vel, dt, discs, walls)` (swept collision, at most three bounces), `clampAim`, `neverLevel`, `stuck`, `volleysFor(place)`, `starsFor(left)` |
| `Droplet.ts`, `DropletPool.ts` | The pooled droplet: squash on a bounce, life, burst |
| `AimLine.ts` | The dotted line and its first bounce (two legs), mouse and drag |
| `VolleyBoard.ts` | The place's wall as discs with thirst, on `VerbCast`; a musician back becomes a spinning bumper |
| `VolleyDirector.ts` | Fire, the cascade, the press-to-burst, the speed-up, the catch, the free volley, the last musician's slow motion |
| `VolleyFeel.ts` | 4.2.3 in one place |
| `VolleyScene.ts` | The scene: the row of volleys, padlocks at thirds, "Almost!", stars |

**Acceptance.**
- Unit (`tests/unit/volleyRules.test.ts`): reflection keeps speed at 820 to within 0.5; a droplet at 820 px/s and a 100 ms frame does not pass through a disc; after any bounce the vertical speed is at least 120; a droplet that alternates between two discs five times is flagged stuck; no droplet outlives 7 s in ten thousand random shots on every one of the 25 walls (a property test, seeded).
- The robot (`src/dev/volleyBot.ts`): random aims finish the Garden in a median of 6 to 9 volleys; aims at the nearest faded musician in 4 to 6; par for each of the 25 places is printed and `volleysFor` is set from it.
- On screen: a first volley on a first launch brings back the nearest musician; the run of notes climbs; a press mid-cascade bursts every droplet; the last musician's slow motion plays and ends on a hit and on a miss; the aim line is usable upright at 414x896 with a thumb-sized drag.

### 5.6 Lane F: Top Up (`src/scenes/verbs/fill/`) (specified; not built)

| File | What it is |
|---|---|
| `fill.data.ts` | Every number of 4.3 |
| `fillRules.ts` | Pure: `lineFor(degree)`, `levelAt(heldMs, rate)`, `gradeOf(level, line)` (perfect, good, sour, overflow), `centsOff(level, line)`, `pourMidi(level)` (the slide), `streakRate(streak)` |
| `Bottle.ts`, `bottleArt.ts` | The baked vessel, its water, line, bracket and meniscus |
| `PourSound.ts` (`src/audio/verb/`) | The noise and the sliding sine, on the `verb` bus; started and stopped by the hold |
| `FillDirector.ts` | Rows from `tuneOf`, the slide-in, the play-back with the player's tuning, the retry of sour bottles, the chorus pour |
| `FillScene.ts` | The scene |

**Acceptance.**
- Unit (`tests/unit/fillRules.test.ts`): a release exactly on the line is perfect at every degree; the perfect window is never under 60 ms at any place's rate; `centsOff` is 0 on the line and never beyond 150; an untouched hold overflows at `FILL_S`.
- On screen: hold and release with mouse, finger and Space all pour; an overflow soaks the musician and the first two bottles of a first launch are offered again; a row of four plays back in tempo with one sour note audibly sour (checked by reading the scheduled detune, since nobody can hear it here); the streak speeds the pour.
- The robot releases with 60 ms of jitter and finishes the Garden with three stars; with 250 ms, with one.

### 5.6A Lane C1: Carnival tonight (`src/scenes/verbs/carnival/`), the `?verb=carnival` recipe

One Sonnet helper, one night. No new art, no kit: where the kit is named below and does not exist yet, this lane writes the smallest version inside its own folder and lane K lifts it out tomorrow.

**What it reuses, by file.**

| Need | Already in the repository |
|---|---|
| The place in pencil, and colour that stays | `WashLayer.create(scene, 'garden')` and its stamps (`src/scenes/restore/wash/WashLayer.ts`) |
| The bolt and its splash | The equipped blaster's projectile renderer (`src/entities/waterParticle/projectiles/index.ts`), drawn once from the muzzle to the landing point over 70 ms; `splashVFX.ts`; the capped `impactPoolFor(scene)` for droplets, confetti and coins |
| The blaster in the hands | The barrel rig (`src/scenes/show/rig/`), its turn and `kick` |
| The crosshair | `FreeAimMarker.ts`'s baked ring |
| Targets | The painted visitors already loaded for the Garden (`tools/initial-art.json`: `bloomers`, `gnome`, `cat`, `rubber_duck`, `watering_can`, `golden_spinner`) and, fetched on demand with `visitorArtLoader.ts`: `pigeon`, `magpie`, `mole`, `bumblebee`, `balloons`, `hedgehog`; the Dry-lings in `sprites/drylings/` |
| The band and notes | `showMusic` to start the Garden's band humming; `sampleBank.play` at the audio clock's present time for hit notes, in key through `coinScale`; `audioOrchestra.accent('combo' / 'full' / 'cheer')`; `CoinSong` for coins |
| Gold and streak | `Groove.ts` for the x1 to x5; a plain counter |
| The first singers | **Stand-ins tonight**: the Garden's bandleader picture (`sprites/bandleaders/garden.webp`) and two painted instruments at 160 px on a turntable, with the code-only states of `stateFallback`. They are replaced by Wally and Dame Fenella the moment sheet S1 is cut |
| Routing | `BootScene`: beside `listenLink`, a `verbLink(search)` that starts `CarnivalScene` (test-link builds only) |
| Poki | `startPlay` on the first shot, `stopPlay` at the end of wave three (`show/showState.ts`) |

**Files.**

| File | What it is | Lines, about |
|---|---|---|
| `carnival.data.ts` | Every number of 4.4.2 to 4.4.6 and 1A.2 | 120 |
| `shotRules.ts` | Pure: hit circles, leading, quality, snap and long shots, the magnet and big bullseye by `s`, the skill estimate | 150 |
| `paths.ts` | Pure: `cross`, `bob`, `popUp`, `lob`, `zigzag`, `bounce`, `orbit`, `hoverDart` as functions of time returning position and velocity | 160 |
| `targets.data.ts` | The night's roster: 12 rows (id, family, path, size, hits, exit, gold) | 80 |
| `reactionRules.ts`, `Reactions.ts` | Eight of the fourteen: graze rock, knock-down, fling (with edge bounces and chains), twinkle, pop, deflate, flip, drop-the-loot; the jackpot for the bloomers | 120 + 220 |
| `Target.ts`, `TargetPool.ts` | A pooled target: picture, path, health, hit circle, the code-only states | 200 |
| `ShotControl.ts` | Press, hold-repeat, the shot gap, the first-launch dwell shot, the bolt, the blot | 180 |
| `waveRules.ts`, `Director.ts` | Pure and seeded: beats, the on-screen cap, something-new, breathing, caused-not-scheduled; tonight a fixed script for the first 60 s (4.4.13) and then the rules | 160 + 150 |
| `Thief.ts` | The trip to the counter, the visible theft, the escape | 100 |
| `Prize.ts` | The bottle; TRIPLE and BIG SPLASH only tonight | 110 |
| `StandInSinger.ts` | A dried-out stand-in that takes five hits, yelps its seat's next note each time, and then holds its seat at full in `updateMix` | 140 |
| `CarnivalHud.ts` | The gold counter, the bar to the next blaster, the streak digit | 120 |
| `CarnivalScene.ts` | Wires it; three waves; ends on the bloomers' second visit and a "to be continued" bus card | 250 |
| `src/dev/carnivalBot.ts` | Three robots: `toddler` (presses within 120 px of a random target every 700 ms), `child`, `sharp` | 120 |

**Acceptance.**

- Unit: `tests/unit/carnivalShot.test.ts` (at `s` = 0 a press 80 px outside a target hits it and a press 130 px outside does not; at `s` = 1 a press 30 px outside misses; the first shot of a first launch hits the nearest target from any point on screen; three unaided misses lower `s` by 0.2; a mover is tested 70 ms ahead); `carnivalPaths.test.ts` (every path stays inside the view or leaves it within its stated time; `lob` peaks where asked to within 1 px); `carnivalWaves.test.ts` (never more than 3 targets on screen in the first 20 s of a first launch across a thousand seeds; a new kind always arrives alone; no pattern repeats inside four beats; nothing is launched while more than two of the last beat remain); `carnivalReactions.test.ts` (a fling leaves the screen within three bounces; a chain of five reports 2, 3, 4, 5).
- The robots, a thousand seeded minutes each: `toddler` reaches 60 s with over 70% of presses rewarded with at least a solid reaction and gets the first blaster by 90 s; `sharp` has `s` above 0.8 by 45 s, the first blaster by 55 s, and at least one unaided PERFECT; none of the three can end a run.
- On screen at 1280x720 and 414x896, from a fresh save, sound off and then on: the first press anywhere flings three in a chain; a hovering mouse that never presses gets five dwell shots; the magpie visibly takes coins and gives them back when hit; the prize bottle changes the bolt; a stand-in singer takes five hits and then keeps playing; the bloomers deflate round the screen. Frame work under 4 ms on the dev machine with nine targets up.
- `npm run lint && npm run test && npm run build && npm run budget` pass; with no `?verb` the game is unchanged.

**Not tonight:** bosses, the story's caging, painted states, shields, fades, friends, the other six reactions, blasters beyond the first slam.

### 5.6B Lane C2: the cast, the director, the reactions (`carnival/cast/`, `carnival/`)

`Singer.ts` (the six states of 4.5.2 over three painted pictures and `stateSwap`), `singerRules.ts` (soak, tiers, showpiece, tickle, gag), `mouthFlap.ts` (open on the seat's own notes from `pollNotes`), `Turntable.ts`; the remaining six reactions and the per-creature signatures; shields, fade, formation, parachute, peek; friends; RICOCHET, PIERCE and FIRE HOSE prizes; the rubber band; the blaster slam and five projectile behaviours.

**Acceptance.** Unit: every instrument in every one of the 25 scores resolves to a singer; a singer at a third, two thirds and full soak reports the light, full and ornament tiers; a soaked singer's seat never falls below full; a gagged one reports silence until its gag is hit. On screen: Wally from pencil to showpiece in five hits with three visibly different pictures and no pop between them; his mouth opens on bass notes and on nothing else; a tickle works; all fourteen reactions playable from `window.__verbDebug.react(id, quality)`.

### 5.6C Lane C3: the boss rig (`carnival/boss/`)

`boss.types.ts`, `bosses.data.ts` (Sir Blowdry in full; the four others of 4.4.9 as rows), `BossRig.ts` (intro, tell, attack, open, stagger, outro; weak-point zones over one picture), `attacks/` (one file an attack kind: gust, lob, convoy, suck, ring, beam, roll), `spill.ts` (gold knocked out of Granny and shot back), `bossMercy.ts`, the Big Note.

**Acceptance.** Unit: a tell is never under 600 ms; every thrown thing is a target; being hit spills a tenth of the world's gold and never under 5 or over what is held; nothing in the rig can end a run; an unbroken phase widens at 40 s and 80 s; no boss lasts beyond 190 s against a robot that only holds the button at the screen's centre. On screen: Sir Blowdry's three phases from `?verb=carnival&boss=blowdry`; each padlock broken by the band's ring, not the last bolt; gold spilt and recovered.

### 5.6D Lanes RIG-1 and RIG-2: the Drama Rig (`src/scenes/verbs/rig/`)

| Lane | Files | Acceptance |
|---|---|---|
| **RIG-1: the player and the test scene** | `rig.types.ts`, `RigPlayer.ts` (runs rows by time, labels, skip, speed), `rigActions/` (one file a slot: `creature`, `boss`, `cage`, `backdrop`, `music`, `camera`, `fx`, `sucker`), `rigLight.ts` (the four baked gradients, grading, rim light), `rigLayers.ts` (five layers and their parallax), `RigTestScene.ts` and `rigLink` in `BootScene` | `?rig=blowdry&creature=garden&cage=birdcage` plays a ten-row dummy script on grey stand-ins; `seek`, `step` and `speed` work; a script with an unknown action fails a unit test, not the film; every action is idempotent under skip (a property test: playing to time T and skipping to T leave the same state); with `low=1` no additive layer exists |
| **RIG-2: the three scripts** | `caging.script.ts`, `freeing.script.ts`, `defeat.script.ts`, `rigCasts.data.ts` (the eight worlds of 4.6.4), cage types on the existing `cage_back` / `cage_front` until the new sheets are cut | The caging is 4.0 s to the label `play`, with a press from 1.5 s firing a real shot and from 2.6 s skipping; the freeing keeps the built climax's times (padlock at 630 ms, shatter at about 1,180); all eight casts play all three scenes with no missing-picture error (stand-ins allowed); a recording at 0.25 speed shows the anticipation frame before the cage drops |

### 5.6E Lane ART: the paintings (Claude, in the owner's Flow project; not a Sonnet lane)

Order: `npm run build && npm run budget` and write the number down; S1; R0A and R0B; the boss sheet with the Great Bloomers; one cage type and the effects sheet; S2 to S4; then the rest (4.5.11). Each sheet: generate, choose, download at 2K to `_art_inbox/`, add to the sheet json with its ids and `dilate: 3`, cut, look at every cell at 100% on a mid-grey and a dark background for white fringes and broken blobs, add to the on-demand lists, run the budget again. Put his Flow settings back afterwards. **The owner has seen none of it until he has; say so.**

### 5.7 Lane X: arms and routing

- `src/systems/experiments.data.ts`: an experiment `verb` with arms `carnival`, `slice`, `volley` (and `tour`, the Colour-In Tour as the control), dealt by the existing `assignArm`; `?arm=verb:slice` forces one where test links work.
- `src/verbFlag.ts`: `VERB_TEST = false`. Only when it is true does a launch go to the dealt arm's scene; with it false nothing in the shipped game changes. A returning player keeps their arm (it is seeded from the save's id).
- After a verb scene's place ends it goes on to the next place in the same verb (the journey order from `restoreState`), with the bus card between, so a session is as long as the player wants.

**Acceptance.** With the flag off, `npm run test` and a launch are unchanged. With it on, a thousand seeded saves deal within 3 points of a quarter to each arm (unit test); each arm's first event carries its name.

### 5.8 What is measured

Poki's Game Events table counts `start`, `complete` and `fail` per event name, so the names are few and fixed (`<arm>` is `carnival`, `slice`, `volley` or `tour`):

| Event | When |
|---|---|
| `verb/<arm>/start` | The scene's first frame |
| `first/<arm>/start`, `/complete` | The scene opens; the first input that does something (a shot that hits, a bubble burst, a volley fired) |
| `alive/<arm>-<15, 30, 60, 120, 180>/complete` | That many seconds of play (pauses and ads excluded) have passed |
| `place/<arm>-<1, 2, 3, later>/start`, `/complete` | A place opens; its bandleader is freed |
| `padlock/<arm>-<1, 2, 3>/complete` | First place only |
| `skill/<arm>/complete` | The first chain of three or unaided PERFECT; the first stroke of three or more; the first press-to-burst |
| `fail/<arm>/fail` | Gold spilt by a boss or lost to a thief; a verse that came round again; an "Almost!" |
| `singer/<arm>-<1, 2, 3, later>/complete`, `boss/<arm>-<1, 2, 3>/start`, `/complete`, `prize/<arm>/complete` | Carnival: a singer soaked; a boss met and beaten (first three worlds); the first prize bottle shot |

The `alive` events are the comparison: for each arm, the share of `verb/<arm>/start` that reached 60, 120 and 180 seconds. With 500 plays over four arms each has about 125, which separates 5% from 15% at three minutes and will not separate 10% from 13%. A second fit test on the best two settles a close call.

**Playtests before numbers.** Ten recordings an arm, read only for where a hand hesitates (the owner's rule): does anyone watch the caging and understand it (do they shoot at the boss on its perch: a good sign); does a bare mouse find the whip; does a thumb find the aim line; do they keep shooting a soaked singer for the fun of it.

### 5.9 The lead's checklist before any upload

1. Play each verb by hand, sound on, at 1280x720 and 414x896, from a fresh save, and write down the second at which it first felt good. If that number is over three for any of them, it does not go up.
2. The owner's phone, each verb, one place.
3. `npm run lint && npm run test && npm run build && npm run budget`; the three scenes add no art to the initial download.
4. Poki's Inspector on the zip: start and stop alternate through a place and a bus in each arm.
5. The loop guard's console line and the test links are as they are today; `VERB_TEST` is true only in the build made for this test.

---

## 6. The recommendation, and the odds

### 6.1 Build Carnival first, tonight

The table of section 3 ties Carnival with Splash Slice. Four things break the tie.

1. **It has a second minute.** The second minute has been the worst minute in eight fit tests of nine. Slice offers the tune again, denser. Carnival offers a creature the player has never seen every twelve seconds, a singer to drench awake every twenty, a stronger blaster at twelve seconds and at sixty, a giant at forty, and a villain sitting in the corner the whole time getting crosser.
2. **It is the spine, most fully.** One invisible assist makes a four-year-old a sharpshooter and still has a word it only says to a twelve-year-old who earned it. No other design has room for both.
3. **It has somebody in it.** A walrus who honks when you water him, a great-aunt with a harp for hair, a pigeon mime, a villain with a headache. Every earlier build asked players to care about discs. `FINAL_STRATEGY.md` 1.10 said so; the owner has now said so more plainly.
4. **It spends what is already paid for**: 138 painted visitors, 50 bandleader pictures, 80 blasters with their own projectiles, 25 scores, the cage, the climax, the wash, the bus. The first night needs no new art at all.

It is also the owner's own instinct, and this paper would have been wrong to rank it first for that reason and is not wrong to say that his instincts about what is fun (the blasters, on 5 December; "you're slamming them with everything", on 21 December) have been the most reliable instrument this project has had.

### 6.2 Build Splash Slice beside it

Because it is the only design in which a mouse that never presses is playing from the first movement, and a sixth of desktop players never press. Because it is a day's work with no risk in it but feel. And because it and Carnival share one shadow, and only a head-to-head arm in the same fit test will say whether the shadow falls on flying targets as such or on how this game has presented them. If Slice wins on reach and Carnival on depth, the answer is Carnival with the whip as its first blaster's behaviour for a mouse that has not yet clicked.

### 6.3 Ricochet third; Top Up not at all

Ricochet has the best structure for minute four and the slowest first second; with big singer-pegs it is a better game than it was this morning (4.5.9). It is the fallback if both flying-target designs fail for the same reason. Top Up is out (1A.4).

### 6.4 The honest odds

| Outcome | Carnival | Slice | Ricochet | At least one |
|---|---|---|---|---|
| The owner, on his phone, finds it clearly more fun than the hose inside ten seconds | 8 in 10 | 8 in 10 | 6 in 10 | 9 in 10 |
| Beats the best average on record (1m35s) at a fit test | 9 in 20 | 4 in 10 | 4 in 10 | a little over 1 in 2 |
| Reaches a two-minute average | 3 in 10 | 1 in 4 | 1 in 4 | 1 in 3 |
| Passes both of Poki's bars at its first fit test | 1 in 9 | 1 in 12 | 1 in 10 | 1 in 7 |
| Passes within two tuning rounds | 1 in 5 | 1 in 7 | 1 in 6 | 1 in 4 |

**Why no higher.**

- Every earlier paper in this repository gave odds that proved too generous, including the one written yesterday. These are written with that in mind and are still judgement.
- **The gig game is real evidence against Carnival**, and the thrown musicians of 18 December against Carnival and Slice both. The eight differences of 4.4.1 are an argument, not a result. The gig game had visitors, thieves, a press that blasted and a bubble to chase, and averaged 1m30s. What it did not have was a shot, a reaction worth earning, a character, an enemy or a second minute; this paper bets that those were the reasons. It may be that pointing and pressing at things on a web page is simply a one-minute pleasure for this audience whatever is dressed round it.
- **Carnival is the largest of the designs.** A night gives the shot and three waves. The singers, the bosses, the story and the paintings are three to four more days, and a fit test of the first night's build would be testing a third of the idea. The first thing to learn from players is only whether the first sixty seconds of 4.4.13 hold better than the hose; that can be read from one playtest batch.
- A one-minute half-life that has survived five structures may belong to the audience and the tile (who clicks on a granny with a water blaster, and what they hoped to find) more than to anything inside the game. A gallery at least makes the game match the tile. The category (Skill and Arcade, with Shooting left out on purpose) should be looked at again if Carnival wins; that is the owner's to decide.
- "Crazy things from the first frame" and "you're slamming them with everything" are one careless director apart. The cap of three targets in the first twenty seconds and the rule that a new creature arrives alone are the two numbers that must not be loosened to make a recording look busier.
- None of this has been in a hand. A verb is the one part of a game that cannot be judged on paper.

**What would raise them.** The owner and a child playing tonight's Carnival scene for five minutes before anything is uploaded, and saying whether they kept shooting the walrus after he was already singing. If they did, the cast is working, and the rest is worth painting.

### 6.5 If they all land on the plateau

Then the conclusion `FINAL_STRATEGY.md` held back from is the honest one: the fault is not the pace, the structure, the verb or the cast, and what remains is a different audience (Poki Kids) or a different product from the same orchestra and art. Three verbs tested head to head in one fit test would establish that in a few days, which is itself worth the days.

---

## 7. What was not done

- Nothing here was built, played, heard or shown to a player. No number has been felt. Every figure in sections 1A, 4 and 5 is a starting value.
- No web research was done for this paper; the accounts of other games in section 1 are from general knowledge of them, not from sources checked today.
- The scores in section 3 are one designer's judgement, re-scored twice during the day as the owner's directions arrived (the Power column; the cast). The order of the first three did not depend on either.
- **No picture was painted.** Flow was not opened. The prompts in 4.4.7, 4.5.8, 4.5.11 and 4.7.5 are untested; the per-picture sizes in the art budget are read from files of similar size on disk, and the 8 MB headroom is the figure of 5 December, not measured today.
- The singers' names were checked against the 25 bandleaders' (two clashes were renamed) and not against anything else.
- Whether `WashLayer`'s stamps accept a stretch and an angle, whether the sheet slicer takes an output size per sheet, and whether the barrel rig and `showMusic` can be started outside `ShowScene` and `RestoreScene` without changes were not checked in the code; each lane's first hour should settle its own.
- The gig game's failure is explained here from `CLAUDE.md`'s record, the fit-test figures and the code that remains (`TapBlast.ts`, `VisitorDirector.ts`); its recordings were not re-read for this paper.
- Poki's rule against clones, and how a reviewer would take a shooting gallery from a game filed under Skill, were considered only in principle. Poki was not touched.
- The seventeen later bosses of 4.6.5 are one line each. They are a scheme, not designs.
