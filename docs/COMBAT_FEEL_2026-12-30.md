# Combat feel, 30 December 2026: why a hit does not feel like a hit, and the plan to fix it

Strategy and game-feel review of the Carnival's core verb (aim, pull, release, flight, hit or miss, the target's reaction, the reward) for phone-first play, written 30 Dec 2026 after the owner's iPhone play: "the combat feels underwhelming... it doesn't feel like a direct hit when you hit either a small enemy or a big baddie." Read-only on source. Nothing on Poki was opened or changed.

**How it was made.** I read the docs named in the brief and the hit, boss, flight, 3D and sound code. I then recorded the live game frame by frame in headless Chrome at 390x844 with touch events, hand-stepped at 60 frames a second so that every drawn frame was photographed, with a log of every feedback call beside each frame: 2,567 frames of the Garden and 2,842 of the Kitchen, from a fixed snapshot of `main` at `2a4078c0` (after the `fastfirst`, `minions`, `ammoart` and `surprise` merges). I rendered the game's own hit sounds offline and measured them. Three research helpers gathered sources on game feel; I checked the load-bearing ones myself (section 4 says which).

**Not covered here** because other helpers have them today: how the minions look, the bosses' thrown things, the big surprise characters and the launcher ladder. This document is about what happens between the finger and the hit.

**Limits, stated once.** The player was a script: taps and one closed-loop pull, on a first-ever save. No sound was heard; sound was measured. No real phone, thumb, speaker or phone graphics chip was involved. Frames stepped at 60 Hz show what the game draws, not what a phone at 15 frames a second shows. Vibration could not be exercised (a scripted touch gives the page no user activation). The boss's final blow was reached by standing his health gates down by hand. The Kitchen's boss was not captured (my taps were drawn onto creatures in front of him). Every effect on retention below is judgement.

---

## 0. One page

**The verdict.** The owner is right, and the frames show why. The game has more feedback systems than most shipped games (layered hit sounds tuned to the band, a chain ladder, a hit-stop, a 3D camera, exits, coins, haptics), and on a phone almost none of it arrives at the moment and place of the hit. What arrives is a pile of coins. The work is not to add more effects. It is to order them, to size them for a phone, and to stop treating every phone as a weak one.

**Ten findings** (section 3 has the evidence for each):

1. **The reward covers the impact.** Coins, gold bars, the "+N" and stars spawn on the frame of the hit, at the hit, over the creature. A kill reads as loot appearing (`reports/combatfeel-04-tap-kill-crop.jpg`).
2. **There is no impact frame.** The mean brightness at the hit point on the frame of a kill goes down, not up (minus 3 to minus 11 of 255 in the four kills measured). The creature's hit flash is dead code: `CarnivalTarget._flash` is set and counted down and never drawn.
3. **The target leaves before it reacts.** A killed creature is "flung" on the same frame (all four kills captured), at up to 1,500 px a second, up the screen into the busiest part of the picture. Its squash is never seen. The 50 ms hold freezes a frame in which it is already under coins.
4. **A miss reads better than a hit.** A miss leaves a clean blue splat that grows to about 60 css px on open lawn. A hit's splat is about 20 css px under the coins: for the same bomb the code draws a miss's crown two and a half times the size of a hit's (`reports/combatfeel-11-hit-versus-miss.jpg`).
5. **Every phone gets the weak version.** `LOW_POWER` means "a touchscreen with a coarse pointer", so an iPhone 15 gets no camera kick, no impact light, a smaller ring, half the droplets, no stage shake, no bomb smear, no slow motion or zoom on the boss's last hit and, outside the Garden, no hit-stop at all. The Garden's own calm and one-bomb cuts then halve it twice more: a kill that asks for 14 droplets draws 2.
6. **The hit is small and the eye is pulled away from it.** A hit changes about 60 to 90 css px of a 390x844 screen. The biggest thing that changes on a hit is the chain number beside the launcher, in the bottom third.
7. **The sound is thin and sits under the band.** A kill peaks at 0.43 against the band's 0.73 to 0.83; its noise burst is gone in 30 ms; what lasts is a soft note of about 390 Hz. Two thirds of the boss body hit's energy is below 250 Hz, which a phone's speaker barely plays. Nothing ducks the band. On an iPhone with the ringer switch off, Web Audio plays nothing at all, and the game does nothing about it: the owner may have judged the combat in silence.
8. **On the boss the splash is not where the hit is.** The bomb bursts at his feet on the lawn row; the gold weak-point ring is on his head, about 120 css px higher. His reaction is a pose swap and a swing. His hearts are 16 css px each at the top of the screen (`reports/combatfeel-08a-boss-hit-full.jpg`).
9. **Every boss hit is the same hit.** A tapped hit, a second tapped hit and a 66% pulled throw each took exactly 1.765 of his 18 health. The rubber band's floor makes the kind and place of a throw irrelevant in the first worlds, and his "stands" then hold his health for three to eight hits. Nothing a player does can be a better hit.
10. **Nothing answers the finger until it lifts.** A tap throws on release. On touch-down nothing on screen changes.

**The plan in six lines** (section 5):

1. **Impact first, reward second.** Contact frame: a white flash on the creature, one big painted splat, the creature squashed and held for 70 ms (the creature only; the world and other bombs run on), a short kick of the whole picture along the throw. Coins and numbers 100 ms later, from where it stood.
2. **Phones are not weak.** Effects follow the measured tier (`tierNow()`), not the touchscreen. Slow phones get a designed minimum (flash, squash, sound, buzz), not a silent one.
3. **A hit you can hear on a phone speaker.** Click, a 250 to 700 Hz body, a wet tail; a kill sounds different from a hit; the band ducks 3 dB under it.
4. **The boss shows what you did.** The burst lands where the hit counts, a spark flies to the heart that breaks, hearts twice the size, a piece of him comes off at each heart, and the last blow gets its freeze, slow motion and zoom on phones too.
5. **Exits you can watch,** including the screen splat: now and then a soaked creature smacks flat against the glass and slides off.
6. **Feedback that does not depend on the frame rate:** the flash and the kick as compositor-run page layers, sound and vibration, so a phone at 15 frames a second still gets a crisp hit.

**First work package:** WP-C0 (two and a half hours of seams and the feel tier) and then **WP-C1, "Impact first, reward second"**. It answers findings 1 to 4 and 6, needs no new art to start, removes sprites from the hit frame instead of adding them, and every other package builds on its hooks.

**Dealt or not.** Ship the feel work for everyone with kill switches: it is a quality floor the owner has asked for, and 500 plays cannot see its likely size. Deal only what changes rules: `splash` (already planned) and `crit` (weak-point hits count more). Section 8.

**Honest odds.** That the owner says "that feels like a hit" after WP-C0 to C4, with his sound on: about two in three. That feel work alone moves the fit test's average by ten seconds or more: about one in five. That it passes the test by itself: under one in twenty. It is necessary and not sufficient; the assessment's pace and growth packages still carry the average.

---

## 1. What happens now, frame by frame

All timings are from stepped frames (16.7 ms each). "css px" are pixels of the 390x844 screen. The launcher in hand is the Shark Soaker, whose flight `fastfirst` made fast and flat this afternoon.

### 1.1 The throw

| Moment | What the game does | What can be seen on a phone |
|---|---|---|
| Touch down (tap) | Nothing. `SlingControl` takes the press and waits | Nothing changes |
| Touch down (pull) | After a short dead zone (about 12 css px) the band stretches; a power tube, a reticle on the lawn, a landing ellipse, a gold lock ring on the creature, the launcher's ring and, at full pull, a second ring all show; a creak sound and short buzzes follow the pull | Six aiming marks at once (`reports/combatfeel-05a-pull-aim.jpg`) |
| Release | The throw is made on touch-up. The bomb is drawn on the next frame (17 ms). Band whip, launcher jolt of 9 px, muzzle splash, twang and whoosh; the 2D camera zooms 0.4 to 1.2% for 130 ms; after a pull the 3D eye lunges in by up to 10% of its distance | The bomb leaving. The zoom is 2 to 5 css px at the screen's edge and cannot be seen |
| Flight | 183 to 250 ms to a creature (217 ms after a full pull; 483 ms to empty lawn at mid-depth), nearly flat. The bomb is the launcher's own shape, about 28 css px in the Garden with the level's size perk and about 14 css px in the Kitchen, with a pale halo and a short trail | A small blue shape for about twelve frames |

### 1.2 A kill on a small creature (ordinary tap, 7 s into a session)

Frame sheets: `reports/combatfeel-03-tap-kill-full.jpg` (four whole screens), `reports/combatfeel-04-tap-kill-crop.jpg` (every frame, 1:1).

