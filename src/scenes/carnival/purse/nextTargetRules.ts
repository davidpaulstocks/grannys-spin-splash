/**
 * The next target's entrance as pure rules (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 6.2; unit-tested in
 * `tests/unit/nextTarget.test.ts`). `ms` is the time since the entrance began (the catch plus
 * `NEXT.atMs`): negative before it. The shape's pop, the pour into the bar, the tag's drop and swing.
 */

import { NEXT } from './purse.data';

/** A back ease out (overshoots a little before it settles), 0 to 1. */
function backOut(t: number, s = 1.7): number {
  const c = Math.min(1, Math.max(0, t)) - 1;
  return 1 + c * c * ((s + 1) * c + s);
}

/** The next launcher's shape in the ring: 0 (not there) before the entrance, then a pop to 1. */
export function shapeIn(ms: number): number {
  return ms < 0 ? 0 : backOut(ms / NEXT.popMs);
}

/** How much of the gold left over has poured into the bar, 0 to 1 (eased). */
export function pourShare(ms: number): number {
  if (ms <= 0) return 0;
  const k = Math.min(1, ms / NEXT.pourMs);
  return 1 - (1 - k) * (1 - k);
}

/** The price tag: hidden before the entrance, then it drops onto the ring (dy, up is negative) and swings once (rot). */
export function tagDrop(ms: number): { on: boolean; dy: number; rot: number } {
  if (ms < 0) return { on: false, dy: 0, rot: 0 };
  const k = Math.min(1, ms / NEXT.tagMs);
  const left = 1 - Math.min(1, k / 0.45);
  const dy = left > 0 ? -NEXT.tagDropPx * left * left : 0;
  const rot = k >= 1 ? 0 : NEXT.tagSwing * Math.sin(k * Math.PI * 2) * (1 - k);
  return { on: true, dy, rot };
}
