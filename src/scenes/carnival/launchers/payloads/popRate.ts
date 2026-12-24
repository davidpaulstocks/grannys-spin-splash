/**
 * A simple model of pops a second against a standard crowd (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md
 * section 3.3, "Slow engines hit wide"): pure, read only by the tests (`tests/unit/paySlowWide.test.ts`)
 * and the balance read-out. It is a model, not the game: the crowd stands still, every creature pops in
 * one splash, and a shot is aimed at the middle of it from straight below.
 *
 * The crowd: creatures of the smallest hit circle (`MIN_HIT_RADIUS`) with centres 90 px apart, in a row
 * across the throw and in a 5 by 5 grid. Pops a shot = the distinct creatures it touches: a bomb the one
 * it lands on, a splash or puddle every edge within its radius (at most eight a splash, as in play), a
 * fan or a volley one a landing (and their splashes), a bouncer one more a hop, a piercer every one on
 * its line to 150 px past the aim, a rapid burst one (its bombs land on one spot), a cluster its splash
 * and each bomblet's, a roller its lane (with its bowling splash) and its end splash, a mega its splash
 * and its aftershock, the phase-2 payloads as `popRatePhase2.ts` models them, and a slow engine's
 * splash where each bolt ends. Pops a second = the mean of the row and the grid over the launcher's
 * engine beat (`ENGINES[engine].beatMs`).
 */

import { BOLT_RADIUS, MIN_HIT_RADIUS } from '../../carnival.data';
import { RICOCHET_RANGE } from '../../power.data';
import { PIERCE_EXTRA_PX } from '../planLaunch';
import { fanLandings, fanOffsets, inRadius, type Pt, type Spot } from '../launcherRules';
import type { LauncherSpec } from '../launcher.types';
import { clusterHops } from './cluster';
import { rollLane, inLane } from './roller';
import { volleyLandings } from './volley';
import { VOLLEY } from './payload.data';
import { phase2Pops } from './popRatePhase2';

/** The standard crowd. */
export const CROWD = {
  spacingPx: 90,
  radiusPx: MIN_HIT_RADIUS,
  /** The row's length and the grid's half width, in creatures. */
  rowHalf: 10,
  gridHalf: 2,
  /** How far below the middle creature the shot leaves from, px. */
  throwPx: 520,
} as const;

export type CrowdKind = 'row' | 'grid';

/** The crowd as spots: the middle creature (id 0) at the origin, the shot coming from below. */
export function crowdOf(kind: CrowdKind): Spot[] {
  const s = CROWD.spacingPx;
  const r = CROWD.radiusPx;
  const out: Spot[] = [];
  if (kind === 'row')
    for (let i = -CROWD.rowHalf; i <= CROWD.rowHalf; i++)
      out.push({ x: i * s, y: 0, r, id: out.length });
  else
    for (let j = -CROWD.gridHalf; j <= CROWD.gridHalf; j++)
      for (let i = -CROWD.gridHalf; i <= CROWD.gridHalf; i++)
        out.push({ x: i * s, y: j * s, r, id: out.length });
  // The middle creature first, so a shot aimed at the origin lands on id 0.
  return out.sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
}

/** Records the creature a bomb landing at `p` touches (the nearest within its reach), if any. */
function direct(spots: readonly Spot[], p: Pt, reach: number, hit: Set<number>): void {
  let best: Spot | null = null;
  let bestD = Infinity;
  for (const s of spots) {
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (!hit.has(s.id) && d <= s.r + reach && d < bestD) {
      best = s;
      bestD = d;
    }
  }
  if (best) hit.add(best.id);
}

/** Records every creature a splash of `radius` at `p` reaches (at most eight, as `inRadius` in play). */
function splash(spots: readonly Spot[], p: Pt, radius: number, hit: Set<number>): void {
  if (radius <= 0) return;
  for (const s of inRadius(spots, p.x, p.y, radius, hit)) hit.add(s.id);
}

/** The distinct creatures of crowd `kind` one shot of `spec` pops. */
export function popsPerShot(spec: LauncherSpec, kind: CrowdKind): number {
  const spots = crowdOf(kind);
  const hit = new Set<number>();
  const reach = BOLT_RADIUS * spec.size;
  const origin = { x: 0, y: CROWD.throwPx };
  const up = -Math.PI / 2;
  const at = { x: 0, y: 0 };
  /** Where each bolt of the shot ends (a slow engine splashes there, once a bolt). */
  const ends: Pt[] = [];
  const land = (p: Pt): void => {
    direct(spots, p, reach, hit);
    splash(spots, p, spec.splash, hit);
  };
  const model = {
    spots,
    origin,
    at,
    hit,
    ends,
    splash: (p: Pt, r: number) => splash(spots, p, r, hit),
    direct: (p: Pt) => direct(spots, p, reach, hit),
  };
  if (phase2Pops(spec, model)) {
    // A seeker, geyser, sticky blob, boomerang, walking rapid or Macaron row (`popRatePhase2.ts`).
  } else if (spec.id === 'volley') {
    for (const p of volleyLandings(at, up, spec.count ?? VOLLEY.countByStage[0] ?? 1)) land(p);
  } else if (spec.id === 'cluster') {
    land(at);
    const box = { left: -1e4, right: 1e4, top: -1e4, bottom: 1e4 };
    for (const p of clusterHops(0, 0, spec.count ?? 0, up, box))
      splash(spots, p, spec.bomblet ?? 0, hit);
  } else if (spec.id === 'roller') {
    const lane = rollLane(origin, up, CROWD.throwPx, spec.size);
    for (const s of spots)
      if (inLane(lane, s.x, s.y, s.r)) {
        hit.add(s.id);
        splash(spots, s, spec.bowl ?? 0, hit);
      }
    splash(spots, lane.to, spec.splash, hit);
    ends.push(lane.to);
  } else if (spec.id === 'mega') {
    land(at);
    splash(spots, at, spec.aftershock ?? 0, hit);
  } else if (spec.pierce > 0) {
    const end = { x: 0, y: -PIERCE_EXTRA_PX };
    const lane = { from: origin, to: end, half: reach };
    for (const s of spots)
      if (inLane(lane, s.x, s.y, s.r)) {
        hit.add(s.id);
        splash(spots, s, spec.splash, hit);
      }
    ends.push(end);
  } else if (spec.puddleS > 0) {
    land(at);
    splash(spots, at, spec.puddleR, hit);
    ends.push(at);
  } else {
    const offsets = fanOffsets(spec.fan, spec.fanStep);
    const landings = fanLandings(origin, up, CROWD.throwPx, offsets);
    for (const p of landings) land(p);
    // A bouncer hops on to the nearest creature it has not touched, once a bounce.
    let from: Pt = at;
    for (let k = 0; k < spec.bounces; k++) {
      const next = spots
        .filter((s) => !hit.has(s.id) && Math.hypot(s.x - from.x, s.y - from.y) <= RICOCHET_RANGE)
        .sort(
          (a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y),
        )[0];
      if (!next) break;
      land(next);
      from = next;
    }
    if (spec.bounces > 0) ends.push(from);
    else ends.push(...landings);
  }
  for (const p of ends) splash(spots, p, spec.landSplash ?? 0, hit);
  return hit.size;
}

/** Pops a second of `spec` fired every `beatMs`: the mean of the row and the grid over the beat. */
export function popsPerSecond(spec: LauncherSpec, beatMs: number): number {
  const shot = (popsPerShot(spec, 'row') + popsPerShot(spec, 'grid')) / 2;
  return (shot * 1000) / Math.max(1, beatMs);
}
