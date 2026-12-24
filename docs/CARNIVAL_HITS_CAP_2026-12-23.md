# Carnival hit cap: audit and fix (2026-12-23)

The owner, with a screenshot of a crab on a big gold glow in the Circus (the Funfair): "Some creatures, like the crab and the toucan and others, you can just keep bashing them over and over and they don't vanish. It's unclear what the value of whacking them is. There should be a MAXIMUM number of times you hit them before they spin off the stage, like you've defeated them, feeling like your shot was powerful enough to complete that task."

## What the crab and the toucan were

They were **swoopers** (`rails/Swooper.ts`, `rails/RailSet.ts`): the bandleaders of other worlds crossing the stage on a gold glow (the "big gold balloon" in the screenshot is the swooper's aura). Clawsome Cleo (the Beach's crab) and Tropic Tilly (the Jungle's toucan) both swoop in the Funfair. A swooper had no hit points: each splash added "play" (2 to 4 splashes to full, by the place), play drained at 5 a second, and a splash that brought it to full paid the solo and the character then **carried on along the same path at 2.4 times the speed** instead of leaving as beaten; a swooper not brought to full in its 3 to 4 second crossing just sulked off. With a sling (a shot every second or two) the play drained between splashes, so a player could splash one three, four, five times and see nothing but small "+6"s and a ring that went back down, and then it flew off.

The seagull in the screenshot is an ordinary target that happened to be beside it; it keeps its own one-hit rule.

## Other leaks found

- **One-hit creatures grew a hit in later laps.** The wave's toughness (`hpScale`, `1 + 0.35 x lap`) was applied as `ceil(hp x scale)`, so every one-hit creature (the crab thief, the cat, the seagull, cupcakes) took 2 splashes from the second lap and 3 from the fourth. Now a one-hit creature is one hit in every lap.
- **Heavy creatures could take 6 splashes (giants 8).** The old cap was 6 (shield counted) and 8 for a giant; a world's big one (32 hp x 0.25) took 8, the Piggy Zeppelin 8, the Grump 5 to 6, the gnome, chest and Sponge Knight 4 to 6.
- **A blocker whose instrument had gone floated off for ever.** `TargetField` never removed an `anchor` creature for leaving the stage, so a blocker freed from its instrument (sent `leaving` at 500 px/s) stayed alive off screen, counted on the wall, and could hold a wave's clean finish. Now an anchor that is leaving is removed when it is gone.
- **Nothing had a time limit.** Anchors and anything held by the idle lure (`life = Infinity`) could stay on the stage for ever.
- **A drenched singer paid every splash** until it left (a friend, not popped; it pays nothing more once drenched now).
- **A body already spinning off could be hit again** by code that calls `hitTarget` directly (the Great Gong's ripple, the idle show); a second `_kill` would have paid twice. `hitTarget` now ignores any non-boss target that is not live.

## The rule now (`src/scenes/carnival/hitcap/`)

- Every creature has a finite cap (`hitCap`): **1 by default**; heavier ones `ceil(hp x lap scale) + shield`, **never more than 4**; a one-hit creature never grows.
- **A strong launcher** (stage 2 or 3 of `launcherFor`, set in `CarnivalFire.useWater`) takes **one splash off** anything that takes more than one, never below 1 and never below its shield plus one (`capCut`, `hitCapCut`).
- **Gold:** each splash before the last pays a trickle (`TRICKLE_POOL` 40% of its gold shared between them), the exit pays the rest with the chain bonus; a swooper's splashes pay its small lump and its last pays the whole solo. Splashes on a body already leaving pay nothing.
- **Health cue (picture only):** the row of 2 to 4 drops now sits **over the creature's head** (under it near the top edge and the HUD) and stays 2.4 s; the swooper's fill ring now fills in steps and never drains, with the same drop row over its head.
- **Escalation:** each splash kicks harder (recoil up to 1.5x), the picture gets wetter and sags, the note climbs; the last splash is the send-off: stars, rings, water, a hit-stop and a whirl off the stage (`impact/MultiHit.ts`, unchanged); a treat spills its coins.
- **Swoopers:** splashes are counted toward `swoopCap` (2 / 3 / 4 by place, less the launcher's cut); the last one pays the solo in full, throws stars and coins, a heavy thump (the new hit voices' `heavy` material) and a whoosh (the exits' `spinfly` blast), and **spins the character up and off the stage** toward the nearer side in under a second (`hitcap/spinOff.ts`, `rails/swoopSendOff.ts`), leaving a streak of gold stars. It cannot be hit while it leaves.
- **Safety:** any creature (not a boss) on the stage longer than **25 s** lets go of any instrument and runs off by itself, unpaid, counted as gone and never as splashed (`outstayed`, `TargetField._timeOut`).
- Bosses are untouched.

## Audit table: every non-boss creature

Hits to exit, at the starter's launcher unless stated. "Lap 1" is the first lap of a world (scale 1; a wave's big one at the big-one wave's 0.25); "lap 3" is the third (scale 1.7). The after columns are the new cap with the starter (cut 0) and with a strong launcher (cut 1) in lap 3.

| Creature id              | Kind    | Size px | hp           | Before, lap 1              | Before, lap 3 | After, lap 1     | After, lap 3 | After, lap 3, strong launcher |
| ------------------------ | ------- | ------- | ------------ | -------------------------- | ------------- | ---------------- | ------------ | ----------------------------- |
| `cupcake`                | treat   | 120     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `balloons`               | plain   | 150     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `rubber_duck`            | plain   | 120     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `seagull`                | plain   | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `piggy_bank`             | treat   | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `squirrel`               | plain   | 74      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `pigeon`                 | plain   | 110     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `candyfloss`             | plain   | 150     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `trophy`                 | treat   | 120     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `flamingo`               | plain   | 170     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `watering_can`           | plain   | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bananas`                | plain   | 120     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `tea_towel`              | baddie  | 170     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `gnome`                  | baddie  | 140     | 2 + 2 shield | 4                          | 6             | 4                | 4            | 3                             |
| `parrot`                 | baddie  | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `dodgem`                 | baddie  | 150     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sock_puppet`            | plain   | 120     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `rubber_chicken`         | plain   | 150     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `chatter_teeth`          | baddie  | 110     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `balloon_dog`            | plain   | 150     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `jelly`                  | baddie  | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `tea_cosy_ghost`         | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `dust_bunny`             | baddie  | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `plug_imp`               | baddie  | 120     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `mime_pigeon`            | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `mop`                    | baddie  | 170     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `tumble_dryer`           | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `penny_pincher`          | thief   | 120     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `golden_trophy`          | treat   | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `crown`                  | treat   | 110     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `treasure_chest`         | treat   | 150     | 2 + 2 shield | 4                          | 6             | 4                | 4            | 3                             |
| `cat`                    | thief   | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `crab`                   | thief   | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `monkey`                 | thief   | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `umbrella`               | blocker | 170     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `dust_sheet`             | blocker | 190     | 4            | 4                          | 6             | 4                | 4            | 3                             |
| `bloomers`               | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `singer_garden`          | singer  | 200     | 4            | 4 (then pays every splash) |               | 4 (then nothing) |              |                               |
| `singer_kitchen`         | singer  | 200     | 4            | 4 (then pays every splash) |               | 4 (then nothing) |              |                               |
| `singer_jungle`          | singer  | 200     | 4            | 4 (then pays every splash) |               | 4 (then nothing) |              |                               |
| `singer_funfair`         | singer  | 200     | 4            | 4 (then pays every splash) |               | 4 (then nothing) |              |                               |
| `singer_disco`           | singer  | 200     | 4            | 4 (then pays every splash) |               | 4 (then nothing) |              |                               |
| `singer_beach`           | singer  | 200     | 4            | 4 (then pays every splash) |               | 4 (then nothing) |              |                               |
| `singer_castle`          | singer  | 200     | 4            | 4 (then pays every splash) |               | 4 (then nothing) |              |                               |
| `singer_haunted`         | singer  | 200     | 4            | 4 (then pays every splash) |               | 4 (then nothing) |              |                               |
| `magpie_bandit`          | thief   | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `hairdryer_hornet`       | baddie  | 100     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sponge_knight`          | baddie  | 140     | 3 + 2 shield | 5                          | 6             | 4                | 4            | 3                             |
| `grump`                  | blocker | 190     | 5            | 5                          | 6             | 4                | 4            | 3                             |
| `moth_squad`             | plain   | 150     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `piggy_zeppelin`         | giant   | 330     | 12           | 8                          | 8             | 4                | 4            | 3                             |
| `long_johns`             | baddie  | 170     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `wig`                    | baddie  | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `string_vest`            | baddie  | 150     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `tea_tray_saucer`        | plain   | 150     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `ball_of_wool`           | plain   | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `peg_crab`               | thief   | 120     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bandit_teddy`           | thief   | 130     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `grumpy_pot`             | baddie  | 120     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_garden_star`         | plain   | 299     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_garden_costar`       | plain   | 325     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_garden_critter`      | treat   | 94      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_kitchen_star`        | plain   | 286     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_kitchen_costar`      | plain   | 247     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_kitchen_critter`     | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_workshop_star`       | plain   | 286     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_workshop_costar`     | plain   | 221     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_workshop_critter`    | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_toyshop_star`        | plain   | 286     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_toyshop_costar`      | plain   | 234     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_toyshop_critter`     | treat   | 111     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_funfair_star`        | plain   | 260     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_funfair_costar`      | plain   | 221     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_funfair_critter`     | treat   | 98      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_disco_star`          | plain   | 299     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_disco_costar`        | plain   | 234     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_disco_critter`       | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_bowling_star`        | plain   | 273     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_bowling_star_bit`    | plain   | 92      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_bowling_costar`      | plain   | 234     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_bowling_critter`     | treat   | 98      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_office_star`         | plain   | 260     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_office_costar`       | plain   | 234     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_office_critter`      | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_stadium_star`        | plain   | 325     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_stadium_costar`      | plain   | 221     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_stadium_critter`     | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_cricket_star`        | plain   | 286     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_cricket_costar`      | plain   | 234     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_cricket_critter`     | treat   | 91      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_car_star`            | plain   | 286     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_car_costar`          | plain   | 260     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_car_critter`         | treat   | 98      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_train_star`          | plain   | 325     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_train_costar`        | plain   | 234     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_train_critter`       | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_saloon_star`         | plain   | 299     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_saloon_costar`       | plain   | 234     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_saloon_critter`      | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_desert_star`         | plain   | 299     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_desert_costar`       | plain   | 260     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_desert_critter`      | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_jungle_star`         | plain   | 286     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_jungle_costar`       | plain   | 234     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_jungle_critter`      | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_dino_star`           | plain   | 299     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_dino_costar`         | plain   | 234     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_dino_costar_bit`     | plain   | 92      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_dino_critter`        | treat   | 98      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_beach_star`          | plain   | 286     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_beach_costar`        | plain   | 247     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_beach_critter`       | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_speedboat_star`      | plain   | 325     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_speedboat_costar`    | plain   | 247     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_speedboat_critter`   | treat   | 111     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_ship_star`           | plain   | 299     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_ship_costar`         | plain   | 234     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_ship_critter`        | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_sea_star`            | plain   | 286     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_sea_costar`          | plain   | 221     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_sea_critter`         | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_castle_star`         | plain   | 286     | 2 + 2 shield | 4                          | 6             | 4                | 4            | 3                             |
| `sp_castle_costar`       | plain   | 221     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_castle_critter`      | treat   | 98      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_haunted_star`        | plain   | 325     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_haunted_costar`      | plain   | 247     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_haunted_critter`     | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_mountains_star`      | plain   | 325     | 4            | 4                          | 6             | 4                | 4            | 3                             |
| `sp_mountains_costar`    | plain   | 247     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_mountains_critter`   | treat   | 117     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_antarctica_star`     | plain   | 312     | 4            | 4                          | 6             | 4                | 4            | 3                             |
| `sp_antarctica_star_bit` | plain   | 92      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_antarctica_costar`   | plain   | 234     | 2            | 2                          | 4             | 2                | 4            | 3                             |
| `sp_antarctica_critter`  | treat   | 104     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_space_star`          | plain   | 286     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_space_costar`        | plain   | 247     | 3            | 3                          | 6             | 3                | 4            | 3                             |
| `sp_space_costar_bit`    | plain   | 92      | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `sp_space_critter`       | treat   | 111     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bm_balloon`             | treat   | 160     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bm_pinata`              | treat   | 250     | 4            | 4                          | 6             | 4                | 4            | 3                             |
| `bm_t_cupcake`           | treat   | 112     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bm_t_piggy_bank`        | treat   | 112     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bm_t_candyfloss`        | treat   | 112     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bm_t_trophy`            | treat   | 112     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bigone_garden`          | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_kitchen`         | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_workshop`        | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_toyshop`         | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_funfair`         | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_disco`           | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_bowling`         | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_office`          | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_stadium`         | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_cricket`         | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_car`             | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_train`           | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_saloon`          | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_desert`          | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_jungle`          | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_dino`            | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_beach`           | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_speedboat`       | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_ship`            | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_sea`             | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_castle`          | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_haunted`         | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_mountains`       | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_antarctica`      | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bigone_space`           | giant   | 400     | 32           | 8                          | 8             | 4                | 4            | 3                             |
| `bounce_garden`          | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_kitchen`         | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_workshop`        | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_toyshop`         | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_funfair`         | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_disco`           | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_bowling`         | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_office`          | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_stadium`         | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_cricket`         | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_car`             | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_train`           | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_saloon`          | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_desert`          | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_jungle`          | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_dino`            | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_beach`           | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_speedboat`       | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_ship`            | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_sea`             | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_castle`          | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_haunted`         | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_mountains`       | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_antarctica`      | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |
| `bounce_space`           | baddie  | 140     | 1            | 1                          | 2             | 1                | 1            | 1                             |

### Swoopers (the 25 bandleaders, `rails/`)

| Place                 | Before                                                                                                     | After                   | After, strong launcher |
| --------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------------- |
| place 0 (garden)      | 2, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 2 counted, never fading | 1                      |
| place 1 (kitchen)     | 2, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 2 counted, never fading | 1                      |
| place 2 (workshop)    | 2, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 2 counted, never fading | 1                      |
| place 3 (toyshop)     | 3, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 3 counted, never fading | 2                      |
| place 4 (funfair)     | 3, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 3 counted, never fading | 2                      |
| place 5 (disco)       | 3, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 3 counted, never fading | 2                      |
| place 6 (bowling)     | 3, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 3 counted, never fading | 2                      |
| place 7 (office)      | 3, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 3 counted, never fading | 2                      |
| place 8 (stadium)     | 3, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 3 counted, never fading | 2                      |
| place 9 (cricket)     | 3, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 3 counted, never fading | 2                      |
| place 10 (car)        | 3, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 3 counted, never fading | 2                      |
| place 11 (train)      | 3, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 3 counted, never fading | 2                      |
| place 12 (saloon)     | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 13 (desert)     | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 14 (jungle)     | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 15 (dino)       | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 16 (beach)      | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 17 (speedboat)  | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 18 (ship)       | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 19 (sea)        | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 20 (castle)     | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 21 (haunted)    | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 22 (mountains)  | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 23 (antarctica) | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |
| place 24 (space)      | 4, only inside a 3 to 4 s crossing, fading 5 play a second; once full it carried on along its path at 2.4x | 4 counted, never fading | 3                      |

### Not capped here (and why)

- **The boss** of each world (`boss/`, `CarnivalBoss`): untouched, as asked.
- **The cold open's villain** (`coldopen/`): a splash only makes him flinch, by design; he snatches the singer and leaves by himself in seconds.
- **The Great Gong** (`greatgong/`) and the old static **Gong** (`gong/`, off unless `?arm=gong:on`): one strike each, then they drift off.
- **Heart balloons** (`jeopardy/Floaters.ts`): one splash.
- **Fuses and stage props** (`fuse/`): props, not creatures; each has its own finite payoff.

## Checked

Unit tests (`tests/unit/hitCap.test.ts`) iterate every creature id in the tables (main, set pieces, big moments, bits, pinata treats, each world's big one and bouncer) at six lap scales, both launcher cuts and every splash quality, and assert an exit in 1 to 4 splashes; they also cover the cut, the gold split, the timeout and the swooper's cap and spin-off. In headless Chrome at 414x896 (touch) and 1280x720 (mouse), driven by debug calls in the Funfair: a world's big one (2 splashes with a bullseye's double damage, 4 drops, then whirled off), the shielded treasure chest (2 shield clangs, 2 more, a coin burst), Clawsome Cleo the crab swooper (3 counted splashes, the drop row and stepped ring, then the spin-off and the coin shower), a splash on each body while it left (paid nothing), and an umbrella blocker aged past 25 s (it left, unpaid). Strips: `reports/hits2-touch-*.jpg`, `reports/hits2-desktop-*.jpg`.

**Not verified:** real touch play with the sling (the hits were driven by calls, not thrown), any sound (the run was muted), a real phone, the balance (how much shorter the giant waves are now that a big one takes 4 splashes, not 8; the bot was not run), and the owner's play.

---

# Second audit, and every hit pays (2026-12-23, later; branch `hits3`)

The owner, after playing a build with the hit cap above: "Small enemies are blasted away in one hit, great. The really big ones almost have a little health bar that you deplete in about 3 hits, great. But the ones IN BETWEEN seem to be able to take hit after hit without anything happening. And it isn't clear you're EARNING anything every hit... the scores aren't going up. We need some VALUE/REWARD the player earns with EVERY HIT, even 1 point or 1 coin... building toward the big accomplishment: buying the next gun." Then: "wouldn't it be better to have really big numbers: when something costs 7,000 or 500,000 or 1 million or 1 billion, that's big, exciting spending".

## How it was audited

In headless Chrome (one browser at a time, `--js-flags=--max-old-space-size=1024`), at 1280x720 (mouse) and 414x896 (touch emulation), on `?verb=carnival&place=<id>` for the Garden, Toy Shop, Funfair, Castle, Jungle and Space Station: each multi-hit creature was spawned with the field's own `spawn`, the wave's thrower parked (`?arm=idle:off`, the director made to throw nothing so no wave wash or bystander could touch it), and hit through `CarnivalHits.hitTarget` (a clean splash) and, in a second pass, by real throws (`CarnivalFire.aimAt` + `fireNow`). After each hit the run read the creature's hit points, shield and state, whether its drop row was on screen, its tint, every floating word and what the bank (`state.gold`, the same gold the shop buys with and saves as `carnivalGold`) gained.

## What was wrong

1. **The singers (the eight `singer_*` bandleaders, 200 px, 4 hits) were the "in between" creatures that take hit after hit.** The first audit left them out (`kind === 'singer'` was excluded). They had no drop row at all; hits two and three changed nothing but a "La!"; the fourth drenched them, and for the next 6.5 s (`DRENCH_POSE_MS`) every further hit returned at once in `SingerHit`: no pay, no word, no change, while the creature stayed on the stage. Observed: 8 hits on `singer_funfair`, 4 doing something, 4 doing nothing.
2. **The set pieces (`sp_<place>_star` and `_costar`, 220 to 325 px, 2 to 4 hits) and the pinata never looked wet.** `SoakFx.wet` gave up when the creature already had an `onPlace` look, and `SetPieceStage` gives every set piece one (its loom or spin), so the bluer tint and sag that tell "this is getting soaked" never showed on exactly the mid-size creatures.
3. **The drop row faded after 2.4 s and only one creature at a time had one.** Splashing a second creature hid the first one's row; a sling shot every second or two on a moving creature often found its row gone. A shield showed only a clang, no picture of a shield.
4. **"+N" words that did not match the bank.** The swoopers' strike word (`RailSet._strike`) and `SOLO!` (`swoopSendOff`) showed the gold before the pay share, so sideways (where the counter gets 0.4 of it) the word was 2.5 times what was added; the hidden critter's `FOUND!` showed the constant, not what was paid. A small payment sideways could also round to nothing (`round(1 x 0.4) = 0`).
5. **The coins never reached the bar.** A flying coin homed with a per-frame drag (`v *= 0.9`, frame-rate dependent) and a 1.6 s life; on a far bar it ran out of life on the way and vanished, so `onCoinArrive` (the bar's bump) almost never fired.
6. **The bar looked empty for the first few hundred coins.** The gold fill's picture starts 4 px inside its frame with a rounded cap; a share under about 5% was cropped inside that margin.
7. **Each hit's gold is tiny against a launcher's price.** A soak splash paid 1 to 5, a kill 15 to 90, against a first price of 1,000 sideways (2,400 upright) and later prices of 5,000 to 27,000. That is the pacing (a launcher is meant to take minutes), so a single hit moves the bar by under 1%, about a pixel.

## The second audit table

Hits to exit observed in the browser with clean splashes and the starter (lap 1); "cue" is whether every hit changed something on screen before the fix. Every creature not listed takes one hit and was not changed.

| Creature id                                                                                                                             | Kind               | Size px    | Hits to exit observed                                          | Visible cue on every hit (before)                     | Fixed                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ---------- | -------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `singer_garden`, `singer_kitchen`, `singer_jungle`, `singer_funfair`, `singer_disco`, `singer_beach`, `singer_castle`, `singer_haunted` | singer             | 200        | 4 to drench, then on stage 6.5 s more; hits 5 to 8 did nothing | no (no row; hits 2, 3 and every hit after the drench) | yes: a row of 4 drops from the first hit, gold at the drench; a hit on a drenched singer pays the hit's coins and shows them                              |
| `sp_<place>_star` (25)                                                                                                                  | plain (set piece)  | 260 to 325 | 2 to 4                                                         | partly (row 2.4 s only, never wet)                    | yes: wet look laid over the set piece's own, a row kept until it leaves                                                                                   |
| `sp_<place>_costar` (25)                                                                                                                | plain (set piece)  | 221 to 260 | 2 to 3                                                         | partly (as above)                                     | yes (as above)                                                                                                                                            |
| `bm_pinata`                                                                                                                             | treat (big moment) | 250        | 4 (not observed: a debug spawn swings it off the top)          | partly (never wet)                                    | yes (as above)                                                                                                                                            |
| `gnome`, `treasure_chest`, `sponge_knight`, `sp_castle_star`                                                                            | shielded           | 140 to 286 | 4, 4, 3 to 4, 4 (2 shield + body)                              | partly (a clang and a ring, no shield to see)         | yes: shield drops in the row (silver, cracking), a silver shell round the creature from the first clang, which flashes at each and shatters with the last |
| `umbrella`, `dust_sheet`, `grump`                                                                                                       | blocker            | 170 to 190 | 3, 4, 4 (not spawned alone: they need a free instrument)       | partly (row 2.4 s)                                    | yes: row kept                                                                                                                                             |
| `piggy_zeppelin`                                                                                                                        | giant              | 330        | 4                                                              | yes                                                   | row kept                                                                                                                                                  |
| `bloomers`, `bigone_<place>` (25)                                                                                                       | giant              | 400        | 4 (2 with a bullseye's double damage)                          | yes                                                   | row kept                                                                                                                                                  |
| swoopers (25 bandleaders, `rails/`)                                                                                                     | swooper            |            | 2 to 4                                                         | yes (row and stepped ring)                            | row kept; the "+N" now equals the gold added                                                                                                              |

Not creatures, unchanged: the boss (its own bar), the cold open's villain (a flinch, now with the hit's coins and word as before), the Great Gong (one strike), heart balloons (one splash), fuses and props. **Ghosts** (`trophy`, `crown`, `tea_cosy_ghost`, behaviour `ghost`) are not solid while faded, so a bomb passes through them then: not a hit, and the lock-on does not aim at them while faded; left as it is.

## What was built (hits)

- **`impact/HealthRows.ts`** (rules in `healthRowRules.ts`): up to 8 rows at once, one per creature, each from the creature's first splash until it leaves (gold for 380 ms at the send-off), drawn 1.3 times the baked drop. A splash a shield takes shows as a silver shield drop that cracks (dims) when taken, and the creature wears a silver shell (baked once in code, no new picture) while any shield is left: it flashes white at each clang and swells and fades as the last breaks, with silver shards. `SoakFx.pips(t, taken, total, shield)` feeds it; the swooper's row uses the same.
- **The wet look composes:** `SoakFx.wet` lays itself over an existing `onPlace`, and `SetPieceStage` keeps one it finds.
- **Singers:** `SingerHit` fills their row every hit and pays at least the hit's coins on a drenched one (`floatPaid`).
- **Every multi-hit creature has one drop per splash, at most 4** (`tests/unit/healthCue.test.ts` runs every creature id of the main table, set pieces, big moments and every world's own, singers included, at five lap scales and both launcher cuts: one drop a splash, the row's look changes on every splash from the first to the send-off, shields shown as shields).

## Every hit pays (`src/scenes/carnival/hitpay/`)

- **The hit's own coins:** every splash that lands on a creature, a boss (weak point or body, and the muted hits while it cannot be hurt), a missile shot down, a shield, a drenched singer, pays at least `hitPay(chain)` = 3, plus 1 every 4 chain links up to 6 more (`HIT_PAY`), before scaling. A soak splash pays the larger of that and its share of the creature's gold; a kill pays its exit gold plus the hit's coins, as one "+N".
- **What the counter gains is what is shown:** `scaledPay` multiplies by the run's pay multiple, the orientation's share and the launcher's coin multiple and never rounds a payment to nothing; every "+N" (kills, soaks, singers, bosses, missiles, swooper strikes, SOLO!, FOUND!) is drawn from the value `pay()` returned (`floatPaid`, `payWord`). Up to 99,999 the word is the exact number; above, it is compact like the purse ("+125K", "+3.4M"), and the cut-down mode keeps compact words (`keepWord`); the glyphs `,.KMB` are warmed with the digits.
- **A coin flies from every paying hit and lands:** coins home in a fixed 0.42 s once they start (`homePoint` in `coins/coinRules.ts`), whatever the frame rate or distance, so each one reaches the bar (or the purse when the purse takes `coinHome`).
- **The bar ticks as the coins land** (`shop/BarTicker.ts`): each gain waits in the air until its first coin reaches the bar (at most 1.1 s), then the bar takes it with a bump and a bright slice at the gold's edge (`NextLauncherBar.tick`); what the bar shows is always the bank less the gains still in the air, so it never shows gold not in the bank. Any gold at all shows at least 5% of the bar (`fillCrop`, `BAR.minFill`).
- Helpers for the purse and price tag (econ4's): `magnitude` and `crossedMagnitude` in `hitPayRules.ts`, for the punch when a number reaches thousands, millions or billions.

## Big numbers at the same pace (`shop/launcherEconomy.ts`, `.data.ts`)

Every launcher multiplies the gold it earns (`coinMultiplier`, log-linear between `COIN_MULT_KNOTS`: x1 at the starter, x1.3 at rung 3, x3 at 13, x8 at 24, x28 at 44, x55 at 59, x1,000 at 79, x37,000 at 88, x55,000 for the Macaron Blaster). `CarnivalHits.pay` multiplies every payment by the multiple of the launcher in hand (`state.coinMul`, set by `LauncherShop._feel`), and padlock and villain bursts by the same (`padlockGold`, `villainGold` take `mul`). A launcher's price is the curve's price times the multiple of the launcher below it (`price(n) = R x T(n) x opener(n) x M(n - 1)`), so income and price rise together and the seconds to each launcher are what they were. The model's income now includes the hit's own coins (`hitsPerS` 0.35 / 0.6 / 1.4 for child, casual, competent, at `HIT_PAY_MODEL` 1.6 counter gold a hit sideways), which raised the casual income from 60 to 62 a second and every price by 3%.

**Pacing (simulated journey, `tests/unit/launcherEconomy.test.ts`):** the first eight purchases happen at exactly the same seconds as before the change for all three players (child 34, 87, 144, 315, 444, 585, 735, 894 s; casual 27, 60, 90, 165, 235, 315, 405, 495 s; competent 15, 45, 75, 115, 145, 175, 215, 245 s). Launchers owned at 2 / 5 / 15 / 30 / 60 minutes: child 3 / 4 / 9 / 13 / 21 (spec 3 / 4 / 8 / 12 / 20), casual 4 / 6 / 12 / 19 / 30 (spec 4 / 6 / 12 / 19 / 30), competent 5 / 10 / 20 / 31 / 46 (spec 4 / 9 / 20 / 31 / 46). A casual player owns all 90 at 6.0 hours (the test now simulates 8 hours, since the last buy falls a few minutes past 6), a competent one at 2.7. A new test runs the journey with no multiple (prices and pay flat) and with it, and holds every one of the first 60 purchases within two natural stops (30 s) or 6%.

**Older saves** (`shop/bankMigration.ts`, field `carnivalEconomy` in the save): gold saved before this change is multiplied once by the coin multiple of the launcher the player was saving with (the one below the next to buy), so the next launcher's bar is exactly as full as it was; the save is marked `carnivalEconomy: 2` and never scaled again; no launcher owned is touched. `bankGold` writes the mark with the gold.

Upright prices and bursts stay 2.4 times the sideways ones (`PORTRAIT_PRICE`). "A hit pays" below is the hit's own coins with no chain; a kill adds the creature's exit gold (about 4 to 100 times that).

|   # | Launcher                                        | Rarity             | Price sideways | Price upright | Coin multiple | A hit pays (sideways / upright) |
| --: | ----------------------------------------------- | ------------------ | -------------: | ------------: | ------------: | ------------------------------: |
|   0 | Shark Soaker (`shark_soaker`)                   | common             |              0 |             0 |         x1.00 |                           1 / 3 |
|   1 | Bubble Blitz (`bubble_blitz`)                   | common             |          1,100 |         2,600 |         x1.09 |                           1 / 3 |
|   2 | The Squirter (`squirter`)                       | common             |          1,800 |         4,300 |         x1.19 |                           1 / 4 |
|   3 | Slime Slinger (`slime_slinger`)                 | common             |          2,900 |         7,000 |         x1.30 |                           2 / 4 |
|   4 | Rocking Chair Flinger (`rocking_chair_flinger`) | rare (opener)      |          7,200 |        17,000 |         x1.41 |                           2 / 4 |
|   5 | Splash Jr (`splashjr`)                          | rare               |          6,100 |        15,000 |         x1.54 |                           2 / 5 |
|   6 | Paper Plane Launcher (`paper_plane_launcher`)   | rare               |          7,600 |        18,000 |         x1.67 |                           2 / 5 |
|   7 | Hydro Blaster (`hydro_blaster`)                 | rare               |          9,300 |        22,000 |         x1.82 |                           2 / 5 |
|   8 | Snowball Slinger (`snowball_slinger`)           | rare               |         10,000 |        24,000 |         x1.97 |                           2 / 6 |
|   9 | Popcorn Popper (`popcorn_popper`)               | rare               |         12,000 |        29,000 |         x2.15 |                           3 / 6 |
|  10 | Bowling Ball Blaster (`bowling_ball_blaster`)   | rare               |         13,000 |        31,000 |         x2.33 |                           3 / 7 |
|  11 | Whistle Blaster (`whistle_blaster`)             | rare               |         15,000 |        36,000 |         x2.54 |                           3 / 8 |
|  12 | Cocoa Cannon (`coffee_cannon`)                  | rare               |         17,000 |        41,000 |         x2.76 |                           3 / 8 |
|  13 | Spin Cycle Soaker (`spin_cycle_soaker`)         | epic (opener)      |         28,000 |        67,000 |         x3.00 |                           4 / 9 |
|  14 | Teddy Blaster (`teddy_blaster`)                 | epic               |         21,000 |        50,000 |         x3.28 |                          4 / 10 |
|  15 | Stapler Squirter (`stapler_squirter`)           | epic               |         24,000 |        58,000 |         x3.59 |                          4 / 11 |
|  16 | Tea Kettle Torrent (`tea_kettle_torrent`)       | epic               |         27,000 |        65,000 |         x3.92 |                          5 / 12 |
|  17 | Soaker 3000 (`soaker3000`)                      | epic               |         31,000 |        74,000 |         x4.29 |                          5 / 13 |
|  18 | Wind-Up Zapper (`windup_zapper`)                | epic               |         35,000 |        84,000 |         x4.69 |                          6 / 14 |
|  19 | Cricket Bat Blaster (`cricket_bat_blaster`)     | epic               |         39,000 |        94,000 |         x5.12 |                          6 / 15 |
|  20 | Goal Getter (`goal_getter`)                     | epic               |         45,000 |       110,000 |         x5.60 |                          7 / 17 |
|  21 | Strike Popper (`strike_popper`)                 | epic               |         50,000 |       120,000 |         x6.12 |                          7 / 18 |
|  22 | MEGA CANNON (`mega_cannon`)                     | epic               |         57,000 |       140,000 |         x6.69 |                          8 / 20 |
|  23 | Castle Crasher (`castle_crasher`)               | epic               |         65,000 |       160,000 |         x7.32 |                          9 / 22 |
|  24 | Tricera-Tank (`triceratops_tank`)               | legendary (opener) |        110,000 |       260,000 |         x8.00 |                         10 / 24 |
|  25 | Banana Blaster (`banana_blaster`)               | legendary          |         83,000 |       200,000 |         x8.52 |                         10 / 26 |
|  26 | Snake Blaster (`snake_blaster`)                 | legendary          |         91,000 |       220,000 |         x9.07 |                         11 / 27 |
|  27 | Chicken Egg Blaster (`chicken_egg_blaster`)     | legendary          |        100,000 |       240,000 |         x9.65 |                         12 / 29 |
|  28 | Penguin Popper (`penguin_popper`)               | legendary          |        110,000 |       260,000 |        x10.28 |                         12 / 31 |
|  29 | Cactus Cannon (`cactus_cannon`)                 | legendary          |        120,000 |       290,000 |        x10.94 |                         13 / 33 |
|  30 | Peacock Blaster (`peacock_blaster`)             | legendary          |        130,000 |       310,000 |        x11.65 |                         14 / 35 |
|  31 | Coconut Cannon (`coconut_cannon`)               | legendary          |        150,000 |       360,000 |        x12.40 |                         15 / 37 |
|  32 | Seal Splasher (`seal_splasher`)                 | legendary          |        160,000 |       380,000 |        x13.20 |                         16 / 40 |
|  33 | Vine Whipper (`vine_whipper`)                   | legendary          |        180,000 |       430,000 |        x14.06 |                         17 / 42 |
|  34 | Pineapple Blaster (`pineapple_blaster`)         | legendary          |        200,000 |       480,000 |        x14.97 |                         18 / 45 |
|  35 | Jellyfish Jet (`jellyfish_jet`)                 | legendary          |        220,000 |       530,000 |        x15.93 |                         19 / 48 |
|  36 | Scarab Spinner (`scarab_spinner`)               | legendary          |        240,000 |       580,000 |        x16.96 |                         20 / 51 |
|  37 | Giraffe Flinger (`giraffe_flinger`)             | legendary          |        260,000 |       620,000 |        x18.06 |                         22 / 54 |
|  38 | Ogre's Big Spoon (`ogre_spoon`)                 | mythic (opener)    |        440,000 |     1,100,000 |        x19.23 |                         23 / 58 |
|  39 | Knight's Lance (`knights_lance`)                | mythic             |        320,000 |       770,000 |        x20.47 |                         25 / 61 |
|  40 | Tiki Torrent (`tiki_torrent`)                   | mythic             |        350,000 |       840,000 |        x21.79 |                         26 / 65 |
|  41 | Lasso Looper (`lasso_looper`)                   | mythic             |        390,000 |       940,000 |        x23.20 |                         28 / 70 |
|  42 | Ghost Gusher (`ghost_gusher`)                   | mythic             |        430,000 |     1,000,000 |        x24.70 |                         30 / 74 |
|  43 | Pumpkin Pumper (`pumpkin_pumper`)               | mythic             |        460,000 |     1,100,000 |        x26.30 |                         32 / 79 |
|  44 | Anchor Launcher (`anchor_launcher`)             | mythic             |        490,000 |     1,200,000 |        x28.00 |                         34 / 84 |
|  45 | Crown Jewel (`crown_jewel`)                     | mythic             |        520,000 |     1,200,000 |        x29.29 |                         35 / 88 |
|  46 | Steam Train Soaker (`steam_train_soaker`)       | mythic             |        540,000 |     1,300,000 |        x30.64 |                         37 / 92 |
|  47 | Hot Rod Hose (`hot_rod_hose`)                   | mythic             |        570,000 |     1,400,000 |        x32.05 |                         38 / 96 |
|  48 | Traffic Light Blaster (`traffic_light_blaster`) | mythic             |        590,000 |     1,400,000 |        x33.52 |                        40 / 101 |
|  49 | Stretch Blue Blaster (`stretch_blue_blaster`)   | mythic             |        620,000 |     1,500,000 |        x35.07 |                        42 / 105 |
|  50 | Castle Cannon (`castle_cannon`)                 | mythic             |        650,000 |     1,600,000 |        x36.68 |                        44 / 110 |
|  51 | Kraken Cannon (`kraken_cannon`)                 | fabled (opener)    |      1,000,000 |     2,400,000 |        x38.37 |                        46 / 115 |
|  52 | Submarine Soaker (`submarine_soaker`)           | fabled             |        710,000 |     1,700,000 |        x40.14 |                        48 / 120 |
|  53 | Surf Soaker (`surf_soaker`)                     | fabled             |        740,000 |     1,800,000 |        x41.98 |                        50 / 126 |
|  54 | Jet-Ski Jetter (`jetski_jetter`)                | fabled             |        780,000 |     1,900,000 |        x43.92 |                        53 / 132 |
|  55 | Speedboat Spray (`speedboat_spray`)             | fabled             |        810,000 |     1,900,000 |        x45.94 |                        55 / 138 |
|  56 | Neptune's Trident (`neptunes_trident`)          | fabled             |        850,000 |     2,000,000 |        x48.05 |                        58 / 144 |
|  57 | Whale Wallop (`whale_wallop`)                   | fabled             |        890,000 |     2,100,000 |        x50.27 |                        60 / 151 |
|  58 | Mammoth Mangonel (`mammoth_mangonel`)           | fabled             |        930,000 |     2,200,000 |        x52.58 |                        63 / 158 |
|  59 | Dragon Drencher (`dragon_drencher`)             | fabled             |        970,000 |     2,300,000 |        x55.00 |                        66 / 165 |
|  60 | Unicorn Sparkler (`unicorn_sparkler`)           | fabled             |      1,000,000 |     2,400,000 |        x63.58 |                        76 / 191 |
|  61 | Star Pony (`star_pony`)                         | fabled             |      1,200,000 |     2,900,000 |        x73.51 |                        88 / 221 |
|  62 | Phoenix Fury (`phoenix_fury`)                   | fabled             |      1,400,000 |     3,400,000 |        x84.98 |                       102 / 255 |
|  63 | Crystal Blaster (`crystal_blaster`)             | fabled             |      1,600,000 |     3,800,000 |        x98.24 |                       118 / 295 |
|  64 | Robo-Rex (`robo_rex`)                           | fabled             |      1,800,000 |     4,300,000 |          x114 |                       136 / 341 |
|  65 | Thunder Soaker (`thunder_soaker`)               | cosmic (opener)    |      3,200,000 |     7,700,000 |          x131 |                       158 / 394 |
|  66 | Blizzard Blaster (`blizzard_blaster`)           | cosmic             |      2,400,000 |     5,800,000 |          x152 |                       182 / 455 |
|  67 | Turbo Tornado (`turbo_tornado`)                 | cosmic             |      2,800,000 |     6,700,000 |          x175 |                       211 / 526 |
|  68 | Inferno (`inferno`)                             | cosmic             |      3,300,000 |     7,900,000 |          x203 |                       243 / 609 |
|  69 | Rainbow Rocket (`rainbow_rocket`)               | cosmic             |      3,800,000 |     9,100,000 |          x235 |                       281 / 704 |
|  70 | Iceberg Cannon (`iceberg_cannon`)               | cosmic             |      4,300,000 |    10,000,000 |          x271 |                       325 / 813 |
|  71 | Sandstorm Blower (`sandstorm_blower`)           | cosmic             |      5,000,000 |    12,000,000 |          x313 |                       376 / 940 |
|  72 | Oasis Soaker (`oasis_soaker`)                   | cosmic             |      5,800,000 |    14,000,000 |          x362 |                     435 / 1,087 |
|  73 | Aurora Blaster (`aurora_blaster`)               | cosmic             |      6,700,000 |    16,000,000 |          x419 |                     503 / 1,257 |
|  74 | Volcano Blaster (`volcano_blaster`)             | cosmic             |      7,800,000 |    19,000,000 |          x484 |                     581 / 1,453 |
|  75 | Meteor Blaster (`meteor_blaster`)               | cosmic             |      9,000,000 |    22,000,000 |          x560 |                     672 / 1,680 |
|  76 | Rocket Ship Soaker (`rocket_ship_soaker`)       | cosmic             |     10,000,000 |    24,000,000 |          x647 |                     777 / 1,942 |
|  77 | Saucer Spinner (`saucer_spinner`)               | cosmic             |     12,000,000 |    29,000,000 |          x748 |                     898 / 2,245 |
|  78 | Hover Suck Blaster (`hover_suck_blaster`)       | cosmic             |     14,000,000 |    34,000,000 |          x865 |                   1,038 / 2,595 |
|  79 | Galaxy Blaster (`galaxy_blaster`)               | cosmic             |     16,000,000 |    38,000,000 |        x1,000 |                   1,200 / 3,000 |
|  80 | Ferris Flinger (`ferris_flinger`)               | titan (opener)     |     28,000,000 |    67,000,000 |        x1,494 |                   1,792 / 4,481 |
|  81 | Alphorn Avalanche (`alphorn_avalanche`)         | titan              |     28,000,000 |    67,000,000 |        x2,231 |                   2,677 / 6,693 |
|  82 | Honey Hive Hurler (`honey_hive_hurler`)         | titan              |     41,000,000 |    98,000,000 |        x3,332 |                   3,999 / 9,997 |
|  83 | Jumbo Squirt (`jumbo_squirt`)                   | titan              |     62,000,000 |   150,000,000 |        x4,977 |                  5,973 / 14,931 |
|  84 | Summit Storm (`summit_storm`)                   | titan              |     92,000,000 |   220,000,000 |        x7,434 |                  8,921 / 22,302 |
|  85 | Tower of Showers (`tower_of_showers`)           | titan              |    140,000,000 |   340,000,000 |       x11,104 |                 13,324 / 33,311 |
|  86 | Black Hole Blaster (`black_hole_blaster`)       | titan              |    210,000,000 |   500,000,000 |       x16,585 |                 19,902 / 49,755 |
|  87 | SUPERNOVA (`supernova`)                         | titan              |    310,000,000 |   740,000,000 |       x24,772 |                 29,726 / 74,315 |
|  88 | OMEGA SOAKER (`omega_soaker`)                   | titan              |    460,000,000 | 1,100,000,000 |       x37,000 |                44,400 / 111,000 |
|  89 | Macaron Blaster (`macaron_blaster`)             | ultimate (opener)  |  1,000,000,000 | 2,400,000,000 |       x55,000 |                66,000 / 165,000 |

## Seen in the browser (sound off)

- `reports/hits3-touch-midcreature.jpg` (414x896): the Garden's set-piece star (a gnome on a swing, 3 hits): its row fills one drop a hit and turns gold at the third, it gets bluer and sags, "+22", "+22", "+82" equal to the bank's gains, a coin flies from each hit and lands at the bar with a flash, then it whirls off.
- `reports/hits3-touch-bar.jpg` (414x896, the bar enlarged): the bar after each of 6 creatures (9 hits): 0 to 6.8%, the gold visible from the first coin, the edge flashing as each coin lands, each step equal to the gain over the price (22 / 2,600 = 0.85%).
- `reports/hits3-desktop-midcreature.jpg` (1280x720): the Piggy Zeppelin (4 hits, wetter each time, row 1 to 4 then gold) and the gnome (2 shield clangs with the silver shell and cracking shield drops, then 2 more); the bar from 0 to 13.7%.
- `reports/hits3-touch-singer.jpg` (414x896): a singer with its row filling 1 to 4, gold at the drench, and 4 more hits on it while it sings, each paying 3 to 4.
- `reports/hits3-desktop-bignumbers.jpg` (1280x720): the gnome and a cupcake with a coin multiple of 20,000 set by hand: "+32,000", "+358K", "+136K" in the glyph words, each equal to the bank's gain.

## Not verified

No real phone or finger (touch was emulated), no sound, no human player; the bar still moves under 1% a hit against a launcher's price, by design of the pacing (the tick and the econ4 purse number are what make every hit felt); the purse's magnitude punch is econ4's to build with the helpers; the singer's row stays at the screen's edge while it bounces off; the balance bot was not re-run.

## The drops are lives and they empty (2026-12-24)

The owner, with a photo of a Toy Shop crab and bat each wearing a row of four drops: "as you hit them, they don't seem to deplete." Two causes, both fixed (branch `drops1`):

- **The row filled instead of emptying.** A row started as four empty outlines and each splash *filled* a drop, so four drops over a creature read as four lives that never went down. Now the drops start full and empty from the right (`impact/dropRules.ts`, `dropLevel`): a partial splash drains a drop from its top (the drop's picture is cropped, so a quick lob visibly nibbles), a drop that runs dry pops, drips a droplet and shakes the row, and the last drop empties exactly as the creature dies (the outlines flash gold at the send-off). A shield's drops are the rightmost (taken first). Hits left, drops drawn and damage come from one pair of numbers (splashes taken, splashes in all), computed from the creature's hit points and shield.
- **A quick lob doubled the cap.** A lob (every desktop click, the first taps, a short pull) counted half a splash on anything that takes more than one, so a 4-splash creature or swooper took **8** clicks, each nibbling half a drop of a row that was filling, which looked like nothing. A lob still counts less than a pulled throw, but never so little that lobs alone need more than **6** splashes (`LOB_SPLASH_MAX`, `lobShare`; a 4-splash creature now takes 2/3 a lob). Damage that leaves a crumb under 1e-6 finishes the creature (`afterHit`, `addSplash`).
- `tests/unit/dropRules.test.ts` walks every creature kind in the data, every lap scale, both launcher cuts, lob / light pull / full pull and graze / clean / bullseye: each finishes within 4 splashes (pulled) or 6 (lobs), every splash empties the row a visible step, and the row is empty exactly at death; the same for every swooper at all 25 places.
