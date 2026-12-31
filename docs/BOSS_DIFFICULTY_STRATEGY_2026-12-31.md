# Boss difficulty: what exists, what is wrong, what to build (2026-12-31)

Read-only assessment. No source was changed. Nothing here was run: the numbers are read from the data files, and the pass rates in section 4 are targets, not measurements.

## The answer in short

1. **A curve exists, but it is shallow and it is a curve of attrition, not of skill.** From world 1 to 25 the boss's health goes from 18 to about 27 full-pull hits and is flat from world 4; what rises is how many things are aimed at Granny, how fast, and with how little warning.
2. **The owner is half right about blocking.** A thrown bomb can be shot out of the air, and a pulled throw can counter a lunge or block the fast shot. But the defences that matter need a drawn-back throw, and phone players are taught to tap. For a tapper the late attacks cannot be answered, so more damage is a coin-flip.
3. **Do not raise damage or health. Raise the number and variety of things to answer, and make the answer a tap.** One new rule, "splat it back", turns every attack into a question the player can answer with the verb they already have.
4. **Forgiveness does the rest:** nobody should ever lose the same boss three times.
5. **Keep it in proportion.** In fit test 30b only 20% of plays met the first boss, and bosses leak less than waves (`docs/PFT_30B_READ_2026-12-30.md`, `docs/FABLE_ASSESSMENT_2026-12-30.md` 1.2). This work protects the long sessions that lift the average; it will not pass the fit test by itself.

## 1. What exists today

| Thing | World 1 | 2 to 3 | 4 to 8 | 9 to 16 | 17 to 25 | Where |
|---|---|---|---|---|---|---|
| Health, full-pull hits | 18 | 19, 22 | 25 to 26 | 27 to 28 | 28 to 26 | `placeBosses.data.ts` (`BOSS_HP` 14 + 0.6 a place, `NEWCOMER_BOSS_HP`), `skill.data.ts` (`SKILL_HP_SCALE` 1.65 falling 0.03 a place) |
| Bombs aimed at Granny, by phase | 1, 1, 1 (5.5 s apart) | 1, 1, 1 | 1, 1, 1 | 1, 1, 2 | 1, 2, 2 | `jeopardy.data.ts` `WORLD_TIERS` |
| Warning before an aimed bomb | 1.4 s | 1.2, 1.12 s | 1.05 s | 0.9 s | 0.8 s (floor 0.75) | same |
| Bomb speed | 0.7 | 0.8, 0.85 | 0.9 | 1.0 | 1.1 | same |
| Bombs in an attack, and speed | base | base | +0 to +1, +12 to +28 px/s | +1 to +2 | +2 to +4, up to +96 px/s | `BOSS_SCALING` (one more per 6 places, 4 px/s a place) |
| Rest and wind-up by phase | 2.6 / 2.0 / 1.5 s rest, 0.8 / 0.65 / 0.48 s wind-up, the same in every world | | | | | `placeBossRules.ts` `SKELETON` |
| Big attacks a fight | 1 lunge (1.4 s) | 1 lunge | 2: lunge 1.3 s, fast shot 0.75 s | 3: 1.2 s, 0.65 s | 4: 1.05 s, 0.6 s | `bigAttack.data.ts` `BIG_TIERS` |
| Guard over the weak point | none | none, then open 3 s a cycle | open 1.5 s after each attack | same | same | `skill.data.ts` `GUARD` |
| Rubber band (least damage a hit, growing with time) | 12 hits beat him | 14, 16 | 18 | **off** | **off** | `rubberBand.data.ts` |
| He gives up after | never | never | 60 s | 42 s | 42 s | same |
| Damage of any hit on Granny | 1 heart, always | | | | | `Jeopardy.hurt` |

Around that: three hearts, topped up to two on arriving in a world; 1.5 s of safety after a hit; no aimed bomb in the first 3.5 s; heart balloons every 28 to 42 s at two hearts and from 2.5 s at one; one forgiven knock-out when he is under 25% health; a retry that keeps his health and slows his bombs to 0.8; silent gentle mode after repeated hits; a "stand" that slows strong players in worlds 1 to 3; hit windows for weak ones in worlds 1 and 2.

