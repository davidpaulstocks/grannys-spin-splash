# The launcher collection: strategy, ladder, art and economy (2026-12-23)

**What this is.** The plan of record for the Carnival's launchers as a collectible: ninety of them, from a pocket slingshot to a siege engine the size of the screen, each with its own feel, its own projectile and its own reveal. It is written so cheaper models can execute it without further design. Nothing here is built or painted. Strategy and design only: no game code was changed.

**The owner's brief (2026-12-23).** "The thing we did well is we created loads of amazing-looking guns. These have been changed to slingshots, and they don't look that good anymore. We need a new round of artwork... at least 85 incredible blasters. They get progressively more exciting... slingshots, crossbows, right up to full-on trebuchet catapults." Later the same day: huge escalation "from a simple slingshot to a ginormous catapult" of the kind that bombards a castle; unbelievable variety and a different feel per weapon; a collectible whose progression kids can see; gold buys the next launcher (padlocks pay gold, not launchers); Google Flow first for the art. Standing steers still hold: super-soaker power fantasies, never music-themed; "blaster" on screen, never "gun"; 4 to 8 year olds plus Poki's general audience; pictures, not words.

**Read with:** `docs/CARNIVAL_LAUNCHERS.md` (the eight archetypes and the three-frame method), `docs/CARNIVAL_CONTROLS.md` (the pull), `docs/CARNIVAL_RULES.md` (splash everything), `docs/CARNIVAL_BOSS_AMMO.md` (painted missiles, motions and pops: the pattern the player's projectiles should copy).

## Contents

0. The answer in one page
1. Diagnosis: what I saw
2. Design principles
3. Variety audit and new archetypes (the build list for engineers)
4. The escalation ladder: nine tiers, ten engines, six scale classes
5. The ninety launchers (the table)
6. Materials: the twenty splashes
7. Art direction and production plan
8. The collection view: the Line-Up
9. Economy: the pacing spec
10. Data shapes the code needs
11. Risks and open decisions
12. Sources

---

## 0. The answer in one page

**The fault.** The slingshot set kept each blaster's theme and threw away everything that made the blasters loved: the chunky toy body, the face, the see-through tank of ammo, and above all the size. Launcher 1 and launcher 78 fill the same patch of screen with the same two hands and the same Y.

![Launcher 1 (Shark Soaker) and launcher 78 (Macaron Blaster, the ultimate) in play: the same size, the same hands, the same shape](launcher-collection/first-vs-last-in-play.jpg)

**The five moves.**

1. **Scale is the escalation.** Six scale classes, from "in the hand" to "colossal". The bottom band of the screen (40% of it upright, 32% sideways) starts with a toy in two hands and ends filled from edge to edge; the hands shrink, then become a tiny Granny at the controls of something enormous. Section 4.
2. **Three dials per launcher, not one.** Today one "archetype" decides everything, and it only changes what happens where the bomb lands. Split it into **engine** (how it charges and lets go: sling, crossbow, spring, pump, ballista, catapult, cannon, trebuchet, colossus), **payload** (what the shot does: the eight built plus fourteen new) and **material** (what the splash is: twenty of them, water to stardust). 10 x 22 x 20 gives every one of ninety launchers its own combination, and no two neighbours share a payload or a material. Section 3.
3. **One hero feature each, painted like the original blasters.** Thick ink line, flat candy colour, a see-through tank that shows the ammo, a face where there is a creature. One idea a launcher that a five-year-old can name ("the shark one", "the rocking chair one"). Every launcher is painted three ways: a **card** (three-quarter view, the collectible), a **rig** (rear view, in play) and its **projectile**. Sections 2, 5, 7.
4. **The collection is always in sight, never in the way.** In play: one gold bar ending in the next launcher's silhouette, which fills with colour as the gold comes. At natural stops: the purchase makes itself with a two-second reveal that fires the real projectile. One tap away: **the Line-Up**, all ninety standing in a row at true relative size, from the pocket sling to the colossus, owned ones in colour. Sections 8, 9.
5. **Pace it in seconds, not coins.** The Garden's three padlocks are sized to buy launchers 2, 3 and 4 (inside two minutes, whatever the player's skill); then one every 60 to 90 seconds, slowing 3.5% a purchase to one every five minutes. Milestone pay (padlocks, villains) carries a slow player; prices come out of a simulated journey with three player profiles, as the Show's did. Section 9.

