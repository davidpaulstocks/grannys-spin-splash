# Carnival jeopardy: hearts, knock-outs and coming back

22 December 2026. Written in answer to the owner: "I wonder if we need to rethink the jeopardy of this game. Do you need to clearly have lives that deplete or a health bar that gets destroyed? ... you start at the bottom with a certain amount of health, and as things happen to you, as you're hit, you lose lives, and you can die, and then revive and continue, and it becomes harder because you've got things blasting towards you ... make it feel and work world class." Later addition: "players should also occasionally be able to HIT a heart (or other valuable pickup) which boosts their lives back up."

Read with: `docs/CARNIVAL_RULES.md` (splash everything), `docs/CARNIVAL_LAUNCHERS.md`, `docs/CARNIVAL_CONTROLS.md`, `docs/BREAKTHROUGH_STRATEGY.md` (people leave at closure; the minute-two cliff; the factorial fit test), `docs/CARNIVAL_QA_2026-12-22.md`, and the code in `src/scenes/carnival/` (`CarnivalLosses.ts`, `BossMissiles.ts`, `MissileWarnings.ts`, `boss.data.ts`, `playArea.ts`).

Nothing here is built, played or measured. Facts about other games come from the sources linked; where a source is a fan wiki or a secondary write-up it says so, and anything recalled and not re-checked is marked _(verify)_.

---

## 0. The answer in one page

**Verdict.** Yes, build it, but not as "lives that end the run". Build **three hearts that Granny can lose to things thrown at her, a knock-out that is a pratfall (custard, not death), and a comeback that is one press away**. The evidence from the best short-session games says survival jeopardy lifts engagement when four things hold, and hurts it when any is missing:

