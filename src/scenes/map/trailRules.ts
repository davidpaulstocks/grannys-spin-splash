/**
 * The dotted trail from Granny to the next place (pure, unit-tested). The journey is one dense
 * path through every place's point (each hop the same bowed curve the road used); the trail runs
 * along it from the path point nearest her to the next place's point, as dots that march toward
 * the place. Only dots in view are made, and never more than TRAIL_MAX.
 */

import { RING_SIZE } from './mapMarks';
import { roadPoint, type Point } from './mapRules';

/** Dots are this many px apart along the path, and march this many px a second. */
export const TRAIL_SPACING_PX = 46;
export const TRAIL_SPEED_PX = 70;
/** The most dots drawn at once. */
export const TRAIL_MAX = 40;
/** A trail stops this far short of the place's point (outside its ring). */
export const TRAIL_END_GAP_PX = RING_SIZE / 2 + 22;
/** Dots this far past the edge of the view are still made, so none pops in at the edge. */
const VIEW_MARGIN_PX = 60;
/** A hop between two places is sampled this many times. */
const SAMPLES_PER_HOP = 10;

/** A path through every place: its points, and which point is each place's. */
export interface JourneyPath {
  readonly points: readonly Point[];
  /** `places[i]` is the index in `points` of place i. */
  readonly places: readonly number[];
  /** Distance along the path to each point. */
  readonly along: readonly number[];
}

/** A dot of the trail: where it lies, how strongly it shows (0 to 1) and how far along it is (0 at Granny, 1 at the place). */
export interface TrailDot extends Point {
  readonly fade: number;
  readonly t: number;
}

/** The stretch of the scroll axis in view, in map space. */
export interface TrailView {
  readonly wide: boolean;
  readonly from: number;
  readonly to: number;
}

/** The dense path through the places, in journey order. */
export function buildJourneyPath(places: readonly Point[]): JourneyPath {
  const points: Point[] = [];
  const index: number[] = [];
  places.forEach((place, i) => {
    index.push(points.length);
    points.push(place);
    const next = places[i + 1];
    if (!next) return;
    for (let k = 1; k < SAMPLES_PER_HOP; k++) {
      points.push(roadPoint(place, next, k / SAMPLES_PER_HOP));
    }
  });
  const along: number[] = [];
  let sum = 0;
  points.forEach((p, i) => {
    const before = points[i - 1];
    if (before) sum += Math.hypot(p.x - before.x, p.y - before.y);
    along.push(sum);
  });
  return { points, places: index, along };
}

/** The index of the path point nearest `feet`. */
export function nearestPathIndex(path: JourneyPath, feet: Point): number {
  let best = 0;
  let bestDist = Infinity;
  path.points.forEach((p, i) => {
    const d = Math.hypot(p.x - feet.x, p.y - feet.y);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}

/** The point `distance` px along the path from point `from` toward point `goal` (either order). */
function pointAlong(path: JourneyPath, from: number, goal: number, distance: number): Point {
  const sign = goal > from ? 1 : -1;
  const target = (path.along[from] ?? 0) + sign * distance;
  let i = from;
  while (i !== goal) {
    const ahead = path.along[i + sign];
    if (ahead === undefined || (sign > 0 ? ahead >= target : ahead <= target)) break;
    i += sign;
  }
  const a = path.points[i] as Point;
  const b = (path.points[i + sign] ?? a) as Point;
  const span = Math.abs((path.along[i + sign] ?? path.along[i] ?? 0) - (path.along[i] ?? 0));
  const u = span > 0 ? Math.min(1, Math.max(0, Math.abs(target - (path.along[i] ?? 0)) / span)) : 0;
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
}

/**
 * The dots of the trail at `timeMs`: none when Granny's nearest path point is the next place's;
 * otherwise dots every TRAIL_SPACING_PX from her point toward the place, sliding toward it as time
 * passes, in view only, at most TRAIL_MAX of them (those nearest her).
 */
export function trailDots(
  path: JourneyPath,
  feet: Point,
  placeIndex: number,
  timeMs: number,
  view: TrailView,
): readonly TrailDot[] {
  const goal = path.places[placeIndex];
  if (goal === undefined) return [];
  const start = nearestPathIndex(path, feet);
  if (start === goal) return [];
  const total = Math.abs((path.along[goal] ?? 0) - (path.along[start] ?? 0));
  const usable = total - TRAIL_END_GAP_PX;
  if (usable <= 0) return [];
  const slide = ((timeMs / 1000) * TRAIL_SPEED_PX) % TRAIL_SPACING_PX;
  const dots: TrailDot[] = [];
  for (let d = slide; d <= usable && dots.length < TRAIL_MAX; d += TRAIL_SPACING_PX) {
    const at = pointAlong(path, start, goal, d);
    const axis = view.wide ? at.x : at.y;
    if (axis < view.from - VIEW_MARGIN_PX || axis > view.to + VIEW_MARGIN_PX) continue;
    dots.push({ ...at, fade: Math.min(1, d / TRAIL_SPACING_PX), t: d / total });
  }
  return dots;
}
