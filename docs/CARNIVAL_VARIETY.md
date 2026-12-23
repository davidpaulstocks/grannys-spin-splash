# Carnival variety: set pieces and rotating big moments

Owner's brief (2026-12-23): "There isn't much size variation between the different things you blast within a world. It would be good if some of the more interesting novel characters within each world were bigger or behaved in different ways: zoom across the screen, pan towards you, arc, whatever. And the gong keeps popping up repeatedly in every world; it's fine to repeat a bit but right now it feels like the only big dramatic moment apart from the boss fights."

## 1. Audit (before)

From `TARGET_DEFS` (ordinary, non-boss, non-singer, drawn by the waves): 49 defs. Size 74 to 200 px, **median 130, 90th percentile 170**; the only thing over 200 is the Bloomers lead (400). So nearly everything on a wall is within 1.3x of one size. Motion: one shared set of about ten behaviours (zigzag 8, bounce 9, dash 6, sway 5, arc 5, drift 4, ghost 3, anchor 3, straight 2, rise 2, orbit 1, hover 1): all slide, bob or bounce at the player's level; none crosses fast with a warning, grows toward the camera, loops, drops from above, splits or carries a shield. The Great Gong was the only large event between bosses, on a 35 to 50 s timer in every world after wave two, and the Piggy Zeppelin floated by in wave 3 of every world.

## 2. What was built

**Set pieces** (`src/scenes/carnival/setpiece/`): every one of the 25 worlds has a _star_ and a _co-star_ (1.6x to 2.5x an ordinary creature, 2 to 4 splashes, never more than 6, shield counted) and a _critter_ (0.7x to 0.9x, one splash, fast, pays 3x). One row each in `setPieces.data.ts` (world, role, painted picture already in the game, move, scale, splashes, wave themes it likes, extras), reusing existing painted pictures; no new Gemini art. Moves (`setPieceMotion.ts`, pure and choreographed so the aim can lead them): `zoom` (a warning swoosh, then three straight dashes, lower each time), `loom` (grows from far away toward the camera, holds, rushes past; a late splash pays more), `swing` (lowered on a rope, swings, hauled up), `hop` (big bounds along the floor), `sidestep`, `drop` (shadow, fall, three bounces, bounds away), `dart` (zips between hover points), `boomerang` (out along an arc, back along the other), `figure8`, `drift` (slow giant cloud). Extras: a painted shield (castle dragon; two clangs, it falls off), a split into bounded bits (bowling pin rack, dino egg, iceberg, asteroid), spin (balls, hats). Nothing hurts the player: only villains and bosses do.