1. **Every hit is earned and readable.** The player saw it coming, had a counter (shoot it down), and the game was fair about when it landed (telegraphs, one threat at a time early, mercy invincibility after a hit).
2. **Damage is recoverable by playing well, not by waiting.** Hearts come back by *hitting a heart* (the owner's addition), which turns healing into a skill shot and gives the low-health player a goal, not a sulk (Yoshi's Island's "mistakes must be made up for" model).
3. **The knock-out is never a full stop.** On Poki, people leave at closure (BREAKTHROUGH 1.1). A game-over card is the biggest closure there is. So the knock-out plays on the live stage, offers a free retry and a rewarded revive side by side, and carries on by itself after 5 s with the free retry.
4. **The youngest are quietly protected.** A child who keeps getting knocked out gets an extra heart slot, slower and fewer throws and more hearts, without being told (Crash Bandicoot's free Aku Aku mask; LEGO games' "lose some studs, carry on").

**The recommendation in ten lines.**

| Piece | What |
| --- | --- |
| Health | **3 hearts** (whole hearts only, no halves), shown top-right. A **bubble shield** soaks one hit. Hearts carry from world to world; a new world tops you up to at least 2; freeing the singer throws you +1 |
| What hurts Granny | Only **thrown things**: custard pies and mud balls from **lobbers**, a **swooper** that dives at her, and the **boss's bombs**. Never a character itself being hit, never a missed shot. One heart per hit |
| Counter | **Splash it.** Every threat is a target (pays, counts in the chain); shot in its last stretch it is a "Phew!" near-miss save with a bonus. No sideways dodge (the sling needs the thumb) |
| Telegraph | Wind-up wobble and an orange spark over the thrower, a dashed arc to Granny, an orange landing sign. At least 1.2 s of warning in the first world, never under 0.75 s anywhere. Threats are slow in the play area and fast only once past the play line |
| Pace | **One threat in flight at a time** in worlds 1 to 3; at most 2 in waves and 3 in a boss later. Waves 1 to 2 of the first world throw nothing |
| Hearts back | **Hit a heart**: a slow floating heart balloon, a stork carrying one, a rare golden heart (full refill + shield). Rubber band: none while full, about one every 35 s at 2 hearts, one within 6 s of dropping to 1 heart and every ~15 s after, slower and bigger |
| Knock-out | "SPLAT!" custard over the blaster, a 0.6 s slow-mo, Granny's hands shake it off. Card on the live stage: big green **retry** (restart this wave, or this boss phase, with full hearts) beside gold **clapperboard** (carry on right here with full hearts and a shield; once a world). Retry starts by itself after 5 s |
| What a KO costs | The wave (14 s at most) or the boss phase, and 10% of the coins, which spill out as bubbles you can pop back in the first 4 s after the retry |
| Old losses | **Keep** the coin thief (a comic, different kind of loss). **Replace** the boss missile's coin cost and its "Shhh!" silence with a heart. **Keep** the blocker's silence |
| Test | Factor `jeop` (off = today, on = this) replaces `gong` in the factorial; the heart pickups ride inside `jeop`; 14 new event names fit after trimming two survival marks |

**Honest odds.** Survival jeopardy is the most common engagement engine in the genre and it attacks exactly what the fit tests show (BREAKTHROUGH 1.5: "a model the player completes in forty seconds"; nothing to lose by leaving). But it also adds a new closure (the knock-out) and more things on screen, against the owner's own 21 December diagnosis that the game "slams" players with too much too fast. My guess: done as specified, 55 to 65% that `jeop-on` beats `jeop-off` on survival past 120 s; 20 to 25% that it hurts (knock-outs becoming exits). That is why it ships as an arm, not as a replacement.

---

## 1. Research digest

### 1.1 What the best games do

**Fixed shooters (Space Invaders, Galaga, Galaxian).** A small number of lives, lost to things that come *at* you, with a clear counter (shoot or dodge). Space Invaders added destructible bunkers near the bottom, which are both a shield and a clock (they wear away from both sides) ([Wikipedia: Space Invaders](https://www.wikipedia.org/wiki/Space_Invader)). Galaga's Boss Galaga can capture your ship with a tractor beam, costing a life; shooting the captor while it dives *rescues* the ship and you fly a dual fighter: a loss that is turned into a quest and a reward ([Wikipedia: Galaga](https://Www.wikipedia.org/wiki/Galaga)). *Lesson:* a loss that can be won back is stronger than a loss that is merely suffered.

**Fruit Ninja.** Classic mode: three strikes, lost when fruit falls unsliced; a bomb ends the run. Arcade mode has no strikes at all ([Wikipedia: Fruit Ninja](https://en.Wikipedia.com/wiki/Fruit_Ninja); [AppGamer modes guide](https://www.appgamer.com/fruit-ninja-hd/strategy-guide/game-modes)). Wikipedia and a 2013 blog say a lost strike is returned at every 100 points, which I could not confirm in the current app _(verify)_. *Lesson:* three is the canonical kid-readable count, shown as three icons; and the same game sold both a jeopardy mode and a no-fail mode to the same audience.

**Kingdom Rush (tower defence).** 20 lives; each enemy that leaks costs 1 to 6 by strength; **lives left set the stars** (18 to 20 three stars, 6 to 17 two, 1 to 5 one) ([Kingdom Rush Wiki: Lives](https://kingdomrushtd.fandom.com/wiki/Lives), fan wiki). *Lesson:* health that is also the grade gives every hit a meaning even when you do not die.

**Plants vs Zombies.** A single-use lawnmower at the end of every lane clears the first zombie to get through; only a second breach loses ([Wikipedia: Plants vs Zombies](https://www.wikipedia.com/wiki/Dr._Zomboss)). George Fan's GDC 2012 talk "How I Got My Mom to Play Through Plants vs. Zombies" is about teaching a non-gamer through play ([Game Developer write-up](https://gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)). *Lesson:* a visible one-time safety net turns the first mistake into a scare instead of a loss (our bubble shield; our first-world "near miss").

**Super Mario (2D and 3D Land/World).** The power-up *is* the health: a hit takes it away and you are small, not dead ([Super Mario Wiki: Health Meter](https://mariowiki.com/Health_Meter)). After a hit Mario blinks and cannot be hurt for a moment ([WPI DGMI wiki: invincibility](https://dgmiwiki.wpi.edu/mechanic/invincibility)). *Lesson:* mercy invincibility, shown by blinking, prevents the unfair "one mistake, three hits" chain ([TV Tropes: Mercy Invincibility](https://tvtropes.org/pmwiki/pmwiki.php/Main/MercyInvincibility); [Terraria wiki on i-frames](https://terraria.wiki.gg/wiki/Iframes)).

**Yoshi's Island.** A hit knocks Baby Mario into a bubble and a countdown starts; you must catch him back. The Game Developer analysis argues "every mistake has to be explicitly made up for", healing should take effort and sit slightly off the main path, and easily avoided attacks may hit harder than hard-to-avoid ones ([Health 101 with Professor Yoshi's Island](https://gamedeveloper.com/design/health-101-with-professor-yoshi-s-island)). *Lesson:* the owner's "hit a heart to heal" is exactly this, and it is better than regeneration.

**Crash Bandicoot.** After several deaths in a row the game starts you with a free Aku Aku mask (one extra hit), and the series keeps doing it (Crash 4 still does) ([Kotaku review of Crash 4](https://kotaku.com/crash-bandicoot-4-its-about-time-the-kotaku-review-1845237873); [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/Videogame/CrashBandicoot1996)). Claims that Crash 2 also slowed obstacles for struggling players come from a listicle only _(verify)_ ([WhatCulture](https://whatculture.com/gaming/10-secret-ways-video-games-play-you?page=2)). *Lesson:* silent dynamic difficulty, given as a visible gift (a shield), not as "easy mode".

**LEGO games.** No game over: dying scatters some studs, you respawn on the spot, and you can grab the studs back before they vanish; with adaptive difficulty, players who die a lot lose fewer studs ([LEGO Games wiki: Adaptive Difficulty](https://legogames.fandom.com/wiki/Adaptive_Difficulty); [Gamepressure: Skywalker Saga death](https://www.gamepressure.com/lego-star-wars-the-skywalker-saga/death/z3f9bb); [LaunchBox entry](https://gamesdb.launchbox-app.com/games/details/4589)). *Lesson:* the gold standard for children: the cost of failure is small, visible and recoverable by playing.

**Jetpack Joyride.** Vehicles are a free hit ("comparable to a mushroom"), and second chances come as rare prizes or items ([Destructoid review](https://www.destructoid.com/reviews/review-jetpack-joyride/); [Giant Bomb](https://giantbomb.com/wiki/Games/Jetpack_Joyride)). *Lesson:* a shield as a pickup is a reward that also reads as safety.

**Subway Surfers / Temple Run.** One hit ends the run; the "revive" costs keys or an advert. Store reviews show how much players resent a revive that fails after an advert ([App Store, Subway Surfers](https://apps.apple.com/bs/app/subway-surfers/id512939461), user reviews). *Lesson:* a rewarded revive must always work, at once, and must never be chained ("watch another").

**Archero / survivor-likes.** Red hearts drop from enemies and *persist on the field* so you can save them for when you need them; one revive per stage, by gems or advert; an angel offers healing or a stat when you are low ([Pocket Gamer tier list and guides](https://Pocketgamer.com/archero/tier-list/); [LevelWinner Archero 2 guide](https://www.levelwinner.com/archero-2-beginners-guide/)). Vampire Survivors' Floor Chicken heals 30 and is rare, from breaking light sources ([Epilogue Gaming](https://epiloguegaming.com/vampire-survivors-and-the-glory-of-floor-chicken/)). *Lesson:* healing is a pickup you choose to go and get, and "one revive per stage" is the accepted rate.

**Crossy Road.** One hit, no lives, and the eagle takes you if you dawdle ([Wikipedia: Crossy Road](https://en.wikipedia.org/wiki/Crossy_Road)). *Lesson:* one-hit runs suit games whose runs restart in under a second and whose whole point is the high score. Ours is a 25-world journey; one-hit is wrong here.

**Cuphead.** Pink objects can be parried: hitting them destroys the projectile and charges your super ([Cuphead wiki: Parry Slap](https://cuphead.fandom.com/wiki/Parry_Slap)). *Lesson:* make a threat something you can *hit for profit*. This is the splash-everything rule applied to danger.

**Brawl Stars / Archero-style hearts and regen.** Health regenerates after a few seconds out of combat _(verify)_. *Lesson:* regen suits long fights with cover; in a 14-second wave it would erase all stakes, so we do not use it.

### 1.2 Psychology and craft

- **Flow and dynamic difficulty.** Hunicke's Hamlet system watched supply and demand of health and ammo and adjusted them to keep players in the flow channel ([Hamlet paper](https://users.cs.northwestern.edu/~hunicke/pubs/Hamlet.pdf); [later DDA review](https://ar5iv.arxiv.org/html/2007.07220)). For us: the heart rubber band and gentle mode are a tiny Hamlet.
- **Near-miss.** Near-misses activate reward circuits and raise the urge to continue (Clark et al. 2009, *Neuron*, as summarised in [this review](https://link.springer.com/article/10.1007/s10899-016-9633-7)); a Candy Crush study found near-misses produced the strongest urge to keep playing of any outcome ([Larche et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5663799/)). Replications are mixed ([UBC thesis](https://open.library.ubc.ca/cIRcle/collections/24/items/1.0417326); [Kazemi 2020](https://pubmed.ncbi.nlm.nih.gov/31522339/)). Use: a projectile shot down at the last moment is a "Phew!" with a bonus. **Never** fake near-misses in anything gambling-like (Poki and children).
- **Telegraphing.** "If the player needs to dodge, block, or otherwise avoid damage, the player must first know the damage is coming"; readability is "what makes a fight feel fair"; cues are gesture, colour and sound ([Game Developer: Enemy attacks and telegraphing](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing); [Designing for difficulty readability in ARPGs](https://www.gamedeveloper.com/game-platforms/designing-for-difficulty-readability-in-arpgs)). Fakeouts are only fair when the cue is consistent ([Wayline](https://www.wayline.io/blog/the-art-of-the-fakeout-deceptive-combat-design)).
- **Children and failure.** Research on children's games is thinner than one would like. A CHI 2020 study with children who struggle with emotional regulation recommends keeping the cost of failure low, never taking away options the player already had, and feedback that reduces frustration ([Schneider et al., CHI 2020](https://equis.cs.queensu.ca/~equis/pubs/2020/schneider-chi-20.pdf)); usability work with young children finds most frustration comes from unclear cues, not from difficulty ([Barendregt and Bekker coding scheme](https://www.researchgate.net/publication/6613203_Developing_a_coding_scheme_for_detecting_usability_and_fun_problems_in_computer_games_for_young_children)). Designers interviewed about failure say "the game doesn't judge you" is the target feeling ([ACM FDG 2022](https://dl.acm.org/doi/fullHtml/10.1145/3555858.3555868)).
- **Poki and rewarded revives.** Poki's SDK order for a revive is `gameplayStop()` then `rewardedBreak()` then `gameplayStart()`; a rewarded break must be the player's explicit choice, announced beforehand, and resets the advert timer ([Poki SDK overview](https://developers.poki.com/guide/sdk-overview)). The requirements: a standard continue button always beside the rewarded one, shown at the same time, equal or larger, next to or above it; a prominent clapperboard icon; never green; no chained videos; rewards only when the SDK says so (nothing with an ad blocker, no custom "blocked" message); confirm the reward with a celebration and apply it automatically; and "frequent popups ... pushing players toward rewarded videos lower engagement" ([Poki requirements and quality](https://developers.poki.com/guide/requirements-quality)). Our own rules in CLAUDE.md section 11 match.
- **Haptics on the web.** `navigator.vibrate` works on Android Chrome but not on iOS Safari ([caniuse](https://caniuse.com/vibration); [W3C implementation report](https://w3c.github.io/vibration/reports/implementation.html)). Haptics are a bonus, never the only signal.

### 1.3 The ten most transferable lessons

1. **Three whole hearts, as three pictures.** The count a five-year-old reads without counting (Fruit Ninja's three strikes, Zelda's starting hearts). No halves, no numbers.
2. **Only what was telegraphed may hurt.** Every hit has a visible wind-up, a path and a landing mark, and a counter. Fair beats easy.
3. **The threat is also a target.** Shooting a pie out of the air pays and counts (Cuphead's parry, splash everything). Jeopardy and the core verb become one action.
4. **Heal by doing, not by waiting.** Hearts come back by hitting a heart (Yoshi, Archero, Vampire Survivors), not by regeneration.
5. **Rubber-band the rescue.** Hearts appear when you need them and not when you do not (Hamlet; Crash's mask). The low-health player gets a goal within seconds.
6. **One safety net, visible.** A bubble shield, like PvZ's lawnmower or Mario's mushroom: the first mistake is a scare.
7. **Mercy after a hit.** 1.5 s of blinking invincibility; never two hearts for one mistake.
8. **Failure costs a little, visibly, and can be partly won back.** LEGO's scattered studs: lose the wave and a tenth of the coins, pop the coins back.
9. **The knock-out is not a full stop.** Play continues on the live stage, a retry is one press, and it carries on by itself. Rewarded revive is optional, once a world, and always works.
10. **Silent help for strugglers, and health as a grade for the rest.** Gentle mode for repeated knock-outs (Crash, LEGO); hearts left can colour the stars or the rescue (Kingdom Rush) so stakes exist even for those who never die.

---

## 2. Critical read: would hearts hurt this audience?

Three ways it could hurt, from our own data:

1. **New exit point.** Every closure in ten fit tests became an exit (BREAKTHROUGH 1.1: half of leavers go within 3 s of their last score; 39% left at the Show's hand-over). A "game over" card is the purest closure. If the knock-out shows a still card that waits for a press, expect a spike of leaving at `jeo/ko`. **Answer:** the stage keeps moving, the retry is one press and starts by itself after 5 s, and the first frame after it has an open question (your spilt coins to pop back, the thrower who got you waiting with a grin).
2. **More, faster, louder.** The owner's 21 December diagnosis: "it all moves so fast ... you are slammed with everything ... players have no idea what they are supposed to be doing." Thrown things at Granny add speed and visual noise. **Answer:** one threat in flight at a time for the first three worlds; the first throw of the game is scripted to miss with "Phew!"; threats are slow and big; the first thrower appears only in wave 3 of the Garden. Jeopardy should make the player *slow down and watch*, which is what the owner wants.
3. **The youngest quit when they lose.** The audience reaches down to four. **Answer:** gentle mode (section 3.9), a knock-out that is slapstick, and costs small enough that a four-year-old who never shoots a pie still progresses (KOs restart a 14-second wave, never the world).

And one way the alternative is worse: the existing "losses that sting gently" (coins taken, a musician hushed) are invisible to most children: a number by the counter goes down, which they do not read. Hearts are the one loss every child on earth already understands. So the default is to build it, as an arm, with the protections above. If `jeop-on` loses on survival past 60 s, the fallback is the "hat stack" (BREAKTHROUGH M5): a streak drawn on Granny that tips and can be saved, with no knock-out at all.

---

## 3. The design for this game

### 3.1 What threatens Granny

Granny is the blaster rig at the bottom centre (`BarrelRig`), fixed in place; she aims, she does not walk. The play line (`playArea.ts`) keeps targets in the top 60% (upright) or 68% (sideways). Threats are the only things that cross the line on purpose.

Three attackers, all made from what exists (no new paintings needed for a first build; the projectiles are drawn in code and baked):

| Attacker | Who | What it does | Telegraph | Counter |
| --- | --- | --- | --- | --- |
| **Lobber** | Any grumpy baddie (`kind: 'baddie'`) chosen by the attack budget; the place's regulars (dust bunny, plug imp, mop, tumble dryer...) first | Stops in its lane, winds up, lobs one **custard pie / mud ball / soot puff** (by world) in a slow arc at Granny | 1.2 s wind-up: it squashes and stretches, an **orange spark** pops over its head, a soft "hup!" whistle rises in pitch; at release a dashed arc shows the path and an orange landing sign glows at Granny's feet | Splash the pie in the air (pays `SOAK_HIT_GOLD`, counts in the chain) or splash the lobber during its wind-up (it fumbles, the pie lands on its own head: a gag and a bonus) |
| **Swooper** | Flyers (seagull, pigeon, parrot, the place's birds) chosen by the budget, from world 2 | Rises to the top, hovers, then dives straight at Granny | Hover 1.0 s with wings flapping hard and the orange spark; a shadow on the ground under the play line grows as it comes | Splash it at any point: during the dive it pays double and tumbles away ("Save!") |
| **Boss bomb** | The boss (`BossMissiles`) | As today, but only some bombs are aimed at Granny (below) | As today (the landing sign), recoloured orange, only on bombs that will reach her | Splash it (today's `MISSILE_GOLD`) |

What does **not** hurt Granny: being near anything, a missed shot, hitting any character (splash everything stands), a thief stealing, a blocker sitting, a character escaping, the clock.

**The play-line rule for threats.** On a phone, the thumb covers the bottom band: whatever happens there is half hidden and cannot be shot (the sling's range starts near the line). So a threat travels **slowly through the play area** (where it can be seen and shot) and **quickly through the band** (0.25 s), and its landing sign is drawn just *above* the play line as well as at Granny. The decision is always made where the eyes are.

**Granny's hit zone** is a circle of radius 70 px around the rig's hands (smaller than the drawing, as shmups do), so a pie that visibly lands beside her misses with a "plop".

**Boss bombs under jeopardy.** Today a phase throws up to 10 bombs (`ring`), each costing coins. Ten hearts' worth is absurd. With `jeop` on (`PHASES_JEOP` in `boss.data.ts`), each attack marks at most **one bomb** as aimed at Granny (two in phase 3 from world 6); the rest fall wide and burst harmlessly on the ground with a "plop" and pay if splashed. Only aimed bombs get the landing sign. A boss fight is therefore at most about one dangerous bomb every 2.6 s / 2.0 s / 1.5 s by phase, each shootable.

### 3.2 Health model

| | Value | Why |
| --- | --- | --- |
| Hearts | **3**, whole | Readable at a glance; Fruit Ninja and Zelda precedent |
| Damage | **1 heart per hit**, every source | One rule. The Yoshi article's "easy to avoid hits harder" is real, but a child cannot learn a damage table; we use frequency and speed instead |
| Mercy | **1.5 s** of invincibility after a hit; the rig blinks; anything landing in it bounces off with a "boing" | No chain damage from one mistake |
| Bubble shield | Soaks the next hit, then pops with a cheer. From the golden heart, the rewarded revive and gentle mode. At most one | One visible safety net |
| Gentle slot | A **4th heart** slot in gentle mode only | Crash's mask |
| Regeneration | **None** during play | Hearts come back by hitting a heart |
| Between waves | No refill | Keeps stakes across a world |
| New world | Top up to **at least 2** (the singer you just freed also throws +1, so most arrive with 3) | A fresh hope at every seam, without erasing the journey |
| Carry | Hearts carry across worlds (`scene.restart({ placeId, gold, hearts })`) | Health becomes a long loop that spans the seam (BREAKTHROUGH M3's point: the seam must not be a full stop) |
| Grade | Optional: the freed singer's celebration counts hearts left ("3 hearts: golden curtain call") | Kingdom Rush: health as a grade, stakes even without dying. Phase 3, cosmetic only |

### 3.3 Hearts to hit (the owner's addition)

Hearts are targets like any other: **splashed, never punished**, and they follow splash everything exactly (they pay a little, count in the chain, play a note). The difference is only what a hit gives.

| Pickup | Looks and flies | A hit gives | When |
| --- | --- | --- | --- |
| **Heart balloon** | A big (130 px) red heart balloon with a white glint, a Cloud outline and a curly string; rises slowly from the play line and drifts up and across (speed 90, a third of a cupcake's); a soft sparkle trail and a two-note "ding-ding" when it enters | **+1 heart** (flies to the heart row with a chime; at full it gives a bubble shield instead) | The rubber band below |
| **Stork with a heart** | A friendly bird (from the place's flyers, tinted Cloud) crossing high with a heart parcel under it; the parcel is the target | **+1 heart**; the stork does a loop of thanks | Worlds 4 and on, as a variant of the balloon, so it does not get old |
| **Golden heart** | Gold, spinning slowly, three sparkles orbiting, a rising harp run | **Full refill + bubble shield** | At most once a world: in boss phase 3 if hearts are 2 or fewer, or after a chain of 8 if hearts are 1 |
| **Singer's thank-you** | When the cage shatters, the freed singer throws a heart to Granny | **+1 heart** (can overfill to a shield) | Every rescue |

**The rubber band** (`heartSpawn` in `jeopardyRules.ts`, pure, unit-tested):

- Hearts full (3 of 3, or 4 of 4 in gentle): **no heart balloons** (a rare bubble-shield balloon may appear once a world, so the full player still sees the kind).
- 2 hearts: about one balloon every **35 s** (jittered 28 to 42), normal size and speed.
- 1 heart: the first balloon within **6 s** of dropping to 1, then about every **15 s**; it is 1.2x bigger, 0.7x slower and stays 1.5x longer on screen.
- Gentle mode: every interval x0.7.
- Never during a knock-out, the boss intro, the cage climax or the freed beat; never two hearts on screen.
- A balloon that escapes is fine (a near-miss); the next one comes on schedule.

**Telegraphing "good".** Today's warnings (`MissileWarnings`, `HitFeedback`) are in `COLOUR.danger` red. Red is also the colour of a heart, and to a child red means heart. So under `jeop`, **danger becomes Heat Orange and Ink** (orange spark, orange landing sign, ink-dark pies), and **red-with-white-glint means heart**. Hearts never wear the grumpy red-brown ring of `TargetMark`; they wear a soft white glow. The first heart balloon of a session gets the painted hint hand pointing at it once.

### 3.4 Counters, fairness and the near-miss

- **Shoot it down.** Every threat is an assist entry for the aim (`aimLead.ts`, `controls/lock`): in its last 0.8 s above the play line an incoming threat takes **priority** in the sling's lock-on over everything except a lit padlock the player is already pulling at. The hit radius of a pie is 1.4x its drawing.
- **The fumble.** Splash a lobber in its wind-up and it drops the pie on its own head: the gag word, the baddie bonus and `THREAT_FIX_BONUS`.
- **Phew!** A threat splashed in its last 0.4 s before the play line (or a swooper mid-dive) gets a 150 ms slow-motion, the word "Phew!" (or a big tick picture: wordless), and double pay. This is the near-miss, earned.
- **No dodge.** Granny does not step aside: on a phone the one thumb is the sling (press anywhere, pull back), and a second gesture is a chord (CLAUDE.md 6.1 rule 4). A later option, if testing asks for it: a quick tap on Granny herself makes her duck for 0.4 s. Not in this plan.
- **No surprises from off screen.** A threat is never launched from outside the view, never within 2 s of a wave starting, never while a big banner is up (the banner queue), and never from a target the player cannot see (hidden, behind the cage).

### 3.5 Knock-out and revive

At zero hearts:

1. **The splat (0 to 0.6 s).** A custard pie (or the world's projectile) fills the lower screen over the blaster, everything goes to 0.5x for 0.6 s, the music drops through the low-pass (`fx.fullness`) to a single held chord, a comic "SPLAT!" and a slide whistle. Granny's hands wipe the blaster. No red flash, no word "dead", no tears: slapstick. The thrower who did it sticks out its tongue and stays on screen (an open loop: revenge).
2. **The choice (0.6 s on), on the live stage.** The stage keeps moving, dimmed to 55%. Two buttons, side by side, standard on the left or above:
   - **Green, big: the retry arrow** (`ButtonIcon` retry). Restarts *this wave* from its start (14 s at most), or, in a boss fight, the *current boss phase* (the boss keeps the damage done before it), with **full hearts**. A countdown ring round it fills over **5 s** and then presses it by itself.
   - **Gold, same size: the clapperboard** (`showClapperIcon`, never green, no label). After the video: carry on *right here*, nothing restarts, full hearts **and** a bubble shield, no coins lost. Offered **once a world** and only after the session's first 60 s of play. Touching the clapperboard stops the countdown. If no video plays (blocked, failed, closed early) **nothing happens**: the card stays and the retry still works, with no message (Poki's rule).
   - Poki events: `gameplayStop()` at the splat; on the clapper `rewardedBreak()` then `gameplayStart()` on the first frame back; on the retry `gameplayStart()` at the restart. Every key press swallowed while an advert runs (as today).
3. **What the free retry costs.** The wave or the phase, and **10% of the coins in the counter** (capped at the round's 25% loss cap, `ROUND_LOSS_CAP_SHARE`, together with thefts). The coins spill out of the counter as gold bubbles that float up during the first **4 s** of the retry; each one splashed returns its coins (LEGO's studs). Most children win most of it back, and the first seconds after a knock-out are busy and rewarding instead of sour.
4. **The mercy buff.** The retried wave has 0.8x threat speed and no threat in its first 4 s. A second knock-out in the same world turns on gentle mode.
5. **No commercial break** on a knock-out or a retry inside the first three minutes of a session (BREAKTHROUGH P6), and never two adverts in a row.

### 3.6 Escalation across 25 worlds and within a world

The attack budget is a table (`ATTACK_TABLE` in `jeopardy.data.ts`), read by `attackBudget(worldIndex, inRound)`. Waves are 1 to 5 of a round, then the boss.

| Worlds | Waves 1 to 2 | Waves 3 to 5 | In flight at once | Telegraph | Threat speed | Attackers | Boss aimed bombs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 (Garden) | none | 1 lobber per wave; the very first throw of the game always lands just short with "Phew!" | 1 | 1.4 s | 0.7x | lobbers | 1 per attack, phases 2 and 3 only |
| 2 to 3 | 1 lobber in wave 2 | 2 per wave | 1 | 1.2 s | 0.8x | lobbers, swooper from world 2 wave 4 | 1 per attack |
| 4 to 8 | 1 per wave | 2 to 3 per wave | 2 | 1.05 s | 0.9x | both; the stork appears | 1 per attack |
| 9 to 16 | 1 to 2 | 3 to 4 | 2 | 0.9 s | 1.0x | both, pairs from one side | 1, 2 in phase 3 |
| 17 to 25 | 2 | 4 to 5 | 2 (3 in boss) | 0.8 s | 1.1x | both, crossfire from two sides | 2 in phases 2 and 3 |

Floors: telegraph never under 0.75 s; never more than 3 threats in flight; never a threat in the first 2 s of a wave; the heart supply rises with the threat rate (the 35 s and 15 s intervals shorten by 10% per tier).

The target for a middling child, to be checked with the bot (section 6): about **one hit per world** in worlds 1 to 3, two to three in later worlds; a knock-out in fewer than **5%** of first-world attempts, **10 to 15%** of world attempts by world 5, **20 to 30%** by world 20. Gentle mode should hold a struggling child's repeat-knock-out rate under 10%.

### 3.7 The existing losses

| Loss today | Under `jeop` | Why |
| --- | --- | --- |
| Thief takes coins if ignored (`CarnivalLosses.steal`) | **Keep** | A different, comic kind of loss that gives coins meaning; a thief never hurts Granny |
| Boss missile costs 3% of coins (`missileLanded`) | **Replace** with one heart (aimed bombs only) | One threat, one consequence |
| Every second missile hushes a singer (`SILENCE_EVERY`) | **Remove** | Two consequences for one bomb is unreadable |
| Blocker silences an instrument | **Keep** | A spatial nuisance, not a hit on Granny |
| Boss gives up after 42 s, round retried with mercy (`BOSS_GIVE_UP_MS`, `BOSS_MERCY_PER_TRY`) | **Keep** | A boss can still be lost by time, separately from a knock-out |
| Round loss cap 25% | Keep, and the KO coin spill counts toward it | |

With `jeop` off, everything is exactly as today.

### 3.8 The boss: Granny's hearts against the boss's bar

The boss bar stays top-centre; Granny's hearts top-right. The fight becomes a race the child can read: their three hearts against its bar. Rules:

- The boss intro (2.4 s) is safe. If Granny has 1 heart at the intro, a heart balloon is **guaranteed** during the intro (still has to be hit).
- A knock-out in a boss fight restarts the current **phase** (checkpoints at 100%, 66%, 33% of its health), so a child never loses a nearly-won fight to one pie.
- The golden heart can appear in phase 3 (section 3.3).
- Splashing an aimed bomb counts a little toward the boss (5% of a weak-point hit), answering QA's O6 ("consider counting missile hits a little toward the boss").
- The boss's own giving up (42 s) still exists and is separate.
- **Big attacks: the lunge and the fast shot (2026-12-23, `src/scenes/carnival/bigattack/`; owner: "should the boss LUNGE DOWN and hit you, take a heart, every so often... Or blast you with a much FASTER projectile?").** On top of his bombs, now and then a slot of his attack rhythm is a big attack instead (`bigDue`, `BigAttacks.ts`), only when no bomb that can hurt is in the air, never two at once:
  - **Lunge:** he lifts and shakes, a red arrow grows and pulses just above the launcher with a dark shadow spreading under it, and a whoosh rises (1.0 to 1.4 s); then he swoops down onto the launcher (0.3 s) and back. Landing costs a heart through the usual path (`missileLanded`: the blink after a hit, the shield, the knock-out card and the rewarded revive are untouched).
  - **Fast shot:** a red lane flashes from him to Granny (0.6 to 0.75 s), then a hot streak flies down it at 1700 px/s, too fast to react to. A drawn-back throw that meets the streak in flight knocks it out of the air ("BLOCKED!", 20 gold); a lob only sparks off it.
  - **Counter:** a drawn-back (or PERFECT) throw landing on him while he winds up either one stops it: "COUNTER!", a heavy bonk, gold rings, he is knocked back, the hit does 2.5 times its damage (`COUNTER_MUL` 1.5 extra) and his weak point opens for the usual window. A quick lob only makes him flinch; his guard is up through the wind-up, so lobs tink.
  - **Escalation by world** (`BIG_TIERS` in `bigattack/bigAttack.data.ts`; the first one never before 5 s into the fight, past the 3.5 s grace; at least 6 s from one to the next; a phase change does not cancel one in progress, a knock-out retry or the gloat does):

    | Worlds | Lunge wind-up | Fast shot wind-up | First at | Cooldown | Most per fight | Order |
    |---|---|---|---|---|---|---|
    | 1 to 3 | 1.4 s | none | 8 s | (one only) | 1 | lunge |
    | 4 to 8 | 1.3 s | 0.75 s | 7 s | 8 s | 2 | lunge, fast |
    | 9 to 16 | 1.2 s | 0.65 s | 6 s | 7 s | 3 | lunge, fast, lunge |
    | 17 to 25 | 1.05 s | 0.6 s | 5 s | 6 s | 4 | fast, lunge, fast, lunge |

  - **Modelled** (`bossFightModel.ts`): the drawn-back player counters every one the fight lasts long enough to see (1 at the first three bosses, 2 later); the tap-spammer is hit by every one: 1 heart at the first three bosses, 2 in worlds 4 to 8, 3 in 9 to 16, 4 in 17 to 25 (a knock-out from world 9 on unless he catches a heart balloon), on top of the aimed bombs. Gentle mode does not soften the big attacks (its state is not exposed to them); the bombs it softens are the usual ones.
  - `?arm=skill:off` turns the big attacks off with the rest of the skill pass.
- **Skill, not spam (2026-12-23, `src/scenes/carnival/skill/`, arm `skill`; full account in `docs/CARNIVAL_CONTROLS.md`, "Skill: reload, quick lobs and the boss's guard").** The owner's son beat bosses by tapping them over and over. Now every throw is followed by a 450 ms reload (taps during it are ignored, the last 160 ms kept), a tap or click is a quick lob worth 0.35 of a full pull on the boss, a drag-back is worth 0.6 to 1.0 and a PERFECT (the ready ring) 1.4. The boss wears a **guard**: a steel lid over his weak point that comes off for 1.5 s after each of his attacks (1.7 to 1.6 s at the first three bosses); a quick lob on the lid goes tink (a sliver), a pulled throw cracks it, and a pulled throw while he is open does 1.3 times more. So the rhythm of his own attacks is the rhythm of the fight: wait out his throw (dodge or shoot down the aimed bomb), then hit him while the lid is off. Hit points are counted in full-pull hits (15 at the Garden, 19, 22, then 24 to 28). Modelled for all 25 bosses, big attacks included: a drawn-back player 12 to 19 s at the first three and 19 to 23 s after; a tap-spammer 2.7 to 3.0 times as long (3.0 to 3.7 with the rapid engine), so tapping costs hearts. The 42 s give-up is unchanged; a spammer reaches it at most bosses after the first, and with the `win` factor the villain gloats and the fight goes on with 12% off his bar, so a child who only taps still wins.

### 3.9 Gentle mode (automatic, silent)

`gentleFor(history)` in `jeopardyRules.ts`, pure. On when any of:

- 2 knock-outs in the same world;
- 1 knock-out in the first world;
- 3 hits taken in under 20 s.

What it does: a 4th heart slot appears (filled, with a little pop and a sparkle), a bubble shield is given, threat speed x0.75, telegraph x1.3, budgets halved (rounded down, minimum 0 in waves, 1 in a boss), heart intervals x0.7. Nothing on screen says "easy". It turns off after a world is completed with no knock-out (the 4th slot fades if empty, stays until lost if full). Reported once a session as `jeo/gentle/start`.

### 3.10 UI and feedback

**Placement.** Hearts sit in the **top strip, right side**, mirror of the coin counter top-left (the cage waits top-left under the counter; `cageLayout.ts`). They are never in the blaster's band (the bottom 40% upright / 32% sideways belongs to the rig, its flash and the thumb). The wave pips move from the top-right into a single row under the hearts, smaller.

```
UPRIGHT (414 x 896 css; 720-wide view)          SIDEWAYS (1280 x 720)
+--------------------------------------+        +--------------------------------------------------------+
| (coin) 1,240        [boss bar]  ♥ ♥ ♡ |        | (coin) 1,240          [ boss bar ]           ♥ ♥ ♡ (🛡) |
| [cage]                       . . o . |        | [cage]                                       . . o . . |
|                                      |        |                                                        |
|     (balloon ♥)     ~ ~ pie ~ ~      |        |    (♥ balloon)      lobber *spark*   ~ ~ arc ~ ~       |
|           lobber *spark*      \      |        |                                         \              |
|   creatures ... play area ...  \     |        |   creatures ... play area ...            \             |
|- - - - - - - - play line - - - -[!]- |        |- - - - - - - - - - - play line - - - - - -[!]- - - - - |
|                                      |        |                    ( Granny's blaster )                |
|            ( Granny's blaster )      |        |                          [!]                           |
|                  [!]                 |        +--------------------------------------------------------+
|        thumb zone (sling pull)       |
+--------------------------------------+
♥ full  ♡ empty  🛡 bubble shield  [!] orange landing sign (above the line and at Granny)
```

Sizes: each heart 44 px across upright, 40 px sideways (view units), 8 px apart; an empty heart is a Cloud outline with a faint Ink fill. All baked once (`bake.ts`), as every new on-screen shape must be.

**Losing a heart (about 0.8 s, all at once, then quiet).** The pie splats on the blaster (the existing ink-blot art, tinted custard yellow), the rig kicks down 14 px, a **screen-edge glow in Heat Orange** for 300 ms (no full-screen red flash), a camera shake of 6 px for 150 ms (not on `LOW_POWER`), a 40 ms vibration where supported (Android; iOS has none), a comic "oof" plus a cracked-plate sound. A heart **flies from Granny up to the row** and cracks there, so cause and effect are linked even for a child who never looks at the HUD. Then the rig blinks for the 1.5 s of mercy.

**At one heart.** The last heart beats (scale 1.0 to 1.15 at about 80 bpm) and a soft heartbeat thump sits under the band; the screen edge breathes faint orange every 2 s. That is all: no alarm, no red. It is the cue that a heart balloon is coming (and it comes within 6 s).

**Gaining a heart.** The heart flies from where it was hit into the empty slot with a sparkle trail, the slot pops 1.3x, a rising two-note chime in the band's key (the coin ladder's mechanism), and the rig glows pink for 300 ms.

**Shield.** A soft transparent bubble around the blaster's hands with a highlight that wobbles; it pops with a "bloop" and confetti when it saves you.

### 3.11 Telemetry

Through a new `src/systems/funnelJeopardy.ts`, using the same short fixed names style as `funnelBreakthrough.ts`. **Fourteen names:**

| Name | When |
| --- | --- |
| `jeo/hit/wave` | Granny loses a heart in a wave |
| `jeo/hit/boss` | Granny loses a heart in a boss fight |
| `jeo/low/start` | Hearts drop to 1 (once a world) |
| `jeo/ko/w1`, `jeo/ko/w2`, `jeo/ko/w3-5`, `jeo/ko/w6-12`, `jeo/ko/w13` | A knock-out, bucketed by world (5 names) |
| `jeo/revive/free` | The retry, pressed or automatic |
| `jeo/revive/ad` | A rewarded revive granted (only after the SDK confirms) |
| `jeo/gentle/start` | Gentle mode turned on (once a session) |
| `heart/got/complete` | A heart pickup hit |
| `heart/missed/complete` | A heart balloon escaped while hearts were below full |
| `heart/golden/complete` | A golden heart hit |

The most important read is Poki's **"Left" share after `jeo/ko/*`** (what share of plays ended right after a knock-out): under 20% is acceptable, over 30% means the knock-out is an exit and must be softened.

**Budget.** The Breakthrough names today already sit at about **118 of the 120** we allowed ourselves (72 tagged survival marks for 4 factors by 2 arms by 9 marks, 8 arm names, and about 38 others; see `experimentsFactorial.test.ts`). The 120 is our own budget, not Poki's. To make room without raising it: (a) `jeop` *replaces* `gong` in `BT_EXPERIMENTS` (gong is off in the carnival link already), so the tagged count does not grow; (b) drop the 15 s and 45 s survival marks (frees 16 names); (c) retire the three `gong/<n>` names while gong is not live. That gives about 19 free, of which jeopardy uses 14. Both budget tests must list the new calls.

### 3.12 The A/B plan

- **Factor `jeop`** (`JEOP_EXPERIMENT = { name: 'jeop', arms: ['off', 'on'] }`), dealt at 50% like the others, read through `btOn('jeop')`. **Off** is today exactly (coins and silences). **On** is everything in this document, heart pickups included. In the factorial it takes `gong`'s place: `open`, `fuse`, `tempo`, `jeop`.
- **Primary read:** the per-arm survival staircase (`exp/jeop-<arm>/alive-*`), especially the share alive at 120 and 180 s given 60 s. At 250 against 250 a 6-point lift at 180 s (from 10% to 16%) is clear (BREAKTHROUGH E1).
- **Secondary:** `jeo/ko/*` Left share; knock-outs per play by world; `jeo/revive/ad` per knock-out (expected 10 to 25%); `heart/got` against `heart/missed`.
- **The hearts pickup arm the owner asked for.** Hearts without jeopardy mean nothing, and a pickup arm inside `jeop-on` alone is read on 125 against 125, which can only see very large effects. So: **first test**, hearts are part of `jeop-on`. **Second test** (only if `jeop-on` wins), factor `hearts` with arms `flat` (balloon every 30 s whatever the hearts) and `band` (the rubber band), dealt only to `jeop-on` players with `jeop` forced on for everyone. Test links force either: `?arm=jeop:on`, `?arm=hearts:flat`.
- **Playtests** (qualitative, by arm through each recording's data file): watch where a child's eyes go when the orange spark pops; whether they shoot the pie or the lobber; what a hand does in the 5 s after a knock-out; whether anyone reads the red heart as a threat.

---

## 4. Where it touches the code, and the build plan

### 4.1 Modules

New folder **`src/scenes/carnival/jeopardy/`** (each under 300 lines; pure rules unit-tested):

| File | Does |
| --- | --- |
| `jeopardy.data.ts` | Every number above: hearts, mercy, shield, `ATTACK_TABLE`, telegraph and speed floors, heart intervals, KO spill share, auto-retry ms, gentle triggers and effects |
| `jeopardyRules.ts` (pure) | `attackBudget(world, inRound, gentle)`, `telegraphMs`, `heartSpawnDue(hearts, max, sinceMs, sinceLowMs, gentle)`, `gentleFor(history)`, `koSpill(gold, lost, cap)`, `isPhew(secondsToLine)`, `worldBucket(index)`, `topUpOnArrival(hearts)` |
| `GrannyHealth.ts` | Hearts, max, shield, mercy timer; `damage()`, `heal(n)`, `refill()`, `giveShield()`; emits events; no Phaser |
| `HeartHud.ts` | The heart row: baked full / empty / golden / shield pictures, crack, pop, beat |
| `Attackers.ts` | Picks lobbers and swoopers from live grumpy targets by the budget; runs wind-up and hover; hands the throw to `GrannyShots` |
| `GrannyShots.ts` | Pool of thrown things (pattern of `BossMissiles`): slow above the line, fast below, shootable, landing signs (reuse `MissileWarnings` with orange) |
| `projectileArt.ts` | Custard pie, mud ball, soot puff, baked |
| `DamageFx.ts` | Splat on the rig, edge glow, shake, haptic, flying cracked heart, blinking |
| `KnockOut.ts` | The splat beat and the two-button card (retry with countdown, clapperboard), the Poki calls, the coin spill |
| `HeartPickups.ts` | Spawns heart balloon / stork parcel / golden heart / shield balloon through the field by the rubber band |
| `jeopardyArm.ts` | `jeopOn()` over `btOn('jeop')` |

Touched:

| File | Change |
| --- | --- |
| `targets.data.ts` | `TargetKind` gains `'heart'`; rows `heart_balloon`, `heart_stork`, `golden_heart`, `shield_balloon` (weight 0: only `HeartPickups` throws them) with drawn stand-in art |
| `CarnivalHits.ts` | A hit on a `heart` heals; a hit on a thrown thing pays and removes it (Phew check); a hit on a winding-up lobber triggers the fumble |
| `CarnivalLosses.ts` | `missileLanded` routes to `GrannyHealth.damage` when `jeopOn()`, else today's code |
| `boss.data.ts`, `BossMissiles.ts`, `CarnivalBoss.ts` | `PHASES_JEOP` with an `aimed` count per attack; bombs carry `aimed`; phase checkpoint on KO; bomb hits count a little toward the boss |
| `MissileWarnings.ts`, `HitFeedback.ts` | Orange instead of red when `jeopOn()`; warnings only for aimed bombs |
| `carnivalState.ts` | `hearts`, `maxHearts`, `shield`, `koThisWorld`, `adReviveUsed`, `gentle`, `hitsRecent` |
| `CarnivalScene.ts`, `CarnivalBase.ts` | Build and update the jeopardy pieces behind `jeopOn()`; pass `hearts` through `scene.restart`; KO pauses spawns |
| `waveDirector.ts` | `retryWave()` (restart the current wave); no throws in a wave's first 2 s |
| `CarnivalHud.ts` | Wave pips move under the hearts |
| `aimLead.ts`, `controls/lock/*` | Thrown things as assist entries with late priority |
| `freed/FreedBeat.ts`, `CageFinale.ts` | The singer's thank-you heart; arrival top-up |
| `carnivalDebugApi.ts` | `hearts(n)`, `ko()`, `throwAt()`, `heart(kind)`, `gentle(on)` |
| `src/systems/experiments.data.ts`, `btFactors.ts` | `JEOP_EXPERIMENT` replaces `GONG_EXPERIMENT` in `BT_EXPERIMENTS`; `BtFactor` gains `'jeop'`; carnival link default `on` |
| `src/systems/funnelJeopardy.ts` (new), `funnelBreakthrough.ts` | The 14 names; survival marks lose 15 and 45 |
| Tests | `jeopardyRules.test.ts`, `grannyHealth.test.ts`, `heartSpawn.test.ts`, budget tests updated, `splashRules.test.ts` extended (a heart hit pays and is never a penalty) |
| Loop ledger (`loopLedger.ts`, if built) | `hearts` as a long loop kind, `heart` as a medium one |

Art: none required. Drawn and baked stand-ins for the pies, hearts, stork parcel and shield. A painted heart balloon and custard pie from the owner's Flow project would be a later polish (not part of this plan; art is not edited here).

### 4.2 Phases (for a Sonnet helper)

**Phase 1: hearts and the knock-out, in the boss only (size M, about 1 day).**
`jeopardy.data.ts`, `jeopardyRules.ts` (budget, gentle and spawn functions can be stubs), `GrannyHealth`, `HeartHud`, `DamageFx`, `KnockOut` (both buttons, countdown, Poki calls, coin spill), `PHASES_JEOP` with aimed bombs and phase checkpoints, `CarnivalLosses` routing, orange warnings, the `jeop` factor and the 14 funnel names, debug hooks. **Done when:** with `?arm=jeop:on` a boss fight can knock Granny out; retry and clapperboard both work (clapperboard tested with the SDK's no-video path doing nothing); `?arm=jeop:off` is byte-for-byte today's behaviour (a test asserts the losses path); unit tests for health, checkpoints and the budget; screenshots at 414x896 and 1280x720.

**Phase 2: attackers in the waves (size L, about 1.5 days).**
`Attackers`, `GrannyShots`, `projectileArt`, the escalation table, telegraphs (spark, arc, two landing signs, slow-above/fast-below), shoot-down with assist priority, the fumble, Phew!, mercy invincibility, the scripted first near-miss, `retryWave`, gentle mode. **Done when:** a child-paced bot (QA harness: a shot every 0.85 s, 75 to 80% on target, now also shooting threats it can see) shows the section 3.6 knock-out targets in worlds 1, 5 and 20 within a factor of 1.5, and gentle mode halves repeat knock-outs; the loop ledger (if present) still passes; no frame over 2 ms added at 414.

**Phase 3: hearts to hit and the long loop (size M, about 1 day).**
`HeartPickups` (balloon, stork, golden, shield balloon), the rubber band, the boss-intro guarantee, the singer's thank-you heart, carry and arrival top-up, the low-heart heartbeat and edge breathing, gain and shield effects, haptics, the first-heart hint hand, the optional hearts-as-grade on the freed beat, and the second-test `hearts` arm (defined, not live). **Done when:** a bot at 1 heart is offered a heart within 6 s every time; no heart appears at full; hearts survive a world change; budget tests pass with every new call.

Total about 3.5 days of helper work plus checking. Each phase is shippable behind the arm.

---

## 5. Risks and what to playtest

| Risk | Sign | Answer |
| --- | --- | --- |
| The knock-out becomes the new exit | Left share after `jeo/ko/*` above 30% | Shorten the splat, start the auto-retry at 3 s, make the first KO of a session a free on-the-spot revive with 2 hearts |
| Too much on screen (the owner's "slammed") | Recordings: hands freeze, shots scatter when a spark pops; more first-minute leaving in `jeop-on` | First world: drop to one thrower in waves 4 and 5 only; lengthen telegraphs |
| Threats hidden under the thumb | Hits that recordings show the player never looked at | Push the decision zone higher: threats slow further above the line; landing sign larger |
| Children read the red heart as danger, or orange as nothing | They avoid hearts or ignore sparks | Hint hand on the first of each; stronger sound cues (rising "hup!", sparkly "ding") |
| The youngest stall | Repeated KOs in the Garden; `jeo/gentle/start` in many plays | Gentle mode earlier (first hit in world 1 gives the shield); more Garden heart balloons |
| Rewarded revive feels pushy | Many clapper offers, few taken; Poki review comments | Once a world and after 60 s already; can go to once a session |
| Revive fails after a video (the Subway Surfers complaint) | Any `rewardedBreak` true without `jeo/revive/ad` | Grant inside the SDK callback, unit-test the path |
| Balance drift across 25 worlds | Knock-out rate far off section 3.6 | `ATTACK_TABLE` is one table; the bot reads it |
| Frame cost on phones | Spikes with many thrown things and warnings | Pools capped (3 threats, 3 signs), everything baked, no effects on `LOW_POWER` beyond the essentials |
| The name budget | Budget test fails | Section 3.11's trims; no lane adds a name without the lead |

**What to watch in the first playtest (by arm):**

1. When the first orange spark pops, does the child look at it? Do they shoot the pie, the lobber, or neither?
2. When a heart is lost, does the child look up at the row, at Granny, or nowhere?
3. At one heart, do they chase the heart balloon? Do they hit it?
4. After a knock-out: press retry, press the clapperboard, wait for the auto-retry, or leave? How long until the next shot?
5. Does the session in `jeop-on` slow down (fewer wild shots, more watching), which is what the owner wants, or speed up into panic?

**What cannot be known before a fit test:** whether Poki's older players (the 7 to 14 core) find three hearts too few or too many; whether stakes lift minutes three to eight, where the bar is decided (BREAKTHROUGH 1.2); and whether the knock-out is felt as a pratfall or as a failure. Those are exactly what the `jeop` factor is for.

## 6. The boss mercy and the visible finish line (2026-12-24)

The owner: "sometimes when you die in a boss fight, the boss is on its last legs, the boss looks like it's about to die, but then you're actually the one who dies and you have to start again, which is quite confusing." Built on branch `mercy1` (`src/scenes/carnival/jeopardy/mercy/`; numbers in `mercy.data.ts`, rules in `mercyRules.ts`, unit-tested in `tests/unit/bossMercy.test.ts`):

1. **Mercy.** When the villain is at or under 25% of his health (`MERCY.bossShare`) and a thrown thing would take Granny's last heart, she is not knocked out. The hit still lands (custard, shake, thump), a golden heart bursts from her hands and flies to her one heart left, she blinks safe for 2.6 s (`MERCY.safeMs`; a plain hit gives 1.5 s), and the villain reels: his bombs in the air burst and his next attack waits 1.8 s (`MERCY.staggerMs`). Once a fight (a second would-be knock-out in the same fight is a knock-out), never in a fight where the rewarded revive refilled her hearts, and a forgiven hit does not count toward gentle mode (no help on top of help). No words, no new funnel event. Hook: one line at the top of `Jeopardy.hurt()`.
2. **The finish line.** A villain at or under 25% shows he is about to fall: three gold dizzy stars circle his head, sweat flies off him (not on `LOW_POWER`), he totters (harder while he reels), and the boss bar pulses gold (`BossFinishLook.ts`, attached from `btHook.ts`; it works with hearts off too). The music already reads his health through `bossHit`.
3. **Coming back.** A knocked-out Granny's free retry keeps the villain's health as it stood (it used to put him back to the start of his phase: a knock-out at 60% gave him back up to 66%); the rewarded revive also takes the gloat's head start (12%, `headStartHp`) off him so a video is still worth more than the free retry (`comeBackHp`). His health never rises on a come-back.
4. **Balance (modelled, not played).** A heart model over the paper fight (`fightBoss`, three hearts, heart balloons caught 60% of the time, aimed bombs landing with chance 0.25 for the skilled profile and 0.4 for the tap-spammer, 120 runs a boss): knock-outs with him above 25% are unchanged; fights whose first knock-out comes with him at 25% or less fell from 274 to 19 of 3,000 (skilled) and 78 to 27 (tap-spammer); the tap-spammer is still knocked out in about 95% of fights in this harsh model. The old phase reset gave back about two health bars a fight to a tap-spammer; keeping his health cuts that model's knock-outs to under a third.
