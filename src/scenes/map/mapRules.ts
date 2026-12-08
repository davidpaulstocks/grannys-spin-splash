/**
 * The rules of the map that are pure maths (unit-tested): how far colour spreads around a restored
 * place, the soft clamping at the ends of a scroll, the dotted road between two places and how
 * Granny hops along it.
 */

/** A restored place's blot of colour reaches this many shipped map pixels at three stars. */
export const MAP_RESTORED_RADIUS = 340;
/** Each star's share of that radius, index = stars (0 gives none). */
const RADIUS_BY_STARS: readonly number[] = [0, 0.7, 0.85, 1];

/** The radius of colour around a place with this many stars, in logical px, for a map drawn at `scale`. */
export function restoredRadius(stars: number, scale: number): number {
  const index = Math.min(RADIUS_BY_STARS.length - 1, Math.max(0, Math.floor(stars)));
  return MAP_RESTORED_RADIUS * (RADIUS_BY_STARS[index] ?? 0) * scale;
}

/** A finger past an end of the map moves it this share as far: the map gives, but does not run away. */
export const ELASTIC_RESIST = 0.35;
/** The most the map may be pulled past an end, logical px. */
export const ELASTIC_LIMIT = 120;
/** The time constant of the spring that brings an over-scrolled map home, ms. */
const SPRING_TAU_MS = 120;
/** Within this many px of home the spring has arrived. */
const SPRING_SETTLED_PX = 0.5;

/** An overshoot of `finger` px of finger travel past an end, as the map shows it: resisted and capped. */
function resisted(finger: number): number {
  return Math.sign(finger) * Math.min(ELASTIC_LIMIT, Math.abs(finger) * ELASTIC_RESIST);
}

/** Where a drag of `delta` leaves the scroll: at full speed inside the map, resisted outside it and never past the limit. */
export function dragScroll(offset: number, delta: number, max: number): number {
  const over = offset < 0 ? offset : offset > max ? offset - max : 0;
  if (over === 0) {
    const next = offset + delta;
    if (next >= 0 && next <= max) return next;
    return next < 0 ? resisted(next) : max + resisted(next - max);
  }
  const bound = over < 0 ? 0 : max;
  const finger = over / ELASTIC_RESIST + delta;
  // Still past the end: the map gives a little. Back across it: the rest of the move is free.
  return Math.sign(finger) === Math.sign(over) ? bound + resisted(finger) : bound + finger;
}

/** One step of the spring that returns an over-scrolled map to its end. */
export function springBack(offset: number, max: number, dtMs: number): number {
  const home = Math.min(max, Math.max(0, offset));
  if (home === offset) return offset;
  const next = home + (offset - home) * Math.exp(-Math.max(0, dtMs) / SPRING_TAU_MS);
  return Math.abs(next - home) < SPRING_SETTLED_PX ? home : next;
}

/** A point on the map. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** How far the road bows sideways, as a share of its length. */
const ROAD_BOW = 0.18;
/** Dots on a road per logical px of its length. */
const ROAD_DOT_SPACING = 34;
export const ROAD_MIN_DOTS = 5;
export const ROAD_MAX_DOTS = 16;

/** The point `t` (0 to 1) along a curved road from `a` to `b`: a quadratic curve bowed to one side. */
export function roadPoint(a: Point, b: Point, t: number): Point {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const control = { x: (a.x + b.x) / 2 - dy * ROAD_BOW, y: (a.y + b.y) / 2 + dx * ROAD_BOW };
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * control.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * control.y + t * t * b.y,
  };
}

/** How many dots a road between two points gets. */
export function roadDotCount(a: Point, b: Point): number {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  return Math.min(ROAD_MAX_DOTS, Math.max(ROAD_MIN_DOTS, Math.round(length / ROAD_DOT_SPACING)));
}

/** The dots of a road, evenly spread along the curve between its ends (not on the places themselves). */
export function roadDots(a: Point, b: Point): readonly Point[] {
  const count = roadDotCount(a, b);
  return Array.from({ length: count }, (_, i) => roadPoint(a, b, (i + 1) / (count + 1)));
}

/** How lit dot `i` of `count` is when the road's lighting has reached `progress` (0 to 1): the dots light one after another. */
export function dotLight(i: number, count: number, progress: number): number {
  return Math.min(1, Math.max(0, progress * count - i));
}

/** Granny's hop: how high above the road she is `t` (0 to 1) of the way along, in logical px: several small hops. */
export function hopHeight(t: number, hops: number, height: number): number {
  return Math.abs(Math.sin(t * hops * Math.PI)) * height;
}
