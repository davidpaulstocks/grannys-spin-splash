# Shooting game study: what makes a blast feel good in the first second

Research for Granny Spin Splash (water jet at spinning musicians; thumb stick plus FIRE on phones, mouse on desktop).
Date: 2026-12-19. Method: web search and page fetches. **Read this first: the open web gave far less hard numbers than hoped.**
Halfbrick has published no Fruit Ninja wave tables, combo windows or slow-motion timings that I could find; the GDC talks
(Vlambeer, "Juice it or lose it") were not retrievable as text; no source gave a mobile reticle offset or dead-zone value.
Every number below is tagged SOURCED (with URL), or ESTIMATE (my judgement, to be tuned in play), or UNVERIFIED
(seen only on a low-quality page). Nothing is invented without a tag.

## 0. What was actually found (the verified facts)

| Fact | Tag | Source |
|---|---|---|
| Fruit Ninja: swipe to slice thrown fruit; several fruits in one swipe earns bonus points; multi-touch slices allowed | SOURCED | https://en.wikipedia.org/wiki/Fruit_Ninja |
| Classic: bomb ends the game; missing 3 fruits ends it; a life is regained at score multiples of 100; dragonfruit (rare) 50 points; pomegranate takes many slices, each scores | SOURCED | same |
| Arcade mode: bombs cost 10 points (not the run); bananas give Frenzy (extra fruit, no bombs), Score x2, Freeze | SOURCED | same |
| Zen: no bombs, 90 s limit. Starfruit earned after each game, buys power-ups | SOURCED | same |
| Fruit Ninja waves are designed so a player can slice "like seven fruit in one swing" without tangling their arms | SOURCED (quote, Halfbrick dev, VR port) | https://www.gameanalytics.com/blog/fruit-ninja-dev-talks-porting-to-vr |
| Reviewers credit juice spraying across the background on every cut, and rounds of a minute or two with a high-score chase | SOURCED (reviews) | https://www.gamesradar.com/sweet-success-how-fruit-ninja-sliced-top (via search snippet), https://www.pocketgamer.com/fruit-ninja/review/ |
| Duck Hunt: 3 shots per round to hit each target; 10 targets a round (Game A one duck, Game B two); targets get faster and the minimum hits to advance rises; perfect round gives a bonus; the arcade version adds a bonus stage every 2nd round | SOURCED | https://en.wikipedia.org/wiki/Duck_Hunt |
| Carnival water-gun race: aim a jet at a clown's mouth; a balloon above it is the visible progress meter; first to burst wins; outcome is mostly aim, pressure helps | SOURCED | https://theweek.com/articles/530997/tip-week---, https://patents.google.com/patent/US3336030A |
| Screen shake via "trauma" 0 to 1: shake = trauma squared (exponent 2.0), decay 0.5 per second (full to zero in 2 s), max 10 degrees roll, max 20 px offset, noise speed 20 (Bevy reference implementation of Squirrel Eiserloh's GDC 2016 talk) | SOURCED | https://docs.rs/bevy/0.17.3/src/2d_screen_shake/2d_screen_shake.rs.html |
| Squaring trauma means light hits barely shake, heavy hits shake a lot | SOURCED | https://bevy.org/examples/camera/2d-screen-shake/ |
| Hit-stop ("hitlag") in Smash Melee scales with damage: a 15% hit gives 8 frames (Melee), 15 frames (Ultimate); cap 20 frames (Melee) | SOURCED | https://www.ssbwiki.com/Hitlag |
| Generic guidance: light hits 2 to 4 frames, heavy 8 to 12 frames; freeze both sides, not only the target | UNVERIFIED (blog guidance, not measured) | https://freegamesprites.com/es/news/game-feel-2d-combat-juice-tricks |
| Vlambeer (Nijman): shake the screen slightly opposite to the player's fire; 33% of enemies explode harmlessly on death; 30 tweaks in the talk | SOURCED (partial) | https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games |
| Nuclear Throne: camera kicked back 6 px from the aim point per shot, shake +4, decays fast | UNVERIFIED (secondhand quote) | https://infovore.org/tag/feel/ |
| "Juice it or lose it" layers named: ball trail, screen shake, faces/anthropomorphism, screen colour, multiple balls; particles, sound, animation added step by step; counter-view: moderation matters | SOURCED (secondary summaries) | https://core.ac.uk/download/163027665.pdf, https://gdcvault.com/play/1016487/contactUs |
| Mobile FPS: finger covers the hit area ("occlusion"); minimum finger hit area about 40 px; Modern Combat 5 leans on aim assist and auto-shoot so touch players need fewer UI controls | SOURCED | https://www.gamedeveloper.com/game-platforms/ux-deep-dive-painful-reality-of-building-fps-experiences-on-mobile-part-1 |
| Aim assist anatomy: magnetism (slows turning near a target), friction/inner and a larger outer radius with weaker pull; assist should be a bias the player can override, not a lock; knobs: radius, strength curve, slowdown factor, lock retention time, target priority | SOURCED | https://www.halopedia.org/Friction, https://halopedia.org/Magnetism, https://bugnet.io/blog/how-to-fix-aim-assist-over-or-under-correcting |
| Apex Mobile: aim assist stronger than PC, offset by slightly longer time-to-kill | SOURCED | https://dotesports.com/news/does-apex-legends-mobile-have-aim-assist |
| Angry Birds: dotted trajectory preview while pulling back; power scales with pull distance; the preview is described as very helpful for beginners | SOURCED (developer tutorials) | https://emanueleferonato.com/2011/11/03/develop-a-flash-game-like-angry-birds-using-box2d-predictive-trajectory-line |
| Combo design: well-made combos get harder the longer they go; build in resets/decay; clear counters help the player learn | SOURCED | https://gamedeveloper.com/design/the-design-of-combos-and-chains |
| Charge bars in the corner get ignored in the heat of play; flash or colour the player/target when ready | SOURCED (indie dev forum comments) | https://itch.io/post/6196256 and neighbouring threads |
| Fruit Ninja combo "within <200 ms, 3+ fruits" and trail life "about 0.3 s" | UNVERIFIED (generated spec page, do not rely) | https://www.seeles.ai/games/casual/fruit-ninja-free-online-fruit-slicing-game |

Not found at all (say so rather than guess): Fruit Ninja launch arcs and wave tables; slow-motion beats; Fruit Ninja's
sound pitch rules; Bow Masters specifics; Poki/CrazyGames shooting-gallery target speeds, sizes or ammo rules; Whack-a-mole
timings; any touch dead-zone or reticle-offset figure. Where I recommend a number in those areas it is an ESTIMATE.

## 1. Ranked: the 10 most transferable techniques

Ranked by (impact on "feels amazing at second one") x (cost to build) x (certainty that it works for ages 4 to 8).

1. **Every hit gets an immediate, big, local reaction at the contact point (juice at the cut).**
   Fruit Ninja's whole appeal in reviews is the splatter and the half-fruit flying apart at the exact spot of the slice.
   For our game: when the jet lands on a musician, burst droplets, squash it (the game already has 10% for 120 ms), and ring a note
   at that spot within one frame. The reaction must be bigger than the input. No numbers published; ESTIMATE: reaction within 50 ms.

2. **Reward multiple hits in one gesture (multi-slice bonus).**
   Fruit Ninja pays extra for several fruits in one swipe, and waves are built so about seven can be cut in one sweep (SOURCED).
   For our game: a sweep across 3+ instruments in one hold should pay more and sound like a rising run (note ladder in the band's key).
   Already partly built (hit chain, links within 1 s); make the first link visibly ring and the third say NICE.

3. **Layer cheap feedback: sound, particles, shake, freeze, in that order of cost.**
   "Juice it or lose it" and Vlambeer both build feel by stacking small effects, each adding value (SOURCED summaries).
   For our game: do not add one big effect; make every blast fire all four: nozzle kick, droplets, a note, a 1-frame-ish pop.

4. **Screen shake = trauma squared, decaying; small for ordinary hits, big only for milestones.**
   SOURCED constants: exponent 2, decay 0.5/s, max 10 degrees roll and 20 px offset (Bevy). Squaring is why light hits feel almost still.
   For our game (ESTIMATE): ordinary hit adds trauma 0.10 (shake about 0.2 px), an instrument reaching full speed 0.3, full band / padlock break 0.6 to 0.8;
   cap max offset at about 8 px logical on phones (kids, motion comfort), no roll. Respect LOW_POWER.

5. **Hit-stop scaled to the hit's weight, tiny for routine hits.**
   Melee gives 8 frames to a 15%-damage hit and caps at 20 (SOURCED); generic advice is 2 to 4 frames light, 8 to 12 heavy (UNVERIFIED).
   For our game (ESTIMATE): stream hits none; a tap-blast hit 33 ms (2 frames at 60 fps); instrument reaches full 50 ms; padlock break 120 ms (already built).
   Freeze the target and the effect, never the input or the jet (children read a frozen jet as lag).

6. **A visible, physical progress meter that fills where the eye already is (carnival balloon).**
   The water-gun race works because the balloon swells with your water; no reading needed (SOURCED).
   For our game: each instrument already wears a ring; make the hit visibly add to it (ring pulses on each hit and fills in a step per
   hit, not smoothly), and keep the show-level goal as a bar that the water literally flies into.

7. **Make the aim line / trajectory preview the teacher (Angry Birds).**
   A dotted arc while pulling, power by pull distance, is what lets a 5-year-old learn (SOURCED, developer tutorials).
   For our game: the faint aim line already exists; thicken and colour it when it is over a target and show where the jet will land (landing splash).
   Do not show it faintly forever: at second one make it obvious, fade it as skill is shown (ESTIMATE: full strength for the first 3 shows).

8. **Three-chances / forgiving fail (Duck Hunt, Fruit Ninja lives).**
   Duck Hunt gives 3 shots per target; Fruit Ninja three misses; Arcade makes bombs cost 10 points not the run (SOURCED).
   For our game: a miss costs nothing; the only "bomb" is a thief or Dry-ling, and it costs coins (already built), not the run.
   Keep any penalty to a score nick, never an ended run, for under-8s.

9. **Bonus targets that appear, are special, and expire (dragonfruit, banana, Golden Spinner).**
   Rare high-value fruit (dragonfruit 50 points) and banana modes (Frenzy, x2, Freeze) break rhythm and make a player look up (SOURCED).
   For our game: a Golden Spinner / treat that drifts across for about 5 to 7 s (ESTIMATE; the bubble is already 7 s), giving a catch-it moment on a clock; make a hit trigger a 3 s "Frenzy" with the water jet visibly doubled.

10. **Combos with a short, forgiving window, clear counter and soft reset.**
    Good combos get harder the longer they run and have reset/decay (SOURCED, Game Developer). Kids need a window longer than adults.
    For our game: keep link window 1.0 s for desktop; ESTIMATE 1.4 s on a finger; on a miss, drop the chain by one step, not to zero; show the count as a big number near the hit, not in a corner.

## 2. How games keep the player busy and skill-based while a bar fills (added question)

What the sources support, and what is judgement:

- **Fill the bar by hitting, not by waiting.** In Fruit Ninja, the score and the starfruit currency come only from slicing; a bar that fills by time alone makes the player idle (SOURCED pattern; "charge bars... fills only when you chain attacks", itch.io thread above). For our game: the next-blaster / next-world bars should grow from *hits* (each instrument reaching full speed, each chain link, a treat), not from the passing clock.
- **Put the meter where the eye is.** Corner charge bars get ignored mid-action; flash or recolour the thing the player is looking at when ready (SOURCED, forum). For our game: the aim reticle and Granny's blaster tint toward the prize colour as the bar fills; the bar itself stays small.
- **Turn "ready" into a catch moment, not a button.** Fruit Ninja's banana appears in the stream and has to be sliced (SOURCED); Duck Hunt's bonus stage has to be shot. For our game: when the bar fills, a glowing item (the blaster crate / bubble) drifts across the wall and must be hit by the jet to claim it. The player is aiming, not pressing a "claim" button. Fail to catch it: it comes round again (no loss).
- **Risk and reward on bigger charges.** A bigger charge should cost time or exposure (indie thread: longer charge = more risk). For our game: holding the jet on one instrument for the MAX surge (already: 12 presses = 2 s) leaves the others winding down, which is the skill choice. ESTIMATE only.
- **Always give a micro-goal inside the macro-goal.** While the prize bar fills over 20 to 30 s, show 2 to 3 second micro-targets (a moving instrument, a thief to wash off, a treat). Duck Hunt does it with a new duck every few seconds (SOURCED: 10 targets a round, 3 shots each).

## 3. First-60-seconds scripts (the two best-documented games)

### Fruit Ninja (what is documented; timings between steps are ESTIMATE unless tagged)
- 0 s: no tutorial text needed; fruit is thrown up from below (SOURCED, Wikipedia). The first swipe slices; juice sprays on the background (SOURCED, reviews).
- 0 to 10 s: a few fruits, one or two at a time, slow enough to cut singly. ESTIMATE; no published wave table.
- 10 to 30 s: waves of several fruit so that one swing cuts many (SOURCED that waves are designed for multi-cut; "seven in one swing").
- Early bomb appears occasionally (SOURCED) so the player learns "not everything is good"; in Classic a bomb or three missed fruits end the run (SOURCED).
- 30 to 60 s: more simultaneous fruit; a rare dragonfruit (50 points) or a banana (Arcade) breaks the rhythm. Run is a minute or two (SOURCED, review).
- Lesson: the verb works with zero instruction, the first success comes within a second, failure takes minutes to reach (3 misses).

### Duck Hunt (SOURCED rules, https://en.wikipedia.org/wiki/Duck_Hunt)
- 0 s: round starts, dog sniffs, a duck flies up; the gun is the pointer.
- 0 to 30 s: one duck at a time (Game A), 3 shots each, 10 ducks per round; a hit has a clear fall animation and the dog shows the catch.
- End of round: need a minimum number of hits to advance; a perfect round pays a bonus.
- Round 2 onward: faster ducks, higher hit minimum. Lesson: an explicit quota per round gives a visible, quick goal; the dog gives a comic reward and punishes misses gently.

### Applying both to our first 60 s (ESTIMATE, to test)
- 0 to 3 s: the first musician is already in the stream's path; the first hit rings a note and squashes it. No text.
- 3 to 15 s: one to two targets, slow, big (instruments are already big); every hit pays visible coins.
- 15 to 30 s: three instruments, one slowly moving; first chain link (sweep) gets a NICE word.
- 30 to 45 s: a bonus catch item (treat or golden instrument) crosses, 5 to 7 s window.
- 45 to 60 s: first padlock breaks or first blaster arrives, with the hit-stop and shake of technique 4 and 5.

## 4. Touch-control recommendation (kids, thumb stick plus FIRE)

Honest status: no source gave dead-zone, reticle-offset or sensitivity numbers. The numbers below are ESTIMATES built on the
sourced principles (finger occlusion; hit area at least about 40 px; assist as an overridable bias; bigger outer radius with weaker pull).
The game's current design (floating stick, knob position sets the crosshair, snap toward nearest instrument) already matches the principles.

| Setting | Recommendation | Basis |
|---|---|---|
| Aim scheme | Keep the absolute-position stick (knob place sets crosshair place). Do not move to relative drag-to-turn for under-8s | Position mapping avoids needing to learn sensitivity; occlusion is avoided because the thumb is off the wall |
| Reticle | Always visible, ring with high contrast, at least 48 px logical diameter on phone | Hit area minimum about 40 px (SOURCED); larger for children (ESTIMATE) |
| Dead zone | 10 to 12% of stick radius, only for jitter; inside it keep the last aim, do not recentre | ESTIMATE; console stick dead zones are commonly in the 10 to 20% range, not verified for touch |
| Assist | Two radii: inner full snap radius about 0.6 x the target radius, outer weak pull to 1.5 x target radius at 35 to 50% strength | Structure SOURCED (Halo friction/magnetism); values ESTIMATE; the game's present `AIM_MOUSE_MAGNET 0.35` and `STICK_MAGNET 0.75` sit in this range |
| Override | Assist never lock; a deliberate move past the outer radius frees the aim in under 100 ms | SOURCED principle (bias not lock) |
| Sticky hold | Keep the last target for 200 to 300 ms after the reticle leaves it, so a shaky thumb keeps the jet on | ESTIMATE; "lock retention time" is a sourced tuning knob, no value |
| Fire | Hold-to-fire on FIRE at least 112 to 160 px (already 160), held until finger lift wherever it slides | Matches the current build; the 96 px minimum tap in CLAUDE.md |
| Auto-fire | Not recommended as the only mode in the show (the game already moved to trigger-only after the owner's play). For a first-ever show, a 1-press tap-blast for each press is simpler than hold | The owner's play; Modern Combat 5 uses auto-shoot to cut load (SOURCED) but our verb is the squirt |
| Aim line | Show a faint line from muzzle to crosshair, thicker over a target | Angry Birds-style preview (SOURCED) |
| Thumb zones | Stick bottom-left, FIRE bottom-right, 16 px from edges, clear of the water bar | Already built |
| Reticle offset above thumb | Not needed with a stick (the thumb is not on the wall). If a direct-touch mode is ever added, offset the reticle about 60 to 80 px above the finger | ESTIMATE only; no source found |

## 5. Decisions this suggests for the build (shortest list)

1. Make first hit of the game the loudest: note + squash + droplets + a 33 ms freeze, then taper.
2. Add trauma-based shake with the Bevy curve (squared, decay 0.5/s) and scale by event; cap offset small on phones.
3. Make bars fill from hits and show "ready" as a catchable item the jet must hit, not a button.
4. Widen touch combo and assist windows (1.4 s chain, outer assist 1.5 x radius) for fingers; keep desktop tighter.
5. Add one special target class (bonus drifter, 5 to 7 s) in the first 30 s so there is always a micro-goal during a bar fill.

## 5b. Addendum: "grab the big gun and move it" (relative gun control), owner's vision

Evidence found is thin and mostly anecdotal; there is NO study I could find of relative drag vs tap pointing for ages 4 to 8.

What is SOURCED:
- Arcade cabinets make the gun a physical object you swivel and raise: Operation Wolf's Uzi-shaped gun swivels, elevates and vibrates for recoil (https://en.wikipedia.org/wiki/Operation_Wolf); Time Crisis's gun has blowback recoil and a pedal to duck (https://en.wikipedia.org/wiki/Time_Crisis_(video_game)). Recoil is a felt, per-shot kick; hobbyists say vibration is "not even close" to true recoil (https://forum.arcadecontrols.com/index.php/topic,70476.0.html). Not found: House of the Dead or turret-cabinet specifics.
- Players of turret games ask for turret aim to follow input 1:1; a lagging turret causes overshoot (https://forums.ea.com/discussions/battlefield-6-general-discussion-en/tank-aiming-sensitivity-issue/12804183, https://robertsspaceindustries.com/spectrum/community/SC/forum/4/thread/turret-control-needs-to-be-1-1-with-input-not-cont). Tilt/gyro aim is tuned by sensitivity, dead zone and smoothing; a larger dead zone helps hand tremor (https://raw.githubusercontent.com/The412Banner/Bannerlator/master/docs/gyro-controls-guide.md). Tilt-to-aim felt unnatural to a Roblox dev (https://devforum.roblox.com/t/using-accelerometer-to-operate-a-turret/130498).
- Mobile shooters lean on auto-aim to cope with touch (https://gamedeveloper.com/design/how-to-create-a-fair-auto-aiming-system-in-a-robot-shooter-).
- Children: drag is the congruent gesture for continuous quantity and helped 5 to 6 year olds on a number task (https://pesquisa.bvsalud.org/bvsvs/resource/es/mdl-38889478); ages 3 to 6 were tested on tap, double tap and drag with success varying by gesture (https://rd.springer.com/chapter/10.1007/978-3-319-22668-2_42; numbers not seen); NN/g reports children need larger targets and have less fine motor control (https://www.nngroup.com/articles/children-ux-physical-development/). Not found: any figure for sensitivity, inertia or reticle offset in Bowmasters, turret-defence or sniper games.

Which view is most intuitive (judgement, not evidence): the barrel-alone/hands view you already have (rear view of hands on the gun) maps best to "I am holding it"; a hands-free mounted gun is fine but loses the owner's "grab it" feel; a barrel alone is least personal. Keep the rear view with hands.

Concrete recommendation (all numbers ESTIMATE, to test with children):
- Direct-grab model, not a stick: the gun's muzzle direction follows the thumb drag 1:1 in screen space (relative: touch anywhere in the lower-right/centre, no need to land on the gun). Drag of d px moves the aim point by about 1.0 to 1.3 x d on a phone (a small gain lets short thumb moves reach the top row); no inertia, no smoothing lag above 40 ms (overshoot complaints, sourced above); at most 0.15 s ease on release so it does not feel twitchy.
- Dead zone: none for the gun (a child's drag should always move it); ignore movement under 4 px for the first 80 ms after touch-down to avoid a jump on pickup.
- Clamp the aim inside the wall box plus a margin of one instrument radius; never let the gun leave the stage.
- Assist: a soft pull to the nearest instrument within 1.5 x its radius at 35 to 50% strength, with 200 to 300 ms stickiness; the player can always override.
- Trigger: FIRE button 160 px, right thumb, bottom-right; the aiming thumb is the left (or any free area) so both thumbs work; hold = continuous jet; tap = short squirt. Also let a second tap anywhere fire, so a one-thumb child is never stuck.
- Recoil/camera feedback: per press, gun and hands kick back 14 px (already built) and settle in about 120 ms; camera nudge 2 to 3 px opposite the aim (Vlambeer's principle, sourced; size ESTIMATE); trauma-squared shake only on big events (section 1, item 4).
- Test before committing: put the current floating stick and the grab-the-gun scheme side by side with 5 to 8 children aged 4 to 8; measure time to first hit, hits in 30 s and whether they let go of FIRE to aim. Keep the stick as a fallback option if hit rate under the grab model is lower.

## 6. Sources (all URLs seen; quality noted)

- https://en.wikipedia.org/wiki/Fruit_Ninja (good, rules)
- https://www.gameanalytics.com/blog/fruit-ninja-dev-talks-porting-to-vr (good, one design quote)
- https://www.pocketgamer.com/fruit-ninja/review/ (review)
- https://www.gamesradar.com/sweet-success-how-fruit-ninja-sliced-top (not readable by fetch; snippet only)
- https://www.oreilly.com/library/view/swipe-this-the/9781119940531/07_9781119940531-pp02.ef.html (blocked 403; snippet only)
- https://en.wikipedia.org/wiki/Duck_Hunt (good, rules)
- https://theweek.com/articles/530997/tip-week--- and https://patents.google.com/patent/US3336030A (balloon race)
- https://docs.rs/bevy/0.17.3/src/2d_screen_shake/2d_screen_shake.rs.html and https://bevy.org/examples/camera/2d-screen-shake/ (good, constants)
- https://gdcvault.com/play/1023146/Math-for-Game-Programmers-Juicing (Eiserloh's talk, members only)
- https://www.ssbwiki.com/Hitlag (good, hit-stop frames)
- https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games (thin)
- https://infovore.org/tag/feel/ (secondhand Nuclear Throne numbers)
- https://gdcvault.com/play/1016487/contactUs and https://core.ac.uk/download/163027665.pdf (Juice it or lose it, summaries)
- https://www.gamedeveloper.com/game-platforms/ux-deep-dive-painful-reality-of-building-fps-experiences-on-mobile-part-1 (touch FPS)
- https://www.halopedia.org/Friction, https://halopedia.org/Magnetism, https://bugnet.io/blog/how-to-fix-aim-assist-over-or-under-correcting (aim assist)
- https://dotesports.com/news/does-apex-legends-mobile-have-aim-assist
- https://emanueleferonato.com/2011/11/03/develop-a-flash-game-like-angry-birds-using-box2d-predictive-trajectory-line (trajectory preview)
- https://gamedeveloper.com/design/the-design-of-combos-and-chains (combo design)
- https://itch.io/post/6196256 (charge bar forum, anecdotal)

## 7. Follow-ups that would turn estimates into numbers

- Watch the 2013 Vlambeer talk and Eiserloh's talk (YouTube) and note hit-pause frames and recoil values.
- Frame-step a Fruit Ninja capture (30 fps) to read launch period, blade trail length and combo window.
- Play 3 or 4 Poki shooting-gallery games and time target speeds and sizes; the web index returned nothing usable.
- Run the touch assist radii above as an A/B on Poki's playtest and read hit rate per place.
