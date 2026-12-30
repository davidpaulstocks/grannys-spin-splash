/** The first minute's pure rules: whether it runs, where a friendly creature stands, whether a bush is central enough to rise from. */

import { featureOn } from '../../../systems/featureSwitch';
import { FIRSTMIN, FIRSTMIN_ON, FIRSTMIN_PARAM } from './firstmin.data';

/** The switch, read once a call (`?firstmin=0` in a test build). */
export const firstminOn = (): boolean => featureOn(FIRSTMIN_PARAM, FIRSTMIN_ON);

export interface Lanes {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** Where the n-th friendly creature stands in `lanes`: spread across the middle, low in the allowed zone (`rnd` 0..1 jitters it a little). */
export function friendlySpot(lanes: Lanes, n: number, rnd: number): { x: number; y: number } {
  const [x0, x1] = FIRSTMIN.friendly.x;
  const [y0, y1] = FIRSTMIN.friendly.y;
  const w = lanes.right - lanes.left;
  const h = lanes.bottom - lanes.top;
  const cols = FIRSTMIN.friendly.count;
  const slot = cols > 1 ? (n % cols) / (cols - 1) : 0.5;
  const jitter = (rnd - 0.5) * 0.06;
  const row = n % 2 === 0 ? 0.35 : 0.8;
  return {
    x: lanes.left + w * (x0 + (x1 - x0) * Math.min(1, Math.max(0, slot + jitter))),
    y: lanes.top + h * (y0 + (y1 - y0) * row),
  };
}

/** Whether a path is steady enough to stand a creature on a spot. */
export const steady = (behaviour: string): boolean =>
  (FIRSTMIN.friendly.behaviours as readonly string[]).includes(behaviour);

/** A bush at `x` is central enough to rise from in lanes `left`..`right`. */
export function bushCentral(x: number, left: number, right: number): boolean {
  const mid = (left + right) / 2;
  return Math.abs(x - mid) <= (right - left) * FIRSTMIN.lesson.bushMaxOffShare;
}
