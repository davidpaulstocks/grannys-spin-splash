/** Confetti and fireworks of the place-complete beat: pooled pieces thrown by the ride's effects (a capped pool, never a pile of live objects). */

import { MEDAL_PALETTE, BEAT } from './complete.data';
import { COMPLETE_ART } from './completeArt';
import { seeded, type BeatPlan } from './completeRules';
import type { ClimaxFx } from '../../show/climax/ClimaxFx';

const GRAVITY = 1100;
const SIDE_SPEED = 420;
const UP_SPEED_MIN = 380;
const UP_SPEED_SPAN = 320;
const LIFE_MS = 1200;
const SHARD_SPEED = 520;

/** One burst of confetti from (x, y): pieces fly up and out in the hero colours, then fall. */
export function confettiBurst(
  fx: ClimaxFx,
  x: number,
  y: number,
  pieces: number,
  seed: number,
): void {
  for (let i = 0; i < pieces; i++) {
    const r1 = seeded(seed + i * 3.1);
    const r2 = seeded(seed + i * 5.7 + 1);
    const colour = MEDAL_PALETTE[i % MEDAL_PALETTE.length] ?? 'sunnyGold';
    fx.particles.emit({
      texture: COMPLETE_ART.confetti(colour),
      x,
      y,
      vx: (r1 - 0.5) * 2 * SIDE_SPEED,
      vy: -(UP_SPEED_MIN + r2 * UP_SPEED_SPAN),
      gravity: GRAVITY,
      spin: (r1 - 0.5) * 900,
      angle: r2 * 360,
      lifeMs: LIFE_MS,
      scale0: 1,
      scale1: 0.8,
      alpha0: 1,
      alpha1: 0.2,
    });
  }
}

/** The beat's whole display: confetti bursts one after another across the top, with a firework of shards in the middle of each. */
export function throwConfetti(
  fx: ClimaxFx,
  plan: BeatPlan,
  centreX: number,
  width: number,
  y: number,
  schedule: (ms: number, run: () => void) => void,
): void {
  for (let i = 0; i < plan.bursts; i++) {
    const x = centreX + (seeded(i + 7) - 0.5) * width * 0.7;
    schedule(i * BEAT.burstGapMs, () => {
      confettiBurst(fx, x, y, plan.pieces, i * 17 + 3);
      fx.shardsAt(
        x,
        y - 40,
        Math.round(plan.pieces / 2),
        SHARD_SPEED,
        COMPLETE_ART.confetti('sunnyGold'),
      );
    });
  }
}
