/**
 * The launch plan of round 3 (pure, unit-tested in `tests/unit/payRapidMacaron.test.ts`), after
 * `payPlan` and `payPlan2`: a rapid's walking line, from the aimed spot on along the throw, one bomb
 * a landing, and the short dotted line its preview draws beyond the ring. (The Macaron Blaster's
 * row is the volley's, laid by `payPlan`.)
 */

import type { Pt } from '../launcherRules';
import type { LauncherSpec } from '../launcher.types';
import type { PlanParts } from './payPlan';
import { walkLandings } from './rapidWalk';

/** Reshapes plan `lp` for a rapid thrown from `origin`; null for any other payload. */
export function payPlan3<T extends PlanParts>(lp: T, spec: LauncherSpec, origin: Pt): T | null {
  // A shot pulled onto the cage or a fixture keeps its one point: its target is that one thing.
  if (spec.id !== 'rapid' || spec.burst <= 1 || lp.plan.cageOnly || lp.plan.fixed) return null;
  const walk = walkLandings(origin, lp.point, spec.burst);
  return { ...lp, walk, marks: { kind: 'walk', points: walk } };
}
