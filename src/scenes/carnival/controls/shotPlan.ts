/** Plans a shot along a line from the muzzle: the assisted angle, the point to aim the bolt at and its preview path. */

import { view } from '../../../utils/view';
import { BOLT_RADIUS } from '../carnival.data';
import { assistStrength, shotSpec } from '../level/levelShot';
import type { AimEntry } from './aimRules';
import type { FireHost } from './fire.types';
import { cageEntry, cagePreview } from './cagePreview';
import { CTL } from './controls.data';
import { previewPath, type Preview } from './previewRules';
import { straightTo } from '../onebomb/onebombRules';
import { skyCeiling } from '../freeaim/freeaimRules';
import { cuePickOn, entryStays, glide, meetable } from '../freeaim/depthPick';
import { isGoldThing } from '../duel/goldLive';
import { playBottom } from '../playArea';
import { depthFire, depthRange } from '../depthfire/DepthFire';
import {
  assistLine,
  cagePull,
  minReach,
  rangeFor,
  rayToBox,
  snapLanding,
  type Pt,
} from './slingRules';

export interface ShotPlan {
  readonly angle: number;
  readonly fixed: boolean;
  /** The point to hand the fire as an already-resolved aim. */
  readonly point: Pt;
  readonly preview: Preview;
  /** The line was turned onto the lit cage: the bolt flies over the rest. */
  readonly cageOnly: boolean;
  /** The creature the main bomb is aimed at (its centre ends the line), for the lock-on; null in the open. */
  readonly lock: AimEntry | null;
  /** Everything the plan could aim at, for the other bombs of a fan. */
  readonly entries: readonly AimEntry[];
}

/** The first shot with nothing to aim at stops this far from the muzzle, so the cupcake lands in view. */
const FIRST_FAR_PX = 520;

