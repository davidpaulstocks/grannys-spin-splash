/** Where a thing stands on the stage for a wanted look on the play plane (pure, unit-tested): `nx` is a share of the half width, `ny` a share of the half height above the middle, `zs` a share of the eye's distance (behind the plane is negative). */

import { seenAt, seenY, type Stage } from '../../diorama/dioramaRules';

export interface Spot {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** How much one unit here shows on the play plane (under 1 behind it). */
  readonly k: number;
}

/** A point in the air that shows at (nx, ny). */
export function atSeen(s: Stage, nx: number, ny: number, zs: number): Spot {
  const k = seenAt(zs);
  return {
    x: (nx * s.width) / 2 / k,
    y: s.eyeY + ((ny * s.height) / 2 - s.eyeY) / k,
    z: zs * s.d,
    k,
  };
}

/** A point on the lawn at depth `zs`, `nx` across. */
export function onLawn(s: Stage, nx: number, zs: number): Spot {
  const k = seenAt(zs);
  return { x: (nx * s.width) / 2 / k, y: s.floorY, z: zs * s.d, k };
}

/** Where a world point shows on the play plane, as the view's middle-relative (x right, y up). */
export function shownAt(s: Stage, x: number, y: number, zs: number): { x: number; y: number } {
  const k = seenAt(zs);
  return { x: x * k, y: seenY(s, y, zs) };
}
