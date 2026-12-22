/** Plans a shot along a line from the muzzle: the assisted angle, the point to aim the bolt at and its preview path. */

import { view } from '../../../utils/view';
import { BOLT_RADIUS } from '../carnival.data';
import { assistStrength, tierSpec } from '../powerRules';
import type { FireHost } from './fire.types';
import { CTL } from './controls.data';
import { previewPath, type Preview } from './previewRules';
import { assistLine, cagePull, rayToBox, type Pt } from './slingRules';

export interface ShotPlan {
  readonly angle: number;
  readonly fixed: boolean;
  /** The point to hand the fire as an already-resolved aim. */
  readonly point: Pt;
  readonly preview: Preview;
  /** The line was turned onto the lit cage: the bolt flies over the rest. */
  readonly cageOnly: boolean;
}

/** The first shot with nothing to aim at stops this far from the muzzle, so the cupcake lands in view. */
const FIRST_FAR_PX = 520;

export function planShot(
  host: FireHost,
  shots: number,
  angle: number,
  forgiving: boolean,
): ShotPlan {
  const origin = host.muzzle();
  const first = shots === 0;
  const strength = first || forgiving ? 1 : assistStrength(host.runMs());
  const entries = host.assistTargets();
  let line = assistLine(origin, angle, entries, { first, strength, forgiving });
  const cage = first ? null : host.cageTarget?.();
  const caged = cage ? cagePull(origin, line.angle, cage, entries) : null;
  if (caged !== null) line = { angle: caged, fixed: false, entry: null };
  const spec = tierSpec(host.tier());
  const preview = previewPath(origin, line.angle, host.hittables(), {
    reach: BOLT_RADIUS,
    ricochet: spec.ricochet && !line.fixed,
  });
  const edge = rayToBox(origin, line.angle, view);
  const dist =
    caged !== null && cage
      ? Math.hypot(cage.x - origin.x, cage.y - origin.y)
      : line.entry
        ? Math.hypot(line.entry.t.x - origin.x, line.entry.t.y - origin.y)
        : first
          ? Math.min(edge, FIRST_FAR_PX)
          : Math.min(edge, CTL.farPx);
  return {
    angle: line.angle,
    fixed: line.fixed,
    point: { x: origin.x + Math.cos(line.angle) * dist, y: origin.y + Math.sin(line.angle) * dist },
    preview,
    cageOnly: caged !== null,
  };
}
