/** Plans a launch: the sling's shot plan reshaped by the blaster's launcher (fan rings, a bounce's hop, a piercer's long line, the splash ring). */

import { view } from '../../../utils/view';
import { playBottom } from '../playArea';
import { RICOCHET_RANGE } from '../power.data';
import type { FireHost } from '../controls/fire.types';
import { planShot, type ShotPlan } from '../controls/shotPlan';
import { rayToBox } from '../controls/slingRules';
import { lockSet, type LockTarget } from '../controls/lock/lockRules';
import { fanLandings, fanOffsets, hopTarget, type Pt, type Spot } from './launcherRules';
import type { LauncherSpec } from './launcher.types';
import { payPlan, type PayloadMarks } from './payloads/payPlan';
import type { DartAim } from './payloads/seeker';
import { depthFire, depthRange } from '../depthfire/DepthFire';

/** A piercer's line runs this far past the first thing it touches, so it can cross the next. */
export const PIERCE_EXTRA_PX = 150;

export interface LaunchPlan {
  readonly plan: ShotPlan;
  /** The point handed to the fire as the main landing. */
  readonly point: Pt;
  /** Angle offsets of the fan, one bomb each. */
  readonly spread: readonly number[];
  /** Rings for the other bombs of a fan. */
  readonly rings: readonly Pt[];
  /** The radius the end ring stands for (splash or puddle), px; 0 for a plain ring. */
  readonly endRadius: number;
  /** The end of the shown line (a bounce's hop is its last point). */
  readonly end: Pt;
  readonly points: readonly Pt[];
  /** The creatures that wear brackets: the main bomb's, then the fan's others (up to three). */
  readonly locks: readonly LockTarget[];
  /** With the `pay` arm on: a volley's landings (one balloon each), a seeker's darts, and what the preview adds. */
  readonly shots?: readonly Pt[];
  readonly darts?: readonly DartAim[];
  readonly walk?: readonly Pt[];
  readonly marks?: PayloadMarks | null;
}

/** Plans a release at `angle` and `power`: everything the preview shows is what the bombs will do. */
export function planLaunch(
  host: FireHost,
  shots: number,
  angle: number,
  forgiving: boolean,
  power: number,
  spec: LauncherSpec,
  landAt?: number,
  keepId?: number,
): LaunchPlan {
  const origin = host.muzzle();
  const plan = planShot(host, shots, angle, forgiving, power, {
    curve: spec.rangeCurve,
    ricochet: spec.bounces > 0,
    ...(landAt !== undefined ? { dist: landAt } : {}),
    ...(keepId !== undefined ? { keepId } : {}),
  });
  let point = plan.point;
  let points: Pt[] = [...plan.preview.points];
  let end = plan.preview.end;
  if (spec.pierce > 0 && plan.preview.hit && !plan.cageOnly) {
    const d = Math.hypot(point.x - origin.x, point.y - origin.y);
    const edge = rayToBox(origin, plan.angle, view);
    const past = d + PIERCE_EXTRA_PX;
    const long = Math.min(edge, Math.max(d, depthRange(host, plan.angle, 1, d, past, past)));
    point = {
      x: origin.x + Math.cos(plan.angle) * long,
      y: origin.y + Math.sin(plan.angle) * long,
    };
    points = [origin, point];
    end = point;
  } else if (spec.bounces > 0 && !plan.preview.bounced && !plan.cageOnly) {
    const spots: Spot[] = host
      .hittables()
      .filter((h) => h.kind === 'target' && h !== plan.preview.hit)
      .map((h) => ({ x: h.x, y: h.y, r: h.r, id: h.id }));
    const next = hopTarget(spots, end.x, end.y, RICOCHET_RANGE, new Set());
    if (next) {
      const a = Math.atan2(next.y - end.y, next.x - end.x);
      end = { x: next.x - Math.cos(a) * next.r, y: next.y - Math.sin(a) * next.r };
      points = [...points, end];
    }
  }
  const spread = fanOffsets(spec.fan, spec.fanStep);
  const dist = Math.hypot(point.x - origin.x, point.y - origin.y);
  const all = fanLandings(origin, plan.angle, dist, spread);
  const mid = Math.floor((all.length - 1) / 2);
  const rings = all.filter((_, i) => i !== mid);
  if (all.length > 1 && all.length % 2 === 0) end = all[mid] as Pt;
  const lp: LaunchPlan = {
    plan,
    point,
    spread,
    rings,
    endRadius: Math.max(spec.splash, spec.puddleS > 0 ? spec.puddleR : 0),
    end,
    points,
    locks: lockSet(plan.lock, rings, plan.entries),
  };
  // The `pay` arm's payloads reshape it: a volley's row, a cluster's reach, a roller's lane, a mega's
  // rings, a seeker's darts, a geyser's columns, a sticky blob's rim, a boomerang's loop.
  const field = { top: view.top, left: view.left, right: view.right, bottom: playBottom() };
  const done = spec.pay ? payPlan(lp, spec, origin, field) : lp;
  return depthFire.live?.bend(done, origin, spec) ?? done;
}
