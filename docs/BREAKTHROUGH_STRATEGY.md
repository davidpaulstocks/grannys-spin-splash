# Breakthrough strategy: everything except the verb

22 December 2026. Written beside `docs/CORE_VERB.md`, which settles what the hand does (Carnival: one press, one shot, ridiculous creatures). This document does not touch that. It is about every other reason a stranger on Poki stays or leaves: what they were promised before the game loaded, what question is in their head at second 8, what they do when they are bored, what they hear, what they could lose, what is left unfinished when the tab is about to close, and how one fit test can tell us which of these matter.

Nothing here has been built, played or measured. Likelihoods are judgement, stated with their reasons. Facts about Poki's SDK that I am recalling and have not re-read are marked _(verify)_.

---

## 0. The answer in one page

**The claim.** Ten fit tests share a one-minute half-life because all ten builds share four things that are not the verb:

1. **They answer faster than they ask.** A player stays while a question is open in their head. Our builds close every loop the moment it opens (a padlock at 2.2 s) or open none at all. The record says so directly: half of leavers go within 3 s of their own last score, 60% within 6 s of a prize, 39% between a win and the next unit. **People leave at closure.** We have been manufacturing closure.
2. **There is only one thing to do when bored: leave.** A bored child with a toy changes the game. A bored child with our game has one affordance, the back button. The fence painters in the 21a recordings were inventing a game; we paid them nothing.
3. **The promise and the product are different things.** Thumbnail, title, category and loading picture promise a laughing granny with a party of animals. The first frame has been a pencil garden, discs, a cage icon. And the title's first word, to a nine-year-old, is the name of a famous horror game.
4. **The game is the same game at second 70 as at second 7.** The hazard _rises_ in minute two because by then the player has a complete model of what will ever happen. Nothing on screen says otherwise.

**The bar, restated.** With any plausible first-minute loss, an average over three minutes needs the quarter of players who pass three minutes to average **about eight and a half** (section 1.2). So there are two different jobs: keep minute two from being the worst minute, and give the survivors something that is still paying out at minute six. Most of our work has been aimed at seconds 0 to 30, which is the part that already works best.

**The twelve levers, ranked** (section 12; the top five are the overnight build, section 13):

| #   | Lever                                                                        | In one line                                                                                                                                                                                                                               |
| --- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Long fuses** and the **loop ledger**                                       | A forbidden red button under glass, on screen from frame one, that can only be cracked once every 35 s and goes off just after the three-minute line. A unit test that fails the build if fewer than two questions are open at any second |
| 2   | **The Gong**                                                                 | A thing you can always shoot that makes _something else_ happen. Boredom gets a button that is not the back button, and we get a timestamp of every bored moment                                                                          |
| 3   | **The alley-oop cold open, match-cut to the thumbnail**                      | Frame one is the thumbnail, already moving, mid-heist; the game throws the pass and the player's first press is the dunk, on the villain himself, who escapes leaving his wig                                                             |
| 4   | **Idle is the show** and **tempo lock**                                      | Stop moving and the creatures come to _you_, peer at the crosshair, knock on the glass. The game's pace follows the player's own hand, so the calm player gets the calm game and the frantic one the frantic                              |
| 5   | **Soak-to-find**                                                             | Pay the fence painters. Every world hides five tiny critters that only water reveals; props at the edges (a ball, a hoop, a duck, a bell) are games the player invents                                                                    |
| 6   | **The thief crosses the seam**                                               | The prize you just won is stolen and carried into the next world. Nobody leaves at a win if the win has just been taken                                                                                                                   |
| 7   | **The tune is in the hits; the cadence is withheld; the drop is on a clock** | Each hit plays the next note of one hummable tune; every stop hangs on an unresolved chord; a visible build-and-drop every 40 s                                                                                                           |
| 8   | **The factorial fit test**                                                   | Three or four on/off factors in one 500-play test, each read on 250 against 250, with a per-arm survival staircase. Not optional: lane M                                                                                                  |
| 9   | **The Kazoo Compère and the gag clock**                                      | An announcer made only of sound who reacts to the player, and one recurring idiot on a schedule                                                                                                                                           |
| 10  | **A playable loader and a two-second boot**                                  | 9% leave on the loading bar. Let them squirt it; bank the squirts as the size of the first blast                                                                                                                                          |
| 11  | **A second player who just appears**                                         | A second finger is a second stream. On a keyboard, a second crosshair. Poki's two-player shelf is where children sit together, and together they stay                                                                                     |
| 12  | **Today's Carnival** and the **device hall of fame**                         | A date-seeded daily run the whole school gets the same; best scores kept per granny on a shared Chromebook                                                                                                                                |

**Build tonight, with Carnival:** lanes M (measurement), 1 (fuses and ledger), 2 (Gong), 3 (cold open), 4 (idle and tempo), 5 (soak-to-find). Six Sonnet lanes, no new paintings, every one a folder under `src/scenes/carnival/` with a pure, unit-tested rules file and a one-line hook into the scene.

**Honest odds** (section 14): that this bundle on Carnival beats 1m35s, about 60%; reaches two minutes, about 35%; passes both bars at its first fit test, about one in six; within three tuning rounds, about three in ten. The largest single unknown is not in the game: it is whether the half of players who go in the first minute were ever ours to keep (section 1.3). One question to Poki answers it.

---

## 1. Reframing: what ten failures share that is not the verb

### 1.1 People leave at closure

Three facts from `FINAL_STRATEGY.md` section 1, read together:

- In the Show, 39% of all players left _between winning the Garden and starting a second show_, a median 15 s after the win.
- In the gig game, a won gig ran straight into the next, and players left a median 9 s into the gig they had been walked into.
- In the Concert, half left within 3 s of their own last scoring action; 60% within 6 s of a padlock, rescue or new place.

Earlier documents read these as three different problems (a slow hand-over; a dull second gig; too many prizes). They are one. **A finished thing is permission to go.** A prize is a full stop. Our builds differed only in how many full stops they printed per minute, and the build that printed most (19m, 1.3 a second) scored worst.

The opposite of closure is an open question. Television knows this as the cold open and the cliffhanger, podcasts as "by the end of this episode you will know", slot machines as the third reel still turning, Wordle as the row not yet filled. Psychology calls the residue the Zeigarnik effect: an interrupted task is remembered and nags; a finished one is released.

So the working rule for everything below:

> **Never close a loop unless a newer one has been open for at least three seconds. At every second of the first four minutes the player can see at least two things that are not finished: one that will resolve within ten seconds, one that will not resolve for a minute or more.**

