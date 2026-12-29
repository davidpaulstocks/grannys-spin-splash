# Garden aim, reach, one arc, slow-mo, hits and cover (2026-12-29, branch `freeaim`)

Owner's reports: the lock fights free aim; "stuck in the bottom 2/3 of the garden, hard to aim higher/further"; a pull only reaches
halfway up the lawn; a bomb climbs and dips again by itself; slow-mo on a bomb that then misses; "I hit it dead on and nothing
happens"; a creature behind a tree is not hit and nothing says why. Then: "I'm using the current firing mechanism, and it's quite
good... give me a couple of options to test."

## Aim options (test builds: `?aimopt=a|b|c`; default is a)

| Option | Mouse | Finger | Stick | What it is |
|---|---|---|---|---|
| a (default) | today's magnet (60 px past the body, jumps to the centre), landing snap 28+22 px, line assist | line assist about 300 px reach, pull 0.9 | tap assist about 300 px | exactly main before this branch |
| b | cursor drawn toward a creature by at most 0.6 x 0.75, only within 8 px of its body, fading to nothing by 32 px, never holds | line pull 0.7 x 0.5 inside 22 px, fading by 80 px | 0.6 x 0.75 inside 16 px | gentle help; landing always follows the hand |
| c | none | none | none | pure free aim: the highlight only (a landing on a body still counts as on it) |

All numbers: `src/scenes/carnival/freeaim/freeaim.data.ts` (`OPTION_B_STRENGTH`; `FREEAIM_ON` / `?freeaim=0` forces a).

## Bug fixes that apply to every option (`FIXES_ON`, `?fixes=0` to compare)
- Reach: a full pull in a direction can reach as high as the highest creature (`skyCeiling`, no steering); a finger's full pull is
  at 92% of the room under the press and linear (the old 1.3 curve compounded with the depth curve's 1.3).
- One arc a throw: `arcOnce` (the drawn lift goes up once and down once).
- Slow-mo only on a predicted hit, in its last 0.2 to 0.32 s, eased in and out (`slowmoRules.ts`); everything else flies at a flat pace
  (`SLOWMO_HIT_ONLY`).
- Hit circle 0.42 to 0.48 of the drawn size (`HIT_SHARE`; the drawn body reaches 0.5): a balance change, flagged.

## Cover (`COVER_FEEDBACK_ON`, `?cover=0`)
Intent in code: the Garden's peek system hides small creatures behind the bush, hedge or tree; while the leaves cover them they are
not solid and a bomb on the leaves only shakes them. Now: a harder shake, more drops, a knock and a "Hiding!" mark when a bomb lands
on leaves with someone behind, and the aim ring turns Soft Slate over such leaves.
Proposed clearer rule, not built: the second bomb on the same hiding leaves shakes the creature out into the open.
