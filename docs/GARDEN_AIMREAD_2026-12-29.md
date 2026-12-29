# Garden aim read (2026-12-29)

Owner: the ground reticle makes you think the bomb cannot reach creatures high in the sky; you have to make "a mental leap" from a crosshair on the ground to a target above it. How do other games, how does Angry Birds do it?

## Research (honest about what was and was not verified)
Search was shallow (a few web searches, forum and help-page level; no Rovio or Nintendo source was read). What I could back up:
- **Angry Birds**: developer discussions agree the dotted line is a predicted ballistic path computed with the same maths as the game's physics, redrawn as the pull changes, with a trace left behind from the last shot (an Angry Birds wiki note; [Box2D predictive line tutorial](https://emanueleferonato.com/2011/11/03/develop-a-flash-game-like-angry-birds-using-box2d-predictive-trajectory-line), [Godot forum](https://forum.godotengine.org/t/how-the-aiming-feature-works-on-angry-birds/37113)). It has no depth ambiguity: everything is on one 2D plane, so the arc itself is the answer. Reachability is shown by the arc passing through the target, not by a ground mark.
- **Golf Clash**: the target is a bullseye marker the player places, and the arc/launch angle changes with its elevation ([Playdemic help](https://playdemic.helpshift.com/hc/en/6-golf-clash/faq/1286-golf-tip-target-placement-1615964667)). The marker sits where the ball will come down, not under it.
- **3D platformers**: a blob shadow under the character is what players use to predict landings; one game fades it with height and another pairs it with a ring ([thesis on blob shadows vs shadow maps](https://www.diva-portal.org/smash/get/diva2:1441836/FULLTEXT01.pdf), forum posts). Height is read from the gap between object and shadow.
- **Not verified** (nothing found or not searched): Plants vs Zombies lobbers, Pocket Tanks, Worms, Wii Sports Resort, Pokemon Go, Smash Hit. I draw no claims about them.

Principles I take from the verified parts, and from the game's own geometry:
1. Mark the **true aim point** where the bomb will arrive, in the air if the target is in the air; do not put the primary mark on a surface the bomb never touches.
2. Show **height and depth as two separate things**: the ring is the aim point, a drop-line to a small shadow gives the ground position (the Mario blob shadow).
3. The arc must **end in the ring** so the whole path reads as one gesture.
4. As the pull changes the ring must **move continuously** toward the target; a jump breaks the "what I do moves this" link.
5. What the ring shows must be what happens (cue = result).

## The design (kill switch `AIMREAD_ON` in `src/scenes/carnival/aimread/aimread.data.ts`; `?aimread=0` in a test build; only while the depth cue is live)
- **Air ring** (`AimRead.ts`, baked ring with four ticks, depth-scaled, tinted by the meter's heat colour, white when calm, orange on a creature, gold at a full pull) at the exact landing point the planner computed (`lp.end`), with the bomb ghost inside it. When a creature is under it the brackets are the mark and the ring steps back.
- **Drop-line**: a thin dotted line falls from the ring to a **small soft shadow on the lawn** (the old lawn mark, now 55% size and 70% opacity: `shadowShare`), at `lawnY(u)`. A low aim has a short or no drop-line (close to the ground); a high aim has a long one, so height is the length of the line.
- **Cue = result**: before, a flying creature beyond the back line was reached only from a pull of 0.75 (`SKY_FROM`) and the end point jumped there from the fence; below that the ring sat on the fence under the creature. Now the aim point **climbs the aim line smoothly** toward the flying creature as the pull deepens and is exactly on it from `SKY_FROM` (`skyRange`, hooked through `DepthFire.range`); the bolt flies to that same point. Switch off and the old rule is back exactly (unit-tested).
- Power meter, heat tints, arc, near snap and creature brackets are unchanged.

## Seen
Headless Chrome, hand-stepped: `reports/aimread-phone-p50.jpg` (locked balloons, drop-line to the lawn shadow), `aimread-phone-p100.jpg` (open aim point high on a flower, ring plus drop-line, gnome locked), `aimread-tab-p100.jpg` (820x1180, gold ring in the air, dotted drop to a small gold shadow), `aimread-desk-p75.jpg` and `-p100.jpg` (1280x720, a seagull high on a bush locked, drop-line to the lawn).

## Not verified
Touch on a real phone; whether a 7-year-old reads it unaided (no player has seen it); a permanent ground shadow under every flying creature and a "reachable" glow were not built (only the aimed creature gets its shadow, via the lawn mark under the landing); the sky reach applies only when the assisted line is on a flying creature, so a high creature with nothing on the line is not pulled toward; frame cost not measured (baked pictures, no per-frame drawing).
