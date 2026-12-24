/**
 * The launch plan of the phase-2 payloads (pure, unit-tested in `tests/unit/paySeekerGeyser.test.ts`
 * and `payStickyBoomerang.test.ts`), after `payPlan` has handled phase 1: what the preview shows is what
 * the bombs will do. A seeker gets its darts (one a creature, spares at the aimed spot) and brackets on
 * each creature; a geyser its ring and faint columns up to the top of the field; a sticky blob a small
 * ring with a dashed rim as wide as it catches; a boomerang its D-shaped loop of dots.
 */

import { LOCK, type LockTarget } from '../../controls/lock/lockRules';
import type { Pt } from '../launcherRules';
import type { LauncherSpec } from '../launcher.types';
import { loopPoints, makeLoop } from './boomerang';
import { columnXs } from './geyser';
import { GEYSER, SEEKER, STICKY } from './payload2.data';
import type { PlanParts } from './payPlan';
import { seekerAims, seekerLocks } from './seeker';

/** What the preview adds for a phase-2 payload, or a round-3 rapid's walking line. */
export type Phase2Marks =
  | {
      readonly kind: 'seeker';
      /** Brackets the lock-on has no slot for (it shows the first `LOCK.maxSlots`). */
      readonly extra: readonly LockTarget[];
    }
  | {
      readonly kind: 'geyser';
      readonly xs: readonly number[];
      readonly foot: number;
      readonly top: number;
    }
  | { readonly kind: 'sticky'; readonly x: number; readonly y: number; readonly r: number }
  | { readonly kind: 'boomerang'; readonly points: readonly Pt[] }
  | { readonly kind: 'walk'; readonly points: readonly Pt[] };

/** The field a plan is laid in: its top (a geyser's columns reach it) and its sides. */
export interface PlanField {
  readonly top: number;
  readonly left: number;
  readonly right: number;
  /** The play line (a pinball drains there); absent: the launcher's height. */
  readonly bottom?: number;
}

/** Reshapes plan `lp` for a phase-2 launcher `spec` thrown from `origin`; null for any other payload. */
export function payPlan2<T extends PlanParts>(
  lp: T,
  spec: LauncherSpec,
  origin: Pt,
  field: PlanField,
): T | null {
  // A shot pulled onto the cage or a fixture keeps its one point: its target is that one thing.
  const single = lp.plan.cageOnly || lp.plan.fixed;
  if (spec.id === 'seeker' && !single) {
    const n = spec.count ?? SEEKER.countByStage[0];
    const darts = seekerAims(lp.point, lp.plan.lock, lp.plan.entries, n);
    const locks = seekerLocks(darts, lp.plan.entries);
    return { ...lp, darts, locks, marks: { kind: 'seeker', extra: locks.slice(LOCK.maxSlots) } };
  }
  if (spec.id === 'geyser') {
    const n = single ? 1 : (spec.count ?? 1);
    const xs = columnXs(lp.end.x, n, GEYSER.spacingPx, field.left, field.right);
    return { ...lp, marks: { kind: 'geyser', xs, foot: lp.end.y, top: field.top } };
  }
  if (spec.id === 'sticky')
    return {
      ...lp,
      endRadius: 0,
      marks: { kind: 'sticky', x: lp.end.x, y: lp.end.y, r: spec.catchPx ?? STICKY.catchPx },
    };
  if (spec.id === 'boomerang')
    return {
      ...lp,
      endRadius: 0,
      marks: { kind: 'boomerang', points: loopPoints(makeLoop(origin, lp.point)) },
    };
  return null;
}