| ms after the hit | What the code does | What is on screen |
|---|---|---|
| 0 | `water.burst` (a crown, a stain on the creature, a puddle on its row, drops); `hitReact` (squash); `impact.hit` (returns at once in the Garden); `fx.ring` (returns at once in the Garden); the creature is set `flung`; `fx.coins` with gold bars and coin stacks; "+364"; `fx.splash(14)` (2 droplets after the cuts); `impact.kill` (one ring at 65%); `fx.kick` (returns on a phone); a 50 ms hold of the whole world; 13 sound sources started | The bomb is gone. A "+364", a gold bar and a coin stack sit on the creature. A few blue dots under it |
| 17 to 33 | The flung body knocks its neighbours: three more kills in one frame, each with its own coins and number | "+830", more bars, blue stars. No creature can be made out |
| 50 | The hold ends | |
| 83 | The 3D eye's dolly peaks at 7% of its distance | Not visible: the play plane is pinned, so the creatures and the 2D layer do not move |
| 100 to 300 | Coins fly to the purse and its number counts up; the chain count beside the launcher swells ("x4" to "x5" to "x8"); the splat fades | A drifting pile of coins and bubbles; the brightest change on screen is the gold "x8" by the launcher |

The first throw of a first-ever session gets a special (a 60 ms hold, 150 ms of slow motion, a 6% camera lean, a gold ring): `reports/combatfeel-01-first-throw-390x844.jpg`, `-02-first-throw-impact-crop.jpg`. It is the best hit the Garden shows, and it is still coins over the creature.

### 1.3 A miss

A tap on open lawn, 365 logical px from any creature (`reports/combatfeel-06-miss-crop.jpg`). The bomb lands on the row for that height, 116 logical px below the touched point. A blue crown grows from about 15 to about 60 css px over 200 ms and fades by 730 ms; a puddle ring; three drops; a splash and a plop; the 3D eye's landing kick; the chain goes from 29 to 28. No word, no near-miss cue (nothing was within its 70 px). It is the clearest single event in the whole capture.

A tap within 34 css px of a creature's hit circle is drawn onto that creature (`touchfix.data.ts`, `tapPadCssPx`), so on a phone a tapper seldom sees a miss at all. My first attempt at "a miss" was a hit for that reason.

### 1.4 A creature that takes three hits

`reports/combatfeel-07-three-hit-first-hit.jpg`. The first hit: "+25", three small drop pips over its head, a blue stain over the body, a hop of 54 logical px that settles in 280 ms. No hold. With no coins in the way this reads better than a kill. The kill (a bullseye): 50 ms hold, 150 ms of slow motion, "+2,769".

### 1.5 The boss

A tapped hit on Baron Crow-Bar (`reports/combatfeel-08a-boss-hit-full.jpg`, `-08b-boss-hit-strip.jpg`):

- The bomb's burst is drawn at logical (725, 215), his waist, on the lawn row. The hit is counted at (768, minus 6), on his head. The gold ring stays on his head; the water lands 120 css px below it.
- He swaps to a hurt picture for 280 ms and swings. A 50 ms hold. A few gold droplets. The word "BULLSEYE!" is asked for and cut by the simple screen. No ring (the Garden cuts it), no kick (a phone).
- His health went 18 to 16.24. About half of one of six 16 css px hearts changed at the top of the screen.
- A second tap lower on his body, and a pull at 66% power, each took the same 1.765.

The final blow (`reports/combatfeel-09a-boss-final-blow.jpg`, `-09b-boss-after-the-fall.jpg`): the defeat's 260 ms hold is cut to 140 ms; the slow motion (400 ms), the 7% zoom and the white-gold wash are all skipped on a phone; a red ring, a coin rain, then a good eight-second sequence of a counted-up gold plate, the chest, the new launcher, the padlock and the freed singer's card. The celebration is strong. The blow that earns it is one pose swap.

### 1.6 The Kitchen

`reports/combatfeel-10a-kitchen-kill-crop.jpg`, `-10b-kitchen-kill-full.jpg`. The pale floor makes everything easier to read. There is no hold at all (`hitFreezeMs` gives a phone nothing outside the Garden). The kill of a crown on a toaster is, again, a coin stack and "+93" placed over the target on the frame of the hit.

### 1.7 The numbers in one table

| | First throw | Tap kill | Pulled kill | Miss | 3-hit, first hit | Boss hit | Boss final blow | Kitchen kill |
|---|---|---|---|---|---|---|---|---|
| Flight, ms | 217 | 250 | 217 | 483 | 200 | 200 | 183 | 183 |
| Hold of the world, ms | 60 | 50 | 50 | 0 | 0 | 50 | 260, cut to 140 | none |
| Slow motion, ms | 150 | 0 | 0 | 0 | 0 | 0 | 0 on a phone | 0 |
| 2D camera shake | no | no | no | no | no | no | no | no |
| 2D camera zoom, peak | 1.06 | 1.008 | 1.012 | 1.008 | 1.008 | 1.008 | 1.008 | 1.000 |
| 3D eye dolly, peak | 0.046 | 0.073 | 0.106 | 0.067 | 0.046 | 0.078 | 0.015 | 0.050 |
| Target on the hit frame | flung | flung | flung | | hops | hurt pose | defeat pose | coin burst |
| Coins or "+N" on the hit frame | yes | yes | yes | | yes | number | coin rain | yes |
| Brightness at the hit point on the hit frame (of 255) | -10.8 | -3.4 | -7.5 | -11.5 | -4.8 | -3.0 | -44.3 | not measured |
| Sound sources started on the hit frame (band notes included) | 28 | 13 | 20 | 5 | 12 | 9 | 10 | 7 |

The hit's own sound layers start 4 ms after the hit (`HIT_LEAD_S`). Sound is not late. Section 1.8 says what it is.

### 1.8 Sound, measured offline

The game's own `planHit` and `scheduleHit`, rendered at the game's levels (hit bus 0.5, master 0.65). The band's peak is 0.73 to 0.83 (`docs/GARDEN_SOUND_2026-12-29.md`).

| Hit | Peak | Length to -20 dB, ms | Under 250 Hz | 250 to 700 Hz | 700 Hz to 2 kHz | 2 to 8 kHz |
|---|---|---|---|---|---|---|
| Soft kill (a small creature) | 0.43 | 161 | 0% | 50% | 28% | 19% |
| Soft kill at chain 6 | 0.46 | 73 | 0% | 1% | 57% | 37% |
| Hard kill | 0.44 | 105 | 0% | 38% | 47% | 13% |
| Balloon kill | 0.38 | 112 | 0% | 37% | 45% | 15% |
| Heavy kill (a big one) | 0.48 | 278 | 56% | 24% | 11% | 9% |
| Boss, weak point | 0.43 | 590 | 33% | 14% | 47% | 6% |
| Boss, body | 0.39 | 201 | 64% | 22% | 11% | 2% |
| Boss, guarded (the tink) | 0.21 | 301 | 0% | 0% | 96% | 4% |

Read plainly: every hit peaks 5 to 6 dB under the band's loudest. The splat's noise decays in 30 ms (`hitVoices.data.ts`), so what a player hears of a small kill is a quiet falling note of about 390 Hz that lasts a sixth of a second, and at a long chain a 73 ms tick. The heavy and boss hits put a third to two thirds of their energy where a phone speaker is weak. There is no wet tail and no ducking. The recipes were tuned so that hits are bright enough for a phone and sit under the band on purpose; the result is hits that are present and small.

### 1.9 What a phone is denied

Read in code; `LOW_POWER` is true on any touchscreen with a coarse pointer (`src/config.ts`), and my capture confirmed it true at 390x844 with touch.

| Effect | A mouse | Any phone or tablet | Where |
|---|---|---|---|
| Camera kick on a kill | 70 ms shake (in the Garden only for big ones) | never | `CarnivalFx.kick` |
| Impact light: glow, core, starburst | yes outside the Garden | pool of 0 | `impact/ImpactFx.ts` |
| Shock ring | full | 65% | same |
| Droplets and confetti | n | half | `CarnivalFx.splash`, `WaterFx`, `impactRules.sprayCount` |
| Hit-stop outside the Garden | up to 40 ms on a bomb's last hit | none | `impact/hitFreezeRules.ts` |
| The 3D eye's shake | yes | none | `r3d/stage/StageDrama.ts` (`shake: !LOW_POWER`) |
| The bomb's smear at speed | up to 35% longer | none | `r3d/bomb/Bomb3d.ts` |
| Combo steps: hold, zoom, edge glow | yes | none | `feel/Feel.ts` |
| Boss's last hit: 400 ms slow motion, 7% zoom, wash | yes | none; 8 coins not 18 | `feel/Feel.ts` `_finish` |
| Skinned creature bodies | up to 3 | 0 (baked clips) | `r3d/rigged/rigged.data.ts` |

And for everyone in the Garden: `ImpactFx.hit` returns at once, `fx.ring` returns at once, the kill's light is skipped, droplets are multiplied by 0.5 (calm) and 0.5 again (one bomb), numbers are 0.72 of their size and two at most, coins four at most (`calm.data.ts` `CALM_FX`, `onebomb.data.ts` `ONE_FX`). Each cut answered a fair complaint (too busy, cannot see the bomb). Together they left nothing at the point of impact but the reward.

