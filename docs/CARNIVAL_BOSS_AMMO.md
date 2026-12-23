# Carnival boss ammo (owner, 2026-12-22: "the boss's projectiles look the same", "diversify the boss attacks")

Source of truth for the numbers is `src/scenes/carnival/ammo/bossAmmo.data.ts`; pure rules are in `ammoRules.ts` / `ammoMotion.ts` and are unit-tested in `tests/unit/bossAmmo.test.ts`. Pictures are Gemini paintings cut by `tools/cut-boss-ammo.py` into `public/sprites/villains/ammo/<boss>.webp` (9 to 20 KB each), loaded on demand with the boss's art; the baked red bomb remains the fallback for any boss with no row (the Space Station's alien, old bosses).

## The table (one row per boss, journey order)

| # | Boss (place) | Missile | Motion archetype | Trail | Wind-up tell | Boss body (roam / strike) | Pop sound | Shot-down burst |
|---|---|---|---|---|---|---|---|---|
| 1 | crow_bar (garden) | Jack-o'-lantern pumpkin, 88 px | lob (reach 0.8) | leaf, sway | raise | sway / lunge | squash | chunk |
| 2 | chef (kitchen) | Frying pan with a fried egg, 94 px | tumble (reach 0) | puff, rise | twirl | pace / rush | clang | drip |
| 3 | rivet (workshop) | Red-hot rusty bolt, 90 px | corkscrew (reach 0.8) | spark, fall | rev | bob / slam | clang | chunk |
| 4 | jack (toyshop) | Wind-up chattering teeth, 92 px | bounce (reach 1) | ring, hang | wind | bob / hop | boing | chunk |
| 5 | grimm (funfair) | Flaming circus hoop, 98 px | boomerang (reach 0.9) | flame, rise | twirl | pace / whirl | poof | flame |
| 6 | glitter (disco) | Disco-ball bat, 104 px | zigzag (reach 0.7) | spark, hang | conjure | figure8 / swoop | tinkle | spark |
| 7 | gutter (bowling) | Angry bowling pin, 98 px | tumble (reach 0) | puff, hang | pump | prowl / roll | bonk | chunk |
| 8 | shred (office) | Sheet-music paper plane, 98 px | flutter (reach 0.9) | scrap, sway | aim | pace / lunge | paper | scrap |
| 9 | referee (stadium) | Angry football, 88 px | bounce (reach 0.9) | chunk, fall | juggle | pace / rush | pfff | puff |
| 10 | howzat (cricket) | Cricket bat, 102 px | boomerang (reach 1) | puff, hang | raise | sway / hop | bonk | chunk |
| 11 | rev (car) | Burning tyre, 92 px | zigzag (reach 0.9) | puff, rise | rev | prowl / lunge | pfff | puff |
| 12 | cinder (train) | Red-hot lump of coal, 90 px | lob (reach 1) | spark, fall | pump | prowl / rush | crack | chunk |
| 13 | bart (saloon) | Lucky horseshoe, 88 px | tumble (reach 0) | spark, hang | twirl | pace / whirl | clang | spark |
| 14 | sultan (desert) | Blob of green goo, 92 px | wobble (reach 0.9) | drip, fall | pump | prowl / hop | splat | drip |
| 15 | grumbo (jungle) | Angry banana, 94 px | boomerang (reach 0.8) | leaf, sway | juggle | bob / slam | squash | scrap |
| 16 | rumble (dino) | Dinosaur bone, 102 px | bounce (reach 0.8) | chunk, fall | raise | pace / lunge | bonk | chunk |
| 17 | baronfin (beach) | Angry starfish, 92 px | tumble (reach 0) | drip, fall | aim | figure8 / swoop | splat | drip |
| 18 | madmine (speedboat) | Shark-grin torpedo, 106 px | corkscrew (reach 1) | bubble, rise | aim | bob / roll | poof | bubble |
| 19 | cutlass (ship) | Ship's anchor, 102 px | lob (reach 0.9) | drip, fall | raise | pace / rush | clang | spark |
| 20 | gloom (sea) | Baby anglerfish, 98 px | wobble (reach 1) | puff, hang | conjure | figure8 / lunge | poof | bubble |
| 21 | clank (castle) | Rocket-punch gauntlet, 102 px | zigzag (reach 1) | flame, hang | wind | pace / slam | clang | spark |
| 22 | boohoo (haunted) | Cheeky little ghost, 98 px | flutter (reach 1) | puff, hang | conjure | figure8 / swoop | poof | puff |
| 23 | grizzle (mountains) | Angry snowball, 96 px | lob (reach 0.7) | flake, sway | pump | bob / hop | poof | flake |
| 24 | fang (antarctica) | Belly-sliding penguin, 102 px | bounce (reach 0.7) | chunk, fall | aim | sway / rush | boing | chunk |
## Archetypes (reusable, data-driven)

- Missile motions (`MotionId`): straight, tumble, lob, zigzag, wobble, boomerang, bounce, corkscrew, flutter. Each strays from its line by a bounded `reach` and is back on the line for the last stretch before the play line.
- Boss roams (`RoamId`): sway, figure8, pace, bob, prowl. Boss strikes (`StrikeId`): throw, lunge, swoop, slam, rush, roll, hop, whirl; the body moves as the missiles leave (lunge and rush grow toward the player).
- Rain (from above) and aimed missiles are launch kinds, not motions; rain starts under the top strip.
- Wind-up tells (`TellId`): raise, twirl, pump, juggle, rev, aim, conjure, wind. Pops (`PopId`): squash, clang, boing, poof, crack, pfff, splat, tinkle, bonk, paper, each a synthesised recipe.

## Warning and fairness rules

- Warning (boss's hand to the play line) is at least 1.2 s in world 1 and never under 0.75 s anywhere (`warnFloor`, `MIN_TELEGRAPH_S`), and never shorter than the tier of `docs/CARNIVAL_JEOPARDY_DESIGN.md` asks.
- No pattern is harder to hit than the plain straight missile: the hit radius is never below the plain one and the stray from the line stays inside it; the missile is on its line for the last stretch (unit-tested for every boss, world and screen shape).
- Danger stays unmistakable: the missile aimed at Granny gets a Heat Orange and Ink telegraph (the missile's own flattened shadow, a pulsing ring, dots and a sign), hearts stay red; decoys are smaller, fainter and wide of her.

## The stage heats up, never dims

The darkening at the start of a boss attack (it read as the end of a chapter) is gone. A tell now pulses warm red/orange at the screen's edges (`TELL_HEAT`, `INTRO_HEAT`, `BOSS_APPROACH.heat`), with a rumble and a music swell; the stage is never dimmed.

## Status

All 24 bosses have a painted missile, a trail, a tell, a pop and a body move. Seen in the browser at 1280x720 (`reports/bossammo-*.jpg`). Not heard, not played on a real phone, not played by the owner.
