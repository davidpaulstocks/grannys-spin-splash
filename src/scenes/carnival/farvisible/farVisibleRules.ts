/** Pure rules of the far-visibility fix (data in `farVisible.data.ts`). */

import { FAR_VISIBLE, farVisibleOn } from './farVisible.data';

/** The row a creature arrives by: the far-visible one for an ordinary creature when the fix is on, else `row` itself. */
export function arrivalRow<
  R extends { fromScale: number; ms: number; fromSolid: number; back: number; solidMs?: number },
>(row: R, isBoss: boolean, on: boolean = farVisibleOn()): R {
  return on && !isBoss ? ({ ...row, ...FAR_VISIBLE.arrive } as R) : row;
}

/** A creature's drawn size (a share of its own) kept at least `minSize` when the fix is on. */
export function floorSize(share: number, on: boolean = farVisibleOn()): number {
  return on ? Math.max(share, FAR_VISIBLE.minSize) : share;
}

/** The gain on the sun's beams and the low mist (1 with the fix off). */
export const airGain = (on: boolean = farVisibleOn()): { beam: number; mist: number } =>
  on ? { beam: FAR_VISIBLE.beamGain, mist: FAR_VISIBLE.mistGain } : { beam: 1, mist: 1 };
