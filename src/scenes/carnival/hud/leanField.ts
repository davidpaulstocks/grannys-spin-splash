/**
 * The boss's bigger stage in the lean HUD (pure): with the bar up under the hearts his head may rise to
 * just below it, so he rests higher, roams wider and drifts up and down the whole room. The play line,
 * the blaster's band and his attacks are unchanged; so is the full HUD's fight, exactly.
 */

import type { RoamId } from '../ammo/ammo.types';
import {
  fitPose,
  lowY,
  roamPose,
  topY,
  type BodyPose,
  type BossStage,
} from '../bosses/moves/bossMoveRules';
import { hudLean } from './hudLeanState';

export const LEAN_FIELD = {
  /** Where a boss rests between the highest and the lowest his centre may go: no lower than in the full HUD on a tall phone. */
  rest: 0.15,
  /** How far either side he roams, a share of the stage's width (0.3 in the full HUD). */
  span: 0.36,
  /** The drift: its pace, and how much of the room above and below his rest it takes. */
  driftRate: 0.42,
  up: 0.9,
  down: 0.5,
} as const;

/** A boss's resting height between the highest (`min`) and lowest (`low`) his centre may go. */
export function leanRest(min: number, low: number): number {
  return low <= min ? min : min + (low - min) * LEAN_FIELD.rest;
}

/** The roam between attacks: as ever in the full HUD; in the lean one it also drifts up and down the stage. */
export function roamOn(roam: RoamId, t: number, s: BossStage): BodyPose {
  const p = roamPose(roam, t, s);
  if (!hudLean()) return p;
  const wave = -Math.sin(t * LEAN_FIELD.driftRate);
  const room =
    wave < 0
      ? Math.max(0, s.home.y - topY(s)) * LEAN_FIELD.up
      : Math.max(0, lowY(s) - s.home.y) * LEAN_FIELD.down;
  return fitPose({ ...p, y: p.y + wave * room }, s);
}
