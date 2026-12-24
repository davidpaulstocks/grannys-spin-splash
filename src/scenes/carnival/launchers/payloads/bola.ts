/**
 * The bola (phase 3) as pure rules: two balloons on a spinning water-rope make a bar the width of its
 * stage, so it hits whatever its bar sweeps (its reach is half the bar); it passes through
 * `BOLA.pierce` things, and wraps the first big one (a boss, a giant, or a thing whose hit circle is at
 * least `BOLA.bigRadiusPx`) for `BOLA.wrapHits` more hits. Unit-tested in `tests/unit/payPhase3.test.ts`.
 */

import { BOLT_RADIUS } from '../../carnival.data';
import { BOLA } from './payload4.data';

/** The reach multiple that makes a bolt of size `size` sweep a bar `bar` px wide (`_fly`'s reach is `BOLT_RADIUS × size × reachMul`). */
export function bolaReachMul(bar: number, size: number): number {
  return bar / 2 / (BOLT_RADIUS * Math.max(0.01, size));
}

/** Whether a thing is big enough to be wrapped: a boss, a giant, or its hit circle at least `BOLA.bigRadiusPx`. */
export function isBig(h: { readonly r: number; readonly ref: unknown }): boolean {
  const t = h.ref as { isBoss?: boolean; def?: { kind?: string } } | null;
  return !!t?.isBoss || t?.def?.kind === 'giant' || h.r >= BOLA.bigRadiusPx;
}
