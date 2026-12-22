/** The beach ball, pure: its flight, the silent count of knocks, the best kept. */

import {
  BALL_AIR_KEEP,
  BALL_FLOOR_BOUNCE,
  BALL_KICK,
  BALL_KNOCK_GAP_MS,
  BALL_LIFT,
  BALL_GRAVITY,
  BALL_REST_SPEED,
  BALL_SHOW_FROM,
  BALL_WALL_BOUNCE,
} from './props.data';

export interface BallBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Knocks since it last rested. */
  knocks: number;
  lastKnockAt: number;
  /** True while it is in the air (or being kept up). */
  up: boolean;
}

export interface BallBox {
  readonly left: number;
  readonly right: number;
  /** The floor line the ball's centre rests on. */
  readonly floor: number;
  readonly top: number;
}

export function newBall(x: number, floor: number): BallBody {
  return { x, y: floor, vx: 0, vy: 0, knocks: 0, lastKnockAt: -Infinity, up: false };
}

/** Does a bolt moving from (x0, y0) to (x1, y1) touch a circle of radius `r + reach` at (cx, cy)? */
export function segmentHitsCircle(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  r: number,
): boolean {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((cx - x0) * dx + (cy - y0) * dy) / len2));
  return Math.hypot(cx - (x0 + dx * t), cy - (y0 + dy * t)) <= r;
}

/**
 * A bolt (heading `angle`, `size` as the blaster's) knocks the ball. Returns true when this knock
 * counts (it is far enough after the last counted one).
 */
export function knock(b: BallBody, angle: number, size: number, now: number): boolean {
  b.vx += Math.cos(angle) * BALL_KICK * size;
  b.vy += Math.sin(angle) * BALL_KICK * size - BALL_LIFT;
  b.up = true;
  if (now - b.lastKnockAt < BALL_KNOCK_GAP_MS) return false;
  b.knocks++;
  b.lastKnockAt = now;
  return true;
}

/** Moves the ball `dt` seconds. Returns the knocks it ended on if it has just come to rest, else null. */
export function stepBall(b: BallBody, dt: number, box: BallBox, r: number): number | null {
  if (!b.up) return null;
  b.vy += BALL_GRAVITY * dt;
  const keep = Math.pow(BALL_AIR_KEEP, dt);
  b.vx *= keep;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.x < box.left + r) {
    b.x = box.left + r;
    b.vx = Math.abs(b.vx) * BALL_WALL_BOUNCE;
  } else if (b.x > box.right - r) {
    b.x = box.right - r;
    b.vx = -Math.abs(b.vx) * BALL_WALL_BOUNCE;
  }
  if (b.y < box.top + r) {
    b.y = box.top + r;
    b.vy = Math.abs(b.vy) * BALL_WALL_BOUNCE;
  }
  if (b.y >= box.floor) {
    b.y = box.floor;
    if (Math.abs(b.vy) < BALL_REST_SPEED) {
      const done = b.knocks;
      b.vx = 0;
      b.vy = 0;
      b.knocks = 0;
      b.up = false;
      return done;
    }
    b.vy = -Math.abs(b.vy) * BALL_FLOOR_BOUNCE;
  }
  return null;
}

/** The count is silent until the third knock. */
export function countShown(knocks: number): boolean {
  return knocks >= BALL_SHOW_FROM;
}

/** The best after a run of `knocks` (kept only if it beats the old one). */
export function bestAfter(best: number, knocks: number): number {
  return Math.max(best, knocks);
}
