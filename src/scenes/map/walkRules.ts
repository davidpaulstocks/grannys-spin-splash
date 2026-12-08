/**
 * The rules of walking Granny about the map (pure, so they are unit-tested): how fast she goes and
 * how she eases, where she may go (the painted map up to the "mist line" a little past the next
 * place she has not restored), which way she faces, how the camera follows and leads her, when she
 * has arrived at a place, where the coins to find are scattered, where the arrow at the screen's
 * edge points, and the shape of her waddle.
 */

import type { MapModel } from './mapModel';
import type { Point } from './mapRules';

/** Walking speed, logical px a second, and the time she takes to get up to speed and to stop, ms. */
export const WALK_SPEED = 420;
export const EASE_MS = 120;
/** Near a target she slows over this many px (never below MIN_BRAKE of full speed, so she arrives). */
const BRAKE_PX = 28;
const MIN_BRAKE = 0.18;

/** A point beyond the mist line is out of reach: the line is this many px past the next unrestored place. */
export const MIST_BEYOND_PX = 160;
/** Granny stays this far inside the map's edges. */
export const EDGE_MARGIN_PX = 60;
/** A place is arrived at within this many px. */
export const ARRIVE_PX = 110;
/** A held finger within this many px of her feet is no longer followed. */
export const HOLD_STOP_PX = 14;
/** A walk target counts as reached within this many px. */
export const REACH_PX = 3;
/** She stands this far to the side of, and below, a landmark she walks to. */
const STAND_SIDE_PX = 90;
const STAND_BELOW_PX = 40;

/** The camera keeps her this share of the way along the scroll axis, leading up to this many px. */
export const CAMERA_FRACTION = 0.45;
export const CAMERA_LEAD_PX = 120;
/** How quickly the camera catches up with where it wants to be: its time constant, ms. */
export const CAMERA_TAU_MS = 160;

export interface Bounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

export interface WalkState {
  readonly x: number;
  readonly y: number;
  /** 0 standing to 1 at full speed: the ease in and out. */
  readonly ramp: number;
  /** The unit direction she last went, kept while she eases to a stop. */
  readonly dirX: number;
  readonly dirY: number;
}

/** What she is walking toward this frame: a unit direction and how far is left (Infinity when following a finger or a key). */
export interface WalkIntent {
  readonly dirX: number;
  readonly dirY: number;
  readonly remaining: number;
}

export interface WalkResult {
  readonly state: WalkState;
  /** She tried to go further than the bounds allow (the mist line, or an edge). */
  readonly blocked: boolean;
  /** She reached the end of a finite `remaining`. */
  readonly arrived: boolean;
}

/** The direction (unit) and distance from one point to another; a zero direction when they are the same. */
export function directionTo(from: Point, to: Point): { dirX: number; dirY: number; dist: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  return dist < 1e-6 ? { dirX: 0, dirY: 0, dist: 0 } : { dirX: dx / dist, dirY: dy / dist, dist };
}

/** The unit direction the arrow or WASD keys ask for (-1, 0 or 1 on each axis); null when none is held. */
export function keyDirection(
  left: boolean,
  right: boolean,
  up: boolean,
  down: boolean,
): { dirX: number; dirY: number } | null {
  const dx = (right ? 1 : 0) - (left ? 1 : 0);
  const dy = (down ? 1 : 0) - (up ? 1 : 0);
  if (dx === 0 && dy === 0) return null;
  const length = Math.hypot(dx, dy);
  return { dirX: dx / length, dirY: dy / length };
}

/** `value` kept between `low` and `high`. */
function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

/** `point` kept inside `bounds`. */
export function clampToBounds(point: Point, bounds: Bounds): Point {
  return {
    x: clamp(point.x, bounds.minX, bounds.maxX),
    y: clamp(point.y, bounds.minY, bounds.maxY),
  };
}

/**
 * One step of walking. With an intent she speeds up to WALK_SPEED over EASE_MS and slows over the last
 * BRAKE_PX of a finite walk; with none she eases to a stop (a short glide on the way she was going).
 * Bounds, when given, stop her at their edge and say so.
 */