**One feature a wave** (`setPieceRules.ts`, `FeatureFeed` in `waveDirector.ts`): for each lap a world gets a plan: wave 1 never, each later wave at most one feature (a set piece or the world's big moment), a short warning cue (gold chevrons from the edge it comes from, or above its landing; a swoosh), and the wave's row of intro pictures shows the featured character in the middle. The wall is thinned to six while a feature is due or out, and the wave's wash does not take it before its whole act is over.

**Rotating big moments** (`bigmoment/`): by world index, four in turn so neighbours differ, and the lap moves it on: Garden-type worlds the **golden balloon parade** (five gold balloons on one slow track; pay climbs with each pop; a jackpot for every one; confetti, coin rain, a rising arpeggio), the next the **big swinging pinata** (250 px, four splashes, bursts into coins and five bouncing treats to splash for more), the next the **Piggy Zeppelin** (existing), the next the **Great Gong**. Each has an anticipation cue, a payoff and synthesised sound (`setPieceSound.ts`).

**The Gong** is now a rare jackpot: only in worlds whose moment it is (4 of every 4th world, wave 4, `featurePlan`), once a lap, never in wave 1, never within 20 s of a set piece or a boss (`GG_CLEAR_OF_FEATURE_MS`; the planner also keeps the wave before it, and where it can the wave after, clear of set pieces).

## 3. The 25 worlds (round one)

| #   | World      | Moment   | Cast                                                                                                                                | Plan (wave: feature)                     |
| --- | ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 1   | garden     | parade   | star: star=gnome swing 299px/3; costar: costar=rubber_duck loom 325px/3; critter: critter=bumblebee dart 94px/1                     | w2:star w3:parade w4:costar w5:critter   |
| 2   | kitchen    | pinata   | star: star=jelly drop 286px/3; costar: costar=tea_cosy_ghost boomerang 247px/2; critter: critter=tea_tray_saucer zoom 104px/1       | w2:star w3:pinata w4:costar w5:critter   |
| 3   | workshop   | zeppelin | star: star=tumble_dryer hop 286px/3; costar: costar=squirrel zoom 221px/2; critter: critter=piggy_bank drop 104px/1                 | w2:star w3:zeppelin w4:costar w5:critter |
| 4   | toyshop    | gong     | star: star=kite figure8 286px/3; costar: costar=windup_mouse sidestep 234px/3; critter: critter=golden_train zoom 111px/1           | w2:star w4:gong w5:costar                |
| 5   | funfair    | parade   | star: star=dodgem zoom 260px/2; costar: costar=seagull boomerang 221px/2; critter: critter=trophy dart 98px/1                       | w2:critter w3:parade w4:star w5:costar   |
| 6   | disco      | pinata   | star: star=flamingo hop 299px/3; costar: costar=pigeon sidestep 234px/2; critter: critter=crown boomerang 104px/1                   | w2:star w3:pinata w4:costar w5:critter   |
| 7   | bowling    | zeppelin | star: star=pin_rack drop 273px/3; costar: costar=bowling_ball hop 234px/3; critter: critter=golden_pin dart 98px/1                  | w2:costar w3:zeppelin w4:star            |
| 8   | office     | gong     | star: star=robot_vacuum sidestep 260px/3; costar: costar=swivel_chair zoom 234px/2; critter: critter=golden_stapler hop 104px/1     | w2:star w4:gong                          |
| 9   | stadium    | parade   | star: star=foam_hand loom 325px/3; costar: costar=hedgehog hop 221px/2; critter: critter=golden_football drop 104px/1               | w2:star w3:parade w4:costar w5:critter   |
| 10  | cricket    | pinata   | star: star=cricket_bat boomerang 286px/3; costar: costar=mallard sidestep 234px/2; critter: critter=golden_cricket_ball zoom 91px/1 | w2:star w3:pinata w4:costar w5:critter   |
| 11  | car        | zeppelin | star: star=happy_dog hop 286px/3; costar: costar=fluffy_dice swing 260px/3; critter: critter=golden_car_key dart 98px/1             | w2:star w3:zeppelin w4:costar            |
| 12  | train      | gong     | star: star=steam_puff loom 325px/3; costar: costar=conductor_mouse sidestep 234px/2; critter: critter=golden_ticket figure8 104px/1 | w2:star w4:gong w5:costar                |
| 13  | saloon     | parade   | star: star=tumbleweed hop 299px/3; costar: costar=raccoon zoom 234px/2; critter: critter=golden_horseshoe boomerang 104px/1         | w2:critter w3:parade w4:costar w5:star   |
| 14  | desert     | pinata   | star: star=sand_whirlwind figure8 299px/3; costar: costar=flying_rug boomerang 260px/2; critter: critter=golden_lamp dart 104px/1   | w2:star w3:pinata w4:costar              |
| 15  | jungle     | zeppelin | star: star=monkey swing 286px/3; costar: costar=toucan zoom 234px/2; critter: critter=golden_idol hop 104px/1                       | w2:critter w3:zeppelin w4:star w5:costar |
| 16  | dino       | gong     | star: star=pterodactyl zoom 299px/2; costar: costar=dino_egg drop 234px/3; critter: critter=amber_gem dart 98px/1                   | w2:star w4:gong w5:costar                |
| 17  | beach      | parade   | star: star=hermit_crab sidestep 286px/3; costar: costar=pelican boomerang 247px/2; critter: critter=golden_starfish figure8 104px/1 | w2:star w3:parade w4:costar              |
| 18  | speedboat  | pinata   | star: star=spray_wave loom 325px/3; costar: costar=dolphin hop 247px/2; critter: critter=golden_anchor drop 111px/1                 | w2:costar w3:pinata w4:critter w5:star   |
| 19  | ship       | zeppelin | star: star=fishing_net swing 299px/3; costar: costar=parrot figure8 234px/2; critter: critter=golden_compass dart 104px/1           | w2:star w3:zeppelin w4:costar            |
| 20  | sea        | gong     | star: star=octopus figure8 286px/3; costar: costar=pufferfish boomerang 221px/2; critter: critter=golden_seahorse zoom 104px/1      | w2:star w4:gong                          |
| 21  | castle     | parade   | star: star=baby_dragon boomerang 286px/2+2sh; costar: costar=raven zoom 221px/2; critter: critter=golden_key dart 98px/1            | w2:critter w3:parade w4:costar w5:star   |
| 22  | haunted    | pinata   | star: star=ghost loom 325px/3; costar: costar=spider swing 247px/2; critter: critter=golden_sweet drop 104px/1                      | w2:star w3:pinata w4:costar w5:critter   |
| 23  | mountains  | zeppelin | star: star=fluffy_cloud drift 325px/4; costar: costar=mountain_goat hop 247px/3; critter: critter=golden_cowbell swing 117px/1      | w2:star w3:zeppelin w4:costar w5:critter |
| 24  | antarctica | gong     | star: star=iceberg loom 312px/4; costar: costar=seal_pup sidestep 234px/2; critter: critter=golden_fish dart 104px/1                | w2:star w4:gong w5:costar                |
| 25  | space      | parade   | star: star=alien zoom 286px/3; costar: costar=asteroid drop 247px/3; critter: critter=golden_planet figure8 111px/1                 | w2:critter w3:parade w4:star w5:costar   |

## 4. Seen and not seen

Seen in the built-in browser by hand-stepping (frame strips in `reports/variety-*.jpg`): the Garden's swinging gnome with its rope, the looming duck, the dart bee, the parade crossing and a pinata taking four hits and bursting (landscape; the pinata and gnome upright at 375 wide); the Kitchen's dropping jelly and boomerang tea cosy; the Toy Shop's figure-eight kite and zooming golden train; the Bowling pin rack dropping; the Castle dragon with its shield breaking. **Not seen:** hop, sidestep, drift (and its rain, which is data only), the split bits after the final fix, any sound, touch, a real phone, a human player, the balance of pay (set-piece gold is a few times an ordinary creature's, one a wave), the 20 s gong gap in a full run.

