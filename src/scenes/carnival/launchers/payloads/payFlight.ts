/**
 * The `pay` arm's part in a bolt's flight, for `CarnivalFire._fly` (one hook a step, pure over the bolt,
 * unit-tested in `tests/unit/payStickyBoomerang.test.ts`): how a bolt steers each frame (a boomerang
 * follows its loop, a seeker dart turns hard onto its own creature, every other bolt homes as it always
 * has) and what its landing on nothing shows. A payload that lands with an effect of its own (a roller
 * touching down or stopping, a mega, a cluster, a geyser, a sticky blob, a boomerang caught, a slow
 * engine's splash) is not a miss: no near-miss glint for it, and a caught boomerang makes no splash.
 */

import { rowAt, rowSize } from '../../onebomb/oneAir';
import { view } from '../../../../utils/view';
import { BOLT_SPEED, TOP_STRIP_PX } from '../../carnival.data';
import { playBottom } from '../../playArea';
import type { Bolt, Hittable } from '../../controls/fire.types';
import type { WaterFx } from '../../water/WaterFx';
import { homedAngle } from '../flightSteer';
import { depthFire } from '../../depthfire/DepthFire';
import { oneBombNow } from '../../onebomb/onebombRules';
import { followLoop } from './boomerang';
import { LOB } from './payload4.data';
import { bounced, nextWall, pinballWay, wallAhead, type PinBox } from './pinball';
import { nextPrey, seekAngle } from './seeker';

/** What `steerBolt` reads and writes on a bolt. */
export type SteeredBolt = Pick<
  Bolt,
  | 'x'
  | 'y'
  | 'angle'
  | 'left'
  | 'speed'
  | 'hits'
  | 'fixed'
  | 'exact'
  | 'onlyId'
  | 'seek'
  | 'path'
  | 'bounce'
  | 'landing'
  | 'burrow'
  | 'stick'
  | 'over'
  | 'high'
>;

/** The field a pinball bounces in: the view's sides, the field's top (below its strip), the play line. */
function pinBox(): PinBox {
  return { left: view.left, right: view.right, top: view.top + TOP_STRIP_PX, bottom: playBottom() };
}

/**
 * A pinball's frame: at a side or the top it turns (and rings, and may meet again what it met), until
 * its bounces are spent, when it ends at the next wall; heading for the play line it drains there.
 */
export function steerPinball(b: SteeredBolt, dt: number, box: PinBox = pinBox()): void {
  const bounce = b.bounce;
  if (!bounce) return;
  const step = BOLT_SPEED * dt * (b.speed ?? 1);
  const wall = wallAhead(b.x, b.y, b.angle, step, box);
  if (wall && bounce.left > 0) {
    b.angle = bounced(b.angle, wall === 'side');
    bounce.left--;
    bounce.dings++;
    bounce.at = { x: b.x, y: b.y };
    b.hits.clear();
  }
  b.left = pinballWay(b.left, bounce.left, nextWall(b.x, b.y, b.angle, box));
}

/** Turns bolt `b` for this frame (`dt` s): round its loop, onto its creature, or the plain homing (`strength`). */
export function steerBolt(
  b: SteeredBolt,
  things: readonly Hittable[],
  strength: number,
  dt: number,
): void {
  // A lob meets what is on its spot in its last stretch (`LOB`): never shorter than this frame's step,
  // or a big step could carry it from before that stretch straight to its landing, meeting nothing.
  if ((b.landing || b.burrow || b.stick) && b.over !== null && b.over !== undefined)
    b.over = Math.max(LOB.descentPx, BOLT_SPEED * dt * (b.speed ?? 1));
  if (b.bounce) return steerPinball(b, dt);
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
  if (depthFire.live?.steer(b as Bolt, things, dt)) return;
  if (!b.fixed && !b.exact) b.angle = homedAngle(b, things, strength, dt);
}

/** Whether a bolt's landing is its payload at work, not a miss. */
export function landsWithEffect(
  b: Pick<
    Bolt,
    'path' | 'roll' | 'mega' | 'cluster' | 'burrow' | 'stick' | 'landSplash' | 'landing' | 'bounce'
  >,
): boolean {
  const own =
    b.path || b.roll || b.mega || b.cluster || b.burrow || b.stick || b.landing || b.bounce;
  return !!own || (b.landSplash ?? 0) > 0;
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
  // One bomb a throw: it comes down where it is drawn, on the lawn, and that splash is all.
  if (oneBombNow()) {
    water?.miss(
      b.x,
      b.y - (depthFire.live?.lift(b) ?? 0),
      tint,
      b.size * rowSize(b.y),
      rowAt(b.y)?.fence,
    );
    return glint?.(b.x, b.y);
  }
  if (!b.path) water?.miss(b.x, b.y, tint, b.size * (depthFire.live?.splash(b) ?? 1));
  if (!landsWithEffect(b)) glint?.(b.x, b.y);
}