---

## 2. What is good and should be kept

- The pull: the band, the creak, the tube that heats, the big charge ring. It has anticipation and it is the game's identity.
- The fast, flat first throw. A hit 0.2 s after the release is direct.
- The sound's design: one hit, one note of the tune; the chime that climbs with the chain; voices drawn once into buffers; a 4 ms lead. It needs a body and a place in the mix, not a new system.
- The boss's fall and everything after it.
- The miss. Leave it almost alone.
- The budgets: pools, baked pictures, the frame budget, the tier governor. The plan below spends less at the hit frame, not more.
- The stutter rule of 23 December (a bomb never stalls). The target-only hold below is how to keep it and still have weight.

---

## 3. Diagnosis: ten causes, with the evidence

**1. The reward covers the impact.** In every kill captured, `fx.coins` and the "+N" are called in the same frame as `hits._kill`, at the creature's position. The coin pieces are painted stacks and bars about 30 to 40 css px across, larger than the splash. Evidence: section 1.2; `combatfeel-04`, `-02`, `-10a`. This is the single clearest fault and the cheapest to fix.

**2. No impact frame.** Brightness at the hit point falls on the hit frame in all nine cases measured (seven of them are in section 1.7). In `CarnivalTarget.ts` `_flash` is written at lines 172 and 196, counted down at 224 and 241, and read nowhere; `place()` never uses it. In the Garden the hit's light, ring and spray are switched off by the one-bomb rule (`ImpactFx.hit`, first line).

**3. The target leaves before it reacts.** `CarnivalHits._kill` calls `t.pop()`, which sets `state = 'flung'` at once; `startFlight` sends it along the bomb's way at `FLIGHT.fling.speed` 900 or `spinfly` 1,500 px a second (`reactions.data.ts`). The bomb comes from the bottom centre, so "along its way" is up the screen, into the crowd and the scenery. The squash set by `hitReact` a few lines earlier decays on a body that is already leaving.

**4. A miss reads better than a hit.** `WaterFx.miss` draws its crown at `ONE_MISS.crown` 1.05 times the bomb's size on bare lawn. `WaterFx.burst` draws the hit's crown at `splatScale * CROWN.baseScale` under the coins. In the log, with the same bomb (size 1.57), the miss's crown was drawn at a scale of 1.65 and a hit's at 0.67; with the starting bomb a hit's was 0.31 to 0.33. `combatfeel-11` puts the two side by side at the same scale.

**5. Phones get the weak version.** Section 1.9. The rule was written on 7 December for phones that stalled in a Splash Frenzy, a moment that no longer exists, and the stall was later shown to be players leaving (CLAUDE.md, ninth playtest). The tier governor of this morning (`r3d/quality/`) already measures what a device can carry; the hit path does not ask it.

**6. Scale and attention.** Creatures are 70 to 90 css px; the hit's own marks are 20 to 60; the launcher, its ring and the chain number fill the bottom 34% of the screen. On a hit the chain number changes ("x4" to "x5" to "x8") in big gold type beside the launcher. The eye goes there.

**7. Sound.** Section 1.8. Add what the code cannot fix: a phone's ringer switch. On iOS the switch silences Web Audio while the audio context still reports that it is running (secondary sources, section 4.3); the repo has no handling for it (`grep audioSession` finds nothing). Whether the owner's phone was silent when he judged the combat is not known. It should be the first thing he checks.

**8. The boss's splash is in the wrong place.** Depth firing lands every bomb on a lawn row. For a boss the hit is resolved at the aimed point (his weak point) while `CarnivalFire._burst` draws the water at the bolt's own position on his row. Log lines in section 1.5.

**9. Every boss hit is the same.** `bosses/rubberBand.ts`: a landed throw takes at least `maxHp / hitsToBeat` (12 in the Garden), once a second; `bosspace/` divides by 0.85. So every throw that lands takes 1.765 of 18, whatever its kind. `bosspace/bossStandRules.ts` then holds his health at 66%, 33% and 12% until par times, with three to eight henchmen to knock off. This was built so that nobody fails the first bosses, and the funnel says bosses hold players well. The cost is that the fight has no better or worse throw, so it has no great hit.

**10. Nothing answers the finger.** `SlingControl`'s `down` handler only records the press; the throw is made in `up`. A tap of 100 ms therefore shows its first response about 120 ms after first contact.

**What I looked for and did not find.** Late sound (4 ms). Dropped frames at the hit on this machine. A camera that splits the picture: the 3D layer follows the 2D camera's zoom, scroll and shake (`r3d/CamRig.ts`), so camera effects can be trusted to move both.

---

## 4. What the best do, and the numbers

Sources are paraphrased; links are in appendix C. "Checked" means I read the page myself today; the rest came through research helpers whose fetch tool summarises pages, so treat their figures as leads.

### 4.1 The canon

| Source | The mechanism | The numbers | What we take |
|---|---|---|---|
| Jonasson and Purho, "Juice it or lose it" (2012) | Output far larger than input; they add colour, tweens, squash, sound, particles, shake, a freeze, a face, in that order | Their demo's freeze slider runs 0 to 320 ms; tweens default 0.7 s | A white flash and a rescale on every hit is the largest single win; sound is the cheapest |
| Nijman, "The art of screenshake" (2013) and his Nuclear Throne notes (checked) | About thirty small tweaks, each tiny: bigger bullets, impact effects, hit animation, knockback, permanence, camera kick, sleep | At 30 frames a second: one white frame then two frames of a hurt pose; a freeze of about 10 to 20 ms; a camera kick of 6 px away from the aim; knockback 3 px a frame | The hit animation is a white frame and a hurt pose. A freeze can be very short if the flash and the pose are there |
| Sakurai on hit-stop (checked) | Attacker and victim freeze for the same time; stronger hits longer, with a cap; the victim shakes and the shake dies away; projectiles get less; games with crowds use little | No frame counts given | A thrown bomb in a crowd wants a short stop on the victim only, never the whole world |
| Smash, Street Fighter, Celeste (wikis and source) | Freeze scales with damage | Smash Ultimate about 0.65 x damage + 6 frames, capped at 30; Street Fighter about 9, 11, 13 frames; Celeste 50 ms on a dash hit, 100 ms on an explosion | 50 to 100 ms is the working range for a single strong hit |
| Eiserloh, "Juicing your cameras with math" (GDC 2016) | Shake comes from a trauma value that events add to and that decays; shake is trauma squared, so small hits barely move the camera and big ones do | Sample tunings by others: 0.4% of screen height for a light hit to 1.5% for an explosion, over 6 to 12 frames | A kick of 3 to 13 css px on our screen, along the throw, decaying in 100 to 160 ms |
| Animation practice: impact frames and smears | One to three high-contrast frames at contact; a stretched in-between | 1 to 3 frames at 24 a second (40 to 125 ms); a white sprite flash of 2 to 4 frames at 60 | A painted impact frame for the biggest blows; a 50 ms flash on the creature for every kill |
| WCAG 2.3.1 | A limit on flashing | No more than three flashes in any second unless small | Creature-sized flashes are small. Whole-screen flashes: one a boss fight, never two within 600 ms |
| Swink, "Game feel" | Response within about a tenth of a second reads as instant | About 100 ms (not checked against the book; the underlying perception model sums to about 240 ms for a correction) | Acknowledge the touch on touch-down |

### 4.2 Games like ours

| Game | What makes the hit | What we take |
|---|---|---|
| Angry Birds | The first prototype had no catapult and testers were lost; the castle was moved away to lengthen the flight and build anticipation; the last shot's dotted trail stays so a miss teaches; pigs bruise; in a later game the sling's sound follows pull, speed and hold and impacts scale with force | The pull is right. Keep the last throw's trail. Show damage on the body |
| Fruit Ninja | About two and a half weeks of the build went on the splatter alone; a plain dark board so the splat is the brightest thing; a combo is several in one swipe | The splat is the product. Quiet the scene at the moment of impact |
| Smash Hit (first-person throwing into depth, as ours) | Glass breaks exactly where it is hit; forces are tuned so shards keep flying; a streak of ten gives two balls a throw; a miss resets | The burst must be at the hit point. A streak should change the throw, not a number |
| Peggle | Each peg sounds the next note of a scale in the music's key; the last peg gets a zoom, slow motion and a fanfare; a miss draws a sigh | We have the ladder; give the last blow of a fight its zoom on phones |
| Splatoon | The hit sound varies with damage; sound explains what is off screen; a splat bursts in your colour | A kill must sound different from a hit. The splat takes the launcher's colour |
| Plants vs Zombies, Angry Birds | Damage is read off the body: an arm drops at half health, the head at the end; bruises | A boss loses a piece at each heart |
| Pokemon GO | A shrinking ring on the target; Nice, Great, Excellent | A cheap model for a boss's weak point if `crit` is dealt |
| Overwatch, Call of Duty | A separate, piercing hit sound that players come to need | Our hit confirm should cut through the band |
| Vampire Survivors | The chest: play pauses, lights swirl, gold counts up | Already matched by the boss's fall |
| Wii Sports, Crossy Road, Subway Surfers | The controller's own speaker plays the racket's hit and the crowd cheers or groans; one tap is one hop with honest edges; a run of pickups climbs in pitch | A hit confirmed close to the hand; a tune from a run of hits (we have it) |
| Brawl Stars, Archero, Bowmasters, Clash Royale | Little is published on their hit feedback. What is: Brawl Stars shows the shot's shape and range while you drag and auto-aims on a tap; Archero fires only when you stand still and draws a red line before an enemy's shot; Bowmasters pulls back from anywhere with the power and angle shown; Clash Royale's damaged units flash | Tap to auto-aim and drag to aim is the phone standard, and it is what `tapfirst` is; a flash on the damaged body is universal |
| Poki's own guides | "Make the first minutes brilliant before making the tenth hour deep" (Poki's engagement guide, checked); constant action beats waiting; teach with pictures; smaller downloads convert better | Feel work belongs in the first thirty seconds first |

