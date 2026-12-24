/**
 * The pops-a-second model's shot of each phase-3 payload (pure; the model and its crowd are in
 * `popRate.ts`): a rain cloud's column over its time, its rain falling, drifting toward the nearest
 * creature it has not yet rained on; a pinball's legs through everything, bouncing in a field the size
 * of a desktop's (its play line included); a wave's band across that field at the aimed height; a
 * bola's bar along its line, its first four things and their splashes; a freeze's frozen group (shattered by the next throw, so counted as a puddle of its
 * reach would be); a vortex's whirl, everything within its reach, and its burst.
 */

import { BOLT_RADIUS } from '../../carnival.data';
import type { LauncherSpec } from '../launcher.types';
import type { Pt } from '../launcherRules';
import { PIERCE_EXTRA_PX } from '../planLaunch';
import { pinballLegs } from './pinball';
import { BOLA, RAIN, VORTEX } from './payload4.data';
import type { ModelShot } from './popRatePhase2';
import { driftTarget, driftToward, inRain, rainReach } from './rain';

/** The model's field round the aimed spot: a desktop's half width, how far its top is above and its play line below. */
const FIELD = { halfWidthPx: 640, topPx: 300, belowPx: 190 } as const;
/** A pinball is modelled thrown this far off straight up (a throw straight up would only bounce back down its own line), rad. */
const PINBALL_TILT = 0.35;
/** The rain is stepped this often, s. */
const RAIN_STEP_S = 0.05;

/** How far from a line piece a point is, px. */
function offSegment(s: Pt, a: Pt, b: Pt): { off: number; t: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((s.x - a.x) * dx + (s.y - a.y) * dy) / len2));
  return { off: Math.hypot(s.x - (a.x + dx * t), s.y - (a.y + dy * t)), t };
}

/** Pops shot `m` of a phase-3 payload `spec`; false (and nothing popped) for any other payload. */
export function phase3Pops(spec: LauncherSpec, m: ModelShot): boolean {
  const area = spec.areaPx ?? 0;
  if (spec.id === 'rain') {
    let cx = m.at.x;
    const cloudY = m.at.y - RAIN.cloudLiftPx;
    const groundY = m.at.y + RAIN.belowPx;
    for (let t = 0; t <= (spec.columnS ?? RAIN.seconds) + 1e-9; t += RAIN_STEP_S) {
      const reach = rainReach(cloudY, groundY, t);
      for (const s of m.spots) if (inRain(s.x, s.y, s.r, cx, cloudY, reach, area)) m.hit.add(s.id);
      const to = driftTarget(m.spots, cx, cloudY, groundY, m.hit);
      if (to !== null) cx = driftToward(cx, to, RAIN_STEP_S);
    }
    return true;
  }
  if (spec.id === 'pinball') {
    const box = {
      left: m.at.x - FIELD.halfWidthPx,
      right: m.at.x + FIELD.halfWidthPx,
      top: m.at.y - FIELD.topPx,
      bottom: m.at.y + FIELD.belowPx,
    };
    const rise = m.origin.y - m.at.y;
    const from = { x: m.at.x - rise * Math.tan(PINBALL_TILT), y: m.origin.y };
    const angle = Math.atan2(m.at.y - from.y, m.at.x - from.x);
    const legs = pinballLegs(from, angle, box, (spec.count ?? 0) + 1);
    const reach = BOLT_RADIUS * spec.size;
    for (let i = 1; i < legs.length; i++)
      for (const s of m.spots)
        if (offSegment(s, legs[i - 1] as Pt, legs[i] as Pt).off <= s.r + reach) m.hit.add(s.id);
    return true;
  }
  if (spec.id === 'wave') {
    for (const s of m.spots)
      if (Math.abs(s.x - m.at.x) <= FIELD.halfWidthPx && Math.abs(s.y - m.at.y) <= area / 2 + s.r)
        m.hit.add(s.id);
    return true;
  }
  if (spec.id === 'bola') {
    const end = { x: m.at.x, y: m.at.y - PIERCE_EXTRA_PX };
    const met = m.spots
      .map((s) => ({ s, ...offSegment(s, m.origin, end) }))
      .filter((q) => q.off <= q.s.r + area / 2)
      .sort((a, b) => a.t - b.t)
      .slice(0, (spec.pierce || BOLA.pierce) + 1);
    for (const q of met) {
      m.hit.add(q.s.id);
      m.splash(q.s, spec.splash);
    }
    if (met.length > 0) m.ends.push(met[met.length - 1]?.s as Pt);
    return true;
  }
  if (spec.id === 'freeze') {
    m.direct(m.at);
    m.splash(m.at, area);
    return true;
  }
  if (spec.id === 'vortex') {
    for (const s of m.spots)
      if (Math.hypot(s.x - m.at.x, s.y - m.at.y) - s.r <= area) m.hit.add(s.id);
    m.splash(m.at, VORTEX.burstPx);
    return true;
  }
  return false;
}
