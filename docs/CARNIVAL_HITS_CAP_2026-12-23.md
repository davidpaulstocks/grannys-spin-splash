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