### 4.3 Phones and the web

| Fact | Source standing | What follows |
|---|---|---|
| `navigator.vibrate` works in Chrome on Android after a tap inside the frame; it has never shipped in any iOS browser | MDN, W3C report | Android gets a buzz; an iPhone gets none. The game already calls it (`feel/buzz.ts`) |
| A crisp click wants 10 to 20 ms; some motors ring for 50 ms after | Android's own haptics guide | The pop's 8 ms may be too short to feel; use 14 |
| iOS shipped a haptic tick on a switch input; clicking its label from script no longer ticks on recent versions | WebKit commit, device reports | No impact haptic on iPhone. Do not build on the hack |
| On iOS the ringer switch mutes Web Audio; `navigator.audioSession.type = 'playback'` (Safari 16.4 on) is the fix, and WebKit ignores it in a cross-origin frame unless the parent allows it | Secondary posts and WebKit source | Try it, read it back, expect silence for some players. Every cue must read with the sound off |
| An iPhone in Low Power Mode runs animation at 30 frames a second, on purpose | WebKit bug 215745 (checked) | Time everything in milliseconds; a 50 ms hold is one and a half frames |
| In a cross-origin frame Safari held animation at 30 frames a second until a tap; a drag did not lift it | WebKit bug 213344, filed 2020, still open (checked); not tested on current iOS | On Poki a player who only pulls may be at 30. Five minutes on the owner's iPhone in Poki's preview settles it |
| Transform and opacity changes are done by the browser's compositor without repainting | web.dev | A kick and a flash as page layers cost almost nothing and do not wait for the game's frame |
| Blended overdraw is the cost on phone graphics chips; keep it under about three layers; one team baked a 30-particle hit into 2 | Arm, Imagination, a mobile VFX write-up | One big sprite beats twenty small ones |
| Phone speakers are weak under 200 to 500 Hz; a low note is heard through its harmonics | Mixing guides, speaker patents | Put the body at 250 to 700 Hz with harmonics and a sharp click |
| Phaser replaces a frame over 200 ms with an older delta, and its scene timers and its tweens run on different clocks | Phaser source | Time the hold on `performance.now()`, not on scene timers |

### 4.4 Six rules taken from all of it

1. **Order beats quantity.** Contact, then reaction, then reward. Never together.
2. **Stop the victim, not the world.** 40 to 90 ms on the creature, 100 to 250 on a boss's big moments, with a cap, and the longest wins when hits overlap.
3. **A white frame and a pose.** The cheapest strong hit ever found is one bright frame and a held hurt shape.
4. **One big shape.** A splat as wide as the creature, in the launcher's colour, for two frames.
5. **Sound confirms; the mix makes room.** A click, a body a phone can play, a tail; the kill has its own voice; the music steps back for a moment.
6. **Design the minimum.** Decide what a phone at 15 frames a second gets, on purpose.

---

## 5. The design

### 5.1 The hit, rebuilt: one timeline

A kill on a small creature, on the real clock. Everything is data in one file (`hitfeel/hitfeel.data.ts`).

| ms | What happens |
|---|---|
| Touch down | The launcher grips: the pouch dips 6 px, the hands squeeze; on a tap the creature that will be chosen gets gold corner brackets for two frames and a quiet tick (the lock-on art exists) |
| Release | Launcher recoil of 16 px with an overshoot; a painted muzzle burst at the fork for two frames; the existing twang and whoosh |
| 0, contact | The bomb is hidden. The creature turns white for 50 ms and is squashed to 0.6 along the bomb's way. A painted splat star, 1.5 times the creature's size, in the launcher's water colour, for two frames. The whole picture kicks 5 css px along the throw. Sound: click, body, the kill's own voice; the band ducks 3 dB for 150 ms. Android: a 14 ms buzz |
| 0 to 70 | **The creature and the splat hold. Nothing else does.** Other bombs fly, other creatures walk |
| 70 | The creature springs to 1.25 and leaves by its class's exit. The splat becomes six droplets and a wet mark on the lawn. If the chain is 2 or more, "x3" stamps at the hit and flies to the launcher |
| 100 | Coins leave the place it stood for the purse. "+N" rises above, clear of the splat |
| 100 to 450 | The exit plays; the coin chimes climb |

By strength:

| Event | Hold (who) | Flash | Kick | Extras |
|---|---|---|---|---|
| A hit that does not finish its creature | 70 ms (it), then its knock-back goes out over 70 ms (was 40 ms and all at once) | 50 ms | 4.5 px (was 3) | Its drop pips lose one with a spark |
| A kill | 70 ms (it) | 50 ms | 5 px | |
| A bullseye kill | 90 ms (it) | 66 ms | 8 px | 120 ms at half speed, where the tier allows |
| Boss, body | 50 ms (him) | 50 ms | 5 px | A white heart shard |
| Boss, weak point | 90 ms (him) | 66 ms | 9 px | 3% zoom toward him; a gold shard to his heart row |
| Boss loses a heart | 120 ms (him) | 66 ms | 9 px | A piece of him flies off toward the eye |
| Boss's last blow | 240 ms (the world) | Painted impact frame, 66 ms | 14 px | 400 ms at 0.3 speed, 7% zoom, the band silent for 250 ms then its stinger |

Holds overlap by taking the longest, never the sum. No hold may begin within 120 ms of the last on the same body.

### 5.2 The upgrades

Cost: S under half a day, M about a day, L two days or more of a helper. "Arm" is a 50/50 deal with marks; "switch" is for everyone with a kill switch.

**U1. Impact first, reward second.** *Feels like:* the water bomb landed on it, it took the hit, then it paid. *Hooks:* new `src/scenes/carnival/hitfeel/` (the choreography and its data); `CarnivalHits._kill` and `hitTarget` (the order of calls; the file is at 300 lines, so WP-C0 first moves `_hitBoss`'s show out to make room); `CarnivalFx.coins` and `coins/CoinFx.ts` (a 100 ms delay queue); `words/WordStage.ts` (the "+N" delayed and lifted); `impact/ImpactFx.ts` (the Garden's early return goes: one splat replaces light, ring and spray). *Cost:* M. *Phone risk:* lower than today at the hit frame (fewer sprites start on it). *Measure:* no coin or number call within 80 ms of `hits._kill` in the capture log (0 ms now). *Switch:* `?hitfeel=0`, and `HITFEEL.parts.order`.

**U2. The white frame and the held pose.** *Feels like:* contact. *Hooks:* `CarnivalTarget.ts` (use the dead `_flash`; a `_holdMs` that delays the flight; 299 lines, WP-C0 makes room); for 3D bodies `cast2/castLift.ts` `lifted()` is already called on every body's tint in `Creatures3d._stand`, so a brightness of 2.5 for the flash goes in there with no line added to `Creatures3d.ts` (300 lines); the per-instance `_wet` colour in `r3d/creatures/CreatureBatch.ts` carries it; for stickers and the flat tier `image.setTintFill(0xffffff)`; `impact/hitFreezeRules.ts` (the Garden's 50 ms hold of the world goes; `HOLD_MS` becomes the creature's own). *Cost:* M. *Phone risk:* none (a colour and a scale). *Measure:* `local.py`: brightness at the hit point up by 18 or more on the hit frame (minus 3 to minus 11 now), back within 6 by 100 ms; the creature moves under 4 px for 60 to 90 ms while `state.freezeMs` stays 0 and a second bomb moves every frame. *Switch:* `HITFEEL.parts.flash`, `.hold`.