**Do bosses get harder?** Yes, in three steps, and the biggest is hidden: **world 9**. There the rubber band and the long patience both stop, a second aimed bomb appears and a third big attack. Worlds 1 to 8 are a guaranteed win for anyone who keeps throwing; from 9 nothing guarantees it.

**Blasters do not make bosses easier in any direct way.** Boss damage is the hit zone times the throw's strength (tap 0.35, pull 0.6 to 1.0, perfect 1.4; `shotRules.ts`). I found no multiplier from the blaster's power; a better launcher helps only through more bolts and a bigger splash. Since a launcher is won at every padlock, nobody can be under-geared either. Gear is neither the wall nor the way over it.

## 2. The structural problem

What a player can do in a fight today:

| Skill | Needs | Open to a tapper? |
|---|---|---|
| Aim at the weak point | aim | yes, the lock-on does most of it |
| Shoot a bomb out of the air ("Phew!") | any throw, 38 px hit circle, 450 ms reload | yes, but nothing teaches it and the mark is on the floor |
| Hit him while his guard is down | a throw in a 1.5 s window | half: a tap is worth 0.35 and "tinks" at 0.2 when the guard is up |
| Counter the lunge | a **pulled** throw during the wind-up | no |
| Block the fast shot | a **pulled** throw meeting a 1,700 px/s streak after a 0.6 s warning | no, and barely for anyone |
| Dodge, move, shield, take cover | nothing exists | no |

So the fight has skill for a mouse player who draws back, and almost none for a phone player who taps. `tapfirst` now teaches fingers to tap and shows the pull once. From world 4 that player loses one heart to every big attack whatever they do: two a fight in worlds 4 to 8, three in 9 to 16, four in 17 to 25, plus bombs. The fight model's own note says a tap-spammer is knocked out from world 9 unless a heart balloon turns up.

That is why more damage or health only moves a wall. The result is set by two rates the player hardly controls: how fast his bar falls and how fast her hearts go. Raise either number and the same players fail sooner, with nothing to learn from failing.

## 3. Defensive verbs, judged

| Verb | Cost | Risk for young players | Fit with the code | Verdict |
|---|---|---|---|---|
| **Splat it back**: any throw, tap included, that hits an aimed projectile bursts it; in its last 0.4 s it flies back at him | S | low: it is "splash everything" | shoot-down, `PHEW_S`, `MinionSlam`, `AttackArc` all exist | **Build first** |
| **Tap counters**: three taps on him during a wind-up counts as one counter | S | low | `bigAttackRules` counter, `skillHits` | **Build first** |
| Open window after a splat-back: weak point open, taps count in full | S | low | `GUARD.openMs`, `BossPace` hit window | **Build first** |
| Minions that shield the weak point until cleared | M | low: more things to pop | `BossStand` and its bubble already do this | Build second, as a phase |
| Weak point that moves between two or three spots | M | medium: needs a clear mark | `weak` per boss, closing rings in `bossread2` | Build second |
| Enrage at 25% health: faster rhythm, but each splat-back does double | S | medium | phases, `MERCY.bossShare` | Build second, worlds 9 on |
| Attacks on the band's beat | M | low, and it suits the game | `beatPhase` in the orchestra | Later, a flavour not a rule |
| Drag an umbrella or shield | L | high: a second mode for one thumb, fights the sling drag | nothing exists | **No** |
| Move Granny to dodge | L | high: same clash, and the launcher is fixed in every layout | nothing exists | **No** |
| Gear counters (this blaster beats that boss) | M | high: reads as a wall, needs reading | shop | **No** |

The rule behind the choice: **one thumb, one verb.** Every defence must be a throw at something on screen.

## 4. The strategy

**The fight is call and answer.** He winds up and throws; the player splats it; his weak point opens; the player unloads; repeat. Difficulty is how many questions he asks before he opens, and how mixed they are. It is never how much one mistake costs.

**What never changes:** a hit costs one heart; three hearts; warning never under 0.8 s; never more than two things aimed at her in the air; every attack can be answered with a tap.

