/** Keeping free water out of the barrel view's rig (pure). */

import type { AimResult } from '../../types/input';

/** A circle the free water may not land inside. */
export interface AimFloor {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** `aim` moved out of `floor` when it is free (not snapped, no target) and inside it; otherwise returned as it is. */
export function pushOutOfFloor(aim: AimResult, floor: AimFloor | null): AimResult {
  if (!floor || aim.snapped || aim.target) return aim;
  const dx = aim.x - floor.x;
  const dy = aim.y - floor.y;
  const dist = Math.hypot(dx, dy);
  if (dist >= floor.r) return aim;
  const k = dist > 1 ? floor.r / dist : 0;
  return {
    ...aim,
    x: floor.x + (dist > 1 ? dx * k : 0),
    y: floor.y + (dist > 1 ? dy * k : -floor.r),
  };
}
