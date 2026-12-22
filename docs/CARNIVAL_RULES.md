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

## A splash that does not finish its target (2026-12-22)

Owner: "you seem to hit some characters multiple times and they never die... make it clearer that it's a reward every time... After a few, the enemy should spin off stage."

- **One splash is still the rule.** Only the gnome, the treasure chest, the umbrella, the dust sheet, the Sponge Knight, the Grump, the bloomers and the Piggy Zeppelin take more. **Nothing but a boss ever needs more than six splashes, shield included; a giant (bloomers, zeppelin) eight** (`capHp`, `SOAK.maxSplashes`), whatever the wave's or the round's scale. Before the cap the bloomers took 32 (55 by the third round) and the zeppelin 12.
- **Every splash that does not finish it pays and shows** (`impact/MultiHit.ts` `soakHit`, rules in `impact/soakRules.ts`): an even share of 40% of its gold (never under a soak's 3), a "+N", extra droplets, a recoil that grows to 1.5 times by the last splash, a picture that gets wetter (bluer, sagging, dripping: `SoakFx.wet`), a note that climbs the chord sounding now (`bonk.ts`), and a row of two to five drops under it that fills. The row shows only under the target just splashed and fades after 1.5 s. A shield's "Clang!" word is gone: a shield splash is shown the same way with a gold ring.
- **The last splash is a send-off** (`sendOff`, `launch`): the row turns gold, stars burst, and the body whirls up and across the stage and right off it (a sitting blocker pops straight up like a cork; a treat still spills its coins), with a longer hit-stop, more stars and the big camera kick the heavier it was. It pays the other 60% of the prize with the chain's multipliers as before. It can knock others on its way, and with Chain Splash it is the send-off that ripples: a splash that does not finish a target never does.
- **No white flash.** A hit no longer fills the picture white. The light of a hit or a kill is a soft glow in the water's colour (gold for a bullseye) under 0.5 alpha, a pale core and, for a kill, a starburst, drawn additively and gone in 120 ms (160 for the streaks), sized by the target and the chain (`ImpactFx.kill`, `LIGHT`); the shockwave ring is a light blue at 0.6 alpha. A slow phone gets no light and a smaller ring.
- Tests: `tests/unit/soakRules.test.ts`.
