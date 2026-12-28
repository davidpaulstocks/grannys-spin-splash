# Depth firing: design (2026-12-28)

Owner: "right now if you fire too hard it goes straight up the top of the phone. What we'd want is for it to shoot really powerfully through to the back of the world and show different arcs." Nothing here is built. Estimates of cost and effect are judgement, not measurement.

## 0. The decision in five lines

1. **Power is depth, not height.** The same pull, the same landing point on screen, but the screen's play field is read as a floor running away from Granny: bottom of the field is near, top of the field is the back of the world. A full pull lands on the back line and can never leave the top of the phone.
2. **No second control.** The arc is not a thing the child sets. It follows from the pull (light = high soft lob, full = flat fast shot) and from the launcher in hand. Hold is already the charged blast; pull angle is already direction.
3. **Rules stay in screen space.** Every hit test, lock, lead and assist runs as today. Depth is a relabelling of screen y plus a new 3D flight. This keeps the roadmap's rule: "nothing is harder to hit because it is far".
4. **Spike in the Garden only**, behind arm `depthfire`, 1.5 helper-days.
5. **Verdict:** mostly a look-and-feel upgrade, worth perhaps 0 to 2 points at three minutes. The one part likely to help play is the back-line clamp (no more wasted over-pulls), and that part does not need 3D.

## 1. The mental model for a 5 to 8 year old

"Pull back more, it flies further away." Left and right pull sets the side, as now. What the child sees change with the pull:

- the **landing marker**, a blue puddle ring lying flat on the ground, slides away from Granny and gets smaller and flatter as it goes back;
- the **bomb** leaves big from the pouch, climbs, shrinks by real perspective and drops onto the ring; its **shadow** runs along the ground under it and meets it at the landing;
- at a full pull the ring stops on the **back line** (the foot of the far hedge in the Garden). An over-pull is a big splash on the back of the world, where the far creatures are, never empty sky.

Formulas (u is depth: 0 at the play line, 1 at the back line):

```
u        = pow(power, 0.8)                      // landing depth; half a pull lands 57% deep
landY    = lerp(playLineY, backY, persp(u))     // backY = field.top + 0.06 * fieldHeight
persp(u) = u * (1 + c) / (u + c),  c = 1.5      // far lanes sit closer together on screen
scale(u) = lerp(1.10, 0.70, u)                  // how big a creature, ring or splash is drawn
```

The spike uses `persp(u) = u` and today's sizes (0.9 to 1.1, `depth.data.ts`) so no creature moves; `c = 1.5` and the 0.70 far size come only with a real floor (section 2).

**The arc, as a consequence and not a control:**

| Pull | Name | Apex above the straight line | Flight | Effect |
|---|---|---|---|---|
| under 0.45 | lob | 0.55 of the range | 0.45 s | splash radius x1.3, no pierce: forgiving, near things are big |
| 0.45 to 0.8 | throw | 0.35 of the range | 0.30 + 0.20u s | as today |
| over 0.8 | zinger | 0.15 of the range | 0.30 + 0.12u s | flat and fast; carries on 0.15 of depth past its landing and hits one more creature on that line |
| charged blast | mortar salvo | 0.8 of the range | today's | today's salvo; each bomb gets its own ring |

A launcher shifts its bands: the lobber is always a lob, the piercer always a zinger, the rest follow the table. A tap or click is a throw. So "different arcs" arrive as the child pulls differently and as launchers are won, with nothing to learn first.

## 2. World layout and how today's rules map

**Depth lanes.** Depth is continuous; three named lanes exist only for spawning and words: near (u 0.15), mid (0.5), far (0.85). A creature has (x, u, altitude). Walkers and bouncers have altitude 0 and a contact shadow; flyers keep an altitude and a shadow on the floor under them, which is what tells a child how deep they are. A boss stands at u 0.7 and keeps his own size.

