/** How a bomb in flight turns: homing on a near target and the hop to the next one (pure, no Phaser). */

import { RICOCHET_RANGE } from '../power.data';
import { homeAngle } from '../powerRules';
import type { Hittable } from '../controls/fire.types';

const HOME_AHEAD = 0.7;
const HOME_REACH = 230;

interface Flier {
  x: number;
  y: number;
  angle: number;
  left: number;
  hits: Set<number>;
}

/** The angle the flier should have after `dt` s of homing toward a target ahead and near. */
export function homedAngle(
  b: Flier,
  things: readonly Hittable[],
  strength: number,
  dt: number,
): number {
  let bestAngle: number | null = null;
  let bestD = HOME_REACH;
  for (const h of things) {
    if (h.kind !== 'target' || b.hits.has(h.id)) continue;
    const d = Math.hypot(h.x - b.x, h.y - b.y) - h.r;
    if (d > bestD || d < 0) continue;
    const a = Math.atan2(h.y - b.y, h.x - b.x);
    let diff = a - b.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > HOME_AHEAD) continue;
    bestD = d;
    bestAngle = a;
  }
  return bestAngle === null ? b.angle : homeAngle(b.angle, bestAngle, strength, dt);
}

/** Sends the flier on toward the nearest other target within `range`; false if none is near enough. */
export function hopToNext(
  b: Flier,
  things: readonly Hittable[],
  overshoot: number,
  range = RICOCHET_RANGE,
): boolean {
  let best: Hittable | null = null;
  let bestD = range;
  for (const h of things) {
    if (h.kind !== 'target' || b.hits.has(h.id)) continue;
    const d = Math.hypot(h.x - b.x, h.y - b.y);
    if (d < bestD) {
      bestD = d;
      best = h;
    }
  }
  if (!best) return false;
  b.angle = Math.atan2(best.y - b.y, best.x - b.x);
  b.left = bestD + overshoot;
  return true;
}
