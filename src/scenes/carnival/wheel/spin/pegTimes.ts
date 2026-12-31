/** When each peg passes the pointer, worked out before the spin starts so its sounds can be laid ahead (pure, unit-tested). */

import { spinBase, type SpinPlan } from './finishRules';

const TAU = Math.PI * 2;
/** Halvings of the search: under a hundredth of a millisecond over any spin. */
const STEPS = 20;

/** The ms into the plan of every peg, in order. */
export function pegTimes(q: SpinPlan): number[] {
  const seg = TAU / q.n;
  const out: number[] = [];
  // Peg k is under the pointer at (k - 1/2) cards of turn.
  for (let k = Math.floor(q.from / seg + 0.5) + 1; (k - 0.5) * seg <= q.to; k++) {
    const goal = (k - 0.5) * seg;
    let lo = 0;
    let hi = q.ms;
    for (let i = 0; i < STEPS; i++) {
      const mid = (lo + hi) / 2;
      if (spinBase(q, mid) >= goal) hi = mid;
      else lo = mid;
    }
    out.push(hi);
  }
  return out;
}