**Hit testing.** The landing is a world point (x, u); a creature is hit when `|dx| <= r` and `|du| <= r_u`, with `r` today's radius (`HIT_SHARE` 0.42 of the *undepthed* size, floor 34 px, x1.25 on touch) and `r_u = r / (playLineY - backY) / persp'(u)`. That is exactly today's screen circle carried into world space, so in the spike the two tests give identical results and the 2D one is kept. Because the hit circle uses the undepthed size while the picture shrinks to 0.70, a far creature is in effect 43% easier to hit than it looks.

| Today | Under depth firing |
|---|---|
| Lock-on brackets | Unchanged; drawn at `scale(u)`, never under 64 px across. A locked shot goes to the body (its altitude), not the floor |
| Aim lead (`leadPoint`) | Unchanged; fed the arc's flight time through the `seconds` hook the `pay` arm already uses (`LEAD_MAX_PAY_S` 1.3) |
| Mouse `point` mode | Click = landing at the cursor; u is read from the cursor's y; a cursor above the back line lands on it. The ring replaces the 2D landing ring |
| Tap for the first three shots | Unchanged: a throw to the tapped spot, full assist, guaranteed first hit, flight never over 0.30 s |
| Teaching hand | Same gesture. One addition: the ring slides away as the hand pulls |
| Chain splash | Unchanged: links by screen distance, which is world distance at one depth |
| Charged blast salvo | Becomes the mortar: same count, damage and targets |
| Boss weak point, guard, counters | Unchanged: aimed where it is, flight capped at 0.35 s on a boss so counter windows keep their timing |
| Hearts, dive, hold (`hold/`) | A dive is a creature coming from u 0.9 to u 0 and growing; boss bombs fly toward the eye. Rules and timings unchanged |
| "Splash everything" | Unchanged: depth never decides pay or punishment |

## 3. Fairness, learnability, desktop, HUD

- **First shot.** Nothing in the first three shots changes except what is drawn: same forgiving power window (floor 0.55), same full assist, same homing, same tap-to-fire, flight 0.30 s or less. The power floor of 0.55 now means "lands 62% deep", in the middle of the opening formation, and `minReach` still keeps a flick above the play line.
- **One real gain:** today a hard first pull can land above everything. With the clamp it lands on the back line with a x1.3 splash, where the first wave's far row is.
- **One real cost:** flights grow from about 0.15 to 0.3 s to 0.3 to 0.55 s. The lead and the homing hide it for hits, but feedback comes later. Cap: no flight over 0.55 s outside a charged blast.
- **Desktop.** No new input. Click, drag-back and (where forced) auto-fire all produce a landing point as now.
- **Lean HUD.** Nothing added to it. The ring, the shadow and the arc are in the world. No power meter, no words, no lane labels.
- **Slow phones.** Where the 3D overlay is off (`LOW_POWER`, a late chunk, the runtime kill), the arm still runs in 2D: the clamp, a baked ring ellipse and a baked shadow dot. So the arm is never "3D or nothing".

## 4. The minimum spike (1.5 helper-days, Garden only, arm `depthfire`)

**Changes**

- `controls/slingRules.ts` `rangeFor`: with the arm on, `maxRange` ends at the back line along the aim angle and the curve is 0.8. One pure function, unit-tested in both arms.
- New `src/scenes/carnival/depthfire/` (`depthFireRules.ts` pure, `depthfire.data.ts`, `LandingRing.ts`): u from y, arc band from power and launcher, flight seconds, ring size.
- `src/r3d/bomb/bombPath.ts`: `bombAt` gains an arc. The bomb still ends exactly on the painted bomb's pixel at landing; in between it follows a true parabola in space from the pouch to the floor point at depth `zFar * u`, apex from the table. `Bomb3d` draws a flattened dark disc under it (reuse `paint/groundShadow.ts`).
- The flight time is passed to the 2D bolt and to `leadPoint` through the existing `seconds` hook.

```
// each frame, per bomb in the air (t = 0..1 of its flight)
u     = depthOf(land.y)                       // 0 near, 1 back line
floor = toSpace(land, -Z_FAR * u, d)          // the landing, in space
base  = mix(pouch, floor, t)                  // straight line pouch -> floor
apex  = ARC[band].apex * dist(pouch, floor)
pos   = base + UP * apex * 4 * t * (1 - t)    // the parabola
shadow= { x: base.x, y: floorY(base.z), z: base.z }, alpha 0.35 * (1 - 0.5 * hOverApex)
ring  = at floor, radius splashR * scale(u), squashed 0.35 tall, turns gold on a lock
if (t >= 1) burst(floor); twoD.bolt.land()    // the 2D bolt still does the hitting
```

**Stays 2D:** every hit test, the lock registry, chain, hearts, boss, pay, words, HUD, creature motion and sizes. Not in the spike: creatures on a perspective floor (`c`, the 0.70 far size), the zinger's pierce, any world but the Garden.

**Acceptance:** with the arm off, the control tests pass unchanged; with it on, landing points equal the arm-off ones for every power up to the clamp, and hits per shot from a scripted run of 200 shots are within 2% of arm-off; frame cost within 0.5 ms on `__carnivalPerf()`; frame sheets at 414x896 and 1280x720 in `reports/`.

**What to log.** The plain build already uses 119 of 120 funnel names, so **one** new name: `depthfire/on/start`. Everything else is read per arm from marks that exist (alive at 30, 60, 120, 180 s; first hit). For playtests, one console line per session end, which lands in each recording's data file: `[df] firstHitMs, shots15, hits15, powerThirds a/b/c, clampedShare, laneShare n/m/f, lob/throw/zinger`.

## 5. Verdict and risk

**It is mainly an aesthetic upgrade.** Fit tests have failed on what there is to do after the first minute, not on how the shot looks; a deeper arc does not add a goal, a surprise or a reason to stay. My estimate is 0 to 2 points at the three-minute mark (the roadmap puts all 3D feel at 0 to 3; the gap to the bar is 5 to 8). It is worth building because the owner asked for it, it removes a real flaw (the over-pull), it makes every later 3D slice read as a place, and the spike is cheap.

**What would make it fail:**

1. **Slower feedback.** If hits a minute fall by more than 10%, the game feels heavier. Cut flight times first, the arm second.
2. **The floor is a lie.** Most Carnival backdrops are a painted wall; only a few have a floor at the play line (`FLOORED`). A ring lying on a "floor" that is painted as a wall looks wrong. Depth firing beyond the Garden depends on dioramas (S4), which are weeks away. If the Garden diorama spike is dropped, drop this too and keep only the clamp.
3. **Far things look small.** If recordings show children ignoring the far lane, raise the far size from 0.70 to 0.85 before touching rules.
4. **Two truths.** If anyone later moves hit testing into world space "to be proper", first-shot fairness is at risk. Keep the screen test as the only one until a fit test is passed.

**Cost** (estimates from the roadmap's lane sizes, about 4% of the week per Opus build-day):

| Piece | Helper-days | Weekly usage |
|---|---|---|
| Spike (section 4) + frames + harness | 1.5 | 5% |
| Perspective floor, lanes, flyer shadows, zinger pierce, Garden | 2 | 7% |
| Each further world (needs its diorama first) | 0.5 | 2% |
| First five worlds in all | about 6 | about 20% |

## 6. The cheapest test

1. **Free check first:** deal the *clamp alone* (2D, no 3D, no flight change) as part of `depthfire`'s off-3D fallback. If over-pulls matter, this is where it shows, and it costs nothing in frames.
2. **Playtest of ten** with `depthfire` forced on, read for struggle only: do children pull further for far things, do they notice the ring, does anyone stop after a slow lob.
3. **One fit test, one factor:** `depthfire` dealt 50/50, Garden only (every play starts there). About 250 plays an arm sees only a difference of about 5 to 6 points at three minutes, so **judge on the first 15 seconds**, where the numbers are big: share reaching a first hit, share alive at 30 s.
4. **Rule:** keep it if first-hit share and alive-at-30 s are level or better and the 180 s mark is not worse by 4 points; otherwise off, and keep the clamp if step 1 was level or better.
