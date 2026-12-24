/**
 * The wave (phase 3) as pure rules: it rises at the aimed spot and its two crests run out along the
 * aimed height to the field's sides at `WAVE.speedPxS`; whatever stands in its band as a crest passes is
 * hit, once. Unit-tested in `tests/unit/payPhase3.test.ts`; drawn by `WaveFx.ts`.
 */

import { WAVE } from './payload4.data';

/** Where its two crests are `t` s after it rose at `x0`, held to the field's sides. */
export function crestsAt(
  x0: number,
  t: number,
  left: number,
  right: number,
): { l: number; r: number } {
  const d = WAVE.speedPxS * Math.max(0, t);
  return { l: Math.max(left, x0 - d), r: Math.min(right, x0 + d) };
}

/** Whether a thing at (x, y) of radius `r` is met by a crest that swept from `from` to `to` along height `y0` in band `band`. */
export function crestMeets(
  x: number,
  y: number,
  r: number,
  y0: number,
  band: number,
  from: number,
  to: number,
): boolean {
  const lo = Math.min(from, to) - r;
  const hi = Math.max(from, to) + r;
  return x >= lo && x <= hi && Math.abs(y - y0) <= band / 2 + r;
}

/** Whether a wave that rose at `x0` has run out of field both ways `t` s after. */
export function waveDone(x0: number, t: number, left: number, right: number): boolean {
  const c = crestsAt(x0, t, left, right);
  return c.l <= left && c.r >= right;
}
