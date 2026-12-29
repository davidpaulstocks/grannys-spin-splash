# Heart loss that explains itself (2026-12-29, branch `heartloss`)

Owner: "I've lost a couple of lives... I didn't really know why. It wasn't obvious that I'd been attacked." Then: he waited in the Garden boss fight and was never hit; every loss must be dramatic and understood in the moment.

## Root cause (Garden boss never hit a player who waits)
1. `WORLD_TIERS[0].aimed` was `[0, 1, 1]`: no bomb is aimed at Granny in the boss's FIRST phase, and the phase comes from his health. A player who never attacks never leaves phase one.
2. `BIG_TIERS[0].max` was 0: the lunge was disabled in world 1.
3. So the only thing that could ever hit an idle player in the Garden boss fight did not exist. (Pre-boss shooters can hit; the boss could not.)
Fix (data): aimed `[1, 1, 1]`, spaced at least 5.5 s apart in world 1 (`AIM_EVERY_MS`, `aimSpaced`), one lunge a fight from 9 s (`BIG_TIERS[0]`). Idle headless run, Garden boss: first wind-up at 4.6 s, heart lost at 8 to 9 s, desktop and phone. Fairness unchanged: grace 3.5 s, the slow first aimed throw, 1.5 s mercy, three hearts.

## Audit: every way a heart can be lost
There is ONE loss: `GrannyHealth.hit()` in `Jeopardy.hurt()`, reached only by `Jeopardy.missileLanded` (a test enforces it). Sources:

| Source | Telegraph | Strike | Impact | Heart pop | Why it may have gone unnoticed (before) |
|---|---|---|---|---|---|
| Boss bomb (`BossAttacks`, `CarnivalBoss`) | rear back, ring on ground, sting | glove on sleeve looms | POW, flash, shake | yes | Garden: never aimed in phase one (see above); ring at the bottom edge while eyes are on the top |
| Boss lunge (`BigAttacks`) | shadow and arrow 1.05 to 1.4 s | boss dives | same | yes | disabled in world 1 |
| Boss fast shot | red lane 0.6 to 0.75 s | streak 1700 px/s | same | yes | wind-up under 0.8 s (now 0.8 s minimum) |
| Wave shooter bomb (`ShooterVolley`) | creature's mark, 0.8 s+ | creature's picture flew, no loom, no ring | BONK, lighter (0.6) | yes | no loom or ring (pool not registered), light BONK, nothing said what hit her |
| Dive (`DiveVolley`, hold arm) | mark, warning | loomed | BONK light | yes | light, no picture of the cause |
| Rush bomb from the cage (`RushDirector`) | arrow, `warnS` 0.6 s+ | no loom, no ring | BONK light | yes | as the shooter |
| Heart-less hits: taster custard (`_spared`), `BossMercy` | n/a | n/a | custard, no heart | none | only when no heart goes |

## What changed (`src/scenes/carnival/hitlayer/`, switch `?heartloss=0`, `HEARTLOSS_ON`)
- One shared layer in the loss moment (`HitLayer`): a red vignette over the whole picture, and a picture of WHAT hit her (the creature or object; the villain's face for the boss; a "!" danger badge when nothing is nameable) in a red ring, rising from her hands with "-1"; a "-1" also rises from the HUD heart that cracks (`MinusOne`). Scale small / medium / boss (`hitLayer.data.ts`); smaller on `LOW_POWER`. Existing: hit-stop, shake, red-orange flash, POW or BONK, heart pop, knock, thump, boing, vibrate.
- Every source names itself: `missileLanded(x, aimed, info)` with `infoFor('shooter' | 'dive' | 'rush', pool, x)` (the boss is inferred). Shooters and rush bombs now loom and warn like the boss's (`threatRegistry.ts`); a red ring and puff at the hand of every throw (`throwTell`); a near miss reads differently ("Whoosh!", pale ring, no red).
- Non-boss blows are 0.85 of the boss's (was 0.6). Lead time: lunge or fast shot at least 0.8 s (`leadMs`); nothing got shorter.
- Tests: `tests/unit/heartLoss.test.ts` (lead floors, scale, source routing, pool registry, Garden cadence, and a source scan that fails if anything but `Jeopardy.hurt` takes a heart or a non-boss landing omits its source). Four older tests that pinned "nothing aimed in the Garden's first phase / no lunge in world 1" were updated.

## Evidence and honesty
`reports/heartloss-sheet-boss-idle-desk.jpg`, `reports/heartloss-sheet-boss-idle-phone.jpg` (idle run: glove loom, impact, vignette, POW, heart pop and -1, boss face). Driver `tools/r3d/heartloss-shot.mjs`. Before: 30 s idle, no heart lost (main code, same driver). NOT reproduced naturally: shooter, dive and rush hits (60 s idle on a wave gave none; `__shooters` is not exposed in that arm), so those are unit-tested and typed but unseen on screen. Not verified: touch, a real phone, any sound or haptic, LOW_POWER, the balance by a person (idle Garden boss now costs about 1 heart per 6 to 8 s; the bot was not re-run).
