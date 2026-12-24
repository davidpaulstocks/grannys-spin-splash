/**
 * The vortex (phase 3) as pure rules: what its whirl takes (a plain creature whose body is within its
 * reach of the centre), and how far toward the centre it has drawn one `t` s in (eased, never all the
 * way). Unit-tested in `tests/unit/payPhase3.test.ts`; drawn by `VortexFx.ts`.
 */

import { VORTEX } from './payload4.data';

/** Whether a thing at (x, y) of radius `r` is taken by a whirl at (cx, cy) reaching `radius`. */
export function inWhirl(
  x: number,
  y: number,
  r: number,
  cx: number,
  cy: number,
  radius: number,
): boolean {
  return Math.hypot(x - cx, y - cy) - r <= radius;
}

/** The share of the way to the centre a creature has been drawn `t` s into a whirl of `seconds`. */
export function pullShare(t: number, seconds: number = VORTEX.seconds): number {
  const k = Math.max(0, Math.min(1, t / Math.max(1e-6, seconds)));
  return VORTEX.pullShare * k * k * (3 - 2 * k);
}

/** The offset that draws a creature whose motion puts it at (x, y) toward (cx, cy) by `share`. */
export function pullOffset(
  x: number,
  y: number,
  cx: number,
  cy: number,
  share: number,
): { x: number; y: number } {
  return { x: (cx - x) * share, y: (cy - y) * share };
}
