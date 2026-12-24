/**
 * The `pay` arm's part in a bolt's flight, for `CarnivalFire._fly` (one hook a step, pure over the bolt,
 * unit-tested in `tests/unit/payStickyBoomerang.test.ts`): how a bolt steers each frame (a boomerang
 * follows its loop, a seeker dart turns hard onto its own creature, every other bolt homes as it always
 * has) and what its landing on nothing shows. A payload that lands with an effect of its own (a roller
 * touching down or stopping, a mega, a cluster, a geyser, a sticky blob, a boomerang caught, a slow
 * engine's splash) is not a miss: no near-miss glint for it, and a caught boomerang makes no splash.
 */

import { BOLT_SPEED } from '../../carnival.data';
import type { Bolt, Hittable } from '../../controls/fire.types';
import type { WaterFx } from '../../water/WaterFx';
import { homedAngle } from '../flightSteer';
import { followLoop } from './boomerang';
import { nextPrey, seekAngle } from './seeker';

/** What `steerBolt` reads and writes on a bolt. */
export type SteeredBolt = Pick<
  Bolt,
  'x' | 'y' | 'angle' | 'left' | 'speed' | 'hits' | 'fixed' | 'exact' | 'onlyId' | 'seek' | 'path'
>;

/** Turns bolt `b` for this frame (`dt` s): round its loop, onto its creature, or the plain homing (`strength`). */
export function steerBolt(
  b: SteeredBolt,
  things: readonly Hittable[],
  strength: number,
  dt: number,
): void {
  if (b.path) {
    const step = followLoop(b.path, b.x, b.y, dt, b.left);
    b.angle = step.angle;
    b.speed = step.speed / BOLT_SPEED;
    b.left = step.left;
    // Past the aimed spot it may meet again what it met on the way out.
    if (step.turned) b.hits.clear();
    return;
  }
  if (b.seek && b.seek.id !== null) {
    const id = b.seek.id;
    const h = things.find((t) => t.id === id);
    if (h) {
      b.angle = seekAngle(b, h.x, h.y, dt);
      return;
    }
    // Its creature is gone (another shot had it): it takes the nearest one ahead, else flies on plain.
    const prey = nextPrey(b, things);
    b.seek.id = prey?.id ?? null;
    b.onlyId = prey?.id;
    if (prey) return void (b.angle = seekAngle(b, prey.x, prey.y, dt));
  }
  if (!b.fixed && !b.exact) b.angle = homedAngle(b, things, strength, dt);
}

/** Whether a bolt's landing is its payload at work, not a miss. */
export function landsWithEffect(
  b: Pick<Bolt, 'path' | 'roll' | 'mega' | 'cluster' | 'burrow' | 'stick' | 'landSplash'>,
): boolean {
  return (
    !!(b.path || b.roll || b.mega || b.cluster || b.burrow || b.stick) || (b.landSplash ?? 0) > 0
  );
}

/**
 * Bolt `b` came to the end of its way touching nothing: its splash there (none for a boomerang caught
 * in Granny's hands) and, unless its payload lands with an effect of its own, the near-miss glint.
 */
export function landOnNothing(
  b: Bolt,
  tint: number,
  water: WaterFx | null,
  glint: ((x: number, y: number) => void) | null,
): void {
  if (!b.path) water?.miss(b.x, b.y, tint, b.size);
  if (!landsWithEffect(b)) glint?.(b.x, b.y);
}
