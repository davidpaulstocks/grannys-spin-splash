/** The idle cue's pure rules (unit-tested): when it is due, and which creature it points at. */

import { IDLE_CUE } from './phone1.data';

/** The cue is due once `sinceThrowMs` of play has passed with no throw: sooner (`firstMs`) before the very first throw, `IDLE_CUE.afterMs` later. */
export function cueDue(
  sinceThrowMs: number,
  shots: number,
  firstMs: number = IDLE_CUE.firstMs,
): boolean {
  return sinceThrowMs >= (shots === 0 ? firstMs : IDLE_CUE.afterMs);
}

export interface Spot {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

/** The creature nearest `from` that is inside the screen box (null when none): the one the cue points at. */
export function nearestOnScreen(
  spots: readonly Spot[],
  from: { x: number; y: number },
  box: { left: number; right: number; top: number; bottom: number },
): Spot | null {
  let best: Spot | null = null;
  let bestD = Infinity;
  for (const s of spots) {
    if (s.x < box.left || s.x > box.right || s.y < box.top || s.y > box.bottom) continue;
    const d = Math.hypot(s.x - from.x, s.y - from.y);
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

/** The ring's scale at `ms`: a slow breath around 1. */
export const ringPulse = (ms: number): number =>
  1 + 0.12 * Math.sin((ms / 1000) * Math.PI * 2 * IDLE_CUE.pulseHz);
