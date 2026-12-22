# Carnival rules: splash everything

Owner decision (2026-12-22): kids cannot tell good characters from bad ones, so they should just splash whatever turns up. **There is one rule: splash everything. Nothing is ever punished for being hit.**

## What a hit is

- Every character, creature, thing and obstacle that flies across is a splash target. A hit on any of them is positive: it pays coins, plays its sound or tune note, and counts in the chain.
- **A hit never breaks the chain, never takes coins, never silences anything and never hurts Granny.** Only a quiet spell lowers the chain, and gently: after 1.4 s with no hit it eases to half (not to zero), once per quiet window (`Combo.tick`).
- Even a hit that does no damage (a shield's "Clang!", a boss that cannot be hurt yet, a boss's body, a missile shot down) counts in the chain and pays a little (`SOAK_HIT_GOLD`).
- Flung bodies knock every target alike, singers too.
- The aim assist, the landing ring and the preview treat every target alike (they read only position and size, never a kind).

## How characters differ (pay and reaction only)

| Kind | Looks | Splashed |
|---|---|---|
| Friendly singer (instrument caricature) | a small gold note sparkle orbits it | its note joins the band, `SINGER_HIT_GOLD` a splash, a drench pays the big prize and starts it singing |
| Plain, treat | nothing extra | pays its coins, pops or flies off |
| Grumpy: baddie, thief, blocker, giant, every boss | a red-brown pulsing ring and a steam puff; a bubble over its head shows what it threatens: a coin purse (thieves, bosses) or a muted note (blockers) | the splash is the fix: it pays the baddie bonus and `THREAT_FIX_BONUS` extra, a thief gives back what it took with a bonus, and it splutters a funny comeback word (`COMEBACK_WORDS`) as it tips over or flees |

A grumpy character only does something bad **if ignored**: a thief takes a share of the counter while it perches, a blocker silences the instrument it sits on, a boss's missiles cost coins or hush a singer when they land (`CarnivalLosses.ts`). Soaking it fixes everything.

There is no health bar, no colour to learn, no red cross and no "no" sign.

## Code

- Rules and numbers: `src/scenes/carnival/splashRules.ts`, `splash.data.ts` (pure).
- The marks: `TargetMark.ts` (made per target by `TargetField`), pictures baked once in `markArt.ts`.
- A singer's splash: `SingerHit.ts`. The rest of a hit: `CarnivalHits.ts`.
- Tests: `tests/unit/splashRules.test.ts` (every kind pays, the chain is never lowered by a hit, a pause only halves it).
