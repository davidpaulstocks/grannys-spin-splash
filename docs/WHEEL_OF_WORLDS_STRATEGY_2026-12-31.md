# Wheel of Worlds: verdict, design and build plan (2026-12-31)

Read-only assessment. No source was changed and nothing was run. Numbers come from the docs and data files named beside them; every effect size is judgement unless a source is given.

## 0. The answer in short

1. **Build it, as a dealt arm, in its cheapest form first.** The wheel is the right idea for the tail of the session and for the title. It is not a fix for the first minute.
2. **What it can and cannot move.** In fit test 30b only 20% of plays met the Garden's boss and 13% started the Kitchen (`docs/PFT_30B_READ_2026-12-30.md`). A wheel between worlds is seen by about one play in seven. It cannot touch the wave leak, which is where the 25% bar is lost. It can lengthen the sessions of players who stay, and the average is the harder bar: stayers need to go from about 6 minutes to about 9 (`docs/FABLE_ASSESSMENT_2026-12-30.md` 1.1).
3. **The strongest argument for it is not the spin, it is which world comes second.** Today 87% of plays see only the Garden, and the few who go on get the Kitchen and the Workshop: the two plainest rooms of the 25. A wheel lets world two be Space, Dinosaur Valley or the Pirate Ship.
4. **The wheel is theatre over a fair, pre-chosen result.** The next world is chosen a few seconds into the current one, saved, and prefetched; the spin only reveals it. Nothing about loading gets slower.
5. **Difficulty must follow the player, not the map.** One seam, "stage" (how many worlds this player has freed), replaces the world's position on the journey wherever difficulty is read.
6. **Never at a first launch.** A first-ever session stays the Garden with the teaching hand, no wheel before play. The first spin is the reward for the first win.
7. **No pick-of-three, no ad re-spin in the first version.** One spin, it starts by itself, a press skips it. Every earlier pause in this project lost players.

## 1. Verdict and risks

### Why it should help