**The ladder.** Nine tiers on the nine rarities the code already has: Pocket (4), Backyard (9), Workshop (11), Wild (14), Quest (13), Deep and Legends (14), Storm and Space (15), Titan (9), and the Macaron Blaster alone at the top. 78 keep their ids (saves keep working); 12 are new, most of them the siege giants the brief asks for (a giraffe trebuchet, the Castle Crasher, an ogre's spoon the size of a tree, a whale, a mammoth, a Ferris wheel, a three-storey siege tower).

**Phase 1** is the first 24 launchers (four sheets of six), ending on the Castle Crasher, the first trebuchet. It is cut in two so the new look can go into the next Poki test early. **1A, the look** (about 6 engineer-days, 3 calendar days): the catalogue, the new pictures at their true sizes, painted projectiles, flight you can see, splashes by material, the new reveal. **1B, the feel** (about 11 more): engine feel and sounds, the payloads volley, cluster, roller and mega, the two-part rig that lets an arm follow the pull, and the Big Shot that lends the Castle Crasher in the first world. About 14 agent-hours of art, behind one gate: the owner sees the first six before the rest are painted.

---

## 1. Diagnosis: what I saw

All of this is from looking at the pictures and reading the code on 2026-12-23, not from playing. Looked at: the blaster sheets 1, 2, 3, 4, 8 and 12 and the three kid sheets; launcher sheets 1, 3, 8 and 13 of thirteen; the frame review sheet of sheets 12 and 13; in-play strips of the first, a middle and the last launcher; and six blasters side by side in all three of their forms (below).

![Top: the original side-on blasters. Middle: the same six as the rear-view rig of the barrel-view build. Bottom: the same six as slingshot launchers](launcher-collection/three-views.jpg)

**What the original blasters did right** (`_art_inbox/guns/sheet-1` to `sheet-4`, the owner's own; sheets 5 to 12 and the kid sheets hold the same line):

- **The object is the idea.** The Shark Soaker is a shark: face, teeth, fin, a grip in its belly. The Kraken Cannon is an octopus hugging a barrel with one big eye. The Chicken Egg Blaster is a hen on a nest above a tank of golden eggs. A child names each in two words.
- **The tank is a promise.** Nearly every blaster has a see-through tank, and what is in it is what comes out: bubbles, green slime with drips, lava, glitter, a galaxy, a swirl of sea. Looking at the blaster tells you what the shot will be.
- **Toy plastic.** A thick dark outline of even weight, big flat areas of two or three saturated colours, a few soft highlights, almost no texture. Pressure gauges, pump grips, coils and nozzles: things with a job, drawn large.
- **Each has its own outline.** Filled in black, nearly every blaster on those sheets is a different shape (a ring on a stalk, a rocket, a shark, a dragon, a horn).
- **They get bigger and madder.** Drip Pistol to MEGA CANNON reads as a ladder without a number on it, the way the real toys sold: the 30, the 50, the 100, then the monsters [18].

**What the slingshot set lost** (`public/sprites/rig/launchers/`, `reports/lf2-frames-*.jpg`, `reports/lf3-frames-*.jpg`, `reports/sling-feel-*.jpg`, `reports/opt1-*.jpg`):

1. **No escalation of size at all.** In play at 414 x 896 the Shark Soaker and the Macaron Blaster (the ultimate) are both about 150 px of launcher above the same two hands. The MEGA CANNON is a toy cannon a hand could close around. The rear-view rigs of the barrel-view build (middle row above) were bigger and bolder than what replaced them: the rear-view OMEGA SOAKER fills its frame with no hands at all.
2. **Half of every picture is the same two hands.** Realistic, wrinkled hands with floral cuffs and a bangle take 40 to 50% of each picture, in a different drawing style from the toys, and are identical 78 times. At a glance the set reads as "hands holding a small thing", 78 times.
3. **The theme became decoration on a fork.** The shark was split into a wishbone with two tails and no face. The Slime Slinger became a spindly frame with two cups. The Kraken is an octopus sitting in a hand. OMEGA SOAKER, the top of the old ladder, is a gold fork with wings. Filled in black, most of what I looked at is one of two shapes: a Y or a bow with a cross.
4. **The tank is gone.** Nothing shows what will fly, and what flies is a balloon whatever the launcher.
5. **The line changed.** Thin lines, fine hatching, filigree, sparkles, tiny gears: storybook illustration, not toy. It goes grey and busy at the size it is shown.
6. **The three frames barely move.** Empty, drawn and released differ by a few pixels of bent prong (`reports/lf3-frames-grey.jpg`), because a hand-held fork has nothing that can move. A throwing arm would.
7. **The reveal shows one thing and hands over another.** `prize/prizeArt.ts` fetches `SPRITE_KEYS.gun(id)`: the NEW moment holds up the side-on blaster, and a slingshot lands in Granny's hands (`reports/opt1-prize-1280x720.jpg`). The collectible and the thing collected are different objects.
8. **Every projectile is a water balloon.** `projlook/` gives eight silhouettes by archetype and nine skins by rarity (`reports/projlook-sheet-skins.jpg`): 72 looks, all "a balloon with a little something in it", all code-drawn. In play the bomb is a coloured disc crossing the screen in a fifth of a second (`BOLT_SPEED` 2600 px/s: section 3.1).

**What to keep from the current set.** The rear view and the pull work (the helper who read the phone playtest of build `23a` found that "the sling, hands and launcher read well"); the three-frame pipeline, the cutters and the lessons of sheets 12 and 13 are sound; several launchers already have a good idea (the dragon whose wings are the bow, the teddy whose arms are the fork, the triceratops frill). The new set is a repaint with a new rule book, not a new pipeline.

---

## 2. Design principles

Ten rules. A painter, a reviewer and an engineer should each be able to test a launcher against them.

1. **One hero feature.** Each launcher has exactly one idea, said in five words or fewer and visible at 96 px: "the fork is a shark's grin", "a rocking chair that flings", "a giraffe whose neck is the arm". Everything else on it is quiet. If two ideas fight, the second goes to another launcher. (Angry Birds: one bird, one colour, one trick [1]. Pokemon's art director: memorable beats cool, and a design that is too cool has something taken away [10].)
2. **Silhouette first.** Filled in black at 64 px, every launcher must be told from its two neighbours on the ladder and from every other launcher of its engine. This is the test Valve built Team Fortress 2 on and the one every character studio uses [8][9]. The Line-Up shows unowned launchers as silhouettes, so the silhouette is also the tease.
3. **Scale is the ladder.** Six scale classes (section 4.3). The biggest class on the ladder never falls and steps up at the milestones: S3 at launcher 5, S4 at 23, S5 at 24, S6 at 65. The hands shrink as the launcher grows; from "towering" on there are no hands, only a tiny Granny at the controls, because nothing reads as ginormous without something small beside it.
4. **Colour says rarity, shape says type.** The frame colour is the tier (the nine rarity colours of `ui/gunRarity.ts`, which follow the convention every child already knows from other games [6][7]); a row of pips on the frame says it again for a child who cannot tell the colours apart. The launcher's own palette is two colours and one accent, chosen so neighbours differ.
5. **Show the ammo.** Every launcher has a see-through tank, cup, basket or belly, and what is in it is its projectile's material and colour. The projectile is "what comes out of that".
6. **The launcher has the personality; the projectile is its sneeze.** Faces, eyes and grins go on launchers (about one in three is a creature or has a face). Projectiles have no faces: they burst, and nothing with a face is ever hurt.
7. **Something must move.** Each engine has a part whose position says how far the pull has gone: a band, a string, a spring, a needle on a gauge, an arm, a counterweight. The owner: "As you charge up we want to see it happening." A launcher whose three states look alike is rejected.
8. **Bigger and sillier, never scarier.** The top of the ladder is a Ferris wheel, an elephant, a beehive, a tower of showers: awe by size and absurdity. No blades, spikes, skulls, real firearms or military hardware; siege engines are painted as toys in candy colours with bunting. Every shot is a splash. (Worms' best-loved weapons are a banana, a sheep and a garden donkey [2].)
9. **Neighbours never feel alike.** Along the ladder, launcher n and n+1 differ in payload and in material, and the first eight payloads met are eight different ones (one new thing at a time, each looking like what it does, as Plants vs. Zombies introduces its plants [14]). A new launcher must change what the player's hand does or what the screen does, not only the picture.
10. **Wordless.** The only words are names (text gets in the way of what small children want to be doing [21]). Payload, material and power are icons. Nothing a finger must hit is under 96 px (about 2 cm on a phone, the size research recommends for young children [15]).

---

## 3. Variety audit and new archetypes

The owner asked for "unbelievable variety" and "a different feel per weapon". This section audits what is built, says why it cannot carry ninety launchers, and gives engineers the build list.

### 3.1 The eight archetypes as built (read from the code, not played)

Read: `launchers/launcher.data.ts`, `launcherRules.ts`, `planLaunch.ts`, `boltSetup.ts`, `flightSteer.ts`, `LauncherFx.ts`, `CarnivalFire.ts`, `controls/SlingControl.ts`, `SlingBand.ts`, `autoFireRules.ts`, `rig/slingFeelRules.ts`, `rig/frameRules.ts`, `projlook/`, `water/WaterFx.ts`, `audio/SFX.ts`. Seen: `reports/launchers1-*.jpg` (lobber ring, triple rings, puddle, bouncer pull) and `reports/sling-feel-*.jpg`. Not watched live.

| Feel                          | What decides it today                                                                | Across the eight                                                                                                                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Charge**: how far, how long | `pullScale` 0.8 to 1.15, `drawMs` 0 to 550                                           | A 35% spread in pull length; four of eight draw instantly. A quick pull always fires at 35% power, so `drawMs` is rarely felt                                                                   |
| **Charge**: what you see      | `SlingBand.ts`, `slingFeelRules.ts`                                                  | **Identical for all 78**: the same two rubber bands, the same pouch, the same four gold strain marks, the same ready ring                                                                       |
| **Charge**: what you hear     | `playSlingCreak`, `playSlingReady`                                                   | **Identical**: eight rising triangle-wave ticks, two notes at full                                                                                                                              |
| **Release**                   | `snapBack`, `releaseKick` (44 px), `streak`, `playSlingTwang`                        | **Identical**: one whip, one lunge, one twang, one small camera knock                                                                                                                           |
| **Flight**                    | `BOLT_SPEED` 2600 px/s x `speed` 0.65 to 1.6; `projlook` arc 0 to 9% of the distance | Over 600 px: 0.14 s (piercer) to 0.36 s (lobber). Sideways, where the wall is 150 to 450 px away, 0.04 to 0.27 s. **Too fast for an arc, a spin or a trail to be seen**; every shot is a streak |
| **Impact**                    | `LauncherFx` (ring, puddle zone, shake), fan, burst, bounce, pierce                  | **This is where all the difference is**: one pop, a 105 px ring, a 165 px ring, three rings, three quick pops, a hop, a line, a 2 s puddle                                                      |
| **Impact look and sound**     | `WaterFx.burst` tinted by the blaster; one splat                                     | **Identical** apart from the tint                                                                                                                                                               |
| **Rhythm**                    | auto-fire cadence 360 to 650 ms (mouse only)                                         | A real but small difference, and only on desktop                                                                                                                                                |

**Verdict.** The eight are eight endings to one beginning. They are a good list of what a shot can do where it lands, and they should all stay. But a weapon's feel is its charge, its release, its flight, its impact, its rhythm and its sound, and five of those six are the same for every launcher in the game. With stages there are at most 32 distinct behaviours for 78 launchers; in the hand there are eight, so about ten launchers apiece feel exactly alike. A trebuchet that pulls, twangs and streaks like a pocket sling is a pocket sling with a big picture.

### 3.2 The fix: three dials

Split today's one `LauncherId` into three independent choices. Each owns its own parts of the feel, so they multiply.

| Dial                            | Owns                                                                                                                                             | How many                 | Where it lives                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------ | ------------------------------------------------------------------------------ |
| **Engine** (the weapon type)    | Charge (length, time, what moves, strain, sound), release (motion, sound, camera), reload rhythm, how the rig is animated, scale classes allowed | 10                       | new `launchers/engine.data.ts`, `engineRules.ts`, `audio/engineSounds.data.ts` |
| **Payload** (today's archetype) | Flight (time, arc, spin, path), the preview, what happens on landing (count, area, hop, linger), the landing thump                               | 22: the 8 built + 14 new | `launchers/launcher.data.ts` (extended), new `launchers/payloads/`             |
| **Material** (the splash)       | The painted projectile, its trail, the splash's shape and colours, what it leaves behind, the impact sound                                       | 20                       | new `projlook/material.data.ts`; `water/WaterFx.ts` reads a row                |

Ten engines by twenty-two payloads by twenty materials is 4,400 combinations; ninety are used, chosen so neighbours differ on at least two dials (section 5). This is how the games known for their arsenals do it: each of Bowmasters' sixty characters throws something with its own speed, arc and impact [19]; Archero's weapons differ in rhythm before they differ in numbers [20]; Angry Birds Friends sells nine slingshots that each change how the shot behaves [1].

### 3.3 The ten engines

Every engine keeps the one gesture (press, drag back, release): the drag is "charging", whatever charging means for that machine. The four ways real siege engines stored their power give four families of feel: tension (a bow bent: sling, crossbow, ballista), torsion (twisted rope: the catapult's kick), people hauling ropes (the mangonel: winch and ratchet) and a falling counterweight (the trebuchet's long swing) [17]; pump, spring and cannon are the toy box's own. The numbers are starting values for tuning.

| Engine      | Classes  | The drag on screen (something must move)                                                                 | Pull x, draw ms | Tether drawn in code                        | Charge sound                                             | Release: motion, sound, camera (0 to 7)                                                                                                           | Beat (auto-fire ms) |
| ----------- | -------- | -------------------------------------------------------------------------------------------------------- | --------------- | ------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `sling`     | S1, S2   | Band stretches thin, prongs flex in                                                                      | 0.8, 0          | two rubber bands (as now)                   | rubber creak, 8 rising ticks (as now)                    | whip and wobble, lunge 44 px, twang; 1                                                                                                            | 400                 |
| `wrist`     | S1, S2   | Double band; the arm brace digs in, rig sinks                                                            | 0.9, 80         | four bands, two a side                      | lower creak, a brace click at full                       | double twang 30 ms apart, lunge 52 px; 2                                                                                                          | 440                 |
| `crossbow`  | S2 to S5 | String drawn to a latch, limbs bend                                                                      | 0.85, 140       | one straight string, no thinning            | cord hum rising, a latch CLICK at full                   | flat THWACK, string snaps straight and shivers, rig recoils back 12 px; 2                                                                         | 380                 |
| `spring`    | S1 to S5 | The whole rig squashes to 60% and trembles                                                               | 0.8, 0          | none: the projectile sits on the cap        | "boi-oi-oing" ratchet rising                             | pops to 125% and wobbles three times, BOING; 2                                                                                                    | 420                 |
| `pump`      | S1 to S6 | Gauge needle swings to red, tank bulges 6%, bubbles rise in the tank                                     | 1.0, 250        | none: the projectile sits in the nozzle     | hiss rising in pitch, needle ticks                       | PSSHT-pop, a puff ring at the nozzle, kick back 18 px, tank springs back; 3                                                                       | 520                 |
| `ballista`  | S3 to S6 | Winch wheel turns, two limbs bend, rope comes back                                                       | 1.1, 300        | thick rope                                  | ten even ratchet clicks, wood creak                      | THUNK, the stand hops 10 px, dust at its feet; 3                                                                                                  | 600                 |
| `catapult`  | S1 to S6 | Rig tilts back up to 12 degrees (a toy or a rocking chair) or the arm comes down (frame b), bucket sinks | 1.1, 400        | none: the projectile sits in the bucket     | rope groan, winch clicks                                 | arm slams the bar: WHUMP, frame jumps forward 20 px and settles, dust; 4                                                                          | 680                 |
| `cannon`    | S2 to S6 | A spark runs down the fuse (or a plunger comes back); barrel lifts 6 degrees                             | 1.05, 350       | none: the projectile sits in the muzzle     | fizzing fuse rising, two "tinks" at full                 | BOOM, a flash in the material's colour (never white), a smoke ring, carriage rolls back 40 px and creeps home in 400 ms; 5                        | 760                 |
| `trebuchet` | S4 to S6 | The arm comes down as the counterweight rises, following the pull all the way                            | 1.2, 650        | none: a sling cord on the arm, in the paint | deep timber creak, chain rattle, a held low note at full | a 0.5 s WHOOSH as the arm swings over, a crack at the top, the counterweight thuds and rocks three times; the shot leaves 180 ms after release; 6 | 950                 |
| `colossus`  | S5, S6   | Two or three parts wind in turn: gears, arms, wings                                                      | 1.2, 700        | none                                        | gears, steam, three rising tones (not a tune)            | parts fire in sequence over 250 ms, the deepest boom, the screen's edges glow in the tier colour; 7                                               | 1100                |

Rules for engines:

- **A quick pull still fires** (`GROWTH.drawFloor` stays): heavy engines feel heavy through what moves and sounds, never by refusing a shot.
- **Slow engines hit wide.** A beat over 700 ms always carries an area payload (wide, mega, volley, wave, cluster, geyser), so pops a second never fall as the ladder climbs. Add a check to `tests/unit/launchers.test.ts`: a simple model of pops per second against a standard crowd is never more than 15% below the launcher before.
- **How the rig moves.** `sling`, `wrist`, `crossbow`, `ballista`: the three painted frames plus the code-drawn tether (built). `spring`: squash and pop of the one picture in code. `pump`: a code-drawn needle on a painted dial plus a 6% bulge. `catapult` at S1 to S3 and `cannon`: tilt or roll of the whole picture in code, plus frames. **None of these needs new rig technology.** `trebuchet`, `colossus` and `catapult` at S4 and up need the arm as its own picture turned about a pivot (section 3.6, item E10): three cross-faded frames cannot show an arm coming down with the pull.
- **Sounds** are synthesised recipes in the format `ammo/ammoSounds.data.ts` already uses (`Tone`, `Hiss`): no files, no download. Louder and lower by scale class.
- **Camera** numbers scale the existing knock; all are skipped on `LOW_POWER`.

### 3.4 Flight you can see

Give each payload a flight time, not a speed: `speed = distance / flightMs`, floored at 700 px/s and capped at 2600. A shot then takes the same time on a phone and on a desktop, and a lob has time to rise, turn and come down. The lock-on already leads a moving creature by the flight time (`aimLead.ts`), so slower shots still land.

| Payload                 | Flight ms          | Arc (share of distance) | In the air                                                |
| ----------------------- | ------------------ | ----------------------- | --------------------------------------------------------- |
| piercer                 | 170                | 0                       | flat, spinning on its axis, a spiral wake                 |
| rapid                   | 200                | 0.03                    | small, quick, one after another                           |
| bomb                    | 240                | 0.045                   | the plain throw                                           |
| triple, bouncer, seeker | 260 to 320         | 0.04                    | bouncer tumbles; seekers curve                            |
| puddle, sticky, geyser  | 300 to 320         | 0.065                   | wobbling, dripping                                        |
| cluster, bola, freeze   | 340 to 380         | 0.06                    | cluster rattles; bola spins flat                          |
| wide, volley            | 420                | 0.075                   | high and slow; volleys land in turn                       |
| lobber                  | 480                | 0.09                    | a tall lob                                                |
| **mega**                | **850**            | **0.16 to 0.22**        | leaves the top of the band, hangs, comes down on a marker |
| boomerang               | 900 there and back | n/a                     | a D-shaped path                                           |

The first three launchers a player meets stay at 260 ms or less: the opening must be snappy.

### 3.5 Payloads: the eight kept, fourteen new

The eight built stay as they are, with the flight times above. The new ones, each with its own flight, landing, preview and sound:

| Payload       | What it does                                                                                                                                                                                           | Preview shows                                  | Code (all under `src/scenes/carnival/`)                                                                                                                                                       | Days | Risk                                                     | Phase |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | -------------------------------------------------------- | ----- |
| **volley**    | 5 balloons (6, 7, 9 by stage) leave 70 ms apart and land in a row across the aimed spot, 70 px apart, like a drum roll                                                                                 | a row of small rings                           | `Archetype.scatter {count, spacingPx, shape}`; `planLaunch` returns every landing; the release already schedules a burst (`burstGapMs`): each goes to its own ring with `exact`               | 0.75 | low (bolt pool is 40)                                    | 1     |
| **cluster**   | One balloon; where it lands it bursts into 5 bomblets (6, 8, 10) that hop 150 to 220 px outward, each a small splash                                                                                   | the ring and a faint outer ring                | children spawned when the bolt dies (`CarnivalFire` hands off to a new `payloads/cluster.ts`); a child flag stops a second burst; children share the parent's `hits` so nothing is paid twice | 1    | low to medium                                            | 1     |
| **roller**    | Lands a third of the way, then rolls up the aim line to the aimed point and 120 px past it at 700 px/s, bowling through everything 1.8 times its width, leaving wet patches; a small splash at the end | a lane (two dotted lines)                      | `Bolt.roll {speed, widthMul}`: `_fly` switches speed, pierce and reach at the landing; `BoltLook` drops the arc and spins the body                                                            | 1.25 | medium (reading the lane)                                | 1     |
| **mega**      | One huge balloon, 850 ms in the air, a marker that tightens under it and a shadow that grows; a 220 px splash, an aftershock ring 1.35 times as wide 180 ms later from stage 2; the biggest thump      | the big ring, pulsing                          | flight time (E3); marker and delayed second `_splash` in `LauncherFx`; `GROWTH.radiusCapPx` 320 for mega only                                                                                 | 1    | medium (0.85 s is long: needs the lead)                  | 1     |
| **boomerang** | Curves out to the aimed point and back down the other side, passing through everything both ways (900 ms); caught at the launcher: a flash, a small bonus, the next shot ready at once                 | the D-shaped path                              | a path flight (`Bolt.path`, position from a parameter, not an angle); the boomerang maths of `ammo/ammoMotion.ts` can be reused; homing off                                                   | 2    | medium to high                                           | 2     |
| **seeker**    | 3 darts (4, 5), each with its own locked creature and strong homing                                                                                                                                    | brackets on three creatures (built: `lockSet`) | `planLaunch` gives each bolt an `onlyId`; a per-bolt homing strength in `flightSteer.ts`                                                                                                      | 0.75 | low                                                      | 2     |
| **geyser**    | The shot burrows; 250 ms later a column 70 px wide erupts to the top of the field for 1.2 s (1.6, 2.0; three columns at stage 3), hitting what crosses it every 0.35 s and tossing it up               | a ring and a faint column                      | `Zone.shape 'column'` in `LauncherFx`; one stretched column picture and a crown                                                                                                               | 1    | low to medium                                            | 2     |
| **sticky**    | The blob stays where it lands (on a creature it rides along) and pulses for 1.8 s; anything that touches its 70 px is caught; then it pops and hits every one caught at once                           | a ring with a dashed rim                       | a zone with `catch` and `popAtEnd`, anchored to a target when it hit one. Version 2 slows what is caught (a speed hook in `behaviours.ts`, +1.5 days)                                         | 1    | low                                                      | 2     |
| **wave**      | A wave rises at the aimed height and sweeps the whole row, a band 90 px tall moving 1400 px/s                                                                                                          | a band across the screen                       | `Zone.shape 'band'` that moves; a baked crest, tiled                                                                                                                                          | 1.25 | medium (it clears a row: only on beats of 900 ms and up) | 3     |
| **vortex**    | A whirl pulls every creature within 200 px to its centre for 1.4 s, then bursts on the clump                                                                                                           | a ring with spiral arms                        | an additive offset on each target (`TargetTransform` / `arcMotion`); bosses and props left out                                                                                                | 2.5  | high (touches creature motion)                           | 3     |
| **freeze**    | The splash freezes creatures for 1.5 s under an ice cube; the next hit shatters one for double gold and sends shards to its neighbours                                                                 | a ring with a snowflake                        | a `frozenUntil` status read by `behaviours.ts`; an overlay; the bonus in `CarnivalHits`                                                                                                       | 2    | medium to high                                           | 3     |
| **bola**      | Two balloons on a spinning water-rope: a bar 160 px wide (200, 240) that passes through three things and wraps the first big one for two more hits                                                     | a wide lane                                    | capsule collision in `_fly`; three pictures, no Graphics                                                                                                                                      | 1.5  | medium                                                   | 3     |
| **pinball**   | Bounces off the screen's sides and top 3 times (4, 5), ringing each time                                                                                                                               | the first two legs (as Peggle)                 | reflection at the view's edges in `_fly`; `previewRules.previewPath` already draws one bounce                                                                                                 | 1.25 | low to medium                                            | 3     |
| **rain**      | A cloud parks over the aimed spot and rains on a 120 px column for 3 s, drifting toward the nearest creature                                                                                           | a ring and a small cloud                       | the geyser's column from the top down, plus drift                                                                                                                                             | 1    | low                                                      | 3     |

Not chosen: a hold-to-spray stream (it fights the pull-and-release gesture) and anything with a fuse the player must time (a second thing to learn).

### 3.6 The build list for engineers

`CarnivalScene.ts` and `CarnivalBase.ts` are at the 300-line limit and `SlingControl.ts` is at 298: every item below goes in new files and is reached through the existing hosts. Days are for one Opus-class helper working from this document; each item ships with unit tests of its pure rules, as the launchers did.

**Phase 1 (launchers 1 to 24).** 1A is the look and can ship alone: a launcher whose payload is not built yet falls back to a built one named in its catalogue row (volley to triple, cluster to wide, roller to piercer, mega to lobber).

| #   | Part | Item                                                                                                                                                                                                                                                 | Files                                                                                                                                                                | Days |
| --- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| E1  | 1A   | **The catalogue**: one row a launcher (section 10); `LAUNCHER_BY_GUN`, the ladder order and the look derive from it; a test that neighbours differ in payload and material and that the first eight payloads are eight                               | new `launchers/catalog.data.ts`, `catalogRules.ts`; `gun.data.ts` reads the order                                                                                    | 0.75 |
| E4  | 1A   | **Flight by time** and arcs by payload; spin modes (nose, tumble, flat spin, wobble)                                                                                                                                                                 | new `launchers/flight/flightRules.ts`; `boltSetup.ts`; `projlook/look.data.ts`                                                                                       | 0.75 |
| E5  | 1A   | **Painted projectiles**: `BoltLook` draws the launcher's own picture (the baked balloon stays as the fallback when a picture is missing or late); the pouch, cup or muzzle shows it too                                                              | `projlook/BoltLook.ts`, `pouchLook.ts`, new `projlook/ammoArt.ts`                                                                                                    | 1    |
| E6  | 1A   | **Materials**: a row a material drives the burst (piece shape, count, spread, fall, what it leaves) and the sound layers; fifteen rows for phase 1 from seven piece shapes                                                                           | new `projlook/material.data.ts`; `water/WaterFx.ts`, `waterBits.ts`; the hit-sound work in the `impact` worktree (`hitsound/hitPlan.data.ts`) gains a material layer | 1.5  |
| E8  | 1A   | **Scale classes**: the rig's height and width by class (section 4.3), the muzzle and seat from the cutter's data, the tiny Granny                                                                                                                    | `show/rig/rigRules.ts`, `rig/launcherRules.ts`                                                                                                                       | 0.5  |
| E9  | 1A   | **The reveal** shows the card and fires the real projectile (section 7.6); with the gold helper                                                                                                                                                      | `prize/` or its successor                                                                                                                                            | 1    |
| E2  | 1B   | **Engines**: the table of 3.3 as data; pull and draw from the engine (not the payload); the tether kinds (`elastic`, `double`, `string`, `rope`, `none`); squash, tilt, recoil and needle; release kick and camera by engine; the beat for auto-fire | new `launchers/engine.data.ts`, `engineRules.ts`, `rig/EngineMotion.ts`; small reads in `SlingBand.ts`, `slingFeelRules.ts`, `autoFireRules.ts`                      | 2    |
| E3  | 1B   | **Engine sounds**: ten charge loops and ten releases as synth recipes, pitched down by scale class                                                                                                                                                   | new `audio/engineSounds.data.ts`, `engineSound.ts`                                                                                                                   | 1    |
| E7  | 1B   | **Payloads**: volley, cluster, roller, with their previews                                                                                                                                                                                           | new `launchers/payloads/`; `planLaunch.ts`, `FanRings.ts`                                                                                                            | 3    |
| E10 | 1B   | **The two-part rig**: a body and an arm with a pivot; the arm's angle follows the pull, a damped overshoot on release, the counterweight rocks; a cutter mode for two cells a launcher. Needed by the Castle Crasher and every giant after it        | new `rig/RigParts.ts`, `rigPartsRules.ts`; `tools/cut-launcher-states.py`                                                                                            | 2.5  |
| E11 | 1B   | **mega**: the hang, the marker, the aftershock                                                                                                                                                                                                       | new `launchers/payloads/mega.ts`; `LauncherFx.ts`                                                                                                                    | 1    |
| E12 | 1B   | **The Big Shot** (section 9.6): the Castle Crasher lent for three shots at the Garden's villain                                                                                                                                                      | new `carnival/taste/`                                                                                                                                                | 1.5  |

**Phase 2 (launchers 25 to 51, about 8 days)**: geyser, boomerang, seeker, sticky (4.75 days); the Line-Up (section 8, 2 days); the pacing simulation and price generator (section 9, 1 day).

**Phase 3 (launchers 52 to 90, about 12 days)**: wave, vortex, freeze, bola, pinball, rain (9.5 days); three-part colossus rigs (1.5 days); stage 3 growth for the new payloads (1 day).

**Order of work.** E1 first (everything reads it). 1A in two lanes: E4 then E5; E6, E8 then E9. 1B in three lanes: E2 then E3; E7 then E11; E10 then E12. Art for sheets 1 to 4 can start the moment the table of section 5 is agreed; it does not wait for code.

---

## 4. The escalation ladder

### 4.1 Nine tiers

The tiers are the nine rarities the code already has (`RARITY_ORDER` in `gun.types.ts`), so saves, frames and colours carry over. Each tier is a wider circle of imagination than the one before: out of Granny's pocket, into her garden, her workshop, the wild, the storybook, the sea, the sky, and at last things as big as the fair.

| #   | Tier                 | Rarity in code | Launchers     | The world it comes from                              | Engines met                                           | Classes  | What makes it richer than the tier before                                                     | Frame               |
| --- | -------------------- | -------------- | ------------- | ---------------------------------------------------- | ----------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------- | ------------------- |
| 1   | **Pocket**           | common         | 1 to 4 (4)    | What fits in Granny's apron pocket                   | sling, wrist, spring                                  | S1       | Plain toy plastic, two colours, a little tank                                                 | Soft Slate, 1 pip   |
| 2   | **Backyard**         | rare           | 5 to 13 (9)   | The garden, the shed, the kitchen                    | + catapult, pump, crossbow, cannon                    | S2, S3   | Clear tanks you can see into; the first thing on wheels                                       | Water Blue, 2 pips  |
| 3   | **Workshop**         | epic           | 14 to 24 (11) | Granny's inventions and sports day                   | + ballista, trebuchet                                 | S2 to S5 | Dials, gears, twin tanks, chrome; things that spin and rattle; it ends on the first trebuchet | Granny Pink, 3 pips |
| 4   | **Wild**             | legendary      | 25 to 38 (14) | Animals lend a hand                                  | every engine so far                                   | S2 to S5 | Creatures with faces; a living part does the throwing                                         | Sunny Gold, 4 pips  |
| 5   | **Quest**            | mythic         | 39 to 51 (13) | Castles, pirates, ghosts, the open road              | all                                                   | S2 to S5 | Timber, iron, brass, flags and lanterns: true siege engines                                   | Heat Orange, 5 pips |
| 6   | **Deep and Legends** | fabled         | 52 to 65 (14) | Sea monsters and storybook beasts                    | + colossus                                            | S4 to S6 | Light from inside; scales, pearls, wings; a second moving part                                | violet, 6 pips      |
| 7   | **Storm and Space**  | cosmic         | 66 to 80 (15) | The weather and the sky                              | all                                                   | S4 to S6 | It makes its own weather: clouds, sparks, things in orbit                                     | indigo, 7 pips      |
| 8   | **Titan**            | titan          | 81 to 89 (9)  | As big as the fair                                   | colossus, trebuchet, cannon, catapult, pump, ballista | S6       | Edge to edge; a tiny Granny rides it; bunting, birds, three moving parts                      | crimson, 8 pips     |
| 9   | **Ultimate**         | ultimate       | 90 (1)        | The Macaron Blaster, the owner's son's design, alone | colossus                                              | S6       | Every macaron of his drawing, as tall as the screen                                           | Mint Green, a crown |

**Openers and closers are the milestones.** Each tier opens on a surprise, something of a new kind or size (the Rocking Chair Flinger, the washing machine, the Tricera-Tank, the Ogre's Big Spoon, the kraken, the thundercloud, the Ferris wheel) and closes on its showpiece (the Cocoa Cannon, the Castle Crasher, the Giraffe Flinger, the Castle Cannon, Robo-Rex, the Galaxy Blaster, OMEGA SOAKER). Between them the size goes up and down a little, so the showpieces stand out.

### 4.2 The five rails of escalation

Every tier turns each of these up one notch, so a player feels the climb in the eyes, the ears and the hand:

1. **Size**: the scale class (4.3).
2. **Moving parts**: one (a band) in Pocket; two by Wild (an arm and a creature's head or tail); three in Titan.
3. **Light**: none; then a tank you can see into; then a glow inside it; then its own weather. Painted on the card; in play one cheap extra a launcher (a baked glow under the tank, one orbiting picture), none on `LOW_POWER`.
4. **Sound**: charge and release drop in pitch and gain layers with the class (section 3.3).
5. **The shot**: flight time 170 ms to 850 ms; the projectile drawn from 23 px to a 44 px cap (64 px for mega); splash radius from nothing to 320 px; the camera knock 1 to 7.

### 4.3 Six scale classes

![The six scale classes on an upright phone](launcher-collection/scale-classes.png)

| Class              | Rig height, upright (today 0.32 for every launcher)        | Against today | Hands in the picture                                           | What the camera is doing |
| ------------------ | ---------------------------------------------------------- | ------------- | -------------------------------------------------------------- | ------------------------ |
| **S1 in the hand** | 0.28 of the view                                           | 0.88 x        | two hands, up to 35% of the picture's height                   | close: you are Granny    |
| **S2 two-handed**  | 0.31                                                       | 0.97 x        | two hands, up to 32%                                           | close                    |
| **S3 on a stand**  | 0.34                                                       | 1.06 x        | hands on its grips, up to 25%                                  | a step back              |
| **S4 on wheels**   | 0.38                                                       | 1.19 x        | hands on a lever or crank at the bottom edge, up to 15%        | a step back              |
| **S5 towering**    | 0.44, and the arm swings above the play line when it fires | 1.38 x        | none: a tiny Granny (a tenth of the rig's height) at the winch | pulled back              |
| **S6 colossal**    | 0.48, nearly the full width                                | 1.5 x         | none: a tiny Granny (a twentieth) riding it                    | pulled right back        |

Sideways the same ratios apply to today's 0.42. Because the hands shrink as the rig grows, the launcher itself goes from about 160 px tall on a phone (S1, the size of today's) to about 430 px (S6): nearly three times the height and more than five times the area, where today every launcher is about 160 px.

Rules: the hands are repainted in the toys' own style (the same ink line and flat colour; the floral cuffs and the bangle stay, they are Granny's signature). Creatures never spawn below the play line, so a tall rig covers nothing that can be shot; an arm that swings above the line is drawn under the props (`PROP_DEPTH` 42, rig 40). The tiny Granny is one small picture (her painted back pose, already in `public/sprites/grannies/`), placed by the catalogue, so she is the same Granny on every giant and the player's chosen granny can be shown.

---

## 5. The ninety launchers

**How to read the tables.** `id` is the save's id: 78 are the existing blaster ids, kept so a save keeps what it owns; 12 are new (marked \*). **Engine, class**: section 3.3 and 4.3. **Hero**: the one idea; paint that and keep the rest quiet. **Palette**: two colours and an accent (palette names are `utils/colour.ts`; others are named plainly). **Payload**: section 3.5; a number in brackets is the count at this launcher's stage. **Projectile and splash**: the painted thing that flies, then its material (section 6) in bold, then what the landing looks like. **Sound**: the one sound that is this launcher's own, on top of its engine's and material's. **Reveal**: the flourish when it is won (section 7.6).

**Rules the table keeps** (E1's test checks the first three): no two neighbours share a payload; no two neighbours share a material; the first eight payloads are eight different ones; the Macaron Blaster is last; no phase 2 payload appears before launcher 25 and no phase 3 payload before launcher 52.

**What changed from the old ladder.** The order is new: it is sorted by awe, not by the world a blaster was painted for (the old ladder ended on a stapler, a kettle and a traffic light; the stapler and the kettle are now in Workshop, where a stapler is funny). Two blasters are renamed: the Coffee Cannon is the **Cocoa Cannon** (hot chocolate is a child's drink) and the Triceratops Tank is the **Tricera-Tank**. Every other name is kept, MEGA CANNON, SUPERNOVA and OMEGA SOAKER in their capitals. The seven blasters and the Macaron Blaster that the owner's son designed keep every feature of his drawings (the cobra and its swirl tank, the hen on her nest of golden eggs, the pineapple with its horn, the peacock's fan, the five thrusters, the red crystals and lightning, the brass and blue bands).

### Tier 1: Pocket (common, launchers 1 to 4)

| #   | id              | Name          | Engine, class | Hero (the one idea)                                                                                                | Palette                                       | Payload   | Projectile and splash                                                                                | Sound                                     | Reveal                                                 |
| --- | --------------- | ------------- | ------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------ |
| 1   | `shark_soaker`  | Shark Soaker  | sling, S1     | The fork is a grinning shark's open jaws: teeth along both prongs, an eye on each side, a fin for a thumb guard    | Water Blue, Cloud belly, Granny Pink gums     | bomb      | A plump blue water balloon with a tiny fin. **water**: teardrop wake, a round crown of drops         | a "chomp" as the band lets go             | The jaws snap twice and bite the NEW flag              |
| 2   | `bubble_blitz`  | Bubble Blitz  | sling, S1     | The two prongs are giant bubble-wand hoops with soap film shimmering across them; a pink soap bottle is the handle | Granny Pink, Water Blue, a rainbow sheen      | rapid (3) | Three glassy soap bubbles that wobble. **bubble**: each pops into a ring and a spray of tiny bubbles | "bloop, bloop, bloop"                     | It blows one enormous bubble that pops into the name   |
| 3   | `squirter`      | The Squirter  | wrist, S1     | The classic nineties soaker shrunk onto a wrist brace: a little blue tank on top, a gold nozzle between the prongs | Granny Pink, Water Blue, Sunny Gold           | triple    | Three slim water darts abreast. **water**: ribbon wakes, three small crowns                          | the brace's "clack", a wet triple "thwip" | Three squirts paint three stripes behind it            |
| 4   | `slime_slinger` | Slime Slinger | spring, S1    | An open pot of green slime on a fat spring; slime runs down the coil; the lid is the launch cap                    | Mint Green slime, Heat Orange pot, Ink spring | puddle    | A wobbling green blob trailing drips. **slime**: a splat that sags, strings and bubbles for 2 s      | "sqwelch", then "glorp"                   | The pot burps a slime bubble that bursts over the card |

### Tier 2: Backyard (rare, launchers 5 to 13)

| #   | id                         | Name                  | Engine, class | Hero (the one idea)                                                                                                                   | Palette                                         | Payload     | Projectile and splash                                                                                                  | Sound                                      | Reveal                                                                              |
| --- | -------------------------- | --------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------- |
| 5   | `rocking_chair_flinger` \* | Rocking Chair Flinger | catapult, S3  | Granny's own rocking chair: it rocks right back with the pull and flings from the seat cushion; her knitting basket hangs off the arm | Granny Pink cushion, warm wood, Mint Green wool | lobber      | A fat water balloon wearing a knitted tea-cosy. **water**: a slow tall lob, a wide crown, a thump                      | a floorboard creak with each rock, "fwump" | The empty chair rocks by itself, tips right back and flings its cushion at the flag |
| 6   | `splashjr`                 | Splash Jr             | pump, S2      | A child's two-handed pump blaster: a big clear tank full of bouncing jelly balls and a dial                                           | Mint Green, Heat Orange, clear tank             | bouncer     | A see-through jelly ball. **jelly**: it tumbles, and each hop leaves a wobbling ring                                   | a rising "boing" at each hop               | It dribbles one ball like a basketball                                              |
| 7   | `paper_plane_launcher`     | Paper Plane Launcher  | crossbow, S2  | A crossbow folded from paper: the stock is a paper plane, the limbs two wooden rulers, the string a rubber band                       | Cloud paper, Water Blue lines, Granny Pink band | piercer     | A soggy paper dart with a water capsule for a nose. **confetti**: flat and fast through the whole line, wet paper bits | a paper "fwip" and a ruler twang           | It unfolds to a flat sheet and refolds itself in a blink                            |
| 8   | `hydro_blaster`            | Hydro Blaster         | pump, S2      | A shoulder tank the size of a watermelon, glowing blue, feeding a wide trumpet nozzle                                                 | Water Blue, Cloud, Heat Orange grips            | wide        | A big ball of water with a ring of water round its waist. **water**: a 165 px crown and a second ripple                | a deep "ploosh"                            | The tank fills from empty to the brim in one gulp                                   |
| 9   | `snowball_slinger`         | Snowball Slinger      | wrist, S2     | A mitten on a wrist brace: the prongs are two icicles and a bobble hat sits on the tank of snow                                       | snow blue-white, Granny Pink wool, Sunny Gold   | volley (5)  | Five snowballs in a row. **snow**: soft puff trails, each lands "poff" in a six-pointed star                           | five soft thuds, a drum roll               | It shakes like a snow globe and the name settles out of the flakes                  |
| 10  | `popcorn_popper` \*        | Popcorn Popper        | spring, S2    | A striped popcorn tub on a spring: kernels rattle in a glass dome that bulges as it charges                                           | red and Cloud stripes, Sunny Gold butter        | cluster (5) | One fat kernel. **candy**: it bursts into five popcorn puffs that hop outward and land in sprinkles                    | "pop... pop-pop-POP"                       | The dome fills with popcorn until the lid flips off                                 |
| 11  | `bowling_ball_blaster`     | Bowling Ball Blaster  | catapult, S2  | A toy catapult whose arm is a bowling pin; the cup holds a glossy ball of water with three finger holes                               | deep blue ball, Cloud pin, a red stripe         | roller      | A glossy water bowling ball. **water**: it lands and rolls up the lane through everything, leaving wet tracks          | a rolling rumble, pins clattering          | A tiny pin falls over; the ball rolls across the card and knocks the flag down      |
| 12  | `whistle_blaster`          | Whistle Blaster       | pump, S2      | A giant silver referee's whistle you squeeze; the pea rattles round inside                                                            | silver, Sunny Gold, Granny Pink cord            | triple      | Three wobbling ring-shaped bubbles. **bubble**: each pops in a ring                                                    | the pea's rattle, "PEEP!"                  | It blows itself and the card jumps                                                  |
| 13  | `coffee_cannon`            | Cocoa Cannon          | cannon, S3    | A hot-chocolate pot fired like a cannon from a tea trolley; marshmallows bob in the open top and steam curls from the spout           | chocolate brown, Cloud, Granny Pink trolley     | puddle      | A blob of cocoa with a marshmallow on top. **choc**: a warm puddle that steams for 2 s                                 | a cork "pomf", gentle bubbling             | A marshmallow pops out of the spout and lands on the name                           |

### Tier 3: Workshop (epic, launchers 14 to 24)

The tier closes on the first trebuchet and the first "towering" launcher: the camera pulls back for the first time, and a tiny Granny stands at the winch. The Castle Crasher is also the launcher the Big Shot lends in the first world (section 9.6).

| #   | id                     | Name                | Engine, class | Hero (the one idea)                                                                                                                                               | Palette                                        | Payload          | Projectile and splash                                                                                                                                    | Sound                                                        | Reveal                                                                                              |
| --- | ---------------------- | ------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| 14  | `spin_cycle_soaker` \* | Spin Cycle Soaker   | pump, S3      | A washing machine: the drum spins faster as you pull, suds squeeze out round the door, and the door flies open to fire                                            | Cloud white, Water Blue door, Mint Green dial  | wide             | A big ball of suds shedding bubbles. **foam**: a wide splash that leaves a pile of foam                                                                  | a whirr rising to a whine, the door's "ka-thunk"             | The drum spins the whole card round once and a sock flies out                                       |
| 15  | `teddy_blaster`        | Teddy Blaster       | sling, S2     | A teddy bear holding its arms up: the arms are the fork, the heart on its tummy is the tank                                                                       | honey brown, Granny Pink heart, Sunny Gold bow | bouncer (2 hops) | A pink heart-shaped water balloon. **glitter**: it tumbles and bursts into small hearts and sparkle                                                      | a squeaky-toy squeak                                         | The teddy hugs the card                                                                             |
| 16  | `stapler_squirter`     | Stapler Squirter    | crossbow, S2  | A red office stapler for a stock, two giant paperclips for limbs, an ink bottle for a tank                                                                        | stapler red, silver, ink blue                  | rapid (4)        | Four quick drops of ink. **ink**: each lands as a star-shaped blot                                                                                       | "ka-chunk, ka-chunk, ka-chunk"                               | It staples the NEW flag to the card                                                                 |
| 17  | `tea_kettle_torrent`   | Tea Kettle Torrent  | pump, S2      | A whistling kettle: the lid rattles and the spout whistles higher as the pressure climbs                                                                          | Mint Green enamel, Cloud, brass                | puddle           | A puff-shaped ball of warm water. **steam**: a hissing puddle with little clouds rising                                                                  | a whistle that climbs with the pull, then "pfff"             | The lid dances and the steam writes the name                                                        |
| 18  | `soaker3000`           | Soaker 3000         | pump, S3      | Twin barrels, twin tanks and a chrome fin: the space-age one, with a dial that goes past "max"                                                                    | Granny Pink, Water Blue, chrome                | triple           | Three cola-coloured darts with bubbles inside. **fizz**: fizzing wakes, foaming crowns                                                                   | a shaken can's "tsssk"                                       | The dial spins past max and pings                                                                   |
| 19  | `windup_zapper`        | Wind-Up Zapper      | spring, S2    | A clockwork tin toy: the big key in its back turns as you pull, gears show through a window, a spark jumps between two knobs                                      | Mint Green tin, brass, Heat Orange             | bouncer (2 hops) | A crackling yellow-white ball. **zap**: a zig-zag between hops, little star flashes                                                                      | ticking that speeds up, then "zzt!"                          | The key winds itself and the toy gives a hop                                                        |
| 20  | `cricket_bat_blaster`  | Cricket Bat Blaster | catapult, S3  | A cricket bat on a sprung hinge that whacks the ball off a set of stumps                                                                                          | willow, red ball, Cloud                        | piercer          | A red water ball. **paint** (red): dead straight and fast through the line, red flecks                                                                   | the crack of bat on ball, a polite clap                      | The bails fly off the stumps                                                                        |
| 21  | `goal_getter`          | Goal Getter         | ballista, S3  | A football goal: the posts are the frame, the net is the pouch, a little scoreboard counts                                                                        | Cloud posts, Granny Pink net, Ink              | volley (5)       | Five footballs of water, one after another. **water**: five round splashes                                                                               | "peep", five thumps, a small cheer                           | The net bulges and the scoreboard flips to 1                                                        |
| 22  | `strike_popper`        | Strike Popper       | spring, S3    | Ten bowling pins on a springboard that jump when it fires                                                                                                         | Cloud pins, red stripes, Water Blue board      | rapid (4)        | Four pin-shaped balloons tumbling end over end. **confetti**: paper bursts                                                                               | pins clattering, a bell                                      | The ten pins fall and stand up again                                                                |
| 23  | `mega_cannon`          | MEGA CANNON         | cannon, S4    | The first on wheels: a fat pink barrel with two side tanks, a crown and a rocket tail, its muzzle wider than Granny's head                                        | Granny Pink, Water Blue, Sunny Gold            | cluster (6)      | A balloon the size of a beach ball. **water**: it bursts into six that scatter, six crowns                                                               | the first real BOOM and a smoke ring                         | It rolls in from the side, too big for the card, and the card grows to fit it                       |
| 24  | `castle_crasher` \*    | Castle Crasher      | trebuchet, S5 | The classic counterweight trebuchet as a toy: candy-pink beams, gold bolts, bunting, and a counterweight painted like a giant present; a tiny Granny at the winch | Granny Pink, Sunny Gold, Water Blue bunting    | mega             | A giant balloon of swirling colours. **paint** (rainbow): it hangs for nearly a second over a tightening marker, then a splat that colours half the wall | timber groaning, a long "WHOOSH", two notes of a far trumpet | It is built beam by beam in a second; the camera pulls back and back to fit it; the bunting unrolls |

### Tier 4: Wild (legendary, launchers 25 to 38)

Launchers 27, 28, 31 and 35 are the owner's son's designs.

| #   | id                    | Name                | Engine, class | Hero (the one idea)                                                                                                                                         | Palette                                                 | Payload          | Projectile and splash                                                                                             | Sound                                                | Reveal                                                                               |
| --- | --------------------- | ------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 25  | `triceratops_tank`    | Tricera-Tank        | ballista, S4  | A smiling triceratops on wheels: the frill is the bow, the three horns are three rails, a tank of water on its back                                         | Mint Green, Heat Orange horns, Water Blue tank          | geyser (3)       | Three horn-shaped darts that dive into the ground. **water**: three tall columns erupt in a row                   | a stomp, a rumble, three "FWOOSH"                    | It stamps a foot and the card shakes                                                 |
| 26  | `banana_blaster`      | Banana Blaster      | sling, S2     | A bunch of bananas: two are the prongs, and a monkey's tail curls round the handle                                                                          | banana yellow, Mint Green stalk, brown                  | boomerang        | A spinning banana-shaped balloon. **foam** (banana cream): it curves out and back, creamy splats both ways        | "wop-wop-wop", a monkey's "ooh!" when it is caught   | It flies a loop round the card and lands back in place                               |
| 27  | `snake_blaster`       | Snake Blaster       | spring, S3    | His design: a cobra reared over a green swirl tank; it coils down like a spring with the pull, then strikes                                                 | cobra green, gold belly, Heat Orange grip               | seeker (2)       | Two green fang-drops side by side. **slime**: they curve onto two different creatures                             | a rattle while charging, "tsss-pah"                  | The cobra sways as if charmed, then strikes the flag                                 |
| 28  | `chicken_egg_blaster` | Chicken Egg Blaster | catapult, S3  | His design: a hen on a nest above a jar of golden eggs; she lays one into the cup as you pull                                                               | Cloud feathers, red comb, Sunny Gold eggs               | sticky           | A golden egg. **honey** (yolk): it cracks into a sticky yolk that grabs what touches it, then pops                | "bawk... bawk... BAWK!"                              | The hen stands, looks at her egg, and sits down again, proud                         |
| 29  | `penguin_popper`      | Penguin Popper      | spring, S2    | A penguin on an ice springboard, flippers out, ready to belly-slide                                                                                         | Ink and Cloud penguin, Water Blue ice, Heat Orange beak | roller           | A penguin-shaped ice balloon on its belly. **ice**: it slides up the lane bowling things over, shards at the end  | a sliding "wheee" and a honk                         | It slides across the card on its belly and back                                      |
| 30  | `cactus_cannon`       | Cactus Cannon       | cannon, S3    | A barrel cactus in a terracotta pot on little wheels, with one pink flower for a plug                                                                       | cactus green, terracotta, Granny Pink flower            | piercer          | A long green dart with soft round tips. **fizz** (lime): straight through the line                                | a hollow "thoonk"                                    | The flower opens and closes                                                          |
| 31  | `peacock_blaster`     | Peacock Blaster     | crossbow, S3  | His design: a peacock whose fanned tail is the bow; the tail spreads wider as you pull                                                                      | teal, Mint Green, gold eye-spots                        | triple           | Three eye-spot feathers of water in a fan. **glitter**: teal and gold sparkle                                     | a rustling fan, a peacock's call                     | The tail fans right round the card                                                   |
| 32  | `coconut_cannon`      | Coconut Cannon      | catapult, S4  | A palm tree on a wheeled island of sand: the trunk bends right back and whips                                                                               | palm green, coconut brown, sand                         | bouncer (2 hops) | A coconut with a straw. **foam** (coconut cream): it bonks and hops                                               | a wooden "bonk" at each hop                          | A coconut drops on the card and cracks open into the name                            |
| 33  | `seal_splasher`       | Seal Splasher       | sling, S2     | A seal on its back: its flippers are the fork and a striped beach ball sits on its nose                                                                     | seal grey, red and Cloud ball, Water Blue               | volley (5)       | Five striped beach balls. **water**: they land in a row                                                           | "arf arf arf" and clapping flippers                  | It balances the NEW flag on its nose                                                 |
| 34  | `vine_whipper`        | Vine Whipper        | crossbow, S3  | Two jungle vines for limbs and a toothless flytrap flower that holds the shot in its mouth                                                                  | leaf green, Granny Pink flower, brown                   | puddle           | A mossy green blob. **mud** (swamp): a bubbling puddle with a lily pad for 2.5 s                                  | a vine's creak, "gloop"                              | A vine grows across the card and flowers                                             |
| 35  | `pineapple_blaster`   | Pineapple Blaster   | cannon, S4    | His design: a golden pineapple barrel with a brass horn for a muzzle and a tank of juice on top, now on wheels                                              | pineapple gold, leaf green, brass                       | cluster (6)      | A small pineapple. **fizz** (golden): it bursts into six fizzing chunks                                           | a juicy "sploot"                                     | Its crown of leaves spins like a propeller                                           |
| 36  | `jellyfish_jet`       | Jellyfish Jet       | pump, S3      | A glowing jellyfish whose bell pulses in and out to pump, tentacles trailing                                                                                | lilac, Granny Pink, a soft glow                         | wide             | A wobbling purple dome. **jelly**: a wide splash that quivers before it fades                                     | a deep "wub... wub"                                  | It pulses and the whole card wobbles with it                                         |
| 37  | `scarab_spinner`      | Scarab Spinner      | spring, S3    | A golden wind-up scarab with jewelled wings that pushes a big shining ball                                                                                  | Sunny Gold, Mint Green jewels, Ink                      | roller           | A shining golden ball. **glitter** (gold): it rolls up the lane leaving a gold trail                              | a ratchet "trrrrr" and a chime                       | Its wings open to show the name inside                                               |
| 38  | `giraffe_flinger` \*  | Giraffe Flinger     | trebuchet, S5 | A friendly giraffe is the trebuchet: its long spotted neck is the throwing arm and it holds the sling in its teeth; a tiny Granny works a winch by its feet | giraffe yellow, brown patches, Granny Pink harness      | mega             | A huge spotted balloon. **paint** (yellow and brown): a long hang, then a 240 px splat of spots and an aftershock | a long "wheeee" going up, a ground-shaking "SPLOOSH" | Only its feet fit on the card; the camera climbs the neck to its face, and it blinks |

### Tier 5: Quest (mythic, launchers 39 to 51)

Siege engines proper: the Ogre's Big Spoon opens the tier and a whole castle tower closes it. Launcher 50 is the owner's son's design.

| #   | id                      | Name                  | Engine, class | Hero (the one idea)                                                                                                                                                   | Palette                                  | Payload          | Projectile and splash                                                                                           | Sound                                           | Reveal                                                  |
| --- | ----------------------- | --------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------- |
| 39  | `ogre_spoon` \*         | Ogre's Big Spoon      | catapult, S5  | The siege engine of the brief: huge rough timbers, chains, iron bands, and for an arm a wooden spoon the size of a tree; a big daft ogre's face painted on its shield | timber brown, iron grey, Mint Green ogre | volley (7)       | Seven mud pies. **mud**: they come down in an arc, seven thumps                                                 | chains, a huge "WHUMP", a deep chuckle          | It will not fit: the camera pulls back twice            |
| 40  | `knights_lance`         | Knight's Lance        | ballista, S4  | A jousting lance on a wheeled stand, a shield for a stock, a plumed helmet on top                                                                                     | silver, Sunny Gold, Granny Pink plume    | piercer          | A silver water lance. **glitter** (silver): through the whole line, then a burst at the end                     | hooves, a "shing!"                              | The visor snaps shut and salutes                        |
| 41  | `tiki_torrent`          | Tiki Torrent          | catapult, S3  | A grinning tiki totem whose bamboo arm drums as it fires; its torches burn with blue water                                                                            | Water Blue, Heat Orange, bamboo          | rapid (4)        | Four small drops like drumbeats. **water**: four quick crowns                                                   | "tok-tok-tok-tok" on a log drum                 | The totem's faces swap places                           |
| 42  | `lasso_looper`          | Lasso Looper          | wrist, S2     | A lasso spinning over a wrist brace: the loop is the band, a tin star on the grip                                                                                     | rope gold, Heat Orange, Ink              | seeker (3)       | Three spinning loops. **fizz** (root beer): each curves onto its own creature                                   | "whup-whup-whup", "yee-ha!"                     | The lasso ropes the NEW flag and pulls it in            |
| 43  | `ghost_gusher`          | Ghost Gusher          | pump, S3      | A friendly ghost in a glass lantern who puffs out his cheeks to blow                                                                                                  | ghost blue-white, Mint Green glow, brass | puddle           | A puff of mist with a tail. **steam** (cool mist): a foggy puddle that tickles for 2.5 s                        | a soft rising "wooOOoo" and a giggle            | He peeks out, says "boo" in a bubble, and hides         |
| 44  | `pumpkin_pumper`        | Pumpkin Pumper        | catapult, S3  | A carved pumpkin with a cheerful glowing grin on a hay cart; its stalk is the throwing arm                                                                            | pumpkin orange, leaf green, a warm glow  | lobber           | A pumpkin-shaped balloon. **paint** (orange): a tall lob, a splat with seeds                                    | a hollow "bonk"                                 | The grin lights up from inside                          |
| 45  | `anchor_launcher`       | Anchor Launcher       | catapult, S4  | A ship's capstan and a golden anchor on a chain: you wind it, it heaves, and the chain hauls the shot along the ground                                                | Sunny Gold, navy, rope                   | roller           | An anchor-shaped balloon on a chain. **foam** (sea foam): it lands and is dragged up the lane, foam all the way | "clank-clank-clank", "heave!"                   | The anchor drops through the card and hauls the name up |
| 46  | `crown_jewel`           | Crown Jewel           | crossbow, S3  | A royal sceptre crossbow with a crown on top and jewels set along the limbs                                                                                           | Granny Pink, Sunny Gold, gem colours     | cluster (6)      | A ball of treasure. **glitter**: it bursts into six gems                                                        | two notes of a fanfare, tinkling                | Jewels fly in and set themselves in the card's frame    |
| 47  | `steam_train_soaker`    | Steam Train Soaker    | cannon, S4    | A little blue locomotive: the boiler is the barrel and it chuffs faster as you pull                                                                                   | Water Blue, Sunny Gold, red              | piercer          | A puff shaped like a smoke ring. **steam**: straight down the line, puffs left along the way                    | "chuff... chuff-chuff-chuffchuff" and a whistle | It drives across the card on its own track              |
| 48  | `hot_rod_hose`          | Hot Rod Hose          | pump, S4      | A flame-painted hot rod whose engine blower is the pump: it revs with the pull and backfires                                                                          | Heat Orange, Sunny Gold, chrome          | rapid (5)        | Five glowing orange drops. **lava** (hot sauce): quick pops with a warm glow                                    | a rising rev, "pop-pop-pop-pop-POP"             | It does a wheelie                                       |
| 49  | `traffic_light_blaster` | Traffic Light Blaster | crossbow, S3  | A traffic light on a striped pole: red, amber and green light in turn as you pull, and green means go                                                                 | Soft Slate, red, amber, green            | triple           | A red, an amber and a green ball. **paint**: three colours, three splats                                        | "bip, bip, BEEP"                                | The lamps count down and the card goes green            |
| 50  | `stretch_blue_blaster`  | Stretch Blue Blaster  | ballista, S4  | His design: brass and wood, a great spring, and blue electric bands stretched between gears                                                                           | brass, wood, electric blue               | bouncer (2 hops) | A stretched band of blue water. **zap** (blue): it snaps from creature to creature                              | a stretching "eeeee", "TWANG-zzt"               | The bands stretch right off the card and snap back      |
| 51  | `castle_cannon`         | Castle Cannon         | cannon, S5    | A whole castle tower on wheels that is a cannon: battlements, a flag, a drawbridge for a ramp, the muzzle where the gate should be                                    | stone grey, Cloud, Granny Pink flag      | wide             | A stone-coloured balloon. **water**: a very wide crown and a second ripple                                      | BOOM and an echo round the walls                | The drawbridge drops and the tower rolls out over it    |

### Tier 6: Deep and Legends (fabled, launchers 52 to 65)

The first colossus opens the tier and the first S6 closes it. Launcher 64 is the owner's son's design.

| #   | id                    | Name              | Engine, class | Hero (the one idea)                                                                                                                                         | Palette                                    | Payload          | Projectile and splash                                                                               | Sound                                             | Reveal                                                            |
| --- | --------------------- | ----------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ---------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------- |
| 52  | `kraken_cannon`       | Kraken Cannon     | colossus, S5  | A one-eyed purple kraken rising out of a barrel: two tentacles wind back and fling, the rest hug the barrel                                                 | purple, Granny Pink suckers, navy ink      | sticky           | A shiny blob of dark ink. **ink**: it clings, puts out tendrils that catch what passes, then bursts | a wet slap, a deep "blub"                         | A tentacle reaches out of the card and waves                      |
| 53  | `submarine_soaker`    | Submarine Soaker  | cannon, S4    | A yellow submarine on a trailer whose periscope turns to look where you aim                                                                                 | yellow, Water Blue portholes, brass        | seeker (3)       | Three torpedo-shaped bubbles with little propellers. **bubble**: each finds its own creature        | sonar "ping... ping", three "fwoop"               | The periscope pops up and looks at the player                     |
| 54  | `surf_soaker`         | Surf Soaker       | catapult, S4  | A surfboard is the throwing arm, bent back like a diving board, a curling wave behind it                                                                    | Water Blue, Cloud foam, Heat Orange board  | wave             | A curling crest. **water**: a wave rises and sweeps the whole row                                   | a rising roar and a crash                         | A wave rolls across the card and leaves the name on the sand      |
| 55  | `jetski_jetter`       | Jet-Ski Jetter    | pump, S4      | A jet-ski on a turntable: its jet is the muzzle and the throttle twists as you pull                                                                         | Water Blue, Granny Pink, Cloud             | piercer          | A long white jet. **foam**: through the whole line, a foamy burst at the end                        | an engine's whine, "pshhhhh"                      | It spins once on its turntable and sprays the card                |
| 56  | `speedboat_spray`     | Speedboat Spray   | spring, S4    | A speedboat on a sprung slipway that shoots forward and stops with a jolt                                                                                   | Mint Green, Granny Pink, chrome            | roller           | A flat pebble of water. **water**: it skips up the lane, a splash at every skip                     | "skip, skip, skip", an outboard's buzz            | It skips three times across the card                              |
| 57  | `neptunes_trident`    | Neptune's Trident | ballista, S4  | A golden trident on a giant scallop-shell chariot, a swirl of sea in a glass ball                                                                           | navy, Sunny Gold, Mint Green               | triple (5)       | Five prongs of sea water in a fan. **glitter** (gold-green): five sparkling crowns                  | one note on a conch, "shing-shing-shing"          | The shell opens to show the trident like a pearl                  |
| 58  | `whale_wallop` \*     | Whale Wallop      | catapult, S5  | A smiling blue whale: its tail is the throwing arm and slaps the shot away; its blowhole puffs                                                              | whale blue, Cloud belly, Water Blue spout  | geyser           | A ball of sea water. **water**: it dives and a great spout erupts, tossing what it catches          | two rising notes of whale song, a SLAP            | It breaches over the card and the splash writes the name          |
| 59  | `mammoth_mangonel` \* | Mammoth Mangonel  | trebuchet, S5 | A woolly mammoth: its tusks are the frame, its trunk hauls the rope, a great snowball sits in the sling                                                     | mammoth brown, ivory, snow blue            | freeze           | A giant snowball. **snow**: everything in the splash is frozen in an ice cube for a moment          | a trumpeting, a soft "FOOMP", ice creaking        | It shakes the snow off its coat onto the card                     |
| 60  | `dragon_drencher`     | Dragon Drencher   | crossbow, S5  | The dragon whose wings are the bow (kept from today's art), grown huge, a lantern-tank glowing in its chest                                                 | dragon orange, Sunny Gold, a warm glow     | rapid (5)        | Five glowing drops in a stream, like breath. **lava** (hot sauce): a line of warm pops              | a growl rising, "fwa-fwa-fwa-fwa-FWAH"            | It spreads its wings past the card's edges and puffs a smoke ring |
| 61  | `unicorn_sparkler`    | Unicorn Sparkler  | ballista, S4  | A unicorn's head and golden horn: the horn is the rail, the rainbow mane is the bow                                                                         | Cloud, rainbow mane, Sunny Gold horn       | bouncer (2 hops) | A star of rainbow sprinkles. **candy**: it hops, leaving sprinkles at each                          | three harp-like notes, a whinny                   | A rainbow arcs over the card                                      |
| 62  | `star_pony`           | Star Pony         | spring, S4    | A carousel pony on its twisted pole that bucks and kicks the shot away                                                                                      | Cloud, Granny Pink, Sunny Gold pole        | pinball          | A five-pointed star of water. **stardust**: it bounces off the screen's edges, ringing each time    | a fairground "ding!" at each bounce               | The pony gallops one lap of the card's frame                      |
| 63  | `phoenix_fury`        | Phoenix Fury      | trebuchet, S5 | A golden phoenix: its wings sweep up and over as the arm, its tail feathers are the counterweight                                                           | gold, Heat Orange, Granny Pink             | cluster (8)      | A glowing golden egg. **lava** (ember glow): it bursts like a firework into eight                   | a rising cry, "pheeew... POP"                     | It bursts into sparks and comes together again on the card        |
| 64  | `crystal_blaster`     | Crystal Blaster   | ballista, S4  | His design: a lump of gold rock with red crystals and blue lightning crackling between them                                                                 | gold rock, crystal red, electric blue      | piercer          | A red crystal shard of water. **zap**: through the line, a crackle at each thing it passes          | a glassy ring, "krrzzt"                           | Crystals grow out of the card's corners                           |
| 65  | `robo_rex`            | Robo-Rex          | colossus, S6  | A robot T. rex as tall as the screen: its jaw is the bucket, its tail the counterweight, a galaxy in a glass dome on its back, a tiny Granny in the cockpit | Mint Green metal, Heat Orange, galaxy blue | mega             | A glowing ball of stars. **stardust**: the first colossal shot: a 260 px splash and an aftershock   | servos, a stomp, a roar made of three synth notes | Its eye lights, it looks down at the tiny card, and steps over it |

### Tier 7: Storm and Space (cosmic, launchers 66 to 80)

Launcher 79 is the owner's son's design.

| #   | id                   | Name               | Engine, class | Hero (the one idea)                                                                                                  | Palette                                            | Payload          | Projectile and splash                                                                                    | Sound                                   | Reveal                                                          |
| --- | -------------------- | ------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------- | --------------------------------------------------------------- |
| 66  | `thunder_soaker`     | Thunder Soaker     | cannon, S5    | A thundercloud sitting on a lightning-rod tower; lightning runs down the rod into the barrel                         | storm navy, Sunny Gold bolts, Cloud                | bouncer (3 hops) | A ball of crackling rain. **zap**: it forks from creature to creature                                    | a rumble that builds, "KRA-KOW"         | The card goes dark for a blink, then a flash shows the launcher |
| 67  | `blizzard_blaster`   | Blizzard Blaster   | catapult, S5  | An ice palace that throws: an icicle for an arm, snow on every ledge, a snowflake crest                              | ice blue, Cloud, silver                            | freeze           | A ball of ice with soft points. **ice**: a wide freeze, then shards                                      | a howling wind, a glassy "tchak"        | Frost creeps across the card and cracks away                    |
| 68  | `turbo_tornado`      | Turbo Tornado      | pump, S5      | A wind turbine with a captured tornado spinning inside a glass tower                                                 | Mint Green, Heat Orange, grey-white funnel         | vortex           | A little spinning funnel. **water**: it pulls everything near into a clump, then bursts                  | a whirr rising to a roar                | The card spins once and settles                                 |
| 69  | `inferno`            | Inferno            | cannon, S5    | A great red cannon painted with flames, a chilli for a fuse, heat shimmer above it                                   | chilli red, Heat Orange, Sunny Gold                | wide             | A fat glowing chilli-red ball. **lava** (hot sauce): a very wide warm splash that glows a moment         | a sizzle, a huge soft "FWOOM"           | The painted flames flicker into life                            |
| 70  | `rainbow_rocket`     | Rainbow Rocket     | ballista, S5  | A silver rocket on a launch rail that is a rainbow                                                                   | silver, Sunny Gold, seven colours                  | volley (7)       | Seven balls, one of each colour. **paint**: they land in a rainbow row                                   | seven rising notes of the chord in play | A rainbow draws itself and the rocket slides down it            |
| 71  | `iceberg_cannon`     | Iceberg Cannon     | cannon, S5    | An iceberg with a cannon frozen into it and a tiny flag on the peak                                                  | ice blue-white, Water Blue, Heat Orange flag       | lobber           | A round-cornered block of ice. **ice**: a heavy lob, a crunch, cubes skitter                             | a deep crack, "CRUNCH"                  | Only its tip shows; then the card tilts to show the rest        |
| 72  | `sandstorm_blower`   | Sandstorm Blower   | pump, S5      | A giant leather bellows with a brass horn, half buried in a dune                                                     | sand, brass, Heat Orange                           | wave             | A rolling ball of wet sand. **mud** (sand): a sandy wave sweeps the row                                  | a wheeze and a long "hhhhHHHOOSH"       | Sand blows across the card and uncovers the name                |
| 73  | `oasis_soaker`       | Oasis Soaker       | catapult, S5  | A floating desert island with a pool, and a palm that flings a rain cloud                                            | palm green, Water Blue pool, sand                  | rain             | A small grey-blue cloud. **water**: it parks and rains for 3 s, drifting after the creatures             | a pitter-patter that builds             | A cloud rains on the card and a flower grows                    |
| 74  | `aurora_blaster`     | Aurora Blaster     | crossbow, S5  | Two curtains of northern lights for limbs, over a snowy cabin for a stock                                            | Mint Green, Granny Pink, night blue                | boomerang        | A ribbon of light. **glitter**: it sweeps out and back, shimmering both ways                             | a glassy shimmer, up then down          | The lights ripple across the card                               |
| 75  | `volcano_blaster`    | Volcano Blaster    | colossus, S6  | A volcano on wheels: the crater is the mortar and lava-lamp blobs rise in a glass window in its side                 | rock grey, lava orange, Sunny Gold                 | geyser (3)       | A glowing blob that dives. **lava** (lava lamp): three glowing columns erupt                             | a deep rumble, "BWOOSH" three times     | It erupts soft blobs over the card                              |
| 76  | `meteor_blaster`     | Meteor Blaster     | trebuchet, S6 | A trebuchet whose counterweight is a cratered asteroid with a glowing crack                                          | asteroid grey, Heat Orange glow, steel             | mega             | A meteor with a tail of stars. **stardust**: the longest fall, a crater splash and a ring of little ones | a falling whistle, "THOOOM"             | A shooting star crosses the card and lands as the launcher      |
| 77  | `rocket_ship_soaker` | Rocket Ship Soaker | ballista, S5  | A pink rocket on a gantry, three portholes, a fizzing bottle for an engine                                           | Granny Pink, Cloud, Water Blue                     | seeker (5)       | Five tiny rockets with fizzy tails. **fizz**: each chases its own creature                               | three beeps counting down, five "pshew" | It lifts off, loops the card and lands                          |
| 78  | `saucer_spinner`     | Saucer Spinner     | spring, S5    | A flying saucer hovering above its base on a beam of light, a little green dome on top                               | Water Blue, Mint Green, Sunny Gold lights          | bola             | Two small saucers joined by a wobbling beam. **zap**: a wide spinning bar through the row                | a wobbling "woo-oo-oo"                  | It beams the name up off the card and sets it down again        |
| 79  | `hover_suck_blaster` | Hover Suck Blaster | pump, S5      | His design: the blue blaster hovering on five jet thrusters, grown into a platform with a tiny Granny standing on it | Water Blue, Sunny Gold, flame yellow               | vortex           | A ring of bubbles. **bubble**: it sucks everything near into a clump, then pops                          | a rising "vvvvVVVV", "thwup"            | It hoovers the confetti off the card                            |
| 80  | `galaxy_blaster`     | Galaxy Blaster     | colossus, S6  | An observatory dome that opens to show a galaxy swirling inside; the telescope is the barrel                         | night navy, Mint Green and Granny Pink neon, stars | cluster (10)     | A little swirling galaxy. **stardust**: a big bang: ten stars fly out                                    | a hush, "pwaaa", ten chimes             | The dome opens and the stars pour out to spell the name         |

### Tier 8: Titan (titan, launchers 81 to 89)

Every one is S6: it fills the band from edge to edge and a tiny Granny rides it.

| #   | id                     | Name               | Engine, class | Hero (the one idea)                                                                                                                                           | Palette                                            | Payload    | Projectile and splash                                                                                     | Sound                                              | Reveal                                                           |
| --- | ---------------------- | ------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------- |
| 81  | `ferris_flinger` \*    | Ferris Flinger     | colossus, S6  | A Ferris wheel: every gondola carries a balloon; the wheel spins up as you pull and flings them one after another                                             | candy stripes, Sunny Gold lights, Granny Pink      | rapid (7)  | Seven sweet-coloured balloons. **candy**: a stream of seven, sprinkles everywhere                         | one rising fairground chord, "fwip-fwip-fwip"      | The wheel turns once and its lights come on one by one           |
| 82  | `alphorn_avalanche`    | Alphorn Avalanche  | cannon, S6    | An alphorn as long as the screen on wooden trestles, snow lying along its top                                                                                 | wood gold, snow, a red and Cloud band              | roller     | A snowball that grows as it rolls. **snow**: it rolls up the whole field, bigger and bigger               | one long low horn note, a rumble                   | The horn sounds and snow slides down the card                    |
| 83  | `honey_hive_hurler` \* | Honey Hive Hurler  | trebuchet, S6 | A giant beehive is the counterweight, a honey dipper is the arm, and round friendly bees turn the winch                                                       | honey gold, brown, Ink stripes                     | sticky     | A great glob of honey. **honey**: it catches a whole crowd and pops gold                                  | a happy buzz that rises, "glooop"                  | Bees carry the NEW flag in                                       |
| 84  | `jumbo_squirt` \*      | Jumbo Squirt       | cannon, S6    | An elephant in a fairground headdress: the trunk is the barrel, the ears flap when it fires, a tiny Granny in the howdah                                      | elephant blue-grey, Granny Pink, Sunny Gold        | wave       | A trunkful of water. **water**: two waves sweep the field, one after the other                            | a trumpet, "PFFFSSSHHH"                            | It sprays the inside of the screen and drops run down the card   |
| 85  | `summit_storm`         | Summit Storm       | catapult, S6  | A snow-capped mountain with a flag on top and a storm cloud caught on its peak; a bridge of ice is the arm                                                    | ice blue, Cloud, Sunny Gold bolts                  | rain       | A storm cloud with a grin of lightning. **zap**: it rains and zaps for 4 s                                | thunder rolling round, rain                        | A climber's flag is planted on top of the card                   |
| 86  | `tower_of_showers` \*  | Tower of Showers   | colossus, S6  | A three-storey siege tower on wheels, tiled like a bathroom: a catapult on the roof, two ballistas in the windows, a cannon in the door, a shower head on top | Cloud tiles, Water Blue, Granny Pink               | volley (9) | Nine fizzing bath bombs. **fizz**: two rows of landings, a fizzing wall                                   | a rolling "bom-bom-bom-bom" of nine                | Each storey lights up in turn, bottom to top                     |
| 87  | `black_hole_blaster`   | Black Hole Blaster | pump, S6      | A giant plughole in space: a swirling dark ring on a gantry with stars going round and down                                                                   | deep navy, Granny Pink and Water Blue swirl, stars | vortex     | A dark swirling marble with a bright rim. **ink** (starry): it pulls the whole field in, then one big pop | a falling "voooom", a silence, "POP"               | The card swirls down the plughole and pops back out              |
| 88  | `supernova`            | SUPERNOVA          | ballista, S6  | A crowned golden sun with rays on a rocket carriage: the original's sun, grown to fill the band                                                               | Sunny Gold, Granny Pink, Water Blue                | mega       | A blazing golden star. **glitter** (gold): the biggest single splash in the game and a ring of twelve     | a held shimmer, "KA-SHAAAA"                        | The screen warms to gold and the launcher rolls out of the light |
| 89  | `omega_soaker`         | OMEGA SOAKER       | trebuchet, S6 | A winged golden throne of a machine: twin arms, a crown, twin tanks of blue and pink, a tiny Granny on the throne                                             | Sunny Gold, royal blue, Granny Pink                | triple (5) | Five crowned water balloons. **water** (royal blue): five big splashes at once                            | three rising notes over a low chord, "WHOOM-WHOOM" | Its wings unfold beyond both edges of the screen                 |

### Tier 9: Ultimate (launcher 90)

| #   | id                | Name            | Engine, class | Hero (the one idea)                                                                                                        | Palette                                     | Payload    | Projectile and splash                                                                       | Sound                                             | Reveal                                                                                                                      |
| --- | ----------------- | --------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 90  | `macaron_blaster` | Macaron Blaster | colossus, S6  | His design, every macaron kept: the stack of pastel macarons as tall as the screen, its pink handle the great throwing arm | macaron mint, lilac, pink, lemon, chocolate | volley (9) | Nine macarons, each its own pastel. **candy** (cream): each bursts into cream and sprinkles | nine soft "pomf"s climbing a scale, a little bell | Every earlier launcher's silhouette flashes past in a second, smallest to biggest, and the macarons stack themselves on top |

### The table in numbers

Checked by a script over this document: 90 launchers; 78 old ids all present, 12 new; no neighbours share a payload or a material; the first eight payloads are eight.

|                         | Count                                                                                                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Engines                 | catapult 14, pump 14, cannon 12, spring 10, ballista 10, crossbow 8, trebuchet 7, colossus 7, sling 5, wrist 3                                                                                                       |
| Payloads                | rapid 7, triple 7, bouncer 7, piercer 7, volley 7, cluster 6, roller 6, puddle 5, wide 5, mega 5, seeker 4, lobber 3, geyser 3, sticky 3, wave 3, vortex 3, boomerang 2, freeze 2, rain 2, bomb 1, pinball 1, bola 1 |
| Classes                 | S1 4, S2 15, S3 19, S4 17, S5 21, S6 14                                                                                                                                                                              |
| Phase 1 (1 to 24) needs | 9 engines (no colossus), 12 payloads (the 8 built + volley, cluster, roller, mega), 15 materials; rigs: 11 in three frames, 12 in one picture, 1 in parts                                                            |
| Phase 2 (25 to 51) adds | geyser, boomerang, seeker, sticky; ice, mud, honey, lava; 13 in frames, 10 in one picture, 4 in parts                                                                                                                |
| Phase 3 (52 to 90) adds | the colossus; wave, vortex, freeze, bola, pinball, rain; stardust; 8 in frames, 14 in one picture, 17 in parts                                                                                                       |

Water is the house material (18 of 90, never twice running). The plain bomb is launcher 1 only: everything after it does something more.

---

## 6. Materials: the twenty splashes

Everything that leaves a launcher is soft and bursts into a splash. A material is one row of data: what the painted projectile is made of, what trails it, what the burst is built from, what it leaves, how it sounds. All pieces come from seven baked shapes (drop, blob, shard, star, square, ring, puff) out of the pools that exist (`water/waterBits.ts`, the 120-piece impact pool); a slow phone gets half the pieces and nothing left behind. No burst is ever white or a full-screen flash (`docs/CARNIVAL_RULES.md`).

| Material     | In flight                                                         | Trail                    | The burst                                                                              | Leaves behind                        | Sound (layers of the hit-sound work, plus) | Phase |
| ------------ | ----------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------ | ----- |
| **water**    | a glassy balloon with one highlight                               | a ribbon and shed drops  | a crown of teardrops and a ripple ring                                                 | a wet stain, 1.5 s                   | splat, pop                                 | 1     |
| **bubble**   | a clear ball with a rainbow rim, wobbling                         | tiny bubbles rising      | a ring pop and eight little bubbles that float up                                      | nothing                              | a rising "bloop", a soft pop               | 1     |
| **slime**    | a blob with drips                                                 | drips                    | a splat that strings out and sags                                                      | a green patch that bubbles, 2 s      | a low squelch, "glorp"                     | 1     |
| **jelly**    | a see-through dome, wobbling                                      | none                     | a ring that quivers three times                                                        | a small wobbling dome, 1 s           | "boing" (down then up)                     | 1     |
| **paint**    | a glossy balloon with a swirl of its colour                       | a thin streak of colour  | a star-shaped splat with satellite dots                                                | a splat that stains what it hit, 3 s | a thick "splot"                            | 1     |
| **confetti** | a paper thing                                                     | a few squares fluttering | fourteen paper squares that sway down slowly                                           | nothing                              | "fwip" and a rustle                        | 1     |
| **snow**     | a white ball with blue shade                                      | soft puffs               | a six-pointed puff and drifting flakes                                                 | a little snow pile, 2 s              | "poff"                                     | 1     |
| **candy**    | sprinkles, popcorn or cream                                       | sprinkles                | round sprinkles in four colours and a cream puff                                       | sprinkles lying about, 1.5 s         | "pomf" and tiny ticks                      | 1     |
| **glitter**  | a balloon full of sparkle                                         | twinkles                 | a starburst of four-point stars; twinkles hang 0.8 s                                   | nothing                              | a "tsing" and a shimmer                    | 1     |
| **ink**      | a dark glossy blob with a bright highlight                        | dotted drips             | a star blot with thin arms                                                             | a dark blot, 2.5 s                   | a low "splot"                              | 1     |
| **steam**    | a soft puff                                                       | fading puffs             | a ring of puffs that rise                                                              | a low mist, 2 s                      | "pfff"                                     | 1     |
| **fizz**     | see-through with bubbles rising inside                            | a stream of bubbles      | a foaming crown that goes on popping for 0.6 s                                         | a foam ring, 1 s                     | "tsssk" and crackle                        | 1     |
| **choc**     | a brown glossy blob (a marshmallow on top)                        | drips                    | a round splat with a sheen                                                             | a warm puddle that steams, 2 s       | a low "plop"                               | 1     |
| **zap**      | a crackling ball with a jagged rim                                | a zig-zag                | a jagged star in the launcher's colour (alpha under 0.5) and sparks; fur stands on end | nothing                              | "zzt"                                      | 1     |
| **foam**     | a pile of suds                                                    | shed bubbles             | a soft burst of white puffs                                                            | a foam pile that shrinks, 2.5 s      | a soft "fshhh"                             | 1     |
| **ice**      | a round-cornered cube or faceted ball                             | sparkles                 | shards that fly straight and skitter                                                   | a frost ring, 1.5 s                  | a glassy "tchak"                           | 2     |
| **mud**      | a brown lump, or wet sand                                         | clods                    | a heavy flat splat with lumps                                                          | a patch, 2.5 s                       | "splut"                                    | 2     |
| **honey**    | a golden glob                                                     | a stretching thread      | a slow thick splash that hangs in strings                                              | a sticky gold patch, 2.5 s           | a slow "glooop"                            | 2     |
| **lava**     | a glowing orange blob: a lava lamp or hot sauce, warm, never fire | a glow                   | glowing blobs that arc and dim                                                         | a warm glowing patch, 2 s            | a soft "fwoom" and a sizzle                | 2     |
| **stardust** | a deep blue ball full of stars                                    | stars                    | a ring of stars and a puff of nebula; twinkles hang 1 s                                | nothing                              | a soft swell and chimes                    | 3     |

Kept wholesome: zap tickles (a creature's fur stands on end and it giggles away); lava glows and never burns; ink, mud and choc wash off as the stain fades. A launcher tints its material with its own colours (banana cream is foam in yellow; hot sauce is lava in chilli red).

---

## 7. Art direction and production plan

### 7.1 The locked style

The style is the owner's own blaster sheets. The anchors, in this order of authority:

1. `_art_inbox/guns/sheet-1-guns.jpg`, `sheet-2-guns.jpg`, `sheet-4-guns.jpg` (his paintings: bubble, slime, rocket, shark, dragon, galaxy; the six epics; the six mythics).
2. `_art_inbox/guns/sheet-kid-1.jpg`, `sheet-kid-2.jpg`, `sheet-kid-macarons.jpg` for the eight his son designed.
3. For the rear view only: `public/sprites/rig/shark_soaker.webp`, `mega_cannon.webp`, `omega_soaker.webp` (the barrel-view rigs: the right chunkiness seen from behind). **Never use the current launcher sheets as a style reference.**

The rules a picture is judged by:

- **Line**: one thick, even, dark navy outline (never black, never thin), about 4% of the object's height. No hatching, no filigree, no sparkles, no motion lines, nothing thinner than 3% of the object's width.
- **Fill**: big flat areas of two bright colours and one accent, soft watercolour shading inside them, one highlight a surface. No gradients across the whole object, no texture beyond a faint paper grain.
- **Form**: chunky, rounded toy plastic. A see-through tank, cup or belly showing the material. Dials, grips, wheels and nozzles drawn large.
- **Faces**: friendly, one or two eyes, a smile; on about one launcher in three.
- **Ground**: pure white paper, nothing else: no shadow, no text, no frame. Light from the upper left.
- **Never painted**: rubber bands, strings, pouches and projectiles (the game draws them so they can stretch and fly), and the old realistic hands.

### 7.2 What is painted for each launcher

| Picture                                                                        | View                                                                                                  | Sheet                            | Goes to                                                                                                                               | Size                                |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| **Card** (the collectible: the Line-Up, the gold bar's silhouette, the reveal) | three-quarter, from the front-left, the whole machine; no hands; on S5 and S6 a tiny Granny for scale | 3 x 2, ladder order              | `public/sprites/launchers/<id>/card.webp`; a 3x `hero.webp` for the reveal, fetched on demand (the pattern of `ui/reveal/HeroArt.ts`) | 420 px wide, 32 KB                  |
| **Rig** (in play)                                                              | from behind and a little above, pointing up the screen; hands by the class rule (4.3)                 | 3 x 2, grouped by method (below) | `public/sprites/rig/launchers/<id>_a.webp` (and `_b`, `_c`): today's paths, so the new art replaces the old id for id                 | 35 KB a frame (60 KB for S5 and S6) |
| **Projectile**                                                                 | side-on, flying right                                                                                 | 3 x 2, ladder order              | `public/sprites/launchers/ammo/<id>.webp`                                                                                             | 160 px, 12 KB                       |
| **Parts** (trebuchets, colossi, catapults from S4)                             | the rig as a body and an arm (a second arm or wing for a colossus)                                    | cut from the rig picture         | `<id>_body.webp`, `<id>_arm.webp`                                                                                                     | 60 KB, 25 KB                        |

How many rig pictures a launcher needs depends on its engine: **three frames** (rest, drawn, released) for sling, wrist, crossbow, ballista and the small catapults, whose limbs or arm are the thing that moves; **one picture** for spring, pump and cannon, which the code squashes, bulges or rolls back; **parts** for trebuchets, colossi and big catapults. In phase 1 that is 11 launchers in three frames, 12 in one picture and one, the Castle Crasher, in parts.

Silhouettes are made in code (the card, tinted). A 96 px thumbnail of every card goes into one atlas (about 250 KB, a new `tools/make-launcher-thumbs.py` after `make-world-thumbs.py`) so the Line-Up shows all ninety at once.

**Download.** Everything is fetched on demand as today. A first launch loads launcher 1's rig, card and projectile and the next two cards (about 200 KB, listed in `tools/initial-art.json`). The whole set is about 13 MB on demand (cards 2.9, rigs 9, projectiles 1.1), against 8.2 MB for today's launcher frames.

### 7.3 Which tool for which job

Read from Google's help pages on 2026-12-23 [22][23]; check the picker on the day, the models change. **The note in memory (`flow-art-route.md`: "Pro, 9:16, x4") is out of date: Flow's page said Nano Banana Pro was due to be retired on 22 December 2026.** Record what the owner's project is set to before changing anything, and put it back.

| Tool                                | Limits on the owner's plan                                                                                                                  | Use it for                                                                                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Flow, Nano Banana 3**             | 150 native 1K images a day, 75 native 2K; object edits (Edit, Remove, Extract to a transparent PNG) count against it, five queued at a time | New pictures that carry the style: card sheets and rig rest sheets, native 2K, with reference pictures attached ("ingredients")                                      |
| **Flow, Nano Banana 2.1 or 2 Lite** | 1,000 a day between them                                                                                                                    | Simple pictures: projectile sheets, thumbnails, retries of a sheet that is nearly right                                                                              |
| **Flow, 2K upscale**                | 500 a day                                                                                                                                   | The reveal's hero picture from a card (no new generation)                                                                                                            |
| **Gemini app, Images mode**         | No fixed number: a compute budget that refills every five hours, up to a weekly cap                                                         | The edit chain: drawn and released frames from the rest sheet, erasing strings, repairing one cell (the method and the pitfalls are in `docs/CARNIVAL_LAUNCHERS.md`) |

Images in Flow cost no credits; a limit resets 24 hours after the first picture made with that model; failed or blocked generations do not count. When Flow refuses, use the other model pool; when Gemini refuses, do the edit in Flow (drag the picture into the prompt box with the instruction). Never press "upgrade".

**Flow first, Gemini for edits.** Flow holds a style across sheets because the same reference pictures are attached every time (sheets 5 to 12 of the blasters were made this way and match the owner's own); Gemini is better at "change only this" on a picture it has just seen. Worth one try in phase 0: Flow's Extract for transparent cut-outs in place of the white-removal scripts, on one sheet, judged on dark and grey.

### 7.4 Prompts

One sheet is six launchers. The slots in braces come straight from the table of section 5; the painter does not invent.

**Card sheet** (Flow, Nano Banana 3, 2K, 4:3; attach the owner's blaster sheet, found in the picker by searching "blaster", and this tier's anchor sheet once it exists):

> Six toy water launchers for a children's game, in a 3 by 2 grid on a pure white background, each seen from the front-left at a three-quarter view, the whole object in frame, none touching. Painted exactly in the style of the attached sheet of toy water blasters: one thick, even, dark navy outline; big flat areas of bright candy colour with soft watercolour shading; chunky rounded toy-plastic shapes; a see-through tank that shows what it fires. {SIZE}. No text, no hands, no rubber bands or strings, no projectiles, no ground shadow, no sparkles, no thin lines. Each must have a clearly different outline. Top row, left to right: (1) {hero}, in {palette}; (2) {hero}, in {palette}; (3) {hero}, in {palette}. Bottom row: (4) ...; (5) ...; (6) ....

`{SIZE}` by class: S1, S2 "Small toys that fit in the hand"; S3, S4 "They stand on the ground on a stand or on wheels, as big as an armchair"; S5, S6 "They are enormous machines, as tall as a house; a tiny old granny in a pink dress with white curly hair stands at each one's controls to show how big it is".

**Rig rest sheet** (Flow, Nano Banana 3, 2K, 5:4; attach the card sheet just made and the rear-view anchor montage):

> The same six toy launchers as the attached sheet, with the same colours and details, now each seen from directly behind and a little above, pointing straight up the picture, away from the viewer. {HANDS}. A 3 by 2 grid on pure white, none touching. Each is empty and at rest: no rubber band, string, pouch, balloon or projectile anywhere. The same painting style: one thick even dark navy outline, flat bright colour, chunky shapes, no thin lines, no hatching, no sparkles.

`{HANDS}` by class: S1, S2 "Each is held up by two hands that come in from the bottom edge, painted in the same flat cartoon style with a thick outline, with pink floral cuffs and one gold bangle; the hands are small, at most a third of the picture's height"; S3 "Two cartoon hands grip its handles at the very bottom"; S4 "It stands on its own wheels; two cartoon hands rest on a lever at the bottom edge"; S5, S6 "No hands; a tiny granny in a pink dress, seen from behind, stands at the winch at its foot".

**Drawn and released frames** (Gemini, one conversation a sheet, the rest sheet attached; then cut). The two prompts of `docs/CARNIVAL_LAUNCHERS.md` stay, with one sentence a launcher taken from its engine, because "springs are squeezed tight" made Gemini invent springs:

| Engine             | Drawn (frame b)                                               | Released (frame c)                                                     |
| ------------------ | ------------------------------------------------------------- | ---------------------------------------------------------------------- |
| sling, wrist       | "its two prongs bend inward toward each other"                | "its two prongs have sprung outward and forward, past where they rest" |
| crossbow, ballista | "its bow limbs bend back toward the handle"                   | "its bow limbs are straight and thrown forward"                        |
| catapult (small)   | "its throwing arm is pulled right down and back, the cup low" | "its throwing arm has swung fully forward and up against its stop"     |

Always end with: "Keep the hands, the positions, the colours and the white background exactly the same. Do not draw any rubber band, string or balloon."

**Projectile sheet** (Flow, Nano Banana 2.1, then a 2K upscale; attach the card sheet so the colours match, and one boss-ammo sheet for the size of line):

> Six small toy water-bomb projectiles for a children's game, in a 3 by 2 grid on pure white, each flying to the right, seen from the side, none touching. The same painting style as the attached sheets: one thick even dark navy outline, flat bright colour, one soft highlight. Each is shaded so that none is pure white. No faces, no text, no motion lines, no splashes. (1) {projectile}; (2) ...

**Reference chains.** One anchor sheet a tier: the first card sheet of each tier is made, judged against the owner's sheets and, once accepted, attached to every later sheet of that tier beside the owner's own. A drift in line or colour is caught at eight places, not at the ninetieth launcher.

### 7.5 Files and scripts

The inbox (not in git): `_art_inbox/launchers2/cards/sheet-NN.jpeg`, `rig/sheet-NN.jpeg`, `rig/states/sheet-NN-a|b|c.jpeg`, `ammo/sheet-NN.jpeg`, and `sheets.json` in each (the six ids of every sheet). Fifteen card sheets and fifteen projectile sheets in ladder order; rig sheets grouped by method (three frames, one picture, parts).

| Step                                             | Script                                                                                                                                                 | Change needed                                                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Cut cards                                        | `tools/cut-launchers.py`                                                                                                                               | two options, `--src` and `--out` (its paths are constants today), and no anchor file for cards                |
| Cut rig frames, find ties, write the data files  | `tools/cut-launcher-states.py --src _art_inbox/launchers2/rig --only <ids> --sheet review.jpg`                                                         | accept a launcher with only an `a` sheet (one-picture engines); S5 and S6 size cap                            |
| Clean white gaps and halos                       | `tools/clean-launcher-whites.py` (called by the cutters)                                                                                               | add new mostly-white ids to `STRICT_ONLY` (snow, ghost, whale belly, washing machine)                         |
| What the rules get wrong                         | `tools/launcher-state-fixes.json`                                                                                                                      | `ties: "top"` already gives the seat of a launcher with no band: use it for spring, pump, catapult and cannon |
| Soften glow discs (tanks that glow, from tier 6) | `tools/soften-glow.py`                                                                                                                                 | none                                                                                                          |
| Cut projectiles                                  | new `tools/cut-launcher-ammo.py`, a copy of `tools/cut-boss-ammo.py` with the paths changed (it un-mattes from white, so glows and soft edges survive) | new                                                                                                           |
| Thumbnails                                       | new `tools/make-launcher-thumbs.py`                                                                                                                    | new                                                                                                           |
| Parts (from the Castle Crasher on)               | new mode of the state cutter: two cells a launcher, a pivot read from `launcher-state-fixes.json`                                                      | new                                                                                                           |

Look at the review sheet on dark and on grey every time, as now. The old launcher pictures move to `_art_inbox/launchers-original/` (the cleaner already backs up there).

### 7.6 The reveal

Two seconds, at a natural stop, with the world running slow (as `PADLOCK_SHOW` does today):

1. **0 to 0.4 s.** The gold bar's coins pour into the silhouette at the end of the bar; it lifts off the bar to the middle of the field, still black, and swells.
2. **0.4 to 0.9 s.** Colour floods up it from the bottom in the tier's colour, then its own; the tier's rays turn behind it; NEW. A tier opener gets the camera pull-back and a second of extra time.
3. **0.9 to 1.6 s.** Its own flourish (the last column of the table), then it fires one real shot at a row of dummies: the player sees the payload and the material before using it.
4. **1.6 to 2.2 s.** It flies down and becomes the rig in Granny's hands (or Granny hops onto it), the tether snaps on, the engine's ready sound plays.

The wait before a prize is shown is where the wanting is made, and half of it is sound [16]: the engine's charge sound plays through steps 1 and 2. A press from 0.6 s skips to step 4. The card shown is the thing in the hands: the same object from another side. The Show's film (`ui/GunReveal.ts`, `ui/reveal/`) is not reused whole (it is a full-screen scene with a side-on blaster), but `DemoRange.ts` and `DemoTarget.ts` (the dummies and the real projectile) and `revealTiming.ts` are the right parts to lift.

### 7.7 The reviewer's checklist

A sheet passes when every launcher on it passes all twelve; a failure is reported by its number.

1. **Silhouette**: filled black at 64 px it is told from the two launchers either side of it on the ladder and from every other launcher of its engine.
2. **Hero**: the one idea is the biggest thing in the picture, and it is in the card and in the rig.
3. **Line**: outline weight within a quarter of the anchors'; no hatching, filigree, sparkles or thin lines.
4. **Palette**: two colours and an accent as its row says; hands no more than its class allows.
5. **Tank**: it shows the material, in the material's colour.
6. **Scale**: right for its class; S5 and S6 have the tiny Granny; nothing is cropped.
7. **Movement**: frames a, b and c are plainly different at 200 px (at least an eighth of the launcher's pixels change between a and b); the hands do not move; no band, string or projectile is painted.
8. **Cut**: no white fringe on dark or grey; enclosed gaps open; glows soft; every file inside its size.
9. **Ties and seat**: the points marked on the review sheet are on the launcher, not on a flag, a spout or a cloud.
10. **Wholesome**: no blades, spikes, skulls or real firearm shapes; every creature smiles; no text, no logo, no likeness of a branded toy.
11. **His son's eight**: every feature of his drawing is there; compare side by side with the kid sheets.
12. **In the game**: a hand-stepped pull at 414 x 896 and 1280 x 720 (rest, 60%, full, release): the projectile leaves from the seat, and at rest the launcher covers nothing above the play line.

### 7.8 Production plan

| Phase                         | Launchers                                                                            | Sheets kept                                                             | Generations (with retries) | Art, agent-hours | Engineering                                                                           | Elapsed                                              |
| ----------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | -------------------------- | ---------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **0: lock the look**          | 1 to 6 as cards, as rigs and as projectiles; in the game on a branch, old beside new | 5 (a card sheet, a rig rest sheet, two frame edits, a projectile sheet) | about 15                   | 3                | E1, E8 (1.25 days)                                                                    | half a day. **Gate: the owner says yes to the look** |
| **1: the first session**      | 1 to 24                                                                              | 17 (4 cards, 4 rig rest, 4 frame edits, 1 parts, 4 projectiles)         | about 55                   | about 14         | 1A: E1, E4, E5, E6, E8, E9 (about 6 days). 1B: E2, E3, E7, E10 to E12 (about 11 days) | 1A in 3 days, then the next Poki test; 1B in 4 more  |
| **2: the wild and the quest** | 25 to 51                                                                             | about 22 (parts for 4 giants)                                           | about 70                   | 18 to 20         | four payloads, the Line-Up, the simulation (about 8 days)                             | 4 days                                               |
| **3: the giants**             | 52 to 90                                                                             | about 32 (parts for 17 giants)                                          | about 100                  | 28 to 32         | six payloads, colossus rigs (about 12 days)                                           | 5 days                                               |

About 75 sheets, 240 generations and 65 agent-hours of art in all, comfortably inside Flow's daily numbers (the tightest is 75 native 2K pictures a day: a dozen kept sheets). Flow pictures cost no credits; the cost is agent time.

**Who does what.**

| Role                    | Model                                                            | Does                                                                                                                                  |
| ----------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Art director            | the top model, for phase 0 and the first sheet of each tier only | Writes the six-launcher prompt for each sheet from the table; judges phase 0; accepts each tier's anchor                              |
| Painters (two lanes)    | Sonnet-class, driving the browser                                | Generate in Flow, run the Gemini edit chains, download, file; follow the prompts, never redesign                                      |
| Cutter                  | Sonnet-class or smaller                                          | Runs the scripts, makes the review sheets, sets seeds and ties in the JSON                                                            |
| Reviewer                | Opus-class with vision, never the painter of that sheet          | The checklist of 7.7 on the review sheets and in the game; rejects by rule number                                                     |
| Engineers (three lanes) | Opus-class helpers                                               | Section 3.6                                                                                                                           |
| The owner               |                                                                  | The phase 0 gate. He has never been shown Flow-made art before it shipped; this time nothing is painted in bulk until he has seen six |

---

## 8. The collection view: the Line-Up

The owner hated a shop nobody visits, and every recording agrees: players do not leave play to browse. So the collection lives in three places, in this order of importance.

1. **In play, always: the gold bar.** One bar; at its end the next launcher's card as a dark shape that fills with colour from the bottom as the gold comes in, with "7 / 90" under it. Full, it glows and bounces until the next natural stop. This is the whole loop for a player who never opens anything (the goal-gradient effect: people work faster the closer the goal looks, and a bar that starts part-filled is finished more often [4]; Poki's own example of a long-term goal is "a new character at the end of every level" [3]).
2. **At natural stops: the reveal** (section 7.6). The purchase makes itself.
3. **One tap away: the Line-Up.** Optional, light, never opens by itself.

### 8.1 What the Line-Up is

All ninety launchers standing in one row on one ground line, **at their true relative sizes**, smallest on the left: a pocket sling, then things on stands, then on wheels, then the towers, then the colossi, and at the far end the Macaron Blaster on a plinth. It is the picture of the whole ladder: a child sees at once how far it goes and where they are on it. (Collections with visible gaps are what keep players of Crossy Road and Subway Surfers coming back [11][12]; children collect for order, for ownership and to have something to play with, and a set is easiest to start when its first pieces come quickly [13].)

```
Upright phone (720 wide)                     Sideways and desktop (1280 x 720)

+--------------------------------+           +---------------------------------------------------------+
| (<)                  [*] 7/90  |           | (<)                                          [*] 7/90   |
|  +--------------------------+  |           | +----------------+                                      |
|  |                          |  |           | |                |    .   ..  ...   _____      ?????    |
|  |    the chosen launcher,  |  |           | |  the chosen    |    i   Y   W    /|||||\    ???????   |
|  |    big, on its tier's    |  |           | |  launcher      |  ==blue==|===pink====|=====gold=====  |
|  |    rays                  |  |           | |  name          |                                      |
|  |  Rocking Chair Flinger   |  |           | | [p] [s] [ooo.] |    o  o  O  o  o  o  o  o  o         |
|  | [payload][splash][ooo..] |  |           | |    ( USE )     |                                      |
|  |         ( USE )          |  |           | +----------------+                                      |
|  +--------------------------+  |           +---------------------------------------------------------+
|                                |
|  .  ..  ...   _____    ?????   |   the row: swipe sideways; small to huge on one ground line
|  i  Y   W    /|||||\  ???????  |
| ==blue==|===pink====|==gold==  |   the floor wears each tier's colour and pips
|                                |
|  o  o  O  o  o  o  o  o  o     |   nine tier dots (96 px each): jump to a tier
+--------------------------------+
```

**How a launcher stands in the row**

| State              | Looks                                                                                                                        | A tap                                                                                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Owned              | full colour; the one in use has a Mint Green ring on the ground under it and a tick                                          | shows it in the panel; the panel's green USE button equips it (the only choice a player ever makes here)                                                    |
| Next               | a dark shape filled with colour from the ground up to the share of its price saved; it pulses; a small coin and bar under it | shows it in the panel; if the gold is there the panel's button is a gold coin and the price, and pressing it pours the coins and plays the reveal           |
| The two after it   | "ghost" colour: pale, about half there                                                                                       | shows it in the panel, no button                                                                                                                            |
| All the rest       | dark shapes                                                                                                                  | it wobbles, lights from inside in its tier's colour for a second, and its projectile flies out and bursts: you learn what it throws, not what it looks like |
| A whole tier owned | that tier's floor turns gold with a tick, and a gold burst is paid once                                                      |                                                                                                                                                             |

**The panel** shows the card big over its tier's rays, the name, and three picture chips: the payload (a pictogram: three dots in a fan, a ball with hop marks, a lane), the material (a splash in its colour) and the tier's pips. No numbers, no POWER, no upgrades, no prices except the next one's.

**Sizes.** The row is 420 px tall upright and about 400 px sideways. A launcher is drawn at 0.42, 0.52, 0.64, 0.76, 0.9 or 1.0 of the row's height by its class; a cell is its width plus 32 px and never under 160 px, so every tap target is over 96 px. Upright the panel takes about 38% of the height and the row 45%; the top 56 px and bottom 40 px stay clear (`menuTop`, `menuBottom`).

**Unowned launchers are silhouettes** (the coordinator's brief: "silhouettes to colour in"). This differs from the owner's choice for the old Shop on 2026-12-07 ("every blaster is shown, no mystery silhouettes"), so it is listed in section 11 as his to confirm. The ghost colour of the next three and the one-second teaser are the middle way: near goals can be wanted in detail, far ones are a shape and a promise.

### 8.2 How it is reached, and what it never does

- **The pip** beside the gold bar ("7 / 90", a 96 px zone that claims its pointer so the sling ignores the press: `claim` and `isClaimed` in `controls/schemeTypes.ts`). It opens the Line-Up at the next launcher.
- A button on the pause card and on the card between worlds.
- Opening it pauses play (`gameplayStop`); closing it returns to the same frame, and play counts again from the next input. It never opens by itself, never shows an advert, and is never a step on the way to play.

### 8.3 Code: what to reuse

| Need                                               | Reuse                                                                                                                                   | New                                                                                                                                                           |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The frame for both screen shapes                   | `ui/menu/menuFrame.ts`: `pickerFrame`, `menuTop`, `menuBottom`, `MIN_TAP`, `BACK_DIAMETER`                                              | `scenes/lineup/lineUpLayout.ts` (pure, unit-tested: the panel, the row, each cell's x from a running sum of widths, what is in view, the tier bands and dots) |
| The row                                            | the maths of `ui/swipe/swipeScroll.ts` (`flingStart`, `flingAfter`, `clampScroll`, `isTap`), which is one-axis already                  | `ui/SwipeStrip.ts`: `SwipeGrid.ts` turned sideways with cells of different widths; only cells within a screen and a half are built                            |
| The panel                                          | `ui/GunHero.ts` (picture, name, one button), `ui/gunRarity.ts` (the nine colours), `ui/CoinPour.ts`, `Button`, `IconButton`, `StatPill` | `ui/LauncherHero.ts`: no POWER pill, three chips                                                                                                              |
| A cell                                             | the tick and NEXT badge of `ui/GunTile.ts`                                                                                              | `ui/LauncherCell.ts`: colour, ghost or silhouette (the card texture with `setTintFill`), the fill mask of the next one                                        |
| Pictures                                           | the on-demand pattern of `gunArtLoader.ts` and `SwipeGrid`'s `onShown`                                                                  | the thumbnail atlas (7.2) for instant shapes; cards fetched for cells in view                                                                                 |
| What is owned, next, ghost                         | `prize/prizeRules.ts`: `nextLauncherId`, `nextLaunchers`, `withPrize` (equip)                                                           | `scenes/lineup/lineUpState.ts` (pure over the save)                                                                                                           |
| Putting the chosen launcher in her hands on return | `prize/prizeArt.ts`: `swapRig`                                                                                                          |                                                                                                                                                               |
| The scene                                          | the overlay pattern of `PauseScene` / `CarnivalPause.ts`                                                                                | `scenes/LineUpScene.ts`, under 200 lines                                                                                                                      |

Not reused: `ShopScene.ts` itself (it is the Show's screen, prices from `GUN_DEFS.cost`, back to Home or the Map), `GunShopping.ts`, upgrades, the film reveal. About two engineer-days. `tests/unit/lineUpLayout.test.ts` checks every view size for tap targets, clear strips and no overlap.

---

## 9. Economy: the pacing spec

Gold buys the next launcher (the owner's decision); the gold economy is another helper's build. This section is the specification that build should meet and the way to test it. **Everything is stated in seconds, not coins**: prices are generated from measured income, as the Show's were (`ladderPricing.ts`, `journeySim.test.ts`).

### 9.1 What the recordings and the ladder ask for

- Most players decide in the first minute. The first new launcher must come inside it, whatever their skill.
- The owner's son reached blaster 17 in two hours on the old economy and "enjoyed every minute because he's able to get new guns quite frequently". This spec is two to three times faster than that at every point.
- Skill varies about ninefold between a small child and a keen player (below). No price can suit both unless part of the income does not depend on skill.

### 9.2 Three players (assumptions to verify)

| Profile       | A shot every | On target | Pops a hit (chains) | Gold from hits, a second | A world takes |
| ------------- | ------------ | --------- | ------------------- | ------------------------ | ------------- |
| **Child**     | 1.3 s        | 60%       | 1.3                 | about 12                 | 150 s         |
| **Casual**    | 1.0 s        | 75%       | 1.8                 | about 32                 | 120 s         |
| **Competent** | 0.7 s        | 90%       | 2.5                 | about 100                | 100 s         |

From the code: creatures pay 10 to 36 gold, the chain multiplies by up to 4, a chain link adds 6 a link, sideways pays 0.4 of upright so the two are level (`LANDSCAPE_PAY`). One driven run upright ended the Garden with 4,030 gold in about 115 s, about 35 a second (`reports/opt1-garden-kitchen-414x896.jpg`): the casual row. **The balance bot has always overstated newcomers; measure these three from the next playtest's data files before fixing a price.**

### 9.3 Two kinds of income

Let **G** be the casual player's gold from hits per second (about 32). Call G one "casual-second".

1. **Skill gold**: every pop, as now.
2. **Milestone gold** (new: "padlocks give gold bursts"): a padlock broken pays **25 casual-seconds** (about 800 gold), a villain beaten **30**. Three padlocks and a villain are 105 casual-seconds a world, for every player who gets through the world. It is paid as a burst of coins flying to the bar, so the bar visibly jumps at every padlock. Owning every launcher of a tier pays 60 casual-seconds once (the Line-Up's set bonus, section 8).

With milestone gold the three players earn about 1.0, 1.9 and 4.2 casual-seconds per second of play: the spread falls from ninefold to about fourfold, and a child is never more than about 1.9 times slower than the target.

### 9.4 The target curve

Purchase n buys launcher n + 1 (the player starts with launcher 1).

| Purchase | Launcher bought                            | Target time since the purchase before, casual                        | Rule                                                                                                                                                                                                                                                   |
| -------- | ------------------------------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1, 2, 3  | 2, 3, 4                                    | at the Garden's three padlocks: about 0:28, 1:10, 1:55 into the game | **Scripted.** In the first world only, a padlock's burst tops the bank up to the next price if it is short. Every player who clears the Garden owns four launchers. If the first padlock has not broken by 0:40, its fill is topped up so that it does |
| 4        | 5, the Rocking Chair Flinger (tier opener) | 90 s                                                                 | 60 s x 1.5                                                                                                                                                                                                                                             |
| 5, 6, 7  | 6, 7, 8                                    | 70, 80, 90 s                                                         | every 60 to 90 s early                                                                                                                                                                                                                                 |
| 8 and up | 9 and up                                   | 90 s x 1.035 for each purchase after the seventh, never over 300 s   | slowing 3.5% a purchase to one every five minutes (reached at purchase 42). Idle games raise a price 7 to 15% a step because income grows too [5]; here income is flat, so the step is small and is a step in time                                     |
| openers  | 14, 25, 39, 52, 66, 81, 90                 | x 1.5                                                                | a tier's first launcher costs half as much again: a milestone to save for, and the launcher after it comes sooner                                                                                                                                      |

**Price**: `price(n) = round to two figures( R x T(n) x opener(n) )`, where T(n) is the target above and **R is the casual player's whole income per second of play** (skill and milestone gold together, about 1.9 G, about 60 gold a second). With those figures the launchers cost roughly 1,000, 1,600 and 2,400 (scripted), then 5,400, 4,200, 4,800, 5,400, rising to 18,000 for a late launcher and 27,000 for a late tier opener. Regenerate from the measured G; never hand-edit.

**What a player owns** (from the curve; the simulation must land inside these):

| After                                     | Child          | Casual        | Competent       |
| ----------------------------------------- | -------------- | ------------- | --------------- |
| 2 minutes                                 | 3              | 4             | 4               |
| 5 minutes                                 | 4              | 6             | 9               |
| 15 minutes                                | 8              | 12            | 20              |
| 30 minutes                                | 12             | 19            | 31              |
| 60 minutes                                | 20             | 30            | 46              |
| The Castle Crasher (launcher 24) owned at | about 75 min   | about 41 min  | about 19 min    |
| All ninety                                | about 11 hours | about 6 hours | about 2.7 hours |

A journey of 25 worlds is about an hour, so a casual player finishes it holding about thirty launchers, a third of the way along the row, with sixty shapes still dark. That is deliberate: the journey is the game, the collection is the reason to play it again. It also means that for most players the giants are something seen (in the Line-Up, at the end of the gold bar, and through the Big Shot below), not owned, in a first session.

### 9.5 When a purchase happens

- **Only at natural stops**, in this order of preference: a padlock breaking, a wave cleared, a villain beaten, the card between worlds. Never in the middle of a wave, during a villain's attack, in a cold open, or within 30 s of the last reveal.
- **It makes itself.** When the bar is full the silhouette glows and bounces; at the next stop the coins pour, the reveal plays (2.2 s, skippable from 0.6 s, the world running slow), and the new launcher is in her hands. There is nothing else to spend gold on, so a BUY button is a question with one answer, and the recordings say players do not press it: in twenty-one recordings of the Show, four players had the coins on screen and nobody bought. (The owner chose a pressed BUY for the Show's map on 2026-12-08, "more empowering"; section 11 asks him again for the Carnival.)
- **A tier opener** takes the bigger stops only (a villain beaten, the card between worlds) and gets 3.5 s. If it becomes affordable at a padlock it waits, glowing, for at most the rest of that world.
- **One a stop.** Gold left over stays in the bar, so the next one starts part-filled.
- **The first wave after a reveal suits the new payload** (the verb design's idea 6, `waves/waveThemes.data.ts`): a row for a volley, a queue up the lane for a roller, a ring for a cluster, nose to tail for a piercer. The first shot with a new launcher always shows what it is for.

### 9.6 The Big Shot: a giant in the first world

The retention report's third big bet, never built: lend the best thing early and take it away. At the Garden's villain (about 1:25 in), a parcel on a little parachute drifts down. Splash it and for **three shots** Granny mans the Castle Crasher: the camera pulls back, a tiny Granny stands at the winch, the arm swings, a giant paint-bomb hangs and colours half the wall and the villain with it. Then it rolls away on its wheels, and its dark shape is pinned at the far end of the gold bar as a second, distant goal. From world three, the parcel lends the opener of the tier above the player's own, once a world at most, never when they already own it.

Why: most players leave inside five minutes, and on the curve above the first trebuchet is forty minutes away. The escalation the brief asks for has to be felt in the first two minutes or most players will never know it exists. It reuses the Show's taste (`scenes/game/BlasterTaste.ts`, `blasterTasteRules.ts`: a bubble, a few seconds with the next blaster, nothing saved) and the phase 1 art. Engineering item E12.

### 9.7 Rewarded video (for later; Poki's rules as the owner's earlier game learned them)

One placement, optional, after the look is proven: at a natural stop, when the bar is between half and nine tenths full, a gold clapperboard button beside the green play button fills the bar. Never green, same size as the standard button, nothing happens if no video played, at most one offer every four minutes (the pacer of `scenes/concert/rewardedPacer.ts` can be lifted), and never for a tier opener. Not in phase 1.

### 9.8 How to test it

1. **A simulated journey**, after `tests/unit/journeySim.test.ts`: new `tests/unit/launcherJourneySim.test.ts`. Three profiles from 9.2; step time world by world (waves, padlocks at their times, the villain); add skill gold by profile and milestone gold; buy at stops under the rules of 9.5. Assert: the table of 9.4 within one launcher up to 15 minutes and 15% after; the first purchase inside 45 s for every profile; the child never waits more than twice the casual target for any launcher; no stop offers two; nobody can afford two at once for longer than one stop.
2. **A generated price list**: `launcherPricing.ts` writes `launcherPrices.data.ts` from R and the curve; a test recomputes it and fails on drift (the pattern of `ladderPrices.test.ts`).
3. **Measure G three ways before trusting it**: the Carnival's driven harness (`carnivalDebugApi.ts`, `ledger/loopLedger.ts`) at the three cadences of 9.2; the data files of the next Poki playtest (gold at each padlock is already in the funnel's events, or add it to an existing event's value rather than a new name: the build is at 119 of 120 names); and the owner's son, once.
4. **Funnel**: purchases by index and the seconds since the last one, bucketed (1 to 4, 5 to 8, 9 to 13, later) under existing names, so the fit test shows where the bar stops being worth filling.

---

## 10. Data shapes the code needs

The aim: the gold helper's work and every save keep working, and the art can land sheet by sheet.

**What does not change.** The save: `unlockedGuns`, `selectedGunId` and `vault` keep their names and meaning; a launcher's id is its blaster's id. `GunRarity` and `RARITY_ORDER` (nine tiers already). `rarityColour()` in `ui/gunRarity.ts`. The picture paths of the rig frames. `nextLauncherId(owned, ladder)` in `prize/prizeRules.ts` stays the one answer to "what is next": it takes the lowest launcher not owned, which is right for an old save with gaps.

**One new source of truth**: `src/scenes/carnival/launchers/catalog.data.ts`, one row a launcher, in ladder order. Everything else derives from it.

```ts
export type EngineId =
  | 'sling'
  | 'wrist'
  | 'crossbow'
  | 'spring'
  | 'pump'
  | 'ballista'
  | 'catapult'
  | 'cannon'
  | 'trebuchet'
  | 'colossus';

/** Today's LauncherId, extended. */
export type PayloadId =
  | 'bomb'
  | 'lobber'
  | 'triple'
  | 'bouncer'
  | 'piercer'
  | 'puddle'
  | 'rapid'
  | 'wide'
  | 'volley'
  | 'cluster'
  | 'roller'
  | 'mega'
  | 'geyser'
  | 'boomerang'
  | 'seeker'
  | 'sticky'
  | 'wave'
  | 'vortex'
  | 'freeze'
  | 'bola'
  | 'pinball'
  | 'rain';

export type MaterialId =
  | 'water'
  | 'bubble'
  | 'slime'
  | 'jelly'
  | 'paint'
  | 'confetti'
  | 'snow'
  | 'candy'
  | 'glitter'
  | 'ink'
  | 'steam'
  | 'fizz'
  | 'choc'
  | 'zap'
  | 'foam'
  | 'ice'
  | 'mud'
  | 'honey'
  | 'lava'
  | 'stardust';

export type ScaleClass = 1 | 2 | 3 | 4 | 5 | 6;
export type RigKind = 'frames' | 'one' | 'parts';

export interface LauncherRow {
  /** The save's id: an existing blaster id, or a new one. */
  readonly id: string;
  readonly name: string;
  readonly rarity: GunRarity; // the tier
  readonly engine: EngineId;
  readonly scale: ScaleClass;
  readonly payload: PayloadId;
  /** Used until `payload` is built: one of the eight. */
  readonly fallbackPayload?: PayloadId;
  /** Bombs, hops, columns or darts, where the table's number differs from the stage rule. */
  readonly count?: number;
  readonly material: MaterialId;
  /** Main, accent and glow: tints the material and the muzzle effects. */
  readonly colours: readonly [number, number, number];
  readonly rig: RigKind;
  /** True for a tier's first launcher: a bigger price, a longer reveal, a pull-back. */
  readonly opener?: true;
  /** True once its three pictures (card, rig, projectile) are cut and reviewed. */
  readonly artReady: boolean;
}

export const LAUNCHER_CATALOG: readonly LauncherRow[] = [
  /* 90 rows, section 5 */
];
```

**Derived, not typed twice:**

- The ladder order: `GUN_LADDER` (or a Carnival ladder beside it) takes its order, names and rarities from the catalogue; the twelve new ids join `GUN_ART_READY` only when their art is ready. **Launcher prices are a new file**, `launcherPrices.data.ts`, generated (9.8); `LADDER_PRICES` and `coinBoost` stay the Show's and are not read by the Carnival.
- `LAUNCHER_BY_GUN` becomes `payloadOf(id)`; `STAGE_BY_RARITY_RANK` stays.
- `projlook/lookFor` reads `material` and `colours`; the eight balloon shapes and nine skins remain only as the fallback for a launcher whose projectile picture is missing.
- Picture keys: `launcher_<id>_a|b|c` (built), `launcher_<id>_body|arm|arm2`, `launcher_card_<id>`, `launcher_ammo_<id>`, `launcher_thumbs` (the atlas). Paths as in 7.2. Add them to `assets/keys.ts` as functions, as `SPRITE_KEYS.gun(id)` is.
- A launcher with `artReady: false` keeps today's picture (the 78) or is left off the ladder (the 12 new), so the catalogue can be merged before the art and the art can arrive a sheet at a time.

**Migration.** An old save owns ids, not positions, so it keeps every launcher it has; with the new order those may no longer be the first N. The next launcher is the lowest not owned, which for such a save may be a cheap early one: let it be bought (a quick gap filled), but **equip a purchase automatically only when it stands higher on the ladder than the one in hand**. Only the owner's own saves and test saves are affected; Poki's players are new.

**For the gold helper**, the contract is four calls and one event: `nextLauncherId(owned, ladder)`; `priceOf(id)` from `launcherPrices.data.ts`; `isOpener(id)`; `cardKey(id)` for the bar's silhouette and the reveal; and "a launcher was bought" carrying the id, so the reveal, the rig swap (`swapRig`) and the wave director's themed first wave all hang off it.

**Tests to add**: the catalogue's rules (E1); every row's engine allows its scale class; every payload not yet built has a fallback; every `artReady` row has its files on disk (after `tests/unit/initialArt.test.ts`); the generated prices match the curve.

---

## 11. Risks and open decisions

### 11.1 Risks

| Risk                                                                                                                                             | Why it matters                                                 | What to do                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The look drifts again.** The slingshot set was made in good faith from good prompts and still lost the style                                   | Ninety pictures is a week of work to throw away                | Phase 0 and its gate; the owner's sheets attached to every prompt; one anchor a tier; a reviewer who is not the painter; rule 1 of the checklist (silhouettes) run by script                                                                        |
| **Giants in a rear view may not read.** A trebuchet seen from behind is a tall thin frame; the card's three-quarter view is where it looks grand | The band could show a confusing tangle                         | Paint the rig of every S5 and S6 from behind **and above** (a quarter view from the back), the arm against the sky; test the Castle Crasher in phase 0 if time allows, in 1B at the latest. If it fails, big launchers use a rear three-quarter rig |
| **Slow engines bore.** A 950 ms beat with a 650 ms draw is a long time for a five-year-old                                                       | Poki's guide: constant action beats waiting [3]                | A quick pull always fires; slow engines always hit wide; the model check on pops a second; watch the first recordings for players swapping back to an early launcher                                                                                |
| **The economy starves a child or floods a keen player**                                                                                          | Both ended sessions in the Show                                | Milestone gold; the Garden scripted; the three-profile simulation before any price ships; measure G from playtests, never from the bot alone                                                                                                        |
| **Art volume against the quota**                                                                                                                 | 75 native 2K pictures a day                                    | Projectiles and retries on the 1,000-a-day models; two painter lanes; the plan is five to six days of art, not one                                                                                                                                  |
| **Download and memory**                                                                                                                          | About 13 MB of launcher art on demand; giants of 60 KB a frame | Nothing new at first load beyond 200 KB; fetch the next three launchers behind play (as `fetchPrizeArt` does); drop textures of launchers no longer in hand                                                                                         |
| **Frame cost of the new effects**                                                                                                                | Phones measured 5 to 58 frames a second in earlier builds      | Everything from the capped pools, baked shapes only, half on `LOW_POWER`; clusters and volleys capped at the bolt pool; one measured pass on the slowest profile before each phase ships                                                            |
| **Two helpers on one system**                                                                                                                    | The gold helper is building the bar and the purchase now       | Section 10's contract; E9 is done with that helper, not beside them                                                                                                                                                                                 |
| **Scope against the next Poki test**                                                                                                             | The whole plan is three to four weeks                          | 1A alone (six days) changes what every player sees; nothing after it blocks a test                                                                                                                                                                  |

### 11.2 Decisions for the owner, with a recommendation each

1. **Is this the look?** Six launchers, old beside new, in the game. _Recommended: paint phase 0 first and decide on the pictures, not on this document._
2. **Re-sort the ladder by awe?** The stapler, kettle and traffic light move down to Backyard and Workshop; the kraken, dragon and volcano move up; the old order followed the worlds. _Recommended: yes. It is the only way "progressively more exciting" can be true._
3. **Launcher 1: keep the Shark Soaker, as a simple shark-jaw slingshot?** _Recommended: yes: a plain slingshot with one grin is "simple but still exciting", and it is the id every save starts with._
4. **The hands.** Repaint them in the toys' style, shrink them, and replace them from S5 with a tiny Granny at the controls. _Recommended: yes; it is where half of every picture goes today._
5. **Twelve new launchers, and three renames** (Cocoa Cannon, Tricera-Tank, Ogre's Big Spoon for what the code might call an onager). _Recommended: yes. Names such as Mammoth Mangonel are for the grown-up reading; a child will say "the mammoth one"._
6. **His son's eight** keep every feature of his drawings, at their new sizes, with the Macaron Blaster last and alone. _Recommended: yes; show him the Macaron colossus before anything else of tier 9 is painted._
7. **Does the purchase make itself at a natural stop, or wait for a press?** _Recommended: it makes itself (9.5). The choice he valued, "more empowering", lives in the Line-Up, where any launcher owned can be picked._
8. **Unowned launchers: dark shapes or full colour?** He chose full colour for the Shop on 2026-12-07; the brief for this document says silhouettes. _Recommended: silhouettes, the next three in ghost colour, a one-second teaser on a tap._
9. **The Big Shot** (the Castle Crasher lent for three shots in the first world). _Recommended: yes, in 1B. It is the only way most players will ever feel the top of the ladder._
10. **Pace**: four launchers inside two minutes, twelve in a quarter of an hour, thirty in an hour, all ninety in about six. _Recommended: yes, then tune from the fit test; it is faster throughout than the pace his son enjoyed._
11. **Lava, zap, ink and mud** as materials (a lava lamp and hot sauce, a tickle, washable ink, mud pies). _Recommended: yes, kept as written in section 6; say if any should go._
12. **Flow's settings.** His project's "Pro, 9:16, x4" may be gone with the Pro model. _Recommended: let the painter record and restore whatever is there, and use Nano Banana 3 at 2K for style sheets._
13. **A rewarded video that fills the bar** (9.7). _Recommended: not in phase 1; decide after the first fit test with the new launchers._

---

## 12. Sources

Read on 2026-12-23. Where a page did not say what a principle needs, the text above says so rather than leaning on it.

1. Angry Birds: each bird one colour, one shape, one trick (split, speed, explode, boomerang, heavy); Angry Birds Friends' nine collectible slingshots, each changing how a shot behaves (bouncing, straight-line, extra ornaments). https://angrybirds.fandom.com/wiki/Bird_(species) , https://redsclub.com/?p=3102
2. Worms: the best-loved weapons are the silly ones (the Banana Bomb that splits into five, the Holy Hand Grenade, the Concrete Donkey). https://www.gamesradar.com/annelid-antics-how-worms-made-an-art-of-refining-a-timeless-genre , https://www.techradar.com/news/10-things-you-didnt-know-about-worms
3. Poki's engagement guide: the first session is the one that counts; a long-term goal ("dangles a new character at the end of every level"); constant action beats waiting; stuck against drifting. https://developers.poki.com/guide/engagement
4. The goal-gradient and endowed-progress effects (Kivetz, Urminsky and Zheng 2006; Nunes and Dreze 2006): effort rises near a goal; a head start raises completion (34% against 19% in the car-wash study). https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal , https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf
5. The Math of Idle Games (Pecorella): price as base times growth to the power of the number owned, 1.07 to 1.15 a step; here the step is 1.035 in time, because income does not grow. https://gamedeveloper.com/design/the-math-of-idle-games-part-i
6. Colour-coded rarity, from Diablo and World of Warcraft to nearly every game since: a shorthand players already read. https://www.gameinformer.com/2019/05/18/the-surprising-origins-of-loot-rarity-colors , https://tvtropes.org/pmwiki/pmwiki.php/Main/ColorCodedItemTiers
7. Clash Royale's and Brawl Stars' tiers, frames and reveal animations. https://clashroyale.fandom.com/wiki/Cards , https://support.supercell.com/brawl-stars/en/articles/brawler-rarities-3.html
8. Valve on Team Fortress 2: the silhouette as the first step of character design and the test of a class's readability. https://cdn.steamstatic.com/apps/valve/2008/GDC2008_StylizationWithAPurpose_TF2.pdf , https://www.gamedeveloper.com/art/in-depth-how-valve-makes-art-to-enhance-gameplay
9. Unity's guide to recognisable characters: fill it black; can you still tell who it is? https://unity.com/blog/design-recognizable-video-game-characters
10. Pokemon's art director Ken Sugimori: memorable beats cool; take away from a design that is too cool; silhouettes that cannot be confused. https://www.nintendolife.com/news/2018/07/ken_sugimori_wants_pokemon_designs_to_be_as_memorable_as_possible , https://www.smogon.com/articles/pokemon-art-through-ages
11. Crossy Road: a character collection earned by play, each character a small surprise players talk about. https://www.pocketgamer.biz/making-of-crossy-road/ , https://www.gamedeveloper.com/design/what-design-lessons-can-we-learn-from-crossy-road-
12. Subway Surfers' collections: sets of characters and boards with a prize for completing a group. https://sybo.helpshift.com/hc/en/3-sybo-support/faq/146-collections
13. Why children collect: order, ownership and something to play with; a low barrier to starting a set. https://www.psychologytoday.com/au/blog/imagine-that/201107/collecting-a-connection-between-playing-and-learning , https://kidscreen.com/?p=88585
14. Plants vs. Zombies: about one new plant a level, each one looking like what it does. https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan
15. Nielsen Norman Group on children: big targets (about 2 cm), gestures of the whole hand, little reading. https://www.nngroup.com/articles/children-ux-physical-development/
16. Reveals: the wait before a reward is designed, and sound is half of it. https://www.pcgamer.com/behind-the-addictive-psychology-and-seductive-art-of-loot-boxes
17. Siege engines: tension (the ballista's bow), torsion (the onager's twisted rope), traction (the mangonel, hauled by people) and the counterweight trebuchet. https://en.wikipedia.org/wiki/Mangonel , https://www.worldhistory.org/article/1231/ancient-siege-engines/
18. The Super Soaker: the 30, the 50, the 100, then the CPS 2000: a toy line that sold by getting bigger. https://en.wikipedia.org/wiki/Super_Soaker , https://www.mentalfloss.com/article/28991/wet-and-wild-history-super-soaker
19. Bowmasters: sixty characters, each a different projectile with its own speed, arc and impact. https://apps.apple.com/us/app/id1118431695
20. Archero: weapons that differ in rhythm (a slow heavy scythe, a fast weak blade, a tornado that returns), not only in numbers. https://progameguides.com/archero/archero-best-weapons
21. Toca Boca: little text, no rules to read, kids as the test. https://gamesbeat.com/how-toca-boca-got-100m-mobile-downloads-by-putting-kids-first/
22. Google Flow's help page on image models, daily limits, editing and reference pictures. https://support.google.com/flow/answer/16729550?hl=en
23. Gemini app limits for Google AI subscribers. https://support.google.com/gemini/answer/16275805?hl=en-GB
