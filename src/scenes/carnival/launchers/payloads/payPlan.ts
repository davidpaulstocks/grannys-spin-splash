/**
 * The launch plan of the `pay` payloads (pure, unit-tested): `planLaunch` builds today's plan and this
 * reshapes it, so what the preview shows is what the bombs will do. A volley gets its row of landings
 * (one balloon each, a ring each); a cluster its faint outer ring (how far its bomblets reach); a
 * roller its lane and the ring where it stops; a mega its big pulsing ring and aftershock; the four of
 * phase 2 what `payPlan2.ts` gives them.
 */

import type { AimEntry } from '../../controls/aimRules';
import { lockSet, type LockTarget } from '../../controls/lock/lockRules';
import type { Pt } from '../launcherRules';
import type { LauncherSpec } from '../launcher.types';
import { clusterReach } from './cluster';
import { rollLane } from './roller';
import { volleyLandings, volleyRings } from './volley';
import { VOLLEY } from './payload.data';
import { payPlan2, type Phase2Marks, type PlanField } from './payPlan2';
import { payPlan3 } from './payPlan3';
import { payPlan4, type Phase3Marks } from './payPlan4';
import { MACARON } from './payload3.data';
import type { DartAim } from './seeker';

/** What the preview adds for a payload beyond its rings. */
export type PayloadMarks =
  | {
      readonly kind: 'cluster';
      readonly x: number;
      readonly y: number;
      /** Its own splash, and how far its bomblets reach. */
      readonly inner: number;
      readonly outer: number;
    }
  | { readonly kind: 'roller'; readonly from: Pt; readonly to: Pt; readonly half: number }
  | {
      readonly kind: 'mega';
      readonly x: number;
      readonly y: number;
      readonly r: number;
      readonly after: number;
    }
  | Phase2Marks
  | Phase3Marks;

/** The parts of a launch plan the payloads reshape. */
export interface PlanParts {
  readonly plan: {
    readonly angle: number;
    readonly fixed: boolean;
    readonly cageOnly: boolean;
    readonly lock: AimEntry | null;
    readonly entries: readonly AimEntry[];
  };
  readonly point: Pt;
  readonly rings: readonly Pt[];
  readonly endRadius: number;
  readonly end: Pt;
  readonly locks: readonly LockTarget[];
  readonly shots?: readonly Pt[];
  readonly darts?: readonly DartAim[];
  /** A rapid's walking line, one bomb a landing (round 3). */
  readonly walk?: readonly Pt[];
  readonly marks?: PayloadMarks | null;
}

/** The whole screen, for a plan laid with no field given (tests). */
const ANY_FIELD: PlanField = { top: 0, left: -Infinity, right: Infinity };
/** A landing is kept this far inside the field's sides, px. */
const EDGE_PAD_PX = 30;

/** Point `p` held inside the field's sides. */
function keepIn(p: Pt, field: PlanField): Pt {
  return {
    x: Math.max(field.left + EDGE_PAD_PX, Math.min(field.right - EDGE_PAD_PX, p.x)),
    y: p.y,
  };
}

/** Reshapes plan `lp` for launcher `spec` thrown from `origin` into `field` (only the `pay` payloads change it). */
export function payPlan<T extends PlanParts>(
  lp: T,
  spec: LauncherSpec,
  origin: Pt,
  field: PlanField = ANY_FIELD,
): T {
  const at = lp.point;
  const angle = lp.plan.angle;
  // A shot pulled onto the cage or a fixture keeps its one point: its target is that one thing.
  const single = lp.plan.cageOnly || lp.plan.fixed;
  // The Macaron Blaster's row is the volley's, wider and kept on the screen (each of its macarons
  // bursts where it lands).
  if ((spec.id === 'volley' || spec.id === 'macaron') && !single) {
    const n = spec.count ?? VOLLEY.countByStage[0];
    const row = volleyLandings(at, angle, n, spec.id === 'macaron' ? MACARON.spacingPx : undefined);
    const shots = spec.id === 'macaron' ? row.map((p) => keepIn(p, field)) : row;
    const rings = volleyRings(shots, at);
    return { ...lp, shots, rings, locks: lockSet(lp.plan.lock, rings, lp.plan.entries) };
  }
  if (spec.id === 'cluster')
    return {
      ...lp,
      marks: {
        kind: 'cluster',
        x: lp.end.x,
        y: lp.end.y,
        inner: spec.splash,
        outer: clusterReach(spec.bomblet ?? 0),
      },
    };
  if (spec.id === 'roller' && !single) {
    const dist = Math.hypot(at.x - origin.x, at.y - origin.y);
    const lane = rollLane(origin, angle, dist, spec.size);
    return {
      ...lp,
      endRadius: 0,
      rings: [lane.to],
      locks: lockSet(lp.plan.lock, [], lp.plan.entries),
      marks: { kind: 'roller', from: lane.from, to: lane.to, half: lane.half },
    };
  }
  if (spec.id === 'mega')
    return {
      ...lp,
      marks: {
        kind: 'mega',
        x: lp.end.x,
        y: lp.end.y,
        r: spec.splash,
        after: spec.aftershock ?? 0,
      },
    };
  return (
    payPlan2(lp, spec, origin, field) ??
    payPlan3(lp, spec, origin) ??
    payPlan4(lp, spec, origin, field) ??
    lp
  );
}