| Band | Worlds | He asks, before opening | Warning | New thing | First try passes | Second try passes | Length |
|---|---|---|---|---|---|---|---|
| A | 1 to 3 | 1 bomb | 1.4 to 1.2 s | splat it back, taught by the hand | 95 to 90% | 99% | 20 to 30 s |
| B | 4 to 8 | 1 bomb, or a lunge | 1.1 s | guard; tap counter | 85 to 80% | 95% | 30 to 40 s |
| C | 9 to 16 | 2 in a row, or a minion shield phase | 0.95 s | moving weak point; fast shot at 0.9 s warning | 75 to 65% | 92% | 35 to 45 s |
| D | 17 to 25 | 3 mixed, enrage at 25% | 0.85 s | pairs from two sides | 60 to 50% | 90% | 40 to 50 s |

Health in full-pull hits: A 18 to 22 (as now), B 24, C 26, D 28. It barely rises, on purpose.

**Other numbers to change**

- Aimed-projectile hit circle: 38 px to 60 px for a finger. Aimed projectiles win the aim over anything near them, as prizes do.
- Fast shot: warning never under 0.9 s, and a tap blocks it. At 0.6 s after a 450 ms reload it is a coin-flip today.
- A tap on an open weak point: 0.35 to 0.6 of a full pull. The pull stays the big shot.
- Hearts: full three at every boss entrance in bands A and B; at least two in C and D.
- Rubber band beyond world 8: off on a first try, on from the second (24 hits to beat), stronger on the third (16).

**Forgiveness ladder, every world**

| Attempt | What changes |
|---|---|
| First knock-out | as now: his health kept, bombs at 0.8 speed |
| Second | warning +20%, one fewer aimed, splat circle +20%, rubber band on |
| Third | gentle mode, a fourth heart, he never gives up; a win is certain for anyone who throws |

Granny's safety when he is under 25% health stays. The rewarded revive stays as the faster way back, never the only way.

**The first three worlds must never:** knock a player out on a first try without the mercy; use the guard "tink"; fire a fast shot; have two threats in the air; need a pull; last over 30 s; give up or gloat.

**Blasters:** leave them out of the pass rate. If the owner wants gear to matter, let rarer launchers widen the splat circle by up to 25%. That is a comfort, not a gate.

## 5. Build plan

| Stage | What | Size | Kill switch |
|---|---|---|---|
| 0 | Funnel marks by band: boss start, complete, knock-out, attempt number, splats. Mind the cap on event names | S | none needed |
| 1 | Splat it back, tap counter, open window, finger hit circle, fast-shot floor, the hand teaching it in the Garden | M | `SWAT_ON`, `?swat=0` |
| 2 | Forgiveness ladder and rubber band on retries past world 8 | S | `LADDER_ON` |
| 3 | Band table replacing `WORLD_TIERS` and `BIG_TIERS` rows with "questions before opening" | M | `CURVE_ON` (off gives today's tables) |
| 4 | Minion shield phase and moving weak point for bands C and D | M | `BOSSVERBS_ON` |
| 5 | Enrage, beat-matched attacks | S each | own flags |

Stages 1 and 2 are the ones worth doing before the next fit test. Stage 1 should be dealt as an arm.

**Testing**

- `skill/bossFightModel.ts` is deterministic and "knows nothing of dodging". Add a splat chance per profile as a function of warning time (tapping child about 40% at 0.8 s and 75% at 1.4 s; decent player 70% and 95%; these are guesses to be fitted), seeded dice, and 2,000 fights a world. A unit test then holds each world inside its band for first, second and third tries.
- `tools/pft-gate.mjs`: teach the scripted casual player to splat, and add a hold that no first-three-worlds boss knocks it out.
- Playtests of ten are for watching whether players notice they can splat things back. They will not reach world 9. Late bands can only be checked by the model, by hand from a jump link, and later by the stage 0 marks.

## Not verified

- I did not run the fight model, the gate bot or the game.
- I did not confirm which of these systems are live in the plain build's 3D lane (the `skill` and `jeop` arms, the guard on 3D villains).
- "Granny cannot move in a boss fight" is from the controls and jeopardy code I read, not from play.
- No player data exists for any boss past the Workshop.