**U3. Phones are not weak: the feel tier.** *Feels like:* the same game the desktop has. *Hooks:* new `src/systems/feelTier.ts`: `full` where `tierNow()` is full (iPhones and strong Androids start there; the governor steps a slow one down), `lite` at mid, `min` below; `src/systems/lightFx.ts` answers from it; the hit path's direct reads of `LOW_POWER` change to it (thirteen files: `impact/showImpact.ts`, `showExit.ts`, `hitFreeze.ts`, `MultiHit.ts`, `ImpactFx.ts`, `SoakFx.ts`, `feel/Feel.ts`, `water/WaterFx.ts`, `juice/Juice.ts`, `bosshit/BlowBurst.ts`, `jeopardy/DamageFeel.ts`, `r3d/stage/StageDrama.ts`, `r3d/bomb/Bomb3d.ts`). `LOW_POWER` itself stays for what it was made for (canvas density, the light show). *Cost:* S to M, mechanical. *Phone risk:* real: 129 files read the light switch, and a full-tier phone will now draw their full versions. The governor steps a struggling phone down within about three seconds, and `lightTripped` stays as the second net. *Measure:* `tools/r3d/lowend-run.mjs --ua android` before and after at low4 and low6: frames a second in the 10 to 20 s window no more than 5% down; on an iPhone-shaped page the capture shows a kick, a light and a hold where there were none. *Switch:* `?feeltier=0`.

**U4. A hit you can hear.** *Feels like:* a wet smack with weight, and a pop when it goes. *Hooks:* `src/audio/hits/hitVoices.data.ts` (a new `smack` voice: a 12 ms click at 3 to 6 kHz, a body sweeping 520 to 260 Hz over 80 ms with second and third harmonics, a wet tail of band-passed noise at 0.9 to 2.5 kHz decaying over 220 ms; `thump` raised to sweep 480 to 160 Hz with harmonics), `hitsound/hitPlan.data.ts` (materials use it; a kill adds the creature's own voice, which today exists only in the Garden at minus 23 dB: bring it to about minus 14 and to every world), new `src/audio/duck/` (the band's bus dips 3 dB for 150 ms on a kill, 6 dB for 300 ms on a boss's heart, 12 dB for 250 ms on his last blow), `src/audio/AudioBus.ts` (one line: ask for the playback audio session on the first tap and note whether it took), `feel/feel.data.ts` (`BUZZ.pop` 8 to 14 ms, chain 15 to 18, a boss's heart 30, his fall as now). Plus or minus 4% random pitch on the noise layers only; the tuned pop keeps its note. *Cost:* M. *Phone risk:* none (voices are drawn once; ducking is one gain ramp). *Measure:* `audio.mjs` and `audio_ana.py`: length to minus 20 dB between 180 and 320 ms for a kill; at least 35% of energy between 250 and 700 Hz for every boss hit and none needing the band below 250 Hz; a kill's peak within 2 dB of the band's while ducked. Then the owner's ears, three minutes, ringer on: can he tell a kill from a hit with his eyes shut? *Switch:* `?hitsound=old`.

