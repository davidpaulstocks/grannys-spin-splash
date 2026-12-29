/** Power tiers and aim assist as pure rules (unit-tested). */

import {
  ASSIST_BASE_PX,
  ASSIST_BONUS_PX,
  ASSIST_EASE_MS,
  ASSIST_FLOOR,
  ASSIST_FULL_MS,
  ASSIST_PULL,
  ASSIST_TOUCH_SCALE,
  HOMING_TURN_PER_S,
  POWER_CHAIN_TIERS,
  POWER_TIERS,
  POWER_TIME_TIER_MS,
} from './power.data';
import { FREEAIM } from './freeaim/freeaim.data';
import { freeAimOn, kindNow, kindOf, pullWeight } from './freeaim/freeaimRules';

/** The stream's tier (0 to 3): the chain's, or at least 1 once the run is a few seconds old. */
export function powerTier(chain: number, runMs: number): number {
  const byChain = POWER_CHAIN_TIERS.filter((c) => chain >= c).length;
  return Math.max(byChain, runMs >= POWER_TIME_TIER_MS ? 1 : 0);
}

export function tierSpec(tier: number): (typeof POWER_TIERS)[number] {
  const spec = POWER_TIERS[Math.min(POWER_TIERS.length - 1, Math.max(0, tier))];
  if (!spec) throw new Error('No power tiers');
  return spec;
}

/** Assist strength 0..1: full early, easing to the floor later. */
export function assistStrength(runMs: number): number {
  if (runMs <= ASSIST_FULL_MS) return 1;
  const k = Math.min(1, (runMs - ASSIST_FULL_MS) / ASSIST_EASE_MS);
  return 1 - (1 - ASSIST_FLOOR) * k;
}

export interface AssistTarget {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  /** A fixture (a prop, the Gong): a shot aimed at it is never pulled off it nor steered away in flight. */
  readonly fixed?: boolean;
  /** A beneficial pickup (heart, coin, treat, the Gong): it wins the aim over a creature nearby (aimRules `prizeAt`). */
  readonly prize?: boolean;
  /** Half the visible body, px (the lock-on's brackets fit it). */
  readonly body?: number;
  /** The boss: its brackets are bigger and sit on the weak point. */
  readonly boss?: boolean;
}

export interface AssistedAim {
  readonly x: number;
  readonly y: number;
  /** Index of the target pulled onto, or -1. */
  readonly target: number;
}

/**
 * Where a shot aimed at (ax, ay) really goes: a target whose edge is within the assist reach pulls
 * it toward its centre, harder the closer it was. A shot that was on a target already is left on it.
 */
export function assistedAim(
  ax: number,
  ay: number,
  targets: readonly AssistTarget[],
  strength: number,
  touch: boolean,
): AssistedAim {
  const reach = freeAimOn()
    ? Infinity
    : (ASSIST_BASE_PX + ASSIST_BONUS_PX * strength) * (touch ? ASSIST_TOUCH_SCALE : 1);
  let best = -1;
  let bestGap = Infinity;
  targets.forEach((t, i) => {
    const gap = Math.hypot(ax - t.x, ay - t.y) - t.r;
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  });
  const t = targets[best];
  if (!t || bestGap > reach) return { x: ax, y: ay, target: -1 };
  if (bestGap <= 0) return { x: ax, y: ay, target: best };
  if (freeAimOn()) return softTap(ax, ay, targets, best, bestGap, strength, touch);
  const pull = Math.min(1, ASSIST_PULL * strength * (1.15 - bestGap / reach));
  return { x: ax + (t.x - ax) * pull, y: ay + (t.y - ay) * pull, target: best };
}

/** Free aim's tap assist: the point is drawn toward the nearest creature by a smooth weight that fades a short way off. */
function softTap(
  ax: number,
  ay: number,
  targets: readonly AssistTarget[],
  best: number,
  gap: number,
  strength: number,
  touch: boolean,
): AssistedAim {
  const t = targets[best] as AssistTarget;
  const kind = kindOf(touch, kindNow() === 'stick');
  const w = pullWeight(gap, FREEAIM[kind].point, false, 1, strength);
  return { x: ax + (t.x - ax) * w, y: ay + (t.y - ay) * w, target: w >= 0.25 ? best : -1 };
}

/** Turns `angle` toward `want` by at most the homing rate for `dt` seconds at `strength`. */
export function homeAngle(angle: number, want: number, strength: number, dt: number): number {
  let diff = want - angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const max = HOMING_TURN_PER_S * strength * dt;
  return angle + Math.max(-max, Math.min(max, diff));
}

/** The assist strength a touch needs on top: fingers are given the same, with a wider reach. */
export const TOUCH_ASSIST_SCALE = ASSIST_TOUCH_SCALE;