- **Anticipation at the one place players already leave.** The stretch between winning and playing again has cost players in every build (44% of Garden winners on `08f`; two of three finishers in the show's second playtest). A spin gives that stretch a question: where next?
- **It uses the content.** Twenty-two worlds are unseen by almost everyone. Random order makes every session a different game and gives a returning player a reason to launch.
- **It fits the name** and it reuses the player's verb: pull back and let go to spin.
- **It removes "the linear journey that no one takes"** as a promise the game cannot keep. A board of 25 that fills in any order reads as progress after two worlds; a road with 23 places still ahead reads as a wall.

### Risks, each with its answer

| Risk | How real | Answer |
|---|---|---|
| Difficulty is keyed to map position. About twenty call sites read `MAP_PLACES.findIndex(placeId)` as difficulty: boss health (`placeBossRules`, `bossFightModel`, `lendModel`), bombs (`jeopardyRules` `WORLD_TIERS`), wave pace (`placePace`, `paceSetup`, `openingSwarm`), set pieces, chests, the gong, cold opens | High. Space as world two would arrive with world-25 numbers | One function, `stageOf(placeId)`: under the wheel arm it returns the number of worlds freed; otherwise the map index. Every difficulty reader calls it |
| A world is hard in itself (fast gang, moving wall), whatever the numbers | Medium, unmeasured | Three hand-set tiers. Early stages draw only from the gentle tier. Version one draws from eight vetted worlds only |
| Loading a random world: packs and `winPrefetch` (5.2 s into a world) assume the next place is `index + 1` | High if the spin decided it | The result is chosen before the prefetch fires, so the same prefetch runs with a different id. The spin decides nothing |
| A longer pause before play | High. This is the risk that could make the arm lose | The wheel replaces the journey card and bus ride; it does not sit beside them. Third star to first playable frame must not grow. Auto-spin, skip on press |
| Lost sense of progress (map, road, bus) | Medium | Band shelf "N/25" stays. The map becomes a board of 25 pictures that colour in. The bus is the wheel's pointer |
| Same world twice | Low | A freed world leaves the wheel until all 25 are freed |
| Landing on a hard world and failing | Medium | A loss never spins: the existing gloat and retry keep the same world, with the boss's head start |
| Gambling feel for young children, Poki's content rules | Low if designed so | No stake, no losing segment, nothing paid to spin, every segment is a place to play. Fairground paint, never a casino look, never the word "jackpot" |
| Reload to re-roll | Low | The chosen world is in the save before the spin shows |
| Too few players reach it to measure | High | See section 4: read a conditional measure, pool two tests, and pair it with the quick Garden |

## 2. The design

### What the wheel is

A fairground prize wheel with **eight segments**, each a world's picture (the 25 `<id>_thumb.webp` files exist). Twenty-five segments would be 50 px slivers on a phone. The bus sits at the hub as the pointer.

The eight are: the pre-chosen winner, up to six other unplayed worlds from the same pool (so what is shown could really have been won), and one **golden segment** from the player's third spin on.

### How the result is chosen (before the spin)

At the moment `prefetchWinArt` fires, `chooseNext(save, seed)` picks the next world and writes it to the save (`carnivalNext`):

1. Never the world being played, never a freed world.
2. Only worlds whose tier is allowed at the player's stage:
   - Stage 1 (first ever): the Garden, no wheel.
   - Stages 2 to 4: the **showcase eight**, gentle and as unlike each other as possible. My suggestion, for the owner to confirm by eye: Space Station, Dinosaur Valley, Pirate Ship, Under the Sea, Haunted House, Funfair, Disco, Antarctica.
   - Stages 5 to 12: gentle and middle tiers.
   - Stage 13 on: everything left.
3. Within the allowed set, weight toward worlds least like the last one played (indoor then outdoor, day then night). A simple two-tag table is enough.
4. The first spin of a new player is drawn from three of the showcase worlds only, so the funnel can name them.

### When it appears

- **After every win**, in the win moment's card slot, in place of the painted hop and bus ride. The sticker, stars and band shelf beats stay.
- **At a returning player's launch**, over the loading of the pre-chosen world's pack: the wait becomes the show. If the player left mid-world, no spin: they resume that world ("not forced to replay unless not completed").
- **Never** at a first-ever launch, never after a loss, never mid-world.

### The spin itself (about 2 seconds, never waits)

- The wheel drops in already turning slowly. A hand shows one pull-and-release the first time. A pull spins it; after 1.2 s with no touch it spins by itself. A press during the spin lands it at once.
- Pegs tick on the coin ladder in the band's key (the count-up in `payout/` already plays those notes), slowing with the wheel.
- **Near-miss tease:** the last ticks crawl past one showy segment and settle on the winner. Always a place, so the tease costs nothing.
- Landing: the segment swells into the world's picture and name, the existing curtain (`raiseWorldCurtain`) opens on it.

### How many choices

One spin, no choice. Poki's own advice on Snake Island was no reward choices; the audience is four to eight; a choice is a pause. Later, and only if the arm wins: one free re-spin token earned by a three-star win, shown as a small second button of equal size beside the way on. I would not build a rewarded-video re-spin: it puts an ad button on a wheel in front of small children and the game shows almost no ads anyway.

### Reward hooks

- **Golden segment** (from the third spin; about one spin in five lands on it, pre-chosen like everything else): the next world is a "gold show": double gold and a guaranteed chest. It is a bonus on a world, never a currency prize.
- **Streak:** a small flame counts worlds freed this session. At three in a row without a knock-out the next spin is golden for certain. That is a goal for the session, visible from the first win.
- **Daily spin:** not for the fit test (new players only see one session). Park it.

### Completed worlds

Off the wheel until all 25 are freed. Then the Grand Finale, then the wheel refills for lap two with `round + 1` (the code already has a lap for set pieces).

### The map and the band

- The road and hop cards (`journey_<n>.webp`) are consecutive hops and cannot draw an arbitrary trip. Under the arm they are not shown.
- The **band shelf** is the main progress display, unchanged.
- A **board**: a 5 by 5 grid of world pictures, pencil until freed (the sketch texture maker exists), shown for a beat as the sticker lands and from the pause screen. Stage 4 of the build, not version one.

## 3. Economy and bosses

- **Coins** are score only in the Carnival and launchers are won at padlocks in ladder order, so the launcher a player holds already follows worlds freed, not the map. (Read from `launchers/ladderExciting.data.ts`; confirm that no prize rule reads the place's index.)
- **Boss health, bombs, patience, wave pace, chest size and villain gold** switch from map index to stage. The villain and its attacks stay with its world. The boss paper of the same date (`docs/BOSS_DIFFICULTY_STRATEGY_2026-12-31.md`) says the curve is shallow and flat from world 4; that makes the switch low-risk, and its "never lose the same boss three times" rule matters more under a wheel.
- **Newcomer easing** (`NEWCOMER_BOSS_HP`, the gentle first places) becomes easing by stage: stages 1 and 2 gentle whatever the world.
- **Cut under the arm:** the painted hop and bus ride, `nextPlace` as the chooser, the "next villain hangs at the next place" beat.
- **Keep:** the Garden first, the cold open, padlocks and prizes, the sticker and band shelf, loss and retry, resume, the Grand Finale at 25.

## 4. The experiment

- **Arm:** `WHEEL_EXPERIMENT = { name: 'wheel', arms: ['off', 'on'] }`, dealt by `armOf` and kept in the save, like `world3d`; not in `LIVE_EXPERIMENTS` (the name budget). `?arm=wheel:on` forces it. Kill switch `WHEEL_ON` in its own data file.
- **Marks (few, fixed):** `wheel/<arm>/start`; `wheel-<arm>/alive-60`, `alive-180`, `alive-300`; `wheel-<arm>/world-2` and `world-3` (wave 1 of that world started); `wheel/spin/start|complete` (shown, and landed or skipped); `wheel/first-<a|b|c>/start` for the three first-spin worlds.
- **Primary measure:** of plays that win the Garden, the share that start world two and the share that reach world three, by arm. The baseline on 30b is 73 Kitchen starts and 41 Workshop bosses from about 77 Garden wins.
- **Secondary:** alive-300 and alive-180 by arm; seconds from the Garden's third star to the next `gameplayStart` (must not be longer on the wheel arm).
- **Honest power.** With 250 plays an arm and about 15% winning the Garden, roughly 40 plays an arm reach the first spin. One test cannot settle it; pool two, and run it on a build where the quick Garden (`gardenlen: quick`) is on for everyone so that more plays reach the first win.
- **Stop rule:** if the share of Garden winners who start world two is 5 points lower on the wheel arm over two pooled tests, switch it off. If it is level or better and alive-300 is not worse, keep it and build stage 3.

## 5. Build plan

| Stage | What | Size | Notes |
|---|---|---|---|
| 0 | `stageOf(placeId)` seam; route every difficulty reader through it; save fields `carnivalNext`, `carnivalCurrent`; arm and kill switch | S | Pure, unit-tested: with the arm off every number is unchanged |
| 1 | **Theatre wheel.** `chooseNext` over the showcase eight; `winPrefetch`, `betweenWorlds` and `resume` take the chosen id; a code-drawn, baked wheel with eight thumbnails in the card slot; auto-spin, skip, peg ticks, landing | M | The cheapest version worth testing. No new art, no new download beyond eight small pictures |
| 2 | Tier table for all 25, pool by stage, contrast weighting; a driven-player test that each world passes the pace test at stages 2, 5 and 12 | M | Needed before anyone reaches stage 5 in numbers; can follow the first test |
| 3 | Golden segment, session streak, near-miss tease, returning-launch spin over the pack fetch | M | Only if stage 1 does not lose |
| 4 | The 5 by 5 board; lap two after the Finale | M | |
| 5 | A painted wheel and segment frames from Flow; free re-spin token; daily spin | L | Only after a winning test |

**Art and audio.** Version one needs none: the wheel is drawn and baked in code (the "bake, do not leave a Graphics object" rule), the pictures are the existing thumbnails, the ticks are the existing coin notes, the landing is the win stamp. A painted wheel is polish for a version that has already won.

**Fit with the 3D build.** The wheel is a 2D overlay like the win moment, so it sits over either renderer. The 3D stage's own prefetch (`src/r3d/worlds/prefetchPlace.ts`) must take the chosen id as well; I did not read that file.

## 6. What I did not check

- Which worlds are actually gentle or showy: the tiers and the showcase eight are proposals, not measurements.
- Whether any launcher or prize rule reads the map index.
- The 3D path's prefetch and stage loading for a non-consecutive world.
- The size of a world's pack on a slow phone when it is not the Kitchen (the Kitchen is the only second world real players have ever loaded).
- Poki's written position on prize wheels. Spin wheels with no stake are common in web games, but I did not read a rule.