export function stepWalk(
  state: WalkState,
  intent: WalkIntent | null,
  dtMs: number,
  bounds: Bounds | null,
): WalkResult {
  const dt = Math.max(0, dtMs);
  const ramp = clamp(state.ramp + (intent ? dt : -dt) / EASE_MS, 0, 1);
  const dirX = intent && (intent.dirX !== 0 || intent.dirY !== 0) ? intent.dirX : state.dirX;
  const dirY = intent && (intent.dirX !== 0 || intent.dirY !== 0) ? intent.dirY : state.dirY;
  const remaining = intent ? intent.remaining : Infinity;
  const brake = Math.min(1, Math.max(MIN_BRAKE, remaining / BRAKE_PX));
  const reach = (WALK_SPEED * ramp * brake * dt) / 1000;
  const arrived = intent !== null && Number.isFinite(remaining) && reach >= remaining;
  const travel = arrived ? remaining : reach;
  const moved = { x: state.x + dirX * travel, y: state.y + dirY * travel };
  const kept = bounds ? clampToBounds(moved, bounds) : moved;
  const blocked = bounds !== null && (kept.x !== moved.x || kept.y !== moved.y) && intent !== null;
  return {
    state: { x: kept.x, y: kept.y, ramp: arrived || blocked ? 0 : ramp, dirX, dirY },
    blocked,
    arrived,
  };
}

/** Which way the journey runs along the scroll axis: up the tall map (decreasing y), right along the wide one. */
export function journeyDirection(model: MapModel): 1 | -1 {
  return model.wide ? 1 : -1;
}

/** The mist line, along the scroll axis: MIST_BEYOND_PX past a place in the journey's direction. */
export function mistLine(model: MapModel, placeAlong: number): number {
  return placeAlong + journeyDirection(model) * MIST_BEYOND_PX;
}

/** Where Granny may go: the whole map less a margin, up to the mist line (null for no mist line). */
export function walkBounds(model: MapModel, mist: number | null): Bounds {
  const m = EDGE_MARGIN_PX;
  const alongLow = m;
  const alongHigh = model.length - m;
  const reach = mist === null ? null : clamp(mist, alongLow, alongHigh);
  const from = journeyDirection(model) === 1 ? alongLow : (reach ?? alongLow);
  const to = journeyDirection(model) === 1 ? (reach ?? alongHigh) : alongHigh;
  return model.wide
    ? { minX: from, maxX: to, minY: m, maxY: model.thickness - m }
    : { minX: m, maxX: model.thickness - m, minY: from, maxY: to };
}

/** Which side of a landmark Granny stands on: -1 to the left of it, 1 to the right (the side with room). */
export function standSide(model: MapModel, place: Point): 1 | -1 {
  if (model.wide) return place.x > STAND_SIDE_PX * 2 ? -1 : 1;
  return place.x < model.thickness / 2 ? 1 : -1;
}

/** The spot Granny walks to for a landmark: beside it, on the side with room, a little below it. */
export function standSpot(model: MapModel, place: Point): Point {
  return { x: place.x + standSide(model, place) * STAND_SIDE_PX, y: place.y + STAND_BELOW_PX };
}

/** True when Granny's feet are within ARRIVE_PX of a place's point. */
export function arrivedAt(feet: Point, place: Point): boolean {
  return Math.hypot(feet.x - place.x, feet.y - place.y) <= ARRIVE_PX;
}

/** The id of the nearest of `places` within ARRIVE_PX of `feet`, or null. */
export function nearestArrival(
  feet: Point,
  places: readonly { readonly id: string; readonly x: number; readonly y: number }[],
): string | null {
  let best: string | null = null;
  let bestDist = ARRIVE_PX;
  for (const place of places) {
    const dist = Math.hypot(feet.x - place.x, feet.y - place.y);
    if (dist <= bestDist) {
      bestDist = dist;
      best = place.id;
    }
  }
  return best;
}

/** Which of her three poses, and which way she is flipped: back when going up the screen, front otherwise; flipped to the left going left. */
export function poseFor(
  dirX: number,
  dirY: number,
  moving: boolean,
  wasFlipped: boolean,
): { readonly pose: 'front' | 'back'; readonly flipX: boolean } {
  const flipX = Math.abs(dirX) > 0.1 ? dirX < 0 : wasFlipped;
  return { pose: moving && dirY < -0.35 ? 'back' : 'front', flipX };
}

/**
 * The scroll the camera wants: she is kept CAMERA_FRACTION of the way along the window, the view
 * leading in the direction she moves (`dirAlong` -1 to 1, scaled by her speed ramp) by up to
 * CAMERA_LEAD_PX, kept inside the scroll range.
 */
export function cameraTarget(
  alongPos: number,
  windowLength: number,
  dirAlong: number,
  ramp: number,
  range: { readonly min: number; readonly max: number },
): number {
  const lead = clamp(dirAlong, -1, 1) * ramp * CAMERA_LEAD_PX;
  return clamp(alongPos - windowLength * CAMERA_FRACTION + lead, range.min, range.max);
}

/** One step of the camera toward its target: a smooth catch-up that never overshoots. */
export function cameraStep(current: number, target: number, dtMs: number): number {
  const k = 1 - Math.exp(-Math.max(0, dtMs) / CAMERA_TAU_MS);
  const next = current + (target - current) * k;
  return Math.abs(target - next) < 0.2 ? target : next;
}