## 5. Optional follow-ups

New art is not needed. If these read flat on a real screen: repaint the golden balloon and pinata (they are drawn in code: `setPieceArt.ts`); a rain cloud drizzle for the Mountains cloud (`rain` extra is data only); a painted warning swoosh; a fireworks rocket, a comet and a rainbow arc as further moments (not built).

## 6. The washing machine and the bloomers (2026-12-23 audit and fix)

Owner: "Why is there so much focus on the washing machine character? A bit random."

**Finding.** The washing machine is the painted `tumble_dryer`. Nothing was _meant_ to feature it, but the cast was one shared pool, so it showed in most worlds:

| Where                                  | Before                                                                                              | Why                                                                     |
| -------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| The "Bouncy bunch" wave (slots 1 to 3) | in 15 of 25 worlds, as one of three pictures in the wave's intro icon row and a third of its throws | the theme's pool was fixed: ball of wool, sock puppet, **tumble dryer** |
| The first seconds of every world       | all 25                                                                                              | `EARLY_IDS` held it (weight 6, the heaviest of the early regulars)      |
| Every ordinary wave of every world     | all 25                                                                                              | weight 6 regular, minWave 1                                             |
| Workshop star                          | 1                                                                                                   | the one place it fits                                                   |

The laundry's other big character, the pink **bloomers**, was "The big one" wave's lead in every world that drew that wave (7 of 25 in lap one: Bowling, Office, Car, Desert, Beach, Ship, Sea), was in `EARLY_IDS` as a 32-hit giant, sat in the general pool of every world from wave 4, and is also the Garden's boss. A theme fallback (not a missing cast) was the cause: the wave themes named one def each, so no world could give them a picture of its own.