**U5. The picture kicks, off the main thread.** *Feels like:* the throw had mass. *Hooks:* new `src/systems/screenPunch.ts`: the three canvases (the game's in `#game`, the stage's and the launcher's on `body`) take the same short `transform` animation through the Web Animations API, so the browser's compositor runs it at the display's rate even when the game draws at 15 frames a second; direction along the throw; sizes from section 5.1; a cap on the sum; nothing under `min` or with reduced motion asked for. `CarnivalFx.kick` and `feel/zoomKick.ts` call it. The zoom punches of section 5.1 (3% on a boss's weak point, 7% on his last blow) are a scale on the same layers, toward the hit. The 3D eye's own kicks (`r3d/stage/stage3d.data.ts` `DRAMA.kick`) stay as they are: they move the scenery and not the pinned play plane, so they add depth and cannot be the hit's camera. *Cost:* S. *Phone risk:* low; to be seen on a real iPhone (whether Safari keeps a canvas's transform animation on the compositor is not verified). If it does not, do the kick on the 2D camera's scroll, which the 3D layer already follows (`r3d/CamRig.ts`). *Measure:* the canvases' computed transform is off identity for 80 to 160 ms after a kill, peaks at 4 to 8 css px, within 30 degrees of the throw. *Switch:* `?punch=0`.

**U6. The flash as a page layer.** *Feels like:* an impact frame even on a slow phone. *Hooks:* same module: one fixed `div` with a soft white radial picture, placed at the hit point, opacity up and down in 80 ms by the compositor; for the boss's last blow a painted burst (section 6) at full screen for 66 ms. A limiter: no whole-screen flash within 600 ms of the last. *Cost:* S. *Phone risk:* one blended layer for five frames. *Measure:* brightness at the hit point as U2, with the game's own frame rate throttled to 15. *Switch:* `HITFEEL.parts.domFlash`.

**U7. The boss shows what you did.** *Feels like:* I hit him there and that came off. *Hooks:* the burst at the counted point: `depthfire/attachDepthFire.ts` or `depthFireRules.ts` (a boss's landing is his hit point, not his row; `DepthFire.ts` itself is at 300 lines); `bosshit/BossHearts.ts` (hearts from 30 to 56 logical px upright, about 30 css px, the size read from the new `bossread/bossread.data.ts` so that `bosshit.data.ts`, which the boss-attack work also edits, is left alone; the row may wrap to two lines of three); new `src/scenes/carnival/bossread/`: a shard that flies from the hit to the heart that breaks in 180 ms, a damage stamp at the hit (white for the body, gold for the weak point, larger with the chunk), and a piece of the boss that comes off at each whole heart and tumbles toward the eye (painted pieces for the first four bosses, the existing peg for the rest); his recoil: 40 px back along the throw and 8% smaller for 200 ms, on top of the swing. `BossDamage.ts` and `CarnivalBoss.ts` (both 300 lines) are not edited: WP-C0 moves `_hitBoss`'s show into `bosshit/bossHitShow.ts`, which this lane then owns. The last blow's hold, slow motion and zoom follow the feel tier, not `LOW_POWER`. *Cost:* M, plus art. *Phone risk:* low. *Measure:* the burst's centre within 24 logical px of the logged hit point; a heart at least 26 css px; the shard lands on the heart that changes. *Switch:* `?bossread=0`.

**U8. A weak-point hit that counts more (`crit`).** *Feels like:* that was a good one. *Rule:* in worlds 1 to 3 a body hit takes the floor, a weak-point hit 1.5 floors, a full pull or a bullseye on the weak point 2 floors, each with its own sound and stamp. The stands still hold him to his par times, so the fight is not shorter; a good player sees bigger chunks and more henchmen. *Hooks:* `bosses/rubberBand.ts` and its data, `skill/bossSkill.ts`. *Cost:* S. *Risk:* a big hit that lands as a stand begins shows no health lost; the stamp must say "blocked" with a henchman taking it. *Measure:* the pace tests hold; the driven tapper's Garden fight stays within two seconds of today's. *Arm:* `crit`, dealt.

**U9. Exits you can watch, and the screen splat.** *Feels like:* slapstick. *What:* after the hold the creature leaves by class: ground creatures arc up and back over the fence and twinkle; fliers spiral down; balloons and inflatables let go and zip about; heavy ones flatten and topple; treats burst into their coins (as now). Launch speeds come down so an exit is in view for at least 250 ms (`fling` 900 to about 620, `spinfly` 1,500 to about 820). **The screen splat:** on a bullseye kill, at chain marks, or one kill in six, never within 2.5 s of the last and never while a boss is winding up, the creature's own painted picture flies at the eye, flattens against the glass at about 45% of the screen's width with a squeak, slides down for 300 ms and leaves a wet smear that wipes away. One quad and one decal. *Hooks:* `reactions.data.ts`, `targetFlight.ts`, `impact/exitRules.ts` and `impact/showExit.ts` (the Exits lane's once WP-C0 has merged); new `hitfeel/exits/ScreenSplat.ts`. *Cost:* M. *Risk:* flung bodies knock their neighbours, so slower flights change how far a knock reaches: keep the knock's own reach as it is and slow only what is drawn, or re-run the Garden's pace tests. A splat hides the field for a third of a second. *Measure:* an exit's body is inside the play area for 250 ms or more; splats at most one in 2.5 s; no splat during a telegraph. *Switch:* `?exits=0`, `?splat=0`.

**U10. The bomb in the air.** *Feels like:* I threw something. *What:* never drawn under 22 css px on a phone (the Kitchen's is 14); its size follows the pull, 1.0 to 1.5; it stretches along its way at speed on every tier but `min`; three to five droplets fall from it and wet the lawn for a second; the release gets the bigger recoil and the muzzle burst of section 5.1. For the slower launchers up the ladder the ground shadow that closes on the creature is the depth cue; keep it. During a pull, cut the marks to the arc, the landing spot and the lock brackets. *Hooks:* `projlook/`, `r3d/bomb/Bomb3d.ts`, `onebomb/ReleasePush.ts` and `onebomb/recoil.ts` (the release), `controls/lock/` (the brackets on a tap), new `hitfeel/throw/` (the grip on touch-down, the muzzle burst); for the marks `controls/PreviewLine.ts`, `powermeter/`, `depthcue/`. *Cost:* M. *Phone risk:* the droplets are five instanced shapes on the full tier only. *Risk:* the owner asked for the tube and the ring; cut marks only with his eye on a before and after. *Measure:* in the capture the bomb's drawn width is never under 22 css px at 390 wide; at most three aiming marks are visible in any frame of a pull. *Switch:* `?bombfeel=0`.

**U11. Misses that teach, near misses that tease.** *Feels like:* nearly. *What:* the miss stays as it is, with a lower, softer plop; the last throw's path stays as a faint dotted trail for 1.5 s; a bomb that lands within 70 px of a creature makes it duck, wets its edge and pays one coin, and does not cost the chain a step. *Hooks:* `juice/Juice.ts` (its near miss exists), new `hitfeel/miss/LastShot.ts` on `CarnivalFire.onMiss`. *Cost:* S. *Phone risk:* none (nine pooled dots). *Measure:* the trail is on screen for 1.5 s after a miss and gone by 1.7 s; a near miss leaves the chain where it was (unit test). *Switch:* `?missfeel=0`.

**U12. The chain escalates the hit, not the corner.** *Feels like:* I am on a roll. *What:* the count stamps at the hit and flies to the launcher; from 3 the splat is larger and from 5 it takes a second colour; from 5 the bomb glows and from 8 it trails rainbow; the buzz grows; a broken chain gets a short falling note. *Hooks:* `onebomb/StreakCount.ts`, new `hitfeel/streakLook.data.ts`, `chain/chainFlair.ts`. *Cost:* S to M. *Phone risk:* none (one number, one tint). *Measure:* the stamp starts within 30 px of the hit and reaches the launcher in 300 ms. *Switch:* `?streakfeel=0`.

**U13. Quiet the scene at the moment of impact.** *Feels like:* the hit is the only thing on screen. *What:* for 120 ms after a kill, one multiply layer darkens everything but a soft circle round the hit by 12% (25% for a boss's heart). One layer, by the compositor. *Hooks:* `screenPunch.ts`. *Cost:* S. *Phone risk:* one full-screen blended layer for 120 ms; leave it out on `min`. *Risk:* flicker at four kills a second: hold it at its low level while kills keep coming, do not pulse. *Measure:* brightness 200 css px from the hit falls by 8 to 14% for 100 to 140 ms and never changes more than three times a second. *Switch:* `HITFEEL.parts.spot`.

**U14. One bomb, one big splash** (the assessment's WP5, `splash` arm). With U1 and U2 each soaked neighbour gets its own small flash and hold, 30 ms apart outward, so a splash reads as a ripple of hits. No new work here beyond its own package; it should merge after WP-C1.

### 5.3 What each device gets

| | Full (iPhone, strong Android, desktop) | Lite (measured 28 to 40 a second) | Min (under 28) |
|---|---|---|---|
| Flash on the creature | 50 ms | 50 ms | one frame at least |
| Hold on the creature | 70 ms | 70 ms | none under 15 a second; the squashed pose for one frame |
| Splat | painted, plus 6 droplets | painted, 3 droplets | painted, none |
| Kick and page flash | yes | yes | flash only |
| Slow motion | bullseye and the boss's fall | the boss's fall | none |
| Coins | as today, 100 ms late | as today, 100 ms late | two, 100 ms late |
| Sound and buzz | all | all | all |

---

## 6. Art: where painted beats code

The owner's rule of today ("what you do in code always looks terrible") is right for shapes with character: splats, bursts, pieces, hands. It is wrong for timing, motion, colour and squash, which stay code. Route: the owner's Flow project, as for the launchers and visitors, each prompt with a reference picture from the game attached; then cut, clean, convert and time by hand, which is the edit Poki's rule on generated assets asks for; a row for each in `docs/R3D_ASSET_LOG.md`. The owner has not seen any of these, so none is approved until he has.

| # | Asset | What | Frames and size | Why not code |
|---|---|---|---|---|
| 1 | Splat star | A water burst in ink-and-watercolour: a bright core, fat lobes, a few thrown drops. Painted in greys so the launcher's colour tints it | 5 frames, 256 px cells, one strip, about 50 KB | It is the hit. A baked star reads as clip art (it is the blue shape in `combatfeel-06`) |
| 2 | Lawn and floor marks | Three wet marks that lie flat | 3 pictures, 128 px, about 15 KB | The code ring is a perfect ellipse |
| 3 | Glass smears | Three smears for the screen splat, and one "squeak" streak | 4 pictures, 512 px, about 60 KB | Hand-made irregularity is the joke |
| 4 | Muzzle burst | Water leaving the fork | 3 frames, 256 px, about 25 KB | |
| 5 | Impact frame | One high-contrast burst: Ink ground, white and gold rays, for the boss's last blow | 1 picture, 512 px, stretched; about 40 KB | An anime impact frame is a drawing |
| 6 | Speed lines | White radial lines on clear | 1 picture, 512 px, about 20 KB | A blur shader is too dear on phones |
| 7 | Boss pieces | Three per boss for the first four: hat, button, straw tuft; chef's hat, pan lid, apron string; rivet, plate, cog; lid, spring, bow | 12 cut-outs, 128 px, about 60 KB, loaded with their boss | They are his, not generic |
| 8 | Heart shard | A gold shard and a white one | 2 pictures, 64 px | |
| 9 | Granny's gloves | Follow-through, fist pump, flinch | 3 poses to match the launcher rig | The star of the title is two gloves; let them act |

About 300 KB in all, most of it on demand; the first-load budget had about 450 KB of room this morning (`docs/PHONE1_2026-12-30.md`). Items 1 and 2 are needed first and can be placeholders (the existing baked star, enlarged) for a day. Not needed: projectile sheets (the bombs are 3D shapes, one per launcher, and they read; they want size and a muzzle burst, not paint) and painted smear frames (a stretch along the bomb's way does it). No 3D models are needed either: the rigs' `hit`, `dizzy` and `defeat` clips exist and the hold gives them time to be seen. A new "splat back" clip in the Blender pipeline would be the next step and is not in this plan.

---

## 7. How to measure feel in headless Chrome

The capture I used is saved as text beside this document (`docs/combatfeel/*.txt`: copy to `tools/combatfeel/`). It hand-steps the game (`game.loop.sleep()`, then `loop.step()` at a fixed 16.7 ms with the page's clocks on a hand clock), sends synthetic touches through Phaser's own input, photographs every frame and logs every call to the effects, hit and sound objects by frame.

| Check | Tool | Now | Target |
|---|---|---|---|
| Reward after impact | `tl.py`: frames between `hits._kill` and the first `fx.coins` or "+N" | 0 | 5 frames or more |
| Impact frame | `local.py`: brightness in a 170 css px window at the hit point, hit frame against the frame before | -3 to -11 | +18 or more, back within 6 by 100 ms |
| Target hold | `frames.json`: the struck creature's position; `state.freezeMs`; a second bomb's position | flung at once; world held 50 ms | moves under 4 px for 60 to 90 ms; world not held; second bomb moves every frame |
| Kick | computed transform of the canvases per frame | none | 4 to 8 css px, 80 to 160 ms, along the throw |
| Boss burst at the hit | `tl.py`: `water.burst` against `hits._hitBoss` | 220 logical px apart | within 24 |
| Sound | `audio.mjs`, `audio_ana.py` | section 1.8 | U4's numbers |
| Cost | `__carnivalPerf()` at 4x processor; `tools/r3d/lowend-run.mjs` | | hit path within 0.3 ms of off; frame rate within 5% of off |
| Slow phone | the capture with a 66 ms step | not run | the flash shows on at least one frame; no hold |

These prove order, size and timing. They cannot prove that it feels good. That is the owner's thumb, with the sound on.

---

## 8. Arms, and what not to deal

| For everyone, with a kill switch | Why not dealt |
|---|---|
| U1 order, U2 flash and hold, U3 feel tier, U4 sound, U5 and U6 kick and flash, U7 boss read, U10 to U13 | They repair how a hit reads. Their likely effect on the share alive at three minutes is one to three points; a 500-play test sees about six. A deal would most likely read "level" and cost one of the two daily slots that `quick`, `splash` and `build` need more |

| Dealt | Arm | Reads first | Kill line |
|---|---|---|---|
| U14 one bomb, one big splash | `splash` (planned) | alive at 30 and 60 s | as the assessment |
| U8 weak-point hits count more | `crit` | boss completion; alive at 180 s | boss completion down 4 points |
| U9's screen splat, if a slot is free | `splat` | alive at 60 s | down 4 points, or a rise in leaving within 5 s of one |

The funnel's names are at or near their ceiling of 115 after this afternoon's `quick` and `tapfirst` (not recounted here). A new dealt arm needs six, so it waits for one of those two to be read and retired.

If the owner wants proof that feel matters to these players, deal the whole of WP-C1 once as `impact`. I would not spend the slot.

---

## 9. The next 24 hours

Every package: a hand-made worktree from `main`; only its lane's files; a kill switch constant and a `?name=0` link; numbers in a data file; pure rules unit-tested; `tsc`, `eslint src tests`, `vitest run`, `npm run build && npm run budget`; frames at 390x844 with touch saved to `reports/`; one headless Chrome at a time through `.claude/chrome.lock`, run against a checkout nobody is merging into (a merge reloads the page mid-capture: it cost me two runs); no Poki, no push; a report of 20 lines that separates seen from not seen. If a target cannot be met, report the number and stop.

**Nobody adds a line to** `CarnivalHits.ts`, `CarnivalTarget.ts`, `CarnivalFire.ts`, `BossDamage.ts`, `CarnivalBoss.ts`, `DepthFire.ts`, `Creatures3d.ts` (299 or 300 lines each) except WP-C0, which makes room first.

### 9.1 Lanes and who owns what

| Lane | Owns | Packages |
|---|---|---|
| Core | `CarnivalHits.ts`, `CarnivalTarget.ts`, `CarnivalFx.ts`, `impact/` (but for its two exit files once C0 has merged), `coins/CoinFx.ts`, `words/WordStage.ts`, `water/WaterFx.ts`, `onebomb/onebomb.weight.data.ts`, `cast2/castLift.ts`, `src/systems/lightFx.ts`, new `src/systems/feelTier.ts`, new `hitfeel/` (but not its `exits/`, `miss/` and `throw/` folders), new `bosshit/bossHitShow.ts` until C0 merges | C0, C1 |
| Sound | `src/audio/hits/`, `hitsound/`, new `src/audio/duck/`, `src/audio/AudioBus.ts`, `feel/buzz.ts`, `feel/feel.data.ts`, `src/dev/renderHits.ts` | C2 |
| Punch | new `src/systems/screenPunch.ts` and its rules and data, `index.html` (the layers' CSS), one line in `src/main.ts`, `feel/zoomKick.ts` | C3 |
| Boss | `bosshit/BossHearts.ts`, `bosshit/bossHitShow.ts` (after C0), new `bossread/`, `depthfire/attachDepthFire.ts`, `depthfire/depthFireRules.ts`; later `bosses/rubberBand*`, `skill/bossSkill.ts` | C4, C10 |
| Art | `_art_inbox/fx/`, new `public/sprites/fx/`, new `tools/cut-fx.py`, `docs/R3D_ASSET_LOG.md` (append only) | C5 |
| Exits | new `hitfeel/exits/`, `reactions.data.ts`, `targetFlight.ts`, `impact/exitRules.ts` and `impact/showExit.ts` (after C0) | C6 |
| Miss | new `hitfeel/miss/`, `juice/` | C7 |
| Chain | `onebomb/StreakCount.ts`, new `hitfeel/streakLook.data.ts`, `chain/chainFlair.ts` | C8 |
| Tools | new `tools/combatfeel/` | C9 |
| Throw | new `hitfeel/throw/`, `projlook/`, `r3d/bomb/` (after C0), `onebomb/ReleasePush.ts`, `onebomb/recoil.ts`, `controls/lock/` | C11 |

None of these files belongs to the assessment's lanes (pace, splash, teach, load, systems, HUD, mouse, waves, growth, look) or to today's helpers (`gang/`, `minions/`, `surprise/`, `ammo/`, `fastfirst/`, `bigfire/`), with one care: `splash` owns `onebomb/onebombRules.ts` and `onebomb.data.ts`, which nothing here edits.

### 9.2 The packages

**WP-C0. Seams and the feel tier (Opus, lane Core, 2.5 hours, first, alone).** No change a player can see. (a) Move the show of `CarnivalHits._hitBoss` into `bosshit/bossHitShow.ts` and the kill's show into `impact/killShow.ts`, so `CarnivalHits.ts` has 25 lines of room; move `noteHit` and `_swap` of `CarnivalTarget.ts` into `transformFor.ts` or a new small file for 12 lines of room. (b) Add `hitfeel/hooks.ts`: `onImpact(listener)` and `onKill(listener)` with the creature, the point, the direction, the strength and the chain, called from the two shows. (c) Add `src/systems/feelTier.ts` (`full`, `lite`, `min` from `tierNow()` and `lightTripped()`; `?feel=full|lite|min` holds one in a test link; `?feeltier=0` is today), make `lightFx()` answer from it, and change the hit path's direct `LOW_POWER` reads in the thirteen files listed under U3 to it. *Accept:* the whole suite passes unchanged but for the tests that pin "a phone has no kick"; the capture on the phone profile now logs a camera kick and an impact light on a Kitchen kill; `lowend-run --ua android` low4 and low6 within 5% of before in the 10 to 20 s window; a before and after frame of one Kitchen kill.

**WP-C1. Impact first, reward second (Opus, lane Core, 5 hours, after C0).** U1 and U2 and the splat, behind `HITFEEL_ON` and `?hitfeel=0`, in every world. The contact frame, the creature's flash and held squash, the release, the delayed coins and number, as section 5.1, on `performance.now()`. The Garden's `ImpactFx.hit` early return is replaced by the one splat; `HOLD_MS` becomes the creature's hold and the world is not held for a small creature. Until the painted splat lands use the baked star at 1.5 times the creature. Calls `screenPunch` if it is there. *Accept:* the first four rows of section 7 on three kills each of a ground creature, a flier and a treat, in the Garden and the Kitchen; two bombs 120 ms apart: the second never stands still; `carnivalStutter.test.ts` passes; the pace tests pass (the hold is not world time); hit path within 0.3 ms of off; sheets `reports/hitfeel-kill-before-after-phone.jpg` and `-kitchen.jpg`, and the hit-against-miss sheet again.

**WP-C2. Sound (Opus, lane Sound, 5 hours, from the start).** U4, behind `?hitsound=old`. *Accept:* U4's offline numbers from `audio.mjs`; every general score and hit test passes; `__renderHits()` reports the kill's peak within 2 dB of the band's with the duck in; a note of whether `audioSession` took in a top-level page. The report must say plainly that nobody has heard it.

**WP-C3. Screen punch (Sonnet with an Opus review, lane Punch, 3 hours, from the start).** U5, U6 and U13 as one module with a pure rules file (the sum's cap, the flash limiter, the direction). `CarnivalFx.kick` is Core's file: Punch exposes `screenPunch(kind, dirX, dirY)` and Core calls it. *Accept:* section 7's kick row; with the game stepped at 66 ms a frame the transform still animates between steps (read with `getAnimations()`); nothing moves with reduced motion asked for; at 640x360 and 1280x720 the picture's edges never show the page behind (overscan the layers by the largest kick).

**WP-C4. The boss shows what you did (Opus, lane Boss, 6 hours, after C0).** U7. *Accept:* section 7's boss row; hearts at least 26 css px at 390 wide and clear of the cage badge, the pause button and Granny's hearts at 390x844, 414x896 and 1280x720; the shard lands on the heart that changes; a phone profile's last blow logs the hold, the slow motion and the zoom; sheets of a hit, a heart lost and the last blow, before and after.

**WP-C5. Art (Opus in the owner's Flow project, lane Art, alongside).** Items 1, 2, 4 and 5 of section 6 first, then 7 for the Garden and Kitchen bosses. Cut to `public/sprites/fx/`, a manifest of keys, a contact sheet to `reports/fx-art-sheet.jpg`, a row each in the asset log. No code. *Accept:* the splat reads at 60 css px on the Garden's lawn and the Kitchen's floor in a mock-up frame; greys only, so a tint works; under 150 KB for the first four.

**WP-C6. Exits and the screen splat (Opus, lane Exits, 5 hours, after C0).** U9 on `onKill`, behind `?exits=0` and `?splat=0`. *Accept:* U9's numbers; the Garden's pace and balance tests pass or the knock's reach is shown unchanged; a sheet of each class's exit and one splat.

**WP-C7. Misses (Sonnet, lane Miss, 3 hours, any time).** U11. *Accept:* the trail shows for 1.5 s and never during a boss's telegraph; a near miss does not cost a chain step (unit test); a sheet.

**WP-C8. The chain at the hit (Sonnet, lane Chain, 3 hours, after C1).** U12. *Accept:* the stamp starts within 30 px of the hit point and reaches the launcher in 300 ms; frames at chains of 3, 5 and 8.

**WP-C9. The harness (Sonnet, lane Tools, 2 hours, from the start).** `docs/combatfeel/*.txt` into `tools/combatfeel/`, with one command that runs the phone capture and prints section 7's table as pass or fail, and a 66 ms mode. Every other package uses it for its acceptance.

**WP-C10. `crit` (Opus, lane Boss, 3 hours, after C4, for a later test).** U8 as a dealt arm with its six names taken from a retired arm.

**WP-C11. The throw and the touch (Opus, lane Throw, 5 hours, after C0).** U10 and the first two rows of section 5.1: the grip and the brackets on touch-down, the bigger recoil and the muzzle burst, the bomb's least size, its stretch and its falling drops, behind `?bombfeel=0`. Cutting the pull's marks is a separate switch inside it (`?marks=lean`) and waits for the owner's eye on a before and after. *Accept:* something on screen changes within one frame of touch-down; U10's numbers; the touch-fix thumb harness (`tools/touchfix/thumb.mjs`) hits no less often than before in every band; a sheet of a tap and a pull, before and after.

### 9.3 Order

| Hours | Running |
|---|---|
| 0 to 2.5 | C0 alone on Core. From the start, beside it: C2, C3, C5, C9 |
| 2.5 to 9 | C1, C4, C6 |
| 9 to 11 | Merge: C0, C9, C3, C2, C1, C6, C4, then the art that is ready. The owner's thumb check (section 11) |
| 11 to 18 | C7, C8, C11; tuning from his notes; the second batch of art |
| 18 to 24 | The slow-phone pass with the harness's 66 ms mode and `lowend-run`; C10; the build for the next test |

`splash` (the assessment's WP5) should merge after C1, so that its neighbours use the new hit. C1 and `splash` share no file.

### 9.4 The one to do first

WP-C0, then **WP-C1**. If only one package of this plan were ever built, it should be C1: in every frame sheet here the fault it fixes is the first thing the eye meets.

---

## 10. Risks, uncertainty, odds

- **I have not felt or heard any of this.** The diagnosis rests on frames, code and measured sound. The order-of-events fault is plain in the pictures; how much of the owner's complaint it explains is judgement. If his phone was silent, sound may be half of it.
- **The owner removed clutter for a reason.** This plan puts one large shape at the hit and takes the coins off it. If the first build of C1 looks busier than today at the hit frame, it is wrong and should be cut back until it does not.
- **The feel tier turns on full effects for many phones at once.** The governor is there to step them down, and it has only been tested on a software graphics chip. Watch `fps-lt20` in the next test and keep `?feeltier=0`.
- **The hold must never return the stutter of 23 December.** It is on the creature, timed on the real clock, and tested with two bombs in the air.
- **Slower exits change knocks.** They may thin the opening's chain of twenty, which is the Garden's best moment. Keep the knock's reach.
- **Compositor animation of a canvas in Safari is not verified,** nor the 30 frames a second in a cross-origin frame on current iOS, nor the audio session inside Poki's frame.
- **Retention.** Feel work has not moved this project's number before (the juice pass of 23 December was never measured). I expect it to help the first thirty seconds a little and the owner's and Poki's judgement of quality a lot.

Odds, as in section 0: two in three that the owner feels the difference; one in five that the average moves ten seconds from this alone; the pass still needs the assessment's pace and growth arms.

---

## 11. For the owner

1. **Before anything is built: is your iPhone's ringer switch on when you play?** With it off, Safari plays no game sound at all. Play the Garden once with the ringer on and the volume up. If the hits still feel weak, the plan stands as written; if they feel much better, WP-C2 moves ahead of WP-C1.
2. **Five minutes in Poki's preview on your iPhone,** pulling only and never tapping for the first ten seconds: does the game feel half as smooth until your first tap? If so, tap-first should be on for every finger.
3. **Three decisions:** phones get the full effects where they can carry them (U3); coins come 100 ms after the hit (U1); the pull's marks are cut to an arc, a landing spot and brackets (U10).
4. **One thumb check before any upload** of this work, sound on: did each hit feel like it landed; could you tell a kill from a hit; did anything look busier than before; did the boss's hearts make sense; anything that looked cheap.

---

## Appendix A. Capture method and tools

`docs/combatfeel/cap.mjs.txt` (the capture), `sheet.py.txt` (frame sheets), `tl.py.txt` (timelines), `local.py.txt` (brightness at the hit point), `audio.mjs.txt` and `audio_ana.py.txt` (sound). The page was `/?cap=1&arm=tapfirst:on` (and `&place=kitchen`), a fresh browser context each run, 390x844 at a device scale of 2 with touch and an iPhone user agent, served by a dev server on a snapshot of `2a4078c0` exported with `git archive` so that merges into `main` could not reload it. `LOW_POWER` was true; the start tier was full; the scheme was the sling. Creatures for the ordinary kill and the three-hit case were spawned with the scene's debug hook where none stood still; the boss was started with `debug().startBoss()` about 27 s in.

## Appendix B. Evidence in `reports/`

`combatfeel-01-first-throw-390x844.jpg` (every frame of the first throw) · `-02-first-throw-impact-crop.jpg` · `-03-tap-kill-full.jpg` · `-04-tap-kill-crop.jpg` · `-05a-pull-aim.jpg`, `-05b-pull-flight.jpg` · `-06-miss-crop.jpg` · `-07-three-hit-first-hit.jpg` · `-08a-boss-hit-full.jpg`, `-08b-boss-hit-strip.jpg` · `-09a-boss-final-blow.jpg`, `-09b-boss-after-the-fall.jpg` · `-10a-kitchen-kill-crop.jpg`, `-10b-kitchen-kill-full.jpg` · `-11-hit-versus-miss.jpg`.

## Appendix C. Sources

Checked by me today: Nijman's Nuclear Throne numbers, quoted at https://infovore.org/tag/feel/ from a Rock Paper Shotgun interview of October 2013 · Sakurai on hit-stop, translated at https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/ · WebKit bugs https://bugs.webkit.org/show_bug.cgi?id=213344 and https://bugs.webkit.org/show_bug.cgi?id=215745 · Poki's engagement guide, https://developers.poki.com/guide/engagement

Through research helpers (leads; check before relying on a figure):

- Juice it or lose it: http://youtu.be/Fy0aCDmgnxg ; its demo's settings: https://raw.githubusercontent.com/grapefrukt/juicy-breakout/master/src/com/grapefrukt/games/juicy/Settings.as
- The art of screenshake, a viewer's list of its steps: https://theengineeringofconsciousexperience.com/jan-willem-nijman-vlambeer-the-art-of-screenshake/
- Game feel (Swink): https://www.gamedeveloper.com/game-platforms/feature-game-feel---the-secret-ingredient-
- Hit lag in Smash: https://www.ssbwiki.com/Hitlag ; Celeste's player code: https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs ; Dead Cells: https://www.gamedeveloper.com/design/designing-each-of-the-50-weapons-in-i-dead-cells-i-to-feel-distinctive
- Eiserloh's slides: https://archive.org/stream/GDC2016Eiserloh/GDC2016-Eiserloh_djvu.txt ; a frame-count guide: https://gamedesignerx.com/blog/hit-feedback-in-frames-designing-impact-with-hit-stop-shake-and-knockback ; hit-stop on mobile: https://vectraplay.com/blog/hit-stop-impact-frames
- Flashing: https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html ; shake as an option: https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117
- Angry Birds: https://www.gamedeveloper.com/design/the-highs-and-lows-of-creating-i-angry-birds-i- ; its later sound: https://www.asoundeffect.com/angry-birds-journey-game-audio/
- Fruit Ninja: https://www.148apps.com/fruit-ninja/scoop-exclusive-ifruit-ninjai-chapter-ibuttonlessi/ ; https://www.halfbrick.com/blog/the-ultimate-beginners-guide-to-fruit-ninja
- Smash Hit: https://www.gamedeveloper.com/programming/cracking-destruction ; https://en.wikipedia.org/wiki/Smash_Hit
- Peggle: https://patents.google.com/patent/US8678904B1/en ; https://www.audiogang.org/peggle-blast-peg-hits-and-the-music-system-2/
- Splatoon: https://www.nintendo.com/us/whatsnew/ask-the-developer-vol-22-splatoon-raiders-part-1/
- Plants vs Zombies: https://plantsvszombies.wiki.gg/wiki/Basic_Zombie_(PvZ) ; https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan
- Overwatch's hit sound: https://kotaku.com/the-sound-of-a-hit-in-overwatch-is-made-by-beer-1778482754
- Poki: https://developers.poki.com/guide/easy-access ; https://poki.com/blog/building-web-browser-games-2026 ; https://poki.com/blog/how-we-made-cannon-clash-load-fast-and-boosted-conversion
- Vibration: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate ; https://w3c.github.io/vibration/reports/implementation.html ; https://developer.android.com/develop/ui/views/haptics/actuators ; the iOS switch: https://webkit.org/blog/15865/webkit-features-in-safari-18-0/
- iOS sound: https://blog.lans.cloud/ios-silent-switch-web-audio ; https://caniuse.com/mdn-api_audiosession ; https://github.com/swevans/unmute
- Web Audio cost: https://padenot.github.io/web-audio-perf/ ; phone speakers: https://blog.landr.com/make-bass-audible-phone-speakers/
- Compositor-only properties: https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count ; overdraw: https://support.arm.com/documentation/102540/0100/Overdraw ; baked effects on mobile: https://www.pocketgamer.biz/vfx-optimisation-in-midcore-games-commonly-overlooked-techniques-and-advanced-methods/
- Phaser's time step: https://raw.githubusercontent.com/phaserjs/phaser/v3.90.0/src/core/TimeStep.js

Not found, and so not claimed: any published share of Poki players with sound on; hit-feedback numbers from Supercell, Archero or Bowmasters; a measured touch-to-paint latency for mobile browsers.
