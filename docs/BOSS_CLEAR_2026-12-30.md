# Bosses that read at a glance (2026-12-30)

The owner, on his iPhone, of a frame of the Kitchen's boss: "Looks cheap and unclear. Assume you're trying to
show a dazed enemy?", then "It's mainly the like pentagon shapes around that look very random."

## What was in the frame

| Seen | What it was |
|---|---|
| White pentagons round him | `carn_pip_shield`, the 12 px shield from the small health rows, blown up to 84 px. `bosspace/BossStand.ts` circles a villain with up to eight "henchmen" when a strong player reaches a health gate early (worlds 1 to 3); each throw that lands knocks one off. The Garden has crows for this. The Kitchen and the Workshop had none, so they got the health pip. Not a missile warning. |
| Faint pans everywhere | The Chef's harmless decoys, up to 10 in the air at once (16 in the Toy Shop and the Funfair) with 0 to 1 real ones |
| Swirly eyes, grey-blue skin | His hurt picture (from a quarter of his health) under a heavy wet tint |
| Flat gold stars on his face, sweat | `BossFinishLook` (from 40% of his health) |
| Yellow stripe across the hearts | The old boss bar's flash, wider than the glass plate |
| Yellow triangle, red disc, dots | The landing warning (`ammo/AmmoWarnings.ts`), for real missiles only |

## What it is now

- **A stand is one bubble** (`bossread2/StandBubble.ts`): it forms round him, wobbles, splashes and thins with
  each throw that lands and bursts on the last. The rules are untouched. His weak-point ring is put away while
  he is inside it. The Garden keeps its crows.
- **Dazed** (`bossread2/DazedLook.ts`): at or under 40% of his health, when he is not winding up and not in his
  bubble, four bevelled gold stars run round one tilted orbit over his head (in front of him and behind), he
  sways slowly and sinks, and his dizzy face shows. A light wet tint. No sweat, no yellow stripe.
- **Now is your chance**: rings close in on his weak point while a shot counts: dazed, or his guard just down.
- **One mark a landing** (`ammo/LandingMarks.ts`): a flat glass ring on the floor in front of the launcher that
  fills as the missile nears. Two at most, never two on one spot, no sign and no dots. It lies on the missile's
  way in, not at Granny's hands, because the launcher hides that spot.
- **Harmless missiles**: three in the air at most, smaller, no trail. Real ones keep their size, glow and trail,
  and are never held back. Fewer harmless ones also means fewer to pop for a few coins.
- **3D villains**: Chef Chop-Chop and Rivet Rex have a dazed clip with stars of their own, so they get the rings
  and the bubble but not a second set of stars or the sway (`wearsOwnDaze` in `r3d/rigged/boss/bossSeam.ts`). The
  Garden's, Toy Shop's and Funfair's 3D villains have no stars of their own and wear these.

`BOSSCLEAR_ON` in `bossread2/bossClear.data.ts`, or `?bossclear=0` where test links work, puts it all back.
All pictures are painted once in code; no download, no new funnel name. Numbers are in `bossClear.data.ts`.

## Seen and not seen

Seen in headless Chrome at 390 x 844, hand-stepped, sound off, no page errors: Garden, Kitchen, Workshop, Toy
Shop and Funfair before and after, and Bowling Alley, Pirate Ship and Car after. Sheets:
`reports/bossclear-stand-390.jpg`, `-dazed-390.jpg`, `-landing-390.jpg` (the "before" Kitchen and Workshop are the
painted villains, from before the 3D ones were merged). In the dazed and landing sets his stand was switched off and
in some of them half his throws were aimed at Granny on purpose, to see those moments.
Not seen: a real phone, a person playing, the other seventeen places, the frame rate, any sound (none was added).

Left alone: the blue guard shield with a gold star (worlds 3 on), which is a rule the player shoots round, and
the white streaks and small crows of a hit (`hitfeel/`).

Tools: `node tools/bossclear/shots.mjs <place> <tag> [--dazed] [--aim] [--hit] [--list]`, `tools/bossclear/sheet.py`.
