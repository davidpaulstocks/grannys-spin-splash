# Garden spectacle (2026-12-30, branch `spectacle`)

Owner (iPhone, 3D build): "I saw really teeny tiny characters... Where's the full-on spectacle that we used to have? ... much less going on... lots of characters zooming around at the same time, it felt fun. You need to re-energize it." Then, via the coordinator: reuse the old fun characters (balloons, cute things) beside the gang; "it's just fun, you're just blasting things".

Kill switch: `?spectacle=0` (test-link builds) or `SPECTACLE_ON` in `src/scenes/carnival/spectacle/spectacle.data.ts`. Garden only. All numbers are in that file; rules in `spectacleRules.ts`.

## Cause (measured before)

The calm Garden (`calm/calm.data.ts`, 2026-12-29) throws one or two at a time 1.4 to 1.9 s apart, keeps at most 5 (4 upright) on stage, and gang bodies are about 70 logical px (40 css px on a 414 phone).

## What changed

- **More at once**: waves throw 43 to 65 (upright) / 48 to 72 (sideways) in bunches of 3 (4 late) every 0.5 to 0.6 s; the wall is topped up below 6 (upright) / 7; at most 9 / 11 out; opening surge of 5 / 6 at each wave's first instant (the "crowd surge"); the stage may be 44% / 50% covered (was 30% / 42%); the between-waves flock is 4 balloons (was 1). Speeds 0.82 to 1.04 of normal (calm: 0.62 to 0.75). Wave clocks are unchanged, so wave length stays inside the pace tests.
- **Bigger**: a non-boss, non-singer creature is 1.32x (upright) / 1.15x (sideways), at least 104 / 92 logical px, never over 150 / 190 (a big one is left alone). Hit circles follow size, so it is never harder to hit (`targetSize.ts`, hook in `CarnivalTarget`).
- **More motion**: after the first dozen arrivals, one in six is a streaker at 1.9x speed (`TargetField._streak`); the extra bunch size and speed give crossing walkers and diving fliers together.
- **Old fun things back** (`spectacle/funFodder.ts`): 13 one-hit old characters (balloons, duck, balloon dog, cupcake, chicken, sock puppet, seagull, pigeon, flamingo, bananas, candyfloss, dust bunny, piggy bank) are 40% of the filler pool and replace 40% of the gang draws in themed waves (a gang flier is swapped for a flier). Loot, the boss, set pieces and the gang's own shooter/lead are untouched, so the villains stay the gang. The cast2 guard lets them stand (`mayStand`) and `artDefs` fetches only those pictures. They already have grounded classes and depth/shadow handling by id and move; they get the gang's warm glow (`CastGlow`) so scale and lighting match. **Not done:** the gang's per-body colour lift (`castLift.ts`) is not wired to anything in the game, so neither group is lifted.
- **Burst spectacle** (`spectacleChain.ts`, hook in `CarnivalHits._flair`): from the third link of a chain, confetti (5 growing to 22, half on slow phones), a gold ring from link 4, a droplet splash from link 5. The effects budget still caps everything.
- Tests: `tests/unit/spectacle.test.ts`; `gang`/`cast2` tests that assert gang-only pools now run with `forceSpectacle(false)`. Pace tests (`placePace`, `gardenBalance`) pass unchanged: first padlock inside 46 s for the slowest profile, keen total over 140 s.

## Measured (headless Chrome, 414x896 at 2x, mouse tapper every 0.35 s, one run each, `tools/spectacle/measure.mjs`)

|               | live median (max) before | after  | size css px before | after    |
| ------------- | ------------------------ | ------ | ------------------ | -------- |
| wave 1        | 4 (5)                    | 7 (9)  | 40                 | 52       |
| wave 2        | 4 (5)                    | 6 (9)  | 40 to 50           | 52 to 66 |
| golden parade | 7 (7)                    | 8 (12) | 53                 | 66       |
| boss          | 2 (3)                    | 2 (3)  | 50                 | 66       |

Moving at once: wave 1 median 2 to 5, fast (over 250 px/s) max 3 to 8. Frame sheets: `reports/spectacle-before-phone-sheet.jpg`, `spectacle-after-phone-sheet.jpg`, `spectacle-after-desk-sheet.jpg`. Cast audit (`reports/cast2-spectacle2-phone.json`): flamingo, seagull, piggy bank, cupcake and balloons stand with gang_crowling/mole/pip/slug, 0 errors.

## Perf (`tools/r3d/perf-run.mjs`, phone-mid 4x CPU, 25 s, on against `?spectacle=0`)

Medians 33.4 against 33.3 ms (both on the 30 Hz vsync step), p95 66.7 against 50 ms, frames over 33 ms 92% against 66%; desk 33.3 / 33.3 ms, over-33 63% against 98% (the machine was shared; the desk arms are noise). More bodies cost something on the phone profile that this harness cannot size; not measured on a real phone. Per-frame additions are a few reads; chain confetti and glow reuse capped pools (glow pool 6 on LOW_POWER; light mode halves chain bits and the wave counts are 0.7 + 0.2 of full).

## Unverified

Touch on a real phone; owner's eye; sound; a depth floor (the `depthchest` helper's branch is not merged: creatures may still come nearer than 50% up); fun things' scale next to gang bodies was judged from the sheets only; the boss phase is unchanged (2 live). Streakers and bigger sizes were not checked against jeopardy by a person, only by the pace tests.