This is testable without a player (lever 1's ledger).

### 1.2 The bar is an eight-minute bar in disguise

Poki asks for an average over 3 minutes and 25% of plays at 3 minutes or more. Suppose a very good outcome for the short sessions: 35% gone in minute one (averaging 25 s), 25% in minute two (88 s), 15% in minute three (148 s), and the required 25% beyond. The first three groups contribute 53 s to the average. The last quarter must supply the other 127 s, which means **they must average 508 s: eight and a half minutes.**

Consequences:

- A game that is perfect for three minutes and then ends fails on the average.
- The players who decide the test are the ones already past minute three. They need renewals at minutes 3, 5 and 8, and a reason to believe at minute three that there is more.
- "Shrink to a sixty-second perfect toy" (radical option R1) can only pass if the toy is replayed eight times. That is a different product (section 11).

### 1.3 Are the first-minute leavers ours to keep?

Every test lost 47 to 52% in minute one whatever we built (until we made it worse). A flat number across five structures suggests part of it is not about the structure. Three candidates, none yet examined:

1. **Baseline bounce.** A fit-test player is shown a tile, clicks, looks, and may decide in ten seconds that this is not the kind of game they wanted. Every Poki game has this. We do not know the size of it for games that pass. **If passing games also lose 35 to 40% in minute one, then our gap is almost entirely conditional retention after it** (ours: 55 to 64% leaving in minute two; needed: under 40% and falling). Ask Poki (appendix A, question 1). The answer redirects the whole effort.
2. **Promise mismatch** (section 2). The wrong people click, or the right people click expecting something else.
3. **Silence.** On desktop, the browser holds all sound until a press. In the hose builds the water flowed without one, so a desktop player could spend their whole first minute in a silent game whose headline feature is an orchestra. We have never measured how many players had sound running (lane M measures it).

### 1.4 The page around the game is also playing

On desktop the game sits in a frame on a Poki page, with a column of other games' thumbnails beside it, several of them animated. On a phone, the browser's back gesture is under the thumb. **Whenever our frame is stiller than the tiles beside it, the eye leaves, and the hand follows.** Every results card, hand-over, map and bus we have shipped was a still frame next to a moving shop window. This is why "seam" exits are so cheap for the player: we stop, the neighbours do not.

Rule: **the centre of the screen never holds still for more than 1.5 s in the first four minutes, including between units.** A seam is a moving shot, never a card.

### 1.5 A model the player completes in forty seconds

The hazard rising in minute two is the signature of a solved game. By 40 to 60 s a player of any of our builds can predict everything that will ever happen: things appear, I point, they pay, bigger numbers. Carnival's roster helps (every creature leaves differently). But variety inside one frame of expectation is still one frame. What breaks a model is a **change of kind** on a schedule the player can sense but not predict: a different rule for eight seconds, a thing that was scenery turning out to be alive, the interface itself being stolen. Section 5.

---

## 2. Before play: the promise

What a Poki visitor has seen before our first frame: a square thumbnail among sixty; the title under it; on hover or on a phone, an animated five-second loop; then the game page with our title, Poki's own loading treatment, possibly an advertisement; then our loading screen; then us. By our first frame they hold a hypothesis about what this is. The first three seconds either confirm it (they lean in) or refute it (they scan the sidebar).

### D1. The match cut: the thumbnail is frame zero

**What.** The square thumbnail, the last frame of the animated thumbnail, the loading picture and the game's first playable frame are **the same shot**: same composition, same characters, same moment. The animated thumbnail is literally a capture of seconds 0 to 5 of a first launch. The loading picture is that frame frozen. When loading ends, the frozen frame starts moving, with no cut, no fade to a different scene, no menu.

The shot (for Carnival): Sir Blowdry, huge, mid-air, the caged frog under one arm, looking back over his shoulder straight at the viewer with a villain's grin; three Dust Bunnies tumbling out of his coat; bottom centre, Granny's two hands and a ridiculous blaster, a fat arc of water already in flight toward his wig. Full colour, sunset orange behind. The pencil-grey world arrives _after_ the player has seen colour, as the thing he does to it.

**Why it works.** It removes the gap between hypothesis and product. The player clicked on a picture of _that_, and _that_ is what is on screen, now with their hand in it. It also fixes hard truth 4 of the Poki research (our first frame was the most muted image in the game).

**Cost.** 0.5 Sonnet day to restage the opening frame from existing sprites and capture the loop; 0.5 day of Claude in Flow for the square painting, which only happens on the owner's word. Tonight's build uses existing art composed in code.

**Likelihood of moving the needle.** High for Poki's Web Fit Test (click-through and conversion to play are two of its three scores). Moderate for the Player Fit Test: it works on the first-minute bounce, which may be the half we can least move. Say a 3 to 6 point lift in the share reaching 30 s.

**Risks.** The thumbnail promises a villain chase; the game must deliver him again inside a minute (it does: lever 3 and the boss shadow).

**How we would know.** `open` factor in lane M: share reaching 15 s and 30 s, per arm. In recordings: does the pointer go to Blowdry in the first second?

### D2. The title

"Granny Spin Splash" has three problems. _Spin_ names a mechanic that left the game on 8 December. _Splash_ is fine. _Granny_, to the eight-to-twelve-year-olds who are a large part of Poki, is the name of a very well-known horror game about an old woman who hunts you through a house. A tile reading "Granny …" with an old lady on it may be collecting clicks from children who want to be chased, and losing clicks from parents who know the other one. I cannot measure this from here; it is an inference from what that audience plays.

Two honest ways out:

- **Lean in, as a joke.** "Granny's Got a Soaker" or "Super Soaker Granny": the thumbnail makes the gag unmistakable (pink dress, absurd blaster, grin). The mismatch becomes the hook: _that_ granny, with _this_?
- **Lead with the verb and the villain.** "Soak 'Em, Granny!" or "Splash Carnival". Two or three plain words, like Poki's own hits.

Owner's decision; he has renamed it once and may not wish to again. **Cost** 0.1 day. **Likelihood** unknown and possibly large for click-through; near zero for playtime among those who do click. **How we would know:** Poki offers thumbnail and title tests in soft release; ask (appendix A, question 4).

### D3. The category is a promise too

The game is filed under Skill, Arcade and Music. If fit-test players are drawn by category (unconfirmed; appendix A, question 2), every test so far was served to people looking for a skill game and given a no-fail toy. The owner kept Shooting and Gun out on purpose. With Carnival the game _is_ a shooting gallery, and a category that says so honestly would send players who want exactly that. Suggested set to put to him and to Poki: **Funny, Casual, Animal, Shooting** (and **2 Player** if lever 11 is built). The word on screen stays "blaster".

### D4. A playable loader (lever 10)

**What.** The loading screen is plain HTML (`index.html`, `src/systems/loadingScreen.ts`), up before any script. Add forty lines of script-free-as-possible DOM: a press anywhere on the loading picture squirts a CSS water blob from Granny's blaster at the press point, and the loading bar wobbles when hit. A small counter of drops collects in a bottle. When the game starts, the bottle is poured into the first shot: **the first blast is as big as the squirts you banked** (capped, and never smaller than the scripted one for a player who banked none).

**Why.** 8.6% of gameplays leave during loading. A loader you can poke is the oldest trick in web games, and banking the pokes is endowed progress: the player arrives already invested, and already knows the verb. It also teaches press-to-shoot to the sixth of desktop players who never press.

**Cost.** 0.5 day. **Likelihood.** Small but nearly certain: perhaps a point or two off loading loss, and a cleaner first second. **Risks.** Poki's own loader may cover ours for part of the wait _(verify in the Inspector)_; presses during load must not fire `gameplayStart`. **How we would know.** `game/loading` Left share before and after; `first/carnival` time bucket.

### D5. The two-second boot

Carnival's first ten seconds need: Phaser, one backdrop, six sprites, the kit. Everything else can stream behind play. Target: first interactive frame within 2 s of our script starting on a mid-range phone on 4G, under 1.5 MB before play. `leanBoot.ts` and the on-demand loaders exist; this is a budget and a list, not an invention. **Cost** 0.5 to 1 day. **Likelihood** moderate on phones, where 20% of early recordings never started play. **How we would know:** `tools/initial-art.json` shrinks; Game Events loading Left; median seconds to `gameplayStart` in recordings.

---

## 3. The first ten seconds as a film

`CORE_VERB.md` 4.4.13 scripts the hand's first sixty seconds. This section scripts the _head's_: what the player is wondering, second by second. They are the same sixty seconds seen from the other side, and the second table should be pinned next to the first.

### F1. The alley-oop cold open (lever 3)

In basketball an alley-oop is a pass thrown so that all the receiver has to do is finish it, spectacularly. Arcade attract modes show the game being played well; autopilot (which we tried) plays the game _for_ the player and took their agency. The alley-oop does neither: **the game sets up the most spectacular shot of the first minute and freezes it one press short.**

| t                                                                                              | On screen                                                                                                                                                                                                                                                                                       | In the player's head                                |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| 0.0                                                                                            | The match-cut frame (D1) comes alive. Blowdry is mid-flight across the screen with the caged frog; Granny's arc of water is already in the air (the game fired it) and is about to miss behind him                                                                                              | "It's started already"                              |
| 0.6                                                                                            | The arc misses. He blows a raspberry. Time slows to a fifth. He hangs there, wig streaming, a fat glowing ring on him. The crosshair, or on a phone a hand, pulses on the ring                                                                                                                  | "Get him"                                           |
| any press, or 350 ms of hover, or at 3.0 s a second auto-arc that _also_ stops short and waits | **The player's shot hits him.** 80 ms freeze. His wig flies off and lands on Granny's blaster as a trophy (it stays there all session). He spins, drops the three Dust Bunnies, shakes a fist, and flees off the top right _with the cage_. Colour drains from the garden behind him as he goes | "I hit the boss. He's got the frog. That's his wig" |
| 2 to 4                                                                                         | The bunnies land and start hopping: the first wave of CORE_VERB's table, unchanged from here                                                                                                                                                                                                    | "And now these"                                     |
| 8                                                                                              | His shadow crosses the garden. A dropped feather                                                                                                                                                                                                                                                | "He's still up there"                               |

What this buys in three seconds: a villain with a face, a grudge that is personal (he laughed at _me_), a goal that needs no words (the frog went that way), a trophy that proves the player is powerful, and an open loop that cannot close for two and a half minutes. The existing caging beat (`carnival/arc.data.ts`: swoop at 1.2 s, cage at 2.4 s) happens _to_ the player. This one happens _with_ them.

**Mechanism.** Agency inside the story's first beat; a guaranteed success that looks earned; the open loop of pursuit. **Cost.** 1 day (a script for the existing `DramaRig`, a slow-motion hold, the wig attach). **Likelihood.** Moderate to high on the 15 to 30 s share; it is also the piece most likely to make the owner's son laugh. **Risks.** A player who does not press sees slow motion for 3 s; the second auto-arc and the hover-fire cover that. The wig must not obscure the aim. **How we would know.** `open` factor; in recordings, time from first frame to first press should _fall_ (there is one obvious thing to press).

### F2. The hook question: one thing on screen that is plainly not explained

Street magicians open by putting an object on the table and not mentioning it. From frame one there is a **thing under a dust sheet** at the edge of the stage, breathing. It shifts when shots land near it. At 20 s a foot comes out and goes back. Shots at it make the sheet billow and show a silhouette for a third of a second, different each time (the silhouettes are jokes: a giraffe, a piano, Granny's bloomers). It is unveiled at about 45 s as the first singer (Wally the walrus, in CORE_VERB's table at 18 to 26 s; I would move his full reveal later and let the sheet tease him from 0).

**Mechanism.** A question the player must answer, cheap to ask, impossible to answer by leaving. **Cost.** 0.5 day (it is one row in lever 1's fuse table). **Likelihood.** Moderate. **Risks.** One more thing on a screen whose opening should hold few things: the sheet is scenery until shot. **How we would know.** Share of players who shoot the sheet before 20 s (`fuse/sheet/start`).

### F3. The guaranteed delight and the cliffhanger inside 45 s

The delight is CORE_VERB's bloomers at 40 s. The cliffhanger is what follows it, and it must arrive _before_ the bloomers' fanfare ends: as the last coins land (44 s), the red button's glass takes its first crack by itself with a loud _tink_, and glows (lever 1). The applause is interrupted. That is the pattern for every stop in the game: **interrupt the applause.**

### F4. The flash-forward

Television cold opens often show ten seconds from the end of the episode. At 12 s, when the first prize bottle is shot, the power it grants for eight seconds is not a modest triple: it is **the OMEGA SOAKER's full shot** (existing art and projectile, gun 79), the screen-filling thing a player would otherwise meet hours in. Then the bottle is empty and the starter is back in Granny's hands, and the OMEGA's silhouette goes up on the prize strip at the far end. `Granny Spin Splash retention levers.md` proposed lending the best blaster; nobody built it. In Carnival it is a parameter of the first bottle.

**Mechanism.** Loss aversion with nothing actually lost; the long goal made visceral, not pictured. **Cost.** 0.25 day. **Likelihood.** Moderate; it is the cheapest item here. **Risks.** The starter may feel weak afterwards. That is the point, and the triple at the second bottle softens it. **How we would know.** A `taste` factor if there is room; otherwise recordings.

---

## 4. Surprise and humour, engineered

Comedy is a craft with rules, and the rules are schedulable.

### H1. The gag clock and one recurring idiot (lever 9, part)

**The idiot.** One character, the same one all session, who is not a target and not a singer: a pigeon in a tiny bowler hat (the visitors' pigeon exists painted). He has one want (the sandwich on the bandstand) and an escalating series of plans to get it. He appears at the edge of frame at 25 s, and then about every 40 to 55 s (jittered, never during a boss phase), each time with a new plan: a ladder; a disguise (a moustache); a second pigeon on his shoulders in a coat; a catapult; a tunnel that comes up in the wrong place. The player can shoot him at any time and it always pays, and it always fails him in a new way. If the player ignores him he gets the sandwich, looks at the camera, and eats it with enormous satisfaction, which is also funny.

The structure is stand-up's: **rule of three** (two plans establish the pattern, the third breaks it), the **callback** (in world two he arrives already wearing the moustache from world one), and **escalation**. Twelve gags written as data; the director picks the next, never repeats within a session, and remembers across sessions (`gagsSeen` in the save), so a returning player gets new ones.

**Mechanism.** A reason to stay that is not progress: "what will he try next". It renews every 45 s by construction, which is the minute-two interval. Children's television runs on this (the recurring character with one want). **Cost.** 1.5 days for the director and six gags from existing sprites and baked props; the other six follow. **Likelihood.** Moderate to high _if it is funny_, and that is a craft question no test can answer in advance. **Risks.** Unfunny gags are clutter; the Concert's "surprises" were the most-left events in its funnel (19 to 32% left at them). The difference to hold on to: those surprises interrupted and demanded; the pigeon is in the corner and asks nothing. **How we would know.** Laughs in the kid panel (E6); `gag/<n>/start` Left share under 3%; share of players who shoot him.

### H2. The Kazoo Compère: an announcer made only of sound (lever 9, part)

The game cannot use words (Poki's audience is not all English-speaking; the owner cut text on 7 December). It can have a _voice_. A compère who speaks in pitched nonsense, somewhere between the teacher in Peanuts, Pingu and the animal villagers of Animal Crossing: a kazoo-and-muted-trombone voice synthesised from the instruments the engine already has (`syn_*`, `voxVoices`). He is never seen. He:

- gasps on a near miss, whoops on a chain, does a rising "oooOOOH" as a fuse gets ready;
- groans a sad-trombone "wah wah" when the pigeon gets the sandwich;
- counts in a boss in three pitched syllables;
- clears his throat when the player has been idle for six seconds, and, at ten, hums the tune pointedly;
- has a catchphrase: four notes, always the same, on every PERFECT. By minute two a child is doing it back.

Everything he says is in the band's key and lands on the beat (`AudioOrchestra.accent` already quantises), so he is part of the music.

**Mechanism.** A presence that _notices the player_. Being noticed is the most powerful thing children's television does (the presenter who looks down the lens and waits). It also makes sound worth turning on. **Cost.** 1 day (a phrase table, eight phrases, intonation by pitch contour). **Likelihood.** Moderate for those with sound; zero for those without, so every phrase is paired with a visual (the bandstand's megaphone flaps; speech-bubble _shapes_ with squiggles, never letters). **Risks.** Grating. One phrase per four seconds at most, and a hard rule that he never speaks over a showpiece. **How we would know.** The `audio/on` split in lane M: does the on-group's second minute beat the off-group's by more with the compère than without?

### H3. Everything is shootable

A rule, not a feature. **There is no pixel on screen that ignores water.** The coin counter rings like a till and spits a coin. The pause button squeaks and blushes. The stars on the HUD spin. The moon (in night worlds) can be knocked a few degrees and slowly returns; hit ten times, it falls off and a cow jumps over the hole. Granny's own hand, shot (it is at the bottom of the barrel view), flinches and she tuts. Sir Blowdry's wig on the blaster can be shot off and he swoops in to try to get it back.

**Mechanism.** It converts "is that part of the game?" into a standing invitation to test, which is play. It is what makes a physical toy a toy: every surface answers. **Cost.** 1 day for a generic `Reactive` wrapper and ten reactions. **Likelihood.** Moderate, mostly on the tail (it is depth for the curious). **Risks.** None structural; caps on particles. **How we would know.** `egg/<id>/start` counts; whether stayers past two minutes have found more of them than leavers.

### H4. The interface gets stolen

Once a session, at about 70 s (the middle of the worst minute), a Magpie Bandit steals not coins but **the crosshair**. The player's cursor is suddenly dangling from a beak across the screen. For a second and a half the shots go wherever the magpie flies, which is into a row of targets (the theft is itself a chain, so it reads as chaos in the player's favour). Then the magpie drops it, and it comes back **bigger**, for good. On a phone he steals the splash ring under the finger.

**Mechanism.** Fourth-wall breaks are the reliable big laugh of children's media ("The Monster at the End of This Book"; every cartoon where a character grabs the frame). It is a change of _kind_, placed exactly where the model has been completed. **Cost.** 0.5 day. **Likelihood.** Moderate, concentrated at the minute-two cliff. **Risks.** Loss of control is disliked if it lasts; 1.5 s, once, and it pays. **How we would know.** Left share at `gag/steal`; kid panel.

### H5. Moments made to be shown to someone

No share buttons (Poki forbids outgoing links). The share that matters to a seven-year-old is "MUM, LOOK". Design one **tableau** per world that holds for three full seconds and is absurd enough to call someone over: the class photo at the end of each world (every creature soaked this world, crammed into a frame, pulling the face of their soaked state; a flash; the pigeon photobombs). It is the one deliberate stillness in the game, and it is not a stop: it happens on the moving bus.

**Mechanism.** A second person at the screen roughly doubles the stakes of leaving. **Cost.** 0.75 day. **Likelihood.** Low on the fit test, real in homes. **How we would know.** We cannot, short of the kid panel.

---

## 5. The minute-two cliff

Why leaving accelerates after the first minute: novelty is spent, the model is complete (1.5), the first unit's promise has been paid, and nothing the player has made would be lost by going. Each of the following attacks one of those.

### M1. Long fuses (lever 1)

**The principle.** Put objects on screen, from the first frame, whose payoff is deliberately late and whose progress is rationed by time, not by skill. A fuse is always visibly part-way. A fuse is never the thing the player is doing; it is the thing they are waiting on while they do it.

**The Don't Button.** Bottom corner of the stage, from frame one: a big red button under a glass dome, with Sir Blowdry's crest on its plinth and a drawn prohibition sign beside it. No child in the history of the world has left such a button unpressed.

- A shot at the dome goes _tink_ and the dome wobbles. That is all, at first. (It is a fidget: the tink climbs a note each time within a burst.)
- At about 0:44 (interrupting the bloomers' applause) the dome **glows and hums**: it is "ready". The next shot cracks it: stage one of five. Blowdry, off-screen, yelps.
- It becomes ready again after 35 s (jittered 30 to 42): cracks at about 0:44, 1:20, 1:55, 2:30. Between, it is inert, with a faint ring refilling round its base so the player can see when.
- The fifth crack would land at about 3:05. **Carnival's first world ends at about 2:45.** So the player reaches the seam with the dome at four of five and the ring nearly full. The dome rides on the bus.
- At 3:05, in world two's opening: the glass goes, the player's next shot presses the button, and **his own machine backfires**: twelve seconds in which the whole screen floods to the top with water, everything floats (creatures, the pigeon, the HUD, Blowdry in a rubber ring), every shot is a depth charge that pays triple, and the band plays the tune underwater through the low-pass filter the engine already has (`fx.fullness`). Then the plug is pulled, it drains with a slurp, and a new fuse stands where the button was.
- The second fuse is longer (payoff near 5:40), the third near 9:00. Each is a different object (a giant corked bottle of fizz being shaken; an egg). They are aimed at the eight-minute tail of section 1.2.

**The curtains.** Above the bandstand, three small theatre curtains. Feet are visible under them. Something behind each one moves. They open at about 0:45 (the dust sheet of F2 is curtain one), 1:45 and 2:50, each revealing a singer or a toy. A shot at a closed curtain shows a silhouette that is a lie.

**The egg.** A large spotted egg in a nest at the side. It wobbles when shot. It does not hatch this session. It hatches **the next time the game is opened on a different calendar day**, into something that then lives on the stage. This is the return hook that costs nothing and needs no account (section 6).

**All of them are rows in one table** (`fuses.data.ts`): id, sprite or baked shape, stages, ready interval, jitter, what a non-ready hit does, payoff script. One `Fuse` class, one `fuseRules.ts`.

**Mechanism.** Zeigarnik, rationed. Variable-interval reinforcement (the schedule that produces steady checking: the player glances at the ring). Reverse psychology. And a payoff positioned on the far side of both the three-minute line and the first seam. **Cost.** 2 days (rules and class 0.75, the button and flood 0.75, curtains and egg 0.5). **Likelihood.** The highest of anything here for the minute-two and minute-three conditional leave rates; I would guess 5 to 10 points off each _if players read the ring_. **Risks.** (a) A player hammers the inert dome, gets nothing, and feels cheated: the tink ladder and the visible ring are there for that, and the compère's "not yet" hum. (b) A long bar can read as "that long?": the ring only ever shows the _next_ crack, 35 s away, never the whole. (c) The flood is a lot of pixels: on `LOW_POWER` it is a tinted overlay and twelve floating sprites. **How we would know.** `fuse` factor in lane M: conditional share reaching 120 s given 60 s, and 180 s given 120 s. `fuse/button-<1..5>/complete` gives the survival staircase by itself. Recordings: does the pointer visit the dome when it glows?

### M2. The loop ledger (lever 1, the half that is a test)

A pure module, `loopLedger.ts`, and a unit test. The scripted first four minutes (CORE_VERB's beat table, the fuse table, the gag clock at its median times, the wave director with a fixed seed and a middling simulated player) are flattened into a list of **loops**, each with an open time, a close time and a horizon class (short: under 10 s; medium: 10 to 60 s; long: over 60 s). The test asserts, for every second from 3 to 240:

1. at least **two** loops are open, of which at least one is medium or long;
2. no loop of medium or long horizon closes unless another of the same or longer horizon opened at least 3 s earlier;
3. no window of 10 s contains more than two closures of medium or long loops (the Concert's disease);
4. there is no stretch longer than 45 s without a _new kind_ of loop opening (a kind is an enum: wave, singer, fuse, gag, prize, boss, thief, hidden, drop).

When a lane changes a timing and the build fails with "at t=131 s only one loop is open", the lane has learned something no playtest would have told it until the next day. **Cost.** 0.5 day. **Likelihood.** It moves nothing by itself; it stops us shipping the next 19m. **How we would know.** It is its own evidence.

### M3. The thief crosses the seam (lever 6)

The seam is where 39% of Show players went. Carnival's seam is: boss beaten, cage shatters, frog freed, bus. That is a large closure.

**What.** Two seconds _before_ the boss's last hit lands (the boss is at one hit; the game knows), the Magpie Bandit lifts **the thing the player most recently won** (the newest blaster's picture off the prize strip, or the wig trophy) and flaps off with it toward the right edge. The boss falls, the frog is freed, the celebration plays, _and through all of it the magpie is on screen, leaving, with the player's thing._ The bus goes after it. The first target of world two is the magpie on a signpost; one shot returns the prize, with interest.

**Mechanism.** Loss aversion is roughly twice as strong as the pleasure of gain; a recoverable loss is a quest. The win is real and the player keeps it, but it is no longer a full stop. This also uses the oldest serial device there is: end the chapter on the theft. **Cost.** 0.75 day. **Likelihood.** High on the specific number it targets (share of first-world winners who fire a shot in world two). Whether that carries the average depends on whether seam exits are displaced or prevented; the gig game says displaced, unless something wanted is on screen. Here something is. **Risks.** Stealing from a small child can upset. He takes it with a wink, never during the freeing itself, and it is back within fifteen seconds. Never steals twice in a session. **How we would know.** `seam/1/start` (cage shatters) to `seam/1/complete` (first shot in world two): target over 80%, against the Show's 35 to 56%.

### M4. Change of kind on a clock: eight-second interludes

Every 40 to 50 s (alternating with the pigeon, so that _something_ of a new kind lands every 20 to 25 s), a wave is replaced by an **interlude** with a different rule, same input, eight seconds long, entered and left with no pause:

- **Don't shoot the cake.** Targets pour past a wobbling birthday cake; hits are fine, a hit on the cake is a custard-pie gag (on Granny). The first time restraint is the game.
- **Keepy-uppy.** One beach ball. Keep it in the air with shots. A counter appears only when it has been hit twice.
- **Statues.** The creatures only move when the crosshair is _not_ on them. (Grandmother's Footsteps: every child knows it without being told.)
- **The washing line.** A line of laundry to be soaked left to right; the tune plays as a scale.
- **Whack-a-pigeon.** He pops up from six holes; this is the one time shooting him is the task.

This is the WarioWare beat: the rule changes before it can be solved. It is also what Bluey episodes are (one invented game, one twist, seven minutes).

**Mechanism.** Resets the model (1.5). Keeps one input, so nothing is taught. **Cost.** 2 days for a framework and three interludes. **Likelihood.** Moderate to high for minute two onward; it is also the main content for the tail. **Risks.** An interlude the player does not understand in one second is the Concert's surprise again. Each must be a game a five-year-old already knows from the playground; none may fail. **How we would know.** Left share at `inter/<id>/start` under 4%; if one is above 8%, cut it that day.

### M5. Losses that sting gently: the hat stack

The streak is not a number. It is **a stack of hats on Granny's blaster** (the wig is the first). Every chain of five adds a hat from a creature just soaked. A long drought, or a boss's missile getting through, does not reset the stack: the top hat _tips off and falls slowly_, and any shot that hits it before it lands knocks it back on. Miss, and it rolls away and a Dust Bunny wears it for the rest of the world (it can be shot back off him: nothing is ever gone).

**Mechanism.** A loss that is announced, slow, recoverable in one skilled act, and funny when it is not recovered. Near-miss and save are the two strongest "one more" feelings in arcade design, and this manufactures one every time a hat tips. **Cost.** 1 day. **Likelihood.** Moderate. **Risks.** Obscuring the aim with a tall stack: the stack leans and is drawn at 60% alpha above five. **How we would know.** `hat/save` against `hat/lost`; whether sessions with saves are longer.

### M6. Near-miss, used once

The first boss, at one hit from beaten, **gets away**. He wobbles off the top of the screen trailing smoke, the cage swinging, one padlock left. Six seconds of ordinary wave. Then he comes back, patched with a sticking plaster, for a final phase that is short and generous. It is scripted, once, in world one only.

**Mechanism.** "So close" is the feeling that makes players continue; here it cannot be followed by a results screen because there is none. **Cost.** 0.25 day in the boss script. **Likelihood.** Low to moderate. **Risks.** Feels like a cheat if repeated. Once.

### M7. "One more" at every stop

Where a stop is unavoidable (an advertisement returns; a pause ends), the first frame back shows a bar at 85 to 95% of _something_ (the game picks the nearest fuse, hat or prize and, if none is close, moves a hidden threshold so that one is). This is manipulation of a mild and common kind, of the sort every match-three game performs, and it should be the owner's choice. **Cost.** 0.25 day.

---

## 6. Social, sharing and return, within Poki's walls

No server, no outgoing links, no accounts. What is left is larger than it looks.

### S1. The device hall of fame and pass-the-mouse (lever 12, part)

A great deal of Poki is played on shared machines: a family tablet, a school Chromebook, a sibling's laptop. localStorage is per browser profile, so **everyone who plays on that machine shares one save**. Treat that as a feature. Each world's best score is kept _per granny_ (the six grannies are the six player slots: no names, no typing; you are "Nana Storm" and your sister is "Punk Granny"). The bus shows a tiny podium: three grannies, three scores. If the current player is not top, the top one's face is on the prize strip with a crown on it.

After any world, one small button with two granny faces and an arrow: **pass it on**. It swaps the active granny and starts the same world with the same seed. No menu.

**Mechanism.** A rival who is a real person in the room is worth a hundred leaderboard rows. Same-seed turns are the oldest multiplayer there is. **Cost.** 1 day. **Likelihood.** Nil on a fit test (strangers, alone, one visit). Real for return and session length in released life. **How we would know.** `pass/1/start`; saves with more than one granny holding a score.

### S2. Today's Carnival (lever 12, part)

One world a day, seeded by the calendar date (UTC), the same for everyone on earth, reached from a single poster on the bus that changes picture daily (the day's guest creature). One go counts; replays are for fun. The result is a medal on that day's square of a strip of seven. No streak that can be broken: seven squares, any seven days, and the strip rolls on.

**Mechanism.** A shared daily object makes conversation ("did you get the squid one?") without any network. It gives tomorrow a reason. **Cost.** 1 day (the wave director takes a seed already). **Likelihood.** Nil on the fit test; moderate for returning players, which Poki values after launch. **Risks.** The owner removed the daily gift as pointless; this is a thing to _do_, not a thing to collect, and it lives on the bus, off the first-session path.

### S3. A challenge by link _(verify)_

Poki's SDK has, as I recall it, `PokiSDK.shareableURL(params)` which returns a poki.com address carrying a few parameters, and `PokiSDK.getURLParam(name)` to read them back. If that is right, a run can be shared as **seed plus score plus granny** (twenty characters), and whoever opens it plays the same waves with a ghost crosshair replaying the friend's shots from a compressed hit list (a hundred bytes covers a sixty-second run at shot resolution; if the URL will not carry that, the ghost is synthesised from score alone as a "pace" marker on a bar). The button is a clipboard icon on the class photo.

**Cost.** 1.5 days after reading the SDK page. **Likelihood.** Nil on the fit test; uncertain after. Children on school machines share by shouting, not by link. I rank it below S1 and S2.

### S4. The sticker album: a collectible worth showing

Every creature has a **soaked portrait**, a single absurd frame (CORE_VERB's painted states supply them). The album is a double-page spread per world with silhouettes for the missing ones and one page corner peeling to show there are more worlds. It is shown for two seconds on the bus, automatically, only when a new sticker has gone in, with the newest slapped down with a thump. Five of six is the natural state of every page (one creature per world is rare and appears on the Gong, lever 2).

**Mechanism.** Collection with a visible hole. **Cost.** 1 day. **Likelihood.** Low to moderate on the tail. **Risks.** A menu by another name; it is never a place the player goes, only a thing that passes.

### S5. A first session that has a future

The player must be able to _see_, in the first minute, something they cannot have yet and want. Already proposed: the OMEGA's silhouette (F4), the curtains, the egg (M1). Add the **setlist poster**: a festival bill pinned to the bandstand with the silhouettes of the next three worlds' headliners and the boss's shadow at the bottom, torn at the lower edge. When a world is finished, its act is stamped, and the tear reveals one more. It is the "visible total journey" of the brief, drawn as an object in the world, with the end deliberately off the paper.

**Cost.** 0.5 day. **Likelihood.** Low alone; it is part of the ledger's long loops.

---

## 7. Audio first, and audio absent

### A1. The tune is in the hits (lever 7, part)

The game has one tune: Granny's theme (`src/audio/scores/theme.ts`). Today a hit plays "a note of the chord". Change one thing: **each hit plays the next note of the theme.** A chain of five plays five notes of it. The player is performing the hook with their shots, at whatever rhythm they shoot, and within twenty hits has played the whole first phrase. Nobody stops a tune they know two notes from the end of the phrase; that is Zeigarnik in pitch, and it is why toy pianos with light-up keys hold a toddler. When a phrase is completed by a chain, the band answers with the phrase harmonised, once. A miss does not reset the place in the tune; it plays the note flat on a slide whistle, and the next hit corrects it.

**Mechanism.** The sound of success is not a coin; it is the next note of a song the player now owns. Rayman Legends' music levels and Peggle's final-peg "Ode to Joy" are the precedents. By minute three the child is humming it, and a hummed tune is the only advertisement that follows a player out of the tab. **Cost.** 0.75 day (the Conductor already plays notes by scale degree; this is an index into `theme.ts` in place of a chord tone, re-pitched to fit the current chord where they clash). **Likelihood.** Moderate for those with sound; it is nearly free. **Risks.** A fast sprayer plays it as a smear: notes are quantised to sixteenths and capped at one per eighth per stream, as now. **How we would know.** `audio/on` players' minute-two conditional rate with and without.

### A2. The withheld cadence

At every natural stop (a wave's last target; a boss phase; the bus), the band **does not resolve**. It hangs on the dominant, or on a suspended chord (the engine has `suspendUntilFull` and `setResolved`), with the tune one note short of home. The resolution is played by the first hit of the next thing. A listener feels an unresolved dominant in the body; this is the cliffhanger for ears. Paired, for the muted, with the conductor (the frog, when free; before that, Granny's hand) frozen with the baton at the top of the upbeat.

**Cost.** 0.5 day. **Likelihood.** Low to moderate, and only with sound, but it costs almost nothing and it is exactly at the seams.

### A3. The drop is on a clock

Dance music's contribution to attention is the build and the drop: a rise you can hear coming, a held breath, and a release. Every 40 s or so (interleaved with the fuse's ready-times so that one or the other is always under twenty seconds away): four seconds of **build** (a snare roll doubling in speed, the filter sweeping up, a ring closing in from the screen's edges, and the targets on screen _freeze where they are and drift into a pile_), a half-second of silence and stillness, then the **drop**: the pile launches in every direction, gold doubles for six seconds, the bass comes in, the screen's edge glow pumps on the beat. It is Splash Frenzy with two differences that matter: it is **announced**, so it is anticipated, and anticipation is where the pull is; and it is **periodic**, so there is always a next one.

**Mechanism.** A visible, audible countdown to a guaranteed good thing, renewed every 40 s. With sound off it still reads: the closing ring, the freeze, the pile, the burst. **Cost.** 1 day (the finale and fanfare set pieces exist per band). **Likelihood.** Moderate. **Risks.** The Concert's lesson: too many celebrations. The drop _replaces_ the scattered ones; the ledger's rule 3 caps closures. **How we would know.** Left share in the four seconds of build should be near zero; if players leave _in_ a build, anticipation is not working.

### A4. The sound of the hit

The single most repeated sound in the game is the hit. It should be the sound a player would press again just to hear: a wet, short, pitched "sploink" (a water-drop sine with a fast downward then upward glide, over a cork-pop transient), panned to where it landed, in the tune's next note. Peggle's rising plink, Fruit Ninja's squelch, Pop-It's click: each of those games is, in part, a pleasant noise with a score attached. Twenty minutes with `WaterSound.ts` and the owner's ears is worth more than any structure in this document, for the players who can hear.

### A5. The muted player, and the silent browser

Three groups hear nothing: desktop players before their first press (all of them); phone players with the ringer off (web audio on an iPhone generally obeys the silent switch); and those who mute by choice. So:

- **Every sound has a shape.** A hit is a ring and a squash; a note is a glyph from the creature's mouth; the compère is a flapping megaphone; the build is a closing ring; the withheld cadence is a frozen baton. The light show already does this for the band.
- **Haptics.** `navigator.vibrate` exists on Android Chrome (not on iPhones). A vocabulary, in one file: 8 ms on a hit, 20 ms on a bullseye, a rising triple on a chain, a long 60 ms thump on a drop or a boss hit. `verbFx.ts` has a guarded `haptic()` already. For a muted Android phone, this is the hit's "sound". **Cost.** 0.25 day. **Likelihood.** Small and nearly free.
- **A gag in place of "turn the sound on".** When the audio context is still suspended after eight seconds of play, the pigeon walks on with an ear trumpet, holds it to the screen, shrugs at the camera, and taps the bandstand's loudspeaker. Any press has by then unlocked audio on desktop anyway (Carnival is press-per-shot, which quietly fixes the silent-first-minute problem of the hose builds). On a phone it is a hint, once.
- **Measure it.** `audio/on` or `audio/off` at 10 s of play (the context's state; it cannot see a ringer switch, so it under-counts silence on iPhones, and that should be said wherever the number is quoted).

---

## 8. Session structure and pacing

### P1. Idle is the show (lever 4, part)

Four of eight 21a players idled for 10 to 40 s after their first aim. Across all 447 recordings the median idle tail before leaving is 2 to 8 s. An idle player is watching. Give them something to watch **that their stillness caused, and that ends with their own accidental success.**

The idle ladder (times from the last input; any input cancels and the creatures scatter, which is itself a small joke):

| Still for | What happens                                                                                                                                                                                            |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.5 s     | The nearest creature notices the crosshair (or, on a phone, the place the finger last was). It stops and stares                                                                                         |
| 3 s       | It tiptoes over. Two more follow. They peer at the crosshair from very close, heads tilting. One prods it                                                                                               |
| 5 s       | **The lure.** Every target on screen drifts toward the still crosshair like moths to a lamp. They pile up round it                                                                                      |
| 6.5 s     | The hover-fire goes off (Carnival fires on 350 ms of hover; here the game simply fires once): the whole pile is flung in a chain bigger than anything the player has made by trying. The compère whoops |
| 9 s       | If still idle: Granny's hand lets go of the blaster, reaches toward the camera and **knocks on the inside of the screen**. The glass sound is the only non-musical sound in the game                    |
| 13 s      | The pigeon walks on, looks at the player, looks at the blaster, and starts trying to work it himself, badly. Shots go everywhere. He is, incidentally, demonstrating the verb                           |
| 20 s      | He gets it right once, by accident, and is so pleased he does a lap of honour. Then he holds the blaster out to the camera                                                                              |

Nothing in this is a tutorial, a prompt or an autopilot. **The game does not play itself; the world gets bored and comes to the player.** Sonic tapped his foot at an idle player in 1991 and people still remember it.

**Mechanism.** It turns the idle tail from the most dangerous state (nothing is happening, the sidebar is moving) into the funniest stretch of the session; it guarantees the idle player a large success within seven seconds; it teaches the verb by clowning. **Cost.** 1.5 days. **Likelihood.** High on the specific population (half of the 21a desktop sample; the 15% who take over 5 s to act). I would guess 3 to 6 points on the 30 s and 60 s shares. **Risks.** The lure makes the game trivially winnable by doing nothing: the lure runs at most once per 40 s, pays at half rate, and does nothing to bosses. A deliberately idle child farming it is still a child at the screen. **How we would know.** `idle/3`, `idle/5`, `idle/9`, `idle/13` as start events: the Left share at each rung. Today the equivalent rungs are where recordings end.

### P2. Tempo lock (lever 4, part)

The data's strangest finding: the fastest finishers leave soonest, the one full-loop player in 21a "stayed 134 s with a calm pace", and the owner says it all moves too fast; yet the Poki guide says waiting loses to acting. Both are true because **players differ by a factor of five in tempo and we ship one tempo.**

The wave director already has a spawn interval. Let it follow the player. Measure the rolling median interval between the player's presses (or, for a mouse that only hovers, between target acquisitions) over the last 8 s. Map it onto a pace multiplier between 0.6 and 1.5, eased at 10% a second. A child who shoots once every 1.5 s gets sparse, slow, large targets and long looks at each reaction. A teenager clicking four times a second gets a blizzard. Neither is told. The multiplier scales spawn interval and target speed, **and inversely scales the length of reactions and showpieces** (the calm player gets the full two-second pratfall; the fast one gets a 0.6 s version), so the feedback rate _per unit of the player's attention_ stays in the band that Kao's study found best.

It composes with CORE_VERB's skill estimate `s` (which sets aim help). `s` says how good the hand is; tempo says how fast the head wants things.

**Mechanism.** Removes the mismatch at both ends with one number. It is also a safeguard against our own habit of tuning to the last recording. **Cost.** 0.75 day (pure `tempoRules.ts`, one multiplier read by `waveDirector.ts` and `reactions.ts`). **Likelihood.** Moderate, and it is the lever most directly aimed at the owner's own diagnosis. **Risks.** A feedback loop: slow game, slower player, slower game. The floor is 0.6 and idle (P1) takes over below it. Fuses, the gag clock and the drop run on wall-clock time and are _not_ scaled, so the renewal schedule holds for everyone. **How we would know.** `tempo` factor: locked against fixed. Also `tempo/slow|mid|fast` at 30 s as a covariate: do the slow and fast thirds each do better locked?

### P3. Exit intent

On desktop, a player about to leave moves the pointer up and out of the frame, toward the tab strip or Poki's navigation. `MouseOutsideWatch.ts` already knows when the pointer leaves the canvas. Web shops have used this moment for twenty years. In a game it has, as far as I know, hardly been used.

**What.** The first time in a session that the pointer exits through the top or the left edge after at least 20 s of play, the nearest pending good thing is **brought forward to now**: the fuse becomes ready with its loud _tink_ and glow; or the prize bottle floats in from the edge the pointer left by; or the pigeon's head rises over the top edge of the frame, upside down, and watches the pointer go. Once per session. No text, no plea.

**Mechanism.** The cheapest possible intervention at the exact moment of decision, and it costs players who were not leaving nothing (they see a bottle arrive a few seconds early). **Cost.** 0.25 day. **Likelihood.** Low to moderate, desktop only; perhaps a tenth of exit-intent moments are turned. **Risks.** It must never feel like a trap: nothing blocks, nothing begs. **How we would know.** `exit/intent/start` and `exit/intent/complete` (a shot within 5 s of it).

On phones there is no equivalent signal; the recordings show the frame collapsing 4 to 5 s before the page hides, which is already too late.

### P4. The player who has never used a mouse like this

Carnival's hover-fire and first-shot-always-hits handle most of it. Two additions:

- **The world tilts toward the hand.** For the first ten seconds of a first launch, targets spawn on the side of the screen the pointer is on, and drift toward it. The player's first sweep of the mouse, wherever it goes, runs into something.
- **Clicks that miss the frame.** A sixth of desktop players never press _in the game_. Some will be pressing on the page (the banner, the margin) and some are waiting for a start button. The first frame must not look like a title screen: no logo, no centred play triangle, nothing symmetric. A moving, asymmetric, mid-action frame (D1) says "live" where a composed one says "poster".

### P5. Run length and the visible journey

Carnival's world is about 2:45 with the boss. Inside it, the ledger gives a rhythm: a short loop every 5 to 10 s (waves), a medium one every 20 to 25 s (pigeon, interlude, drop, fuse crack, in rotation), a long one always open (boss, fuse, curtain). The journey is the setlist poster (S5), not a map. There is no results screen in the first world at all.

### P6. Quick restart, where a run does end

For the daily run and pass-the-mouse (which do have an end): the end frame is live. The score lands _on the still-running stage_, the retry is the whole screen (any press), and the delay from press to first target is under 700 ms. No commercial break is asked for on a retry inside the first three minutes of a session.

---

## 9. Borrowed from elsewhere

One line of mechanism each; the ones worth building are developed in the sections named.

| Domain                                          | What it knows                                                                                                                                                       | Where it goes                                                                                                                                                                      |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Slot machines**                               | Anticipation is engineered by slowing the last reveal; the near-miss is felt as almost-winning. Never the reel itself: Poki rejects gambling and these are children | The last target of a wave falls in slow motion (CORE_VERB has slow motion on chains; add it to _last_ targets). The boss's one-hit escape (M6). Parcels that open in three wobbles |
| **TikTok**                                      | The first frame is already moving; a clip is 15 to 40 s; **boredom has a gesture that is not leaving** (swipe)                                                      | D1; M4's interludes; and the Gong, below                                                                                                                                           |
| **Street magic**                                | Put the object down and do not mention it; the effect happens in the spectator's hand                                                                               | The dust sheet (F2); the stolen crosshair (H4); the trophy wig that the _player's_ shot produced                                                                                   |
| **Stand-up**                                    | Rule of three, the callback, escalation, the beat of silence before the punchline                                                                                   | The pigeon (H1); hit-stop and the half-second of silence before a drop (A3)                                                                                                        |
| **Bluey**                                       | A game is one rule and one twist, invented on the spot, and the adult plays it straight                                                                             | Interludes (M4); the compère takes every absurdity seriously                                                                                                                       |
| **Mister Maker**                                | A visible one-minute clock makes anything a challenge, and the clock is a character                                                                                 | The daily run's sixty-second sand-timer that sweats                                                                                                                                |
| **Sesame Street, Blue's Clues**                 | Look down the lens, ask, **wait**, then answer as if heard. Repetition with one variation                                                                           | The compère (H2); Granny knocking on the glass (P1); the pigeon's look to camera                                                                                                   |
| **Teletubbies**                                 | "Again! Again!" Small children want the same joy repeated on demand                                                                                                 | A poster of each soaked creature on the bandstand: shoot the poster, the creature runs on and does its bit again                                                                   |
| **Pop-It, bubble wrap**                         | A sheet of identical poppable things with no goal is pleasant for exactly as long as the sheet lasts                                                                | A five-second "bubble sheet" as the breath after each boss phase: forty bubbles, each a note of the scale, no stakes                                                               |
| **Tamagotchi**                                  | Something small needs you, and will be different when you come back                                                                                                 | The egg (M1); what hatches                                                                                                                                                         |
| **Kinetic sand, ASMR, pressure-washing videos** | A surface changing cleanly under a tool is watchable indefinitely                                                                                                   | Soak-to-find (below), on the wash layer the Colour-In Tour built                                                                                                                   |
| **Arcade attract modes**                        | Show excellence, then hand over                                                                                                                                     | The alley-oop (F1): show excellence _one press short_                                                                                                                              |
| **Pachinko, marble runs, domino videos**        | Launch once and watch a long consequence; watching is participation if you caused it                                                                                | The Contraption (R6); lucky chains are already in CORE_VERB                                                                                                                        |
| **Skinner's boxes**                             | Variable-interval schedules produce steady checking; variable-ratio produce fast responding                                                                         | Fuse ready-times are jittered (interval); wrapped parcels have one absurd thing in five (ratio)                                                                                    |
| **Serial podcasts**                             | "Previously" and "next time"; end on the question                                                                                                                   | The thief at the seam (M3); a returning player's first frame is a three-second "previously" (the wig, the frog, the egg cracking)                                                  |
| **Playgrounds**                                 | A bored child turns the equipment into a different game                                                                                                             | Next two items                                                                                                                                                                     |

### X1. The Gong (lever 2)

**What.** High on the bandstand, always, a big brass gong. Shooting it at any time makes **something else happen, now**: the wave on screen is whisked off by a hook and a different kind arrives (the director jumps to a family the player has not seen in the last minute); the backdrop's weather flips; the band modulates up a tone; one time in six, a rare creature that exists nowhere else comes on (the sixth sticker of S4). It has a cooldown of 8 s, shown as the gong still shivering. It costs nothing and penalises nothing.

**Why this is the most unorthodox idea here and why I rank it second.** Every platform that holds attention gives boredom an action. TikTok's is the swipe; television's is the remote; a toy box's is the next toy. On Poki the bored player's action is the next _tile_, and it is always visible. We have spent fifteen days trying to guess the moment a player gets bored and pre-empt it with a surprise, and the Concert's funnel shows the surprises themselves were where players left, because we guessed wrong and interrupted them. **Stop guessing. Give them the remote.** A surprise the player asked for is never an interruption.

It is also the instrument we have never had: **every gong shot is a timestamp of boredom**, per player, per second, per wave family. One fit test's worth tells us which wave families get gonged away soonest (cut them), at what second boredom first arrives (schedule a change of kind just before), and whether gong-users stay longer (they chose to stay once already).

**Mechanism.** Agency over novelty; converts leave-intent into in-game novelty-seeking; self-paced variety for the fast, invisible to the content. **Cost.** 1 day: a pure `gongRules.ts` (what to switch to, cooldown, rare roll), a baked gong, one call into `waveDirector.ts`. **Likelihood.** Moderate to high that it lengthens the sessions of its users; uncertain what share discover it (it must be introduced: at 30 s the pigeon bumps into it by accident, the wave changes, he looks at it, looks at the camera). I would guess 30 to 50% use it at least once. **Risks.** Players gong away a boss (not allowed: in a boss phase the gong changes the weather and music only). Players gong constantly and see all content in three minutes: content at that rate is what interludes and the roster are for, and three minutes is the bar. **How we would know.** `gong/1/start`, `gong/3/start`, `gong/10/start` (first, third, tenth use); `gong` factor on/off; seconds from each wave family's start to a gong (from recordings' data files, which carry the measure lines).

### X2. Soak-to-find and the props (lever 5)

The 21a recordings: "fence painters got no reward". Those players were doing what children do with a boring thing. They found the most toy-like behaviour available (water leaves colour; a fence is a large blank) and made a game of it. The build paid them nothing, so the game they had invented had no next move, and they left.

**Soak-to-find.** The wash layer remembers where water has landed. Each world hides **five tiny critters in the scenery** (a snail under a leaf, a mouse in the drainpipe, a worm in an apple: the 138 painted visitors, drawn at 40%, tinted into the pencil backdrop). They are invisible in pencil. Colour-in the patch of scenery over one and it pops out, yawns, pays, and goes into a row of five small jars at the screen's edge. Four jars filled is the usual state at a world's end. A faint shimmer passes over an unfound critter's hiding place every twenty seconds, so the painter is steered, not left to luck. Fully painting any large surface (the fence, the shed roof, the sky) gives a flourish of its own: the fence's painted boards play a scale like a xylophone when the stream runs along them.

**The props.** At the stage's edges, four things that are not targets and are never explained:

- a **beach ball** that shots knock about (and that counts, silently, how long it is kept up, showing a number only after the third hit: the child sets the challenge, the game merely keeps score);
- a **hoop** above it (ball plus hoop is a game nobody needs telling);
- a **rubber duck** that squeaks a rising scale and, on the tenth squeak, is replaced by a duck four times the size;
- a **see-saw**: shoot one end and whatever is on the other is flung.

Each remembers its best in the save. Each is a "toy inside the toy".

**Mechanism.** It pays self-directed play, which is the kind that lasts (Poki research, pattern 8: freedom beats scripted goals for long sessions). It gives the calm, exploring player, who is precisely the stayer in our data, a game shaped for them, running in the same scene as the shooter's game without a mode switch. **Cost.** 2 days (hidden critters 1, props 1). **Likelihood.** Moderate overall, high for the subpopulation that explores; it is aimed at the tail. **Risks.** Splits attention from the gallery in the first thirty seconds: props and shimmer are held back until 35 s. **How we would know.** `find/1`, `find/3`, `find/5`; `prop/<id>/start`; whether finders' sessions are longer; whether anyone paints a fence and then leaves within ten seconds (the 21a pattern) any more.

---

## 10. Measuring differently

We get two fit tests a day of 500 plays each, and playtests that are for watching hands, not for numbers. Ten fit tests have each changed five things and taught us almost nothing about any one of them. The instrument must change before the game does.

### E1. The factorial fit test (lever 8)

`src/systems/experiments.ts` deals each new player an arm per experiment from a hash of a saved seed and the experiment's name. The hashes for different names are independent, so **several experiments can be live at once**, although the comment in `experiments.data.ts` currently says one. Use that.

**Design.** Three or four **on/off factors**, each dealt independently at 50%:

| Factor  | Off                                           | On                           |
| ------- | --------------------------------------------- | ---------------------------- |
| `open`  | Carnival's opening as built (caging at 1.2 s) | The match-cut alley-oop (F1) |
| `fuse`  | No fuses                                      | Button, curtains, egg (M1)   |
| `tempo` | Fixed pace                                    | Tempo lock (P2)              |
| `gong`  | No gong                                       | Gong (X1)                    |

Every player gets one of sixteen combinations, about 31 plays each, which is useless per cell and does not matter: **each factor's main effect is read on about 250 plays against 250**, because the other factors are balanced across both halves. One test, four answers.

**What 250 against 250 can see.** For a share near 50% (still playing at 60 s), the standard error of the difference is about 4.5 points: a 9-point effect is clear, a 5-point effect is a hint. For a share near 10% (still playing at 180 s), it is about 2.7 points: a lift from 10% to 16% is clear. That is the resolution; anything subtler needs a second test, and should be stated as "not separated", never as "no effect".

**With verb arms.** `CORE_VERB.md` 5.8 proposes splitting one test across verbs (about 125 plays each over four arms). The two designs multiply badly: factors inside a 125-play arm are read on 62 against 62 and can see only enormous effects. So, in order:

1. If the owner is satisfied by his own hands that Carnival is the verb: **first test, all Carnival, four factors.**
2. If the verb is still in question: first test is the verb split with **every lever here on** in the Carnival arm (best foot forward); the second test of the day is the factorial on the winner.

**Interactions** are ignored on purpose. If `open` and `fuse` only work together we will under-read both; a 2-by-2 table of those two (125 a cell) is the one interaction worth a glance.

**Names.** Poki never forgets an event name. Four factors by two arms by the marks below is about ninety names. That is the budget; no lane adds a tagged name without the lead.

### E2. The tagged survival staircase

Poki reports one average and one histogram per test, not per arm. Rebuild the curve per arm from events: `measureTagged('alive', '<mark>')` at **15, 30, 45, 60, 90, 120, 180, 300 and 480 s** of live play. For each arm, the share of its `exp/<factor>/<arm>` starts that reached each mark is a survival staircase, and the area under it is that arm's average playtime to within the width of the steps. Compare areas. (Calibrate once: the all-arms staircase's area against Poki's own average for the test. They will differ by a roughly constant amount, because Poki's clock and ours stop at different things; note the offset and use differences only.)

Game Events also shows, per event, the share of plays that **left** after it. With marks every 15 to 30 s that column is a hazard curve.

### E3. Events we have never had

| Event                   | Why                                                                |
| ----------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------- | -------------------------------------- | ---------------------------------- |
| `audio/on               | off` at 10 s                                                       | We do not know how many players hear the headline feature (1.3) |
| `input/move             | press                                                              | touch`(first input type) and`first/<bucket>`                    | The never-pressers, by arm             |
| `idle/3                 | 5                                                                  | 9                                                               | 13`                                    | Where the idle ladder loses people |
| `gong/<n>`              | Boredom, timestamped                                               |
| `exit/intent/start      | complete`                                                          | How often the pointer heads out, and whether anything turns it  |
| `seam/1/start           | complete`                                                          | The one number M3 exists for                                    |
| `loop/<kind>/start      | complete` for long loops only (fuse stages, boss phases, curtains) | Which open loops players actually close                         |
| `find/<n>`, `prop/<id>` | Whether the explorers exist and whether they stay                  |
| `tempo/slow             | mid                                                                | fast` at 30 s                                                   | The covariate that explains who is who |

### E4. Read playtests by arm

A playtest runs the uploaded version, so its players are dealt arms too, and each recording's data file (`storage.googleapis.com/poki-playtest-recordings/<id>.json`) carries the `PokiSDK.measure` lines, including `exp/<factor>/<arm>`. Twenty recordings are ten per arm per factor. That is for the owner's kind of reading (where a hand hesitates), now with a label on each recording saying what that player was shown.

### How the arms are wired

The four factors (`open`, `fuse`, `tempo`, `gong`) are read only through `btOn(factor)` in `src/systems/btFactors.ts`, which resolves one arm per factor in this order (`resolveBtArm`, unit-tested):

1. `?arm=<factor>:on|off` in a test-link build forces it.
2. `?bt=deal` deals for real from the player's saved seed, as a fit test does.
3. A bare `?verb=carnival` link (no `?arm=` for that factor, no `?bt=deal`) has **`open`, `tempo` and `gong` ON and `fuse` OFF** (2026-12-22: the owner found the four static fixtures at the bottom, egg, dust sheet, dome button and corked bottle, confusing; the code stays, `?arm=fuse:on` or `?bt=deal` brings them back). Each other factor keeps its value when one is forced.
4. Anything else: dealt when `BT_TEST` is true, **off** when it is false (a plain build never deals an arm).

The idle lane's other two parts keep their own switches (`?arm=idle:off`, `?arm=exit:off`, on by default in the carnival link); its tempo part is the factor `tempo`. `window.__arms` shows the effective arms in test builds, and every tagged event (`exp/<factor>-<arm>/...`) uses the same resolution. Lane events go through `funnelBreakthrough.ts` only (`idleRung`, `exitIntent`, `gongUsed`, `findFound`, `propUsed`, `loopEvent` for the fuse, sheet and egg, `tempoAt30` at 30 s of live play, `firstInput`); `seamCrossing` is not built. A test keeps the distinct names under 120.

### E5. Ask what the clock counts

From `CLAUDE.md` (7 December): Poki's play-time clock stops 60 s after the last press or SDK event and does not count pointer movement. Two consequences to check with Poki (appendix A, question 3): whether `measure` calls count as SDK events for that clock; and whether the fit test's "playtime" is this clock. If a hover-only desktop player in the hose builds was being timed out at 60 s after their last click, a slice of our "one-minute half-life" on desktop was an accounting artefact. I do not think it is most of it (the recordings show people really leaving). But a tenth of desktop players never press, and any "watching" design (R6) must make a press worthwhile at least every 45 s or its watchers will not be counted.

### E6. The kid panel: laughs per minute

Playtest recordings show screens, not faces. The owner has a seven-year-old and the seven-year-old has friends. Three children, five minutes each, phone propped to film face and hands, sound on. Count three things per minute: laughs, "look!" (or turning to someone), and leaning in. A build does not go to a fit test until the first minute gets a laugh from two of three children and minute two gets one from any. This is not rigorous, and it is the only measurement we could make of the thing sections 3 and 4 are for.

### E7. The silent-film test

Twenty seconds of a first launch, as video, sound off, shown to an adult who has never seen the game. Two questions: what are you trying to do, and what do you think happens next? If the second answer is "I don't know", the ledger is lying.

---

## 11. Radical options

### R1. A sixty-second perfect toy

**The case.** We are good at the first unit (the Show's opening held 79% to 20 s). Make only that: one sixty-second Carnival run, perfect, with a score and an instant restart, and no worlds at all.

**The arithmetic.** Section 1.2: the bar needs a quarter of players to average eight minutes. That is eight runs. Run-based games on Poki do get eight runs, but from fail-and-retry skill loops (a hook, a jump, a fall), where each run ends on "I can do better than that". A no-fail gallery run ends on "good". The gig game was this shape (14 to 30 s runs, chained) and scored 1m30s.

**Verdict.** Not as the product. **Yes as a mode with a different contract:** the daily run (S2) and pass-the-mouse (S1) are sixty-second score attacks where a score _can_ be beaten. And yes as a discipline: hand-author minutes 0 to 6 like a film, and let everything after be generated. 95% of fit-test plays never see minute six.

### R2. Parents and children together; teenagers ironically

**Together.** A parent beside a child is a longer session and a kinder judge. Lever 11 is the cheap version: on a touch screen, **a second finger is a second stream** in a second colour, with its own crosshair ring and its own hat stack; no button, no mode, it just works the moment a second finger lands (the engine tracks pointers by id already). On a keyboard, the first press of an arrow key or WASD spawns a second crosshair driven by keys with Space to fire, eased and magnetised heavily (the owner found key-aiming unresponsive as the _main_ control; as a little sibling's control with a strong magnet it is a different thing). A second player's hits chain with the first's.

**Cost.** 1.5 days. **Likelihood.** Nil on a fit test of lone strangers, unless the category changes who is sent; high in homes and classrooms. Poki's 2 Player shelf is one of its busiest, and it is where children sit side by side at one keyboard. **Risks.** Accidental second touches on a phone (a palm): a second stream needs 300 ms of sustained contact more than 150 px from the first. **How we would know.** `p2/join/start`; session length with and without.

**Ironically.** Ten-to-fourteen-year-olds on Poki currently love deliberately stupid characters. CORE_VERB's cast (a tuba-bellied walrus, a pigeon mime) is already in that register. The lever is the thumbnail and title (D1, D2), not the game: lead with the single most absurd creature at full size, not with a composed scene.

### R3. Reposition on Poki

Covered in D3. To add: **ask Poki about Poki Kids** (the Poki research report, 6.3). If the gentle edition belongs there, the main-site edition can stop being tuned for a four-year-old who is not its audience, and can have the one thing the no-fail design forbids: a run that can be lost.

### R4. A real two-player game on one screen

Beyond drop-in co-operation: a **duel**. Split wall, same seed, sixty seconds, most gold wins, and each player's Gong dumps the other's screen full of Dust Bunnies. It is the Battle of the Bands concept from the earlier Breakthrough report, reduced to what Carnival already has. **Cost.** 3 days. **Likelihood.** Nil on the fit test; potentially the game's best shelf after it. Not tonight.

### R5. A game that can be lost

Every build has been no-fail because the design target was four to eight. Every fit test has been played by Poki's general audience. The accidental experiment (08f to 09a: failure from 3% to 67%, average unchanged) says failure did not hurt, and the three-minute share was highest in the builds with "Almost!" (11 to 12%). CORE_VERB's law c ("failure is soft and funny") is right for the first world. **From the third world, let the boss win sometimes**: he gets away with the cage, laughing, and the world restarts at its second half with the fuse progress kept. A loss the player can blame on themselves is the only "one more go" that works eight times (R1's arithmetic).

**Cost.** 0.5 day once bosses exist. **Likelihood.** Moderate on the tail, which is where the bar is decided. **Risks.** The owner's son. Make it a factor (`fail` on/off from world three) and let the test say.

### R6. A "watch what happens" beat: the Contraption

Between a boss's phases, eight seconds in which the player fires **one** shot into a Rube Goldberg machine the band has built out of the stage (a bucket tips, a ball rolls down the fence, a boot swings, the walrus is launched) and watches a chain that always ends in a prize and never the same way twice (six modules, shuffled). Watching a consequence you caused is a different pleasure from causing it, and it is the breath the owner asked for ("you barely get any moment to experience the world").

**Cost.** 2 days. **Likelihood.** Moderate; it is a rest that is not a stop. **Risks.** Section 10's clock: the single press must come inside any 45 s window. It does.

### R7. Delete, and stop building the tenth hour

Twenty-five worlds, eighty blasters and 138 visitors exist; 2% of players have ever seen a fourth place. For the fit test build: three worlds, hand-authored to the second through minute six, the ledger green throughout, and then a generated loop of the same three with rising knobs. No map, no shop, no pickers, no home. Everything else stays in the repository, switched off.

---

## 12. The ranking

Likelihood is of a visible move in the fit-test numbers when added to Carnival. Costs are Sonnet-helper days.

| #   | Lever                                                           | What it attacks                                     | Cost | Likelihood                            | Why this rank                                                                                                |
| --- | --------------------------------------------------------------- | --------------------------------------------------- | ---- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 1   | **Long fuses + loop ledger** (M1, M2, F2)                       | Minutes two and three; the seam; the tail           | 2.5  | High                                  | The only lever built _for_ the three-minute line and the closure exits; the ledger protects every other lane |
| 2   | **The Gong** (X1)                                               | Boredom, whenever it comes; and our blindness to it | 1    | Moderate to high                      | Cheap, new, and pays twice: retention and telemetry                                                          |
| 3   | **Alley-oop cold open, match-cut** (D1, F1, F4)                 | Seconds 0 to 30; the promise; the Web Fit Test      | 1.5  | Moderate to high                      | Personal grudge and a goal in three seconds; fixes the muted first frame                                     |
| 4   | **Idle is the show + tempo lock** (P1, P2, P3)                  | The idle tail; "too fast"; the never-pressers       | 2.5  | Moderate to high                      | Direct evidence in 21a; aimed at the owner's diagnosis and the data's "stayers are slower"                   |
| 5   | **Soak-to-find + props** (X2)                                   | The explorers; the tail                             | 2    | Moderate                              | Pays the behaviour the recordings showed unpaid                                                              |
| 6   | **Thief crosses the seam** (M3)                                 | The 39% exit at the first win                       | 0.75 | Moderate to high on its number        | Small, sharp; rides in the cold-open lane if there is room                                                   |
| 7   | **Tune in the hits, withheld cadence, clocked drop** (A1 to A4) | Hearing players; periodic anticipation              | 2.25 | Moderate                              | Only reaches those with sound; the drop also reads muted                                                     |
| 8   | **Factorial test + staircase + new events** (E1 to E5)          | Our ignorance                                       | 1    | Certain to inform; zero direct effect | Mandatory; ranked here only because it moves no player                                                       |
| 9   | **Kazoo Compère + pigeon gag clock** (H1, H2, H4)               | Minute two; warmth                                  | 3    | Moderate if funny                     | Craft-dependent; the kid panel decides                                                                       |
| 10  | **Playable loader + two-second boot** (D4, D5)                  | The 9% lost loading; phones that never start        | 1.25 | Small but sure                        | Honest plumbing                                                                                              |
| 11  | **Drop-in second player** (R2)                                  | Homes, classrooms, the 2 Player shelf               | 1.5  | Nil on the test; high after           | After a pass                                                                                                 |
| 12  | **Today's Carnival + device hall of fame** (S1, S2)             | Return                                              | 2    | Nil on the test; moderate after       | After a pass                                                                                                 |

Below the line, in order: eight-second interludes (M4: I would put them fourth if they did not cost two days and need the gallery stable first; they are the second night's build); the hat stack (M5); a game that can be lost from world three (R5, as a factor); the Contraption (R6); everything shootable (H3, which should simply become a rule for every lane); the sticker album and class photo (S4, H5); haptics (A5, a quarter-day rider on any lane); the challenge link (S3); the duel (R4).

Decisions that are not builds: the title (D2), the category (D3), the questions to Poki (appendix A), the kid panel (E6).

---

## 13. The overnight build

Six independent Sonnet lanes on top of the `?verb=carnival` prototype (`src/scenes/CarnivalScene.ts`, 211 lines; `src/scenes/carnival/`). Each lane owns one new folder, exports one small class with `create(host)`, `update(dtMs)` and `destroy()`, and is hooked into the scene by the lead with one or two lines. No lane edits another lane's folder.

### Rules for every lane

1. Work in a worktree made by hand: `git worktree add .claude/worktrees/<lane> -b <lane> main`.
2. No file over 300 lines. No `any`. Every number in a `*.data.ts`. Every rule in a pure file with no Phaser import and a unit test under `tests/unit/`.
3. **No words on screen.** No new paintings: existing sprites (visitors, Dry-lings, bandleaders, blasters, the cage) and baked shapes (`src/utils/bake.ts`) only. Anything on screen during play is baked, not a live `Graphics`.
4. On `LOW_POWER`: no full-screen flash or camera shake; particle counts through the scene's existing pool (`fxPool.ts`).
5. Every lane's feature is behind a flag read from its factor (`armOf(...) === 'on'`) and forced by `?arm=<factor>:on|off` in test-link builds. Off must be byte-for-byte today's behaviour.
6. Events only through a new `src/systems/funnelBreak.ts` (lane M writes it first; other lanes call its named functions). No lane invents an event name.
7. Before handing back: `npm run lint && npm run test && npm run build && npm run budget`, and one screenshot each at 1280x720 and 414x896 in `reports/bt-<lane>-*.jpg`, taken from a fresh save with the lane's arm forced on.
8. No Poki action, no Flow action, no push.

### Lane M. Measurement (first; 1 day; everything else depends on its names)

**Files.** `src/systems/experiments.data.ts` (add `OPEN_EXPERIMENT`, `FUSE_EXPERIMENT`, `TEMPO_EXPERIMENT`, `GONG_EXPERIMENT`, each `['off','on']`; `LIVE_EXPERIMENTS` lists them only when `BT_TEST` in `src/config.ts` is true; rewrite the "at most one" comment); `src/systems/funnelBreak.ts` (named functions for every event in E3); `src/systems/aliveMarks.ts` (pure: marks 15, 30, 45, 60, 90, 120, 180, 300, 480; returns the marks crossed by a frame of live time, as `SessionClock` does for minutes); `src/systems/audioProbe.ts` (reads the audio context's state at 10 s of live play); a call from `CarnivalBase` per frame.

**Acceptance.**

- `tests/unit/experimentsFactorial.test.ts`: over 20,000 seeds, each factor is on for 48 to 52%; every pair of factors is independent to within 2 points in each of the four cells; `forcedArms('?arm=open:on,fuse:off')` forces both.
- `tests/unit/aliveMarks.test.ts`: a frame that jumps from 14.9 s to 46 s returns 15, 30 and 45 in order, once each; paused time adds nothing.
- With `?arm=open:on,fuse:on,tempo:on,gong:on` in the browser pane, the console shows `exp/open/on` once and `exp/open-on/alive-15` at 15 s of play, and likewise for each factor.
- The total of distinct event names the build can emit is printed by a test and is under 120.

### Lane 1. Fuses and the ledger (2.5 days of work; tonight: button, sheet and ledger; curtains two and three and the egg tomorrow)

**Files.** `src/scenes/carnival/fuse/fuses.data.ts` (rows: id, look, stages, readyEveryMs, jitterMs, firstReadyAtMs, payoff id); `fuseRules.ts` (pure: given elapsed live ms, a seed and hits, the stage, whether ready, the ring's fill; a non-ready hit's tink index); `Fuse.ts` (one baked object with dome, ring, cracks, glow; implements the scene's hittable interface via `HittableBuilder.ts`); `payoffs/Flood.ts` (the twelve-second flood: a rising tinted layer, floaters, triple pay through the scene's pay hook, `fx.fullness` closed then opened); `payoffs/Unveil.ts`; `src/scenes/carnival/ledger/loopLedger.ts` and `ledgerScript.ts` (the first 240 s as loops, built from `carnival.data.ts`, `arc.data.ts`, `fuses.data.ts` and the gag and drop tables when present).

**Acceptance.**

- `tests/unit/fuseRules.test.ts`: with the default row the button is ready at 44 s ± 3 and thereafter every 30 to 42 s; never ready twice within 30 s; hits while not ready never advance a stage; the fifth stage cannot complete before 170 s of live play for any seed; progress survives a place change (state is plain data carried by the scene).
- `tests/unit/loopLedger.test.ts`: the four assertions of M2 hold for seconds 3 to 240 with fuses on; **and the same test with fuses off is expected to fail rule 1 somewhere between 60 and 150 s** (assert that it does: this is the evidence that the lever is doing the job it claims).
- In the browser pane with `?verb=carnival&arm=fuse:on`: a shot at the dome before 40 s goes tink and changes nothing; `__carnivalDebug.fuse.skip(44)` makes it glow; the next shot cracks it; five cracks then a shot starts the flood, which ends by itself within 13 s with no error and the scene back to normal.
- Screenshots: dome inert, dome ready, flood at its height, sideways and upright.

### Lane 2. The Gong (1 day)

**Files.** `src/scenes/carnival/gong/gong.data.ts` (cooldown 8,000 ms; rare roll 1 in 6; introduced at 30 s); `gongRules.ts` (pure: given the last minute's wave families and a seed, the family to switch to, never one seen in the last 60 s if another exists; whether the rare creature comes; what a gong does during a boss phase); `Gong.ts` (baked brass disc on the bandstand, a hittable; the hook that whisks targets off; the shiver while cooling); one method added to `waveDirector.ts`, `jumpTo(family)`, with its own test.

**Acceptance.**

- `tests/unit/gongRules.test.ts`: never returns the current family; honours the cooldown; in a boss phase returns `ambience` only; the rare roll is 1 in 6 ± 1% over 60,000 seeds and never before the third use.
- `tests/unit/waveDirector.test.ts` gains: `jumpTo` clears pending launches and the next launch is of the asked family within 600 ms of simulated time.
- In the pane with `arm=gong:on`: a shot at the gong replaces what is on screen within a second; a second shot inside 8 s does nothing but ring; `gong/1/start` is logged once.
- The introduction plays at 30 s (a creature blunders into it) and not at all if the player has already used it.

### Lane 3. The cold open (1.5 days; includes the seam thief if time allows)

**Files.** `src/scenes/carnival/coldopen/coldOpen.data.ts` (the shot list of F1 as a `DramaRig` script: times, slow-motion factor 0.2, the hold, the auto-arc at 3,000 ms); `coldOpenRules.ts` (pure: which beat is live at t given whether the player has fired; guarantees the hit); `ColdOpen.ts` (runs the script in place of `ArcStage`'s opening when the arm is on; attaches the wig to the blaster rig); `Trophy.ts` (the wig on the blaster; falls off and re-attaches when shot); `src/scenes/carnival/seam/seamThief.ts` and `seamRules.ts` (M3). `power.data.ts`: the first bottle's power is the OMEGA shot for 8 s when the arm is on (F4).

**Acceptance.**

- `tests/unit/coldOpenRules.test.ts`: for a press at any time from 0 to 10 s the boss is hit by that press; with no press ever, the hold ends by 6.5 s and waves begin (nobody is stuck in slow motion); the first wave starts within 2.5 s of the hit.
- In the pane, fresh save, `arm=open:on`: the first frame is in full colour with the boss on screen and water in the air; a click anywhere at 1 s hits him; the wig is on the blaster ten seconds later; `first/carnival` logs a bucket under 3 s.
- A frame grab of t = 0 is saved as `reports/bt-coldopen-frame0-1280.jpg` and `-414.jpg`: these are the proposed thumbnails' composition, for the owner.
- `tests/unit/seamRules.test.ts`: the thief leaves only when the boss is at one hit; never twice in a session; the prize is returned by the first hit on him and by 20 s regardless.

### Lane 4. Idle and tempo (2.5 days; tonight: rungs to 6.5 s, tempo lock, exit intent; the knock and the pigeon demonstration tomorrow)

**Files.** `src/scenes/carnival/idle/idle.data.ts` (the rung times of P1; lure at most once per 40 s, half pay); `idleRules.ts` (pure: the rung for a stillness, given last input time and the lure's last use); `IdleShow.ts` (creatures notice, approach, peer; drives `targetFlight.ts` toward the crosshair during the lure through a new `attractTo(x, y, strength)` on `TargetField.ts`; fires the one shot); `src/scenes/carnival/tempo/tempo.data.ts` (window 8 s; floor 0.6, ceiling 1.5; ease 10% a second); `tempoRules.ts` (pure: pace from the press intervals; reaction-length scale as its inverse, clamped 0.6 to 1.4); reads in `waveDirector.ts` and `reactions.ts`; `src/scenes/carnival/exit/exitIntent.ts` over `MouseOutsideWatch.ts`.

**Acceptance.**

- `tests/unit/idleRules.test.ts`: rungs fire in order at their times and all cancel on input; the lure cannot fire twice within 40 s; no rung fires in a boss's weak phase.
- `tests/unit/tempoRules.test.ts`: a steady press every 1,500 ms settles at 0.6 to 0.7; every 250 ms settles at 1.4 to 1.5; a single burst does not move the pace more than 0.1; with no presses for 5 s the pace holds (idle takes over) and does not fall.
- The ledger test still passes at pace 0.6 and at pace 1.5 (fuses, gags and drops are on wall-clock time).
- In the pane: hands off the mouse for 7 s from a fresh start yields a chain of at least four from the lure's shot; moving the pointer out through the top edge after 20 s makes the next pending fuse or bottle arrive within a second, once.

### Lane 5. Soak-to-find and two props (2 days; tonight: critters and the ball)

**Files.** `src/scenes/carnival/hidden/hidden.data.ts` (per place: five spots as fractions of the backdrop, a visitor id each, the patch radius, shimmer every 20 s, nothing before 35 s); `hiddenRules.ts` (pure: given wash coverage samples of a patch, found or not; which spot shimmers next); `Hidden.ts` (reads the wash layer or, where Carnival has only blots, keeps its own coarse coverage grid of 32 by 18 cells fed by shot landings; pops the critter; the five jars); `src/scenes/carnival/props/Ball.ts`, `propRules.ts` (the ball's flight, the silent count, the best kept in the save under one new optional field).

**Acceptance.**

- `tests/unit/hiddenRules.test.ts`: a patch is found at 70% coverage and not at 40%; the shimmer never names a found spot; nothing is findable before 35 s.
- `tests/unit/propRules.test.ts`: the count shows only from the third consecutive hit; resets when the ball lands; the best persists.
- In the pane: painting the fence for three seconds after 35 s pops a critter into the first jar and logs `find/1/start`; the coverage grid costs under 0.2 ms a frame on the owner's Mac by the scene's frame meter.
- Save migration: an older save without the new field loads unchanged (`tests/unit/SaveManager.test.ts` gains one case).

### Order, and what the lead does

1. Lane M lands first (its event names and flags are everyone's contract); the other five start from its commit.
2. The lead merges in the order M, 1, 3, 2, 4, 5, hooks each into `CarnivalScene.ts` (which must stay under 300 lines: hooks go through `sceneHosts.ts`), and runs the ledger test with all arms on.
3. The lead plays it by hand, sound on, both ways up, each factor on and off, and writes down the second at which each factor first showed itself. A factor that cannot be noticed by the person who built it will not be noticed by a stranger: cut it from the test.
4. The owner's phone; the kid panel if a child is to hand (E6).
5. Nothing goes to Poki without the owner's word, and nothing Poki-visible happens between 01:00 and 07:00 GMT.

### The cut line

If the night runs short: M, 3 and 1 (in that order) are the build. 2 is a day. 4's tempo lock is half a day and can ride alone. 5 waits.

---

## 14. Honest odds

Every earlier report's odds were too high, including the two written three days ago. These are judgement, and I have tried to mark them down for that record.

**For this bundle on top of Carnival, at its first fit test:**

| Outcome                                                                        | Odds          | Reasoning                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The owner's son laughs in the first ten seconds                                | 8 in 10       | The cold open is built for exactly that, from parts that exist                                                                                                                                                 |
| Beats the best average on record (1m35s)                                       | about 60%     | Carnival alone was put at a little over half; fuses and the seam thief are aimed at the two places every build has lost people                                                                                 |
| Average reaches two minutes                                                    | about 35%     | Needs minute-two leaving to fall from about 58% to about 45%. Fuses, the Gong and a change of kind every 25 s are the first things we have ever built _for_ minute two                                         |
| Passes both bars                                                               | about 1 in 6  | Needs a quarter of players past three minutes averaging eight. Nothing in tonight's build is yet content for minutes five to eight; the second and third fuses and the interludes are, and they are tomorrow's |
| Passes within three tuning rounds                                              | about 3 in 10 | The factorial design means each round can actually learn something, which was not true of the last ten                                                                                                         |
| The factorial test tells us clearly that at least one factor works or does not | about 85%     | It fails only if Poki's Game Events cannot filter as expected or the names blow the budget                                                                                                                     |

**Why not higher.**

1. **The first-minute half may not be ours.** If a fit test's players bounce at 40 to 50% in a minute from _any_ new game, the best this can do is fix the conditional rates after it, and the average tops out near two and a half minutes without a heavy tail. One email settles it (appendix A).
2. **Flying targets have failed here twice** (the gig game's visitors; the Concert's pop-ups, which were among its most-left events). CORE_VERB says why this time differs. It may not.
3. **More things on screen is how 19m died.** Five lanes each add an object: a button, a gong, a sheet, jars, a ball. The ledger caps closures and tempo lock caps density, and the staging holds each back until its second (gong at 30 s, props at 35 s, first crack at 44 s). If the first frame of the merged build has more than five things on it, cut until it does not.
4. **Funny is not specifiable.** The pigeon, the compère and the flood are jokes described in prose. They become funny or not in a hundred small timings that a helper lane will not find and the owner's eye will.
5. **Nobody has heard any of it.** Section 7 is the cheapest section and the one with the least evidence.

**What would change my mind.**

- Poki says passing games lose under 30% in minute one: then our door (section 2) matters more than our minute two, and D1, D2 and D3 jump to the top.
- The `fuse` factor shows no difference at 120 s and 180 s with recordings showing players looking at the dome: then closure was not the mechanism, and I am wrong about the central claim of this document.
- Gong use is under 10%: it was not found; introduce it at 15 s with the hint hand and re-test before discarding it.
- The idle rungs show most leavers going at the 3 s rung: they were not watching, they had already gone, and P1 is decoration.
- `audio/on` is under a third: stop spending on anything that only ears receive, and put that day into shapes.

**The bet in one sentence.** Players leave when the game says "done" and stay while it says "not yet"; so say "not yet" about something they can see, at every second, and give them a button for boredom that is not the back button.

---

## Appendix A. Five questions for Poki (free, and worth more than a fit test)

1. For games that pass the Player Fit Test, what share of plays typically end in the first minute? (Is our 50% unusual, or is it the baseline, with our gap after it?)
2. Where do a fit test's players come from, and does the game's category or thumbnail decide who is sent?
3. What exactly does the fit test's playtime count? Does the clock that stops 60 s after the last press treat `PokiSDK.measure` calls or pointer movement as activity?
4. Can a thumbnail or a title be A/B tested before or during soft release, and will Poki look at three candidates?
5. Would a no-fail edition suit Poki Kids, leaving the main-site edition free to have a run that can be lost?

## Appendix B. What I read, and what I did not verify

**Read:** `docs/CORE_VERB.md` (sections 0, 1.4, 1A, 4.4.10 to 4.4.13, 5.8, 5.9); `docs/FINAL_STRATEGY.md` (sections 0 and 1 in full); `reports/data/summary.md` and `funnels.json`; the headings and trap list of `reports/Bigger ideas.md`; hard truths and section 6 of `reports/Poki research and backlog.md`; `src/systems/experiments.ts` and `.data.ts`, `sessionClock.ts`, `funnelCarnival.ts`, `loadingScreen.ts`, `index.html`; the file list and `arc.data.ts` of `src/scenes/carnival/`; `CLAUDE.md`.

**Not verified:** Poki's `shareableURL` and `getURLParam` (recalled, not re-read); whether Poki's own loader covers ours; whether Game Events can filter by the tagged names at the volume proposed; that an iPhone's silent switch mutes this game's audio (general behaviour of web audio on iOS, not tested on this build); the claim about what "Granny" means to Poki's children (an inference from that audience's well-known games, not a measurement); the share and funnel of the 21b test, which had not been read when this was written. Ideas already in earlier reports and reused here are credited where they appear (the lent best blaster; the egg's cousin, Drizzle; weather; the album's cousin, the scrapbook; thumbnails).

**Not played, not heard, not measured:** all of it.
