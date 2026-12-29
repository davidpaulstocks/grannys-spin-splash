/** The set pieces' moves, first half: the dash across, the loom toward the camera, the swing, the hop and the sidestep (pure). */

import type { Bounds, Motion } from '../behaviours';
import { swingPhase, swingSpec } from '../rapidfire/rapidRules';
import {
  clamp01,
  fitY,
  floorOf,
  fromAbove,
  hash,
  height,
  passOf,
  restX,
  smooth,
  width,
} from './moveKit';
import {
  HOP,
  LOOM,
  SIDESTEP as SS,
  SIDESTEP_PATTERN,
  SMALL_PX,
  SWING,
  ZOOM,
} from './setPieceMotion.data';

export const zoomCross = (size: number): number => (size < SMALL_PX ? ZOOM.crossSmall : ZOOM.cross);
/** The height of a zoom's run number `i`: each lower than the last. */
export const zoomLane = (m: Motion, i: number, b: Bounds, size: number): number =>
  fitY(b.top + height(b) * (0.24 + 0.2 * (i % 3) + 0.05 * hash(m.phase, i)), b, size, 12);

export function zoom(m: Motion, b: Bounds, size: number): void {
  const passes = ZOOM.passes;
  const cross = zoomCross(size);
  const t = m.age - ZOOM.warn;
  const p = passOf(m, t, cross, ZOOM.turn, b, size);
  if (p.k >= passes) {
    m.x = p.a + Math.sign(p.a - p.z) * (t - passes * (cross + ZOOM.turn)) * 900;
    m.show = 0;
    return;
  }
  const w = clamp01(p.u);
  const lane = zoomLane(m, p.k, b, size);
  m.x = p.a + (p.z - p.a) * w;
  m.y =
    p.u <= 1
      ? lane + Math.sin(w * Math.PI * 2 + m.phase) * 10
      : lane + (zoomLane(m, p.k + 1, b, size) - lane) * clamp01(((p.u - 1) * cross) / ZOOM.turn);
  m.show = t < 0 || p.u > 1 ? 0 : 1;
}

/** How big a looming piece is drawn `age` seconds in (1 is its full size): small and far, then growing faster, then swelling past. */
export function loomScale(age: number): number {
  const u = clamp01(age / LOOM.approach);
  const past = Math.max(0, age - LOOM.approach - LOOM.hold);
  return LOOM.far + (1 - LOOM.far) * u * u + (past / LOOM.fade) * LOOM.exitSwell;
}

/** How near a looming piece has come, 0 (just appeared) to 1 (as close as it gets): a late splash pays more. */
export const loomNearness = (age: number): number => clamp01(age / LOOM.approach);

export function loom(m: Motion, b: Bounds): void {
  const u = clamp01(m.age / LOOM.approach);
  const past = m.age - LOOM.approach - LOOM.hold;
  m.x = m.cx + Math.sin(m.age * 1.25 + m.phase) * width(b) * LOOM.sway * (0.35 + 0.65 * u);
  m.y =
    b.top +
    height(b) * (LOOM.yFar + (LOOM.yNear - LOOM.yFar) * u * u) +
    Math.sin(m.age * 2.1 + m.phase) * 8 -
    Math.max(0, past) * LOOM.exitSpeed;
  // Rushing past it is a blur that cannot be hit.
  m.show = past > 0 ? 0.39 * Math.max(0, 1 - past / LOOM.fade) : clamp01(m.age / LOOM.fadeIn);
}

/** A swing's fixed point above the screen and its rope's full length. */
export function swingGeom(m: Motion, b: Bounds, size = 0): { px: number; py: number; len: number } {
  // The swing's far ends keep the whole body on screen (a big piece on a narrow phone swings less wide).
  const reach = Math.max(width(b) * 0.15, width(b) * 0.44 - size * 0.5);
  const len = Math.min(height(b) * 1.05, reach / Math.sin(SWING.theta));
  return { px: m.cx, py: b.top - len * 0.45, len };
}

export function swing(m: Motion, b: Bounds, size: number): void {
  const g = swingGeom(m, b, size);
  const S = swingSpec(SWING);
  const t = m.age - S.warn;
  const ts = t - S.lower;
  const total = S.swings * S.period;
  const out = (ts - total) / S.raise;
  const rope = g.len * (ts < 0 ? smooth(t / S.lower) : 1 - smooth(out));
  const th = -m.dir * S.theta * Math.cos(swingPhase(ts, S.period, 'dwell' in S ? S.dwell : 0));
  m.x = g.px + rope * Math.sin(th);
  m.y = g.py + rope * Math.cos(th) - Math.max(0, out - 1) * S.raise * 1200;
  m.show = fromAbove(m.y, b, size);
}

export const hopsAcross = (b: Bounds): number => (width(b) > 900 ? HOP.hopsWide : HOP.hopsNarrow);

export function hop(m: Motion, b: Bounds, size: number): void {
  const n = hopsAcross(b);
  const cross = n * HOP.hopS;
  const t = m.age - HOP.warn;
  const p = passOf(m, t, cross, HOP.turn, b, size);
  const floor = floorOf(b, size);
  m.y = floor;
  if (p.k >= 2) {
    m.x = p.a + Math.sign(p.a - p.z) * (t - 2 * (cross + HOP.turn)) * 900;
    m.show = 0;
    return;
  }
  const w = clamp01(p.u);
  m.x = p.a + (p.z - p.a) * w;
  // A big piece hops lower: its head stays on screen.
  const rise = Math.min(height(b) * HOP.height, HOP.heightMax, floor - b.top - size / 2);
  m.y = floor - Math.max(40, rise) * Math.sin(Math.PI * ((w * n) % 1));
  m.show = t < 0 || p.u > 1 ? 0 : 1;
}

export function sidestep(m: Motion, b: Bounds, size: number): void {
  const t = m.age - SS.warn;
  const cyc = Math.max(0, t) / SS.cycle;
  const k = Math.floor(cyc);
  const f = clamp01(((cyc - k) * SS.cycle) / SS.step);
  let steps = 0;
  for (let i = 0; i < k; i++) steps += SIDESTEP_PATTERN[i % SIDESTEP_PATTERN.length] ?? 1;
  steps += (SIDESTEP_PATTERN[k % SIDESTEP_PATTERN.length] ?? 1) * smooth(f);
  m.x = restX(m.dir > 0 ? -1 : 1, b, size) + m.dir * (width(b) / SS.stepsAcross) * steps;
  m.y = floorOf(b, size) - size * SS.hop * Math.sin(Math.PI * f);
  m.show = t < 0 ? 0 : 1;
}