export function planShot(
  host: FireHost,
  shots: number,
  angle: number,
  forgiving: boolean,
  power = 1,
  launch: { curve?: number; ricochet?: boolean; dist?: number; keepId?: number } = {},
): ShotPlan {
  const origin = host.muzzle();
  // A landing point named by the player (the mouse's ring) is never replaced by the first shot's help.
  const first = shots === 0 && launch.dist === undefined;
  // Depth firing's arc for this pull sets the lead the targets are asked with.
  depthFire.live?.planning(power, launch.dist !== undefined, shots);
  const strength = first || forgiving ? 1 : assistStrength(host.runMs());
  const entries = host.assistTargets();
  let line = assistLine(origin, angle, entries, { first, strength, forgiving });
  // One bomb a throw: a click lands where it points; only what is under the landing draws it (below).
  if (straightTo(launch.dist, line.entry)) line = { angle, fixed: false, entry: null };
  // A lit cage takes the line even on the very first shot.
  const cage = host.cageTarget?.() ?? null;
  const caged = cage ? cagePull(origin, line.angle, cage, entries) : null;
  if (caged !== null) line = { angle: caged, fixed: false, entry: null };
  const spec = shotSpec(host.tier());
  const edge = rayToBox(origin, line.angle, view);
  // How far it lands comes from the pull (the lightest still clears the play line); a landing on or beside a target is drawn onto it.
  const reach = minReach(origin, line.angle, playBottom());
  const was = rangeFor(power, Math.max(origin.y - view.top, CTL.rangeMinPx), launch.curve, reach);
  const named = launch.dist === undefined ? undefined : Math.max(0, launch.dist);
  const on = line.entry?.t;
  const sky = on ? Math.hypot(on.x - origin.x, on.y - origin.y) : skyCeiling(origin, line.angle, entries);
  let dist = Math.min(edge, depthRange(host, line.angle, power, reach, was, named, sky));
  if (caged !== null && cage) dist = Math.hypot(cage.x - origin.x, cage.y - origin.y);
  else if ((first || isGoldThing(line.entry?.id)) && line.entry)
    dist = Math.hypot(line.entry.t.x - origin.x, line.entry.t.y - origin.y);
  else if (first) dist = Math.min(edge, FIRST_FAR_PX);
  else {
    const land = {
      x: origin.x + Math.cos(line.angle) * dist,
      y: origin.y + Math.sin(line.angle) * dist,
    };
    const snap = snapLanding(land, entries, launch.keepId);
    if (snap) {
      line = {
        angle: Math.atan2(snap.t.y - origin.y, snap.t.x - origin.x),
        fixed: !!snap.t.fixed,
        entry: snap,
      };
      dist = Math.hypot(snap.t.x - origin.x, snap.t.y - origin.y);
    }
  }
  // The cue follows the landing: a creature the line merely passes in front of is flown over, and option c's snap glides onto one at the landing.
  if (cuePickOn() && !first && caged === null) {
    const at = { x: origin.x + Math.cos(line.angle) * dist, y: origin.y + Math.sin(line.angle) * dist };
    const g = glide(at, entries);
    if (g.entry) {
      line = { angle: Math.atan2(g.at.y - origin.y, g.at.x - origin.x), fixed: false, entry: g.entry };
      dist = Math.hypot(g.at.x - origin.x, g.at.y - origin.y);
    } else if (!entryStays(at, line.entry)) line = { angle: line.angle, fixed: false, entry: null };
  }
  // A line on a prize is tested only against it: no creature on the way absorbs the bomb.
  const prizeId = line.entry?.t.prize ? line.entry.id : undefined;
  const things0 = host.hittables();
  const things = cuePickOn() && !first ? meetable(things0, { x: origin.x + Math.cos(line.angle) * dist, y: origin.y + Math.sin(line.angle) * dist }) : things0;
  const preview = previewPath(
    origin,
    line.angle,
    prizeId === undefined ? things : things.filter((h) => h.id === prizeId),
    {
      reach: BOLT_RADIUS,
      ricochet: (spec.ricochet || !!launch.ricochet) && !line.fixed,
      farPx: dist,
    },
  );
  const hit = preview.hit !== null;
  const land = {
    x: origin.x + Math.cos(line.angle) * dist,
    y: origin.y + Math.sin(line.angle) * dist,
  };
  const hitId = (preview.hit as { id?: number } | null)?.id;
  const hitEntry =
    preview.hit?.kind === 'target'
      ? (entries.find((e) => e.id === hitId && !e.t.fixed) ?? null)
      : null;
  const onEntry = ringOnBody(origin, land, preview, line.entry);
  const cageRing = caged !== null && cage ? cagePreview(origin, cage) : null;
  const ring = cageRing ?? onEntry ?? onHitBody(origin, preview, hitEntry);
  const lock = cageRing && cage ? cageEntry(cage) : onEntry ? line.entry : hitEntry;
  return {
    lock,
    entries,
    angle: line.angle,
    fixed: line.fixed,
    point: { x: origin.x + Math.cos(line.angle) * dist, y: origin.y + Math.sin(line.angle) * dist },
    preview: ring
      ? ring
      : hit
        ? preview
        : {
            ...preview,
            points: [
              origin,
              {
                x: origin.x + Math.cos(line.angle) * dist,
                y: origin.y + Math.sin(line.angle) * dist,
              },
            ],
            end: {
              x: origin.x + Math.cos(line.angle) * dist,
              y: origin.y + Math.sin(line.angle) * dist,
            },
          },
    cageOnly: caged !== null,
  };
}

/**
 * When the line reaches the creature it was aimed at, the ring stands on that creature's body (its
 * centre, led for its motion), not where the line first grazes its hit circle: the contact sits a
 * hit-radius short of the body, which read as the snap missing it. Null otherwise.
 */
export function ringOnBody(
  origin: Pt,
  land: Pt,
  preview: Preview,
  entry: {
    id: number;
    t: { x: number; y: number; r?: number; fixed?: boolean; prize?: boolean };
  } | null,
): Preview | null {
  if (!entry || (entry.t.fixed && !entry.t.prize) || preview.bounced) return null;
  const hitId = (preview.hit as { id?: number } | null)?.id;
  if (preview.hit !== null && hitId !== entry.id) return null;
  // Nothing in the way: only a bomb that lands on the body earns the ring there.
  const r = entry.t.r ?? 0;
  if (preview.hit === null && Math.hypot(land.x - entry.t.x, land.y - entry.t.y) > r) return null;
  const end = { x: entry.t.x, y: entry.t.y };
  return { ...preview, points: [origin, end], end };
}

/** A line that reaches a creature ends on that creature's centre, not where it first grazes the hit circle. */
function onHitBody(origin: Pt, preview: Preview, hit: AimEntry | null): Preview | null {
  if (!hit || preview.bounced) return null;
  const end = { x: hit.t.x, y: hit.t.y };
  return { ...preview, points: [origin, end], end };
}
