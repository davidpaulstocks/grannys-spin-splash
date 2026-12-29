/** When a wave throws its things (pure, unit-tested): four pacing shapes, none leaving the wall empty for long. */

import { pick } from '../calm/calmRules';
import type { ShapeId } from './waveThemes.data';

/** The most any shape leaves between two throws, ms (a quiet wall is never longer than this). */
export const SHAPE_MAX_GAP_MS = 1450;
const CLUSTER = 3;
const CLUSTER_SPREAD_MS = 160;
const LANE_SPREAD_MS = 120;
const FLOCK_GAP_MAX_MS = 420;
const OPEN_SPREAD_MS = 8;

/**
 * The times, ms from the wave's first throw, of its `count` throws. `gapMs` is the wave's own
 * spawn gap (long in a gentle wave, short in a hard one); the first `openBurst` throws come at
 * once. Sorted, the first at 0.
 */
export function shapeSchedule(
  shape: ShapeId,
  count: number,
  gapMs: number,
  openBurst = 0,
): number[] {
  const out: number[] = [];
  const gap = Math.max(120, gapMs);
  if (shape === 'trickle') {
    for (let i = 0; i < count; i++)
      out.push(Math.round(i * Math.min(gap, pick(SHAPE_MAX_GAP_MS, gap))));
  } else if (shape === 'lineUp') {
    const step = Math.min(gap * 0.55, FLOCK_GAP_MAX_MS);
    for (let i = 0; i < count; i++) out.push(Math.round(i * step));
  } else if (shape === 'burst') {
    const every = Math.min(gap * 3, SHAPE_MAX_GAP_MS + (CLUSTER - 1) * CLUSTER_SPREAD_MS);
    for (let i = 0; i < count; i++)
      out.push(Math.round(Math.floor(i / CLUSTER) * every + (i % CLUSTER) * CLUSTER_SPREAD_MS));
  } else {
    const every = Math.min(gap * 1.9, SHAPE_MAX_GAP_MS);
    for (let i = 0; i < count; i++)
      out.push(Math.round(Math.floor(i / 2) * every + (i % 2) * LANE_SPREAD_MS));
  }
  // The first throws land together at the very start, so the first frame has action.
  const ob = Math.min(openBurst, out.length);
  if (ob > 0) {
    const shift = out[ob - 1] ?? 0;
    for (let i = ob; i < out.length; i++) out[i] = (out[i] ?? 0) - shift;
    for (let i = 0; i < ob; i++) out[i] = i * OPEN_SPREAD_MS;
  }
  return out.sort((a, b) => a - b);
}

/** The longest gap between two neighbouring throws of a schedule, ms. */
export function longestGap(times: readonly number[]): number {
  let g = 0;
  for (let i = 1; i < times.length; i++) g = Math.max(g, (times[i] ?? 0) - (times[i - 1] ?? 0));
  return g;
}
