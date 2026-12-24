/**
 * The pops-a-second model's shot of each phase-2 payload and of round 3's (pure; the model and its
 * crowd are in `popRate.ts`): a seeker's darts take a creature each (the aimed one, then the nearest to
 * the aimed spot) with their splash; a geyser's burst at its foot and every creature its columns stand
 * in (the crowd stands still, so what would cross a column later is not counted); a sticky blob what
 * touches its reach (at most `STICKY.maxCaught`); a boomerang everything within its reach along its
 * loop; a walking rapid what each bomb of its line lands on and splashes (with the arm on only); the
 * Macaron Blaster's row, each macaron with its splash and its small ones'.
 */

import { BOLT_RADIUS } from '../../carnival.data';
import type { LauncherSpec } from '../launcher.types';
import type { Pt, Spot } from '../launcherRules';
import { loopPoints, makeLoop } from './boomerang';
import { clusterHops } from './cluster';
import { columnXs, inColumn } from './geyser';
import { BOOMERANG, GEYSER, SEEKER, STICKY } from './payload2.data';
import { MACARON } from './payload3.data';
import { phase3Pops } from './popRatePhase3';
import { walkLandings } from './rapidWalk';
import { touches } from './sticky';
import { volleyLandings } from './volley';

/** One modelled shot: the crowd, where it is thrown from and at, and what it has popped so far. */
export interface ModelShot {
  readonly spots: readonly Spot[];
  readonly origin: Pt;
  readonly at: Pt;
  readonly hit: Set<number>;
  /** Where each bolt of the shot ends (a slow engine splashes there). */
  readonly ends: Pt[];
  /** Records every creature a splash of `radius` at `p` reaches. */
  splash(p: Pt, radius: number): void;
  /** Records the creature a bomb landing at `p` touches. */
  direct(p: Pt): void;
}

/** Anywhere: the model's crowd is never near the screen's edge. */
const OPEN = { left: -1e4, right: 1e4, top: -1e4, bottom: 1e4 } as const;

const dist = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);

/** How far from a line piece a creature's centre is, px. */
function offSegment(s: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((s.x - a.x) * dx + (s.y - a.y) * dy) / len2));
  return Math.hypot(s.x - (a.x + dx * t), s.y - (a.y + dy * t));
}

/** Pops shot `m` of a phase-2 payload `spec`; false (and nothing popped) for any other payload. */
export function phase2Pops(spec: LauncherSpec, m: ModelShot): boolean {
  if (spec.id === 'seeker') {
    const n = spec.count ?? SEEKER.countByStage[0] ?? 1;
    const order = [...m.spots].sort((a, b) => dist(a, m.at) - dist(b, m.at));
    for (const s of order.slice(0, n)) {
      m.hit.add(s.id);
      m.splash(s, spec.splash);
      m.ends.push(s);
    }
    return true;
  }
  if (spec.id === 'geyser') {
    m.splash(m.at, spec.splash);
    const xs = columnXs(m.at.x, spec.count ?? 1, GEYSER.spacingPx, -Infinity, Infinity);
    for (const x of xs)
      for (const s of m.spots) if (inColumn(s.x, s.y, s.r, x, m.at.y, -Infinity)) m.hit.add(s.id);
    return true;
  }
  if (spec.id === 'sticky') {
    const r = spec.catchPx ?? STICKY.catchPx;
    const caught = m.spots
      .filter((s) => touches(s, m.at.x, m.at.y, r))
      .sort((a, b) => dist(a, m.at) - dist(b, m.at))
      .slice(0, STICKY.maxCaught);
    for (const s of caught) m.hit.add(s.id);
    return true;
  }
  if (spec.id === 'rapid' && spec.pay) {
    for (const p of walkLandings(m.origin, m.at, spec.burst)) {
      m.direct(p);
      m.splash(p, spec.splash);
      m.ends.push(p);
    }
    return true;
  }
  if (spec.id === 'macaron') {
    const angle = Math.atan2(m.at.y - m.origin.y, m.at.x - m.origin.x);
    for (const p of volleyLandings(m.at, angle, spec.count ?? 1, MACARON.spacingPx)) {
      m.direct(p);
      m.splash(p, spec.splash);
      for (const q of clusterHops(p.x, p.y, spec.bomblets ?? 0, angle, OPEN, MACARON.hopShare))
        m.splash(q, spec.bomblet ?? 0);
    }
    return true;
  }
  if (spec.id === 'boomerang') {
    const reach = BOLT_RADIUS * spec.size * BOOMERANG.reachMul;
    const pts = loopPoints(makeLoop(m.origin, m.at));
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1] as Pt;
      const b = pts[i] as Pt;
      for (const s of m.spots) if (offSegment(s, a, b) <= s.r + reach) m.hit.add(s.id);
    }
    return true;
  }
  return phase3Pops(spec, m);
}