**Fix (pictures, weights and the cast mapping only; hp, pay, size and behaviour unchanged).**

- `waves/placeCast.data.ts`: each of the 25 worlds names its own **big one** (a giant from its own cast, drawn with the old bloomers' numbers: 400 px, 32 splashes, 220 gold, hover) and its own **bouncer** (a small painted creature from its cast, with the old dryer's numbers). `waves/placeCastTargets.ts` builds the defs (`bigone_<place>`, `bounce_<place>`, weight 0) and `themeForPlace` swaps them into the "big one" and "bouncy" themes, so the wave's intro icon row and lead show them. Only the current place's two pictures load (`queuePlaceCastArt`).
- The bouncy theme's pool is now ball of wool, sock puppet and the world's own bouncer. The tumble dryer is out of the theme, out of `EARLY_IDS` and its general weight is 3 (was 6); the bloomers are out of `EARLY_IDS` and their general weight is 0 (they remain the Garden's boss).
- Test `tests/unit/placeCast.test.ts`: all 25 worlds have both, no picture is a star, co-star or big one in more than two worlds unless it fits the theme (the dryer, Workshop only), a world's big one is never its own star, co-star, critter, boss or bouncer, no wave ever leads with the bloomers or holds the dryer.

**Big one, per world (lap one) and who else it was**

| World      | Big one         | Bouncer (was dryer) | Star / co-star (unchanged)   |
| ---------- | --------------- | ------------------- | ---------------------------- |
| garden     | watering can    | cat                 | gnome / duck                 |
| kitchen    | scone           | cupcake             | jelly / tea-cosy ghost       |
| workshop   | dust sheet      | umbrella            | tumble dryer / squirrel      |
| toyshop    | block tower     | teddy bear          | kite / wind-up mouse         |
| funfair    | candyfloss      | rubber duck         | dodgem / seagull             |
| disco      | spinning top    | trophy              | flamingo / pigeon            |
| bowling    | milkshake       | hamster             | pin rack / bowling ball      |
| office     | doughnut        | office mouse        | robot vacuum / swivel chair  |
| stadium    | scarf           | fox cub             | foam hand / hedgehog         |
| cricket    | pitch cover     | mole                | cricket bat / mallard        |
| car        | road map        | bumblebee           | happy dog / fluffy dice      |
| train      | suitcases       | jackdaw             | steam puff / conductor mouse |
| saloon     | swing doors     | magpie              | tumbleweed / raccoon         |
| desert     | watermelon      | meerkat             | sand whirlwind / flying rug  |
| jungle     | vine curtain    | bananas             | monkey / toucan              |
| dino       | fern frond      | egg shell           | pterodactyl / dino egg       |
| beach      | beach umbrella  | ice cream           | hermit crab / pelican        |
| speedboat  | inflatable ring | cormorant           | spray wave / dolphin         |
| ship       | ship's sail     | crab                | fishing net / parrot         |
| sea        | jellyfish       | pearl clam          | octopus / pufferfish         |
| castle     | royal banner    | crown               | baby dragon / raven          |
| haunted    | pumpkin         | bat                 | ghost / spider               |
| mountains  | hang glider     | marmot              | fluffy cloud / mountain goat |
| antarctica | snow globe      | albatross           | iceberg / seal pup           |
| space      | satellite       | robot               | alien / asteroid             |

Picture use across the 25 worlds after the fix: every big-one picture is used once; the star and co-star pictures were already almost all unique (monkey, parrot and the like appear once as a featured piece); the tumble dryer is featured in one world (Workshop), plus its ordinary weight-3 turn in the shared pool.

Seen in the browser (hand-spawned, sound off) in the Kitchen, Space Station, Beach, Haunted House and Dino Valley at 1280x720 and the Workshop and Sea at 414x896: `reports/repeat-sheet.jpg`. Not played by the owner; unit tests, tsc, eslint, build and budget only for the rest.
