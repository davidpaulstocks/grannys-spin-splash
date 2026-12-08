/**
 * A trail of Granny's past positions (pure, unit-tested): each bandleader in the parade stands a
 * fixed walking distance behind her along the path she really took, so they follow round corners
 * instead of cutting them. Crumbs are kept at least `minStep` apart and the oldest are dropped once
 * the trail is longer than `maxLength`.
 */

import type { Point } from './mapRules';

/** The least distance between two crumbs, and the longest trail kept, in map px. */
export const CRUMB_STEP = 6;
export const TRAIL_MAX = 700;

function dist(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export class Breadcrumbs {
  /** Oldest first; the newest crumb is last. */
  private _points: Point[];

  /**
   * Starts the trail at `start`, with a straight tail behind it in direction `behind` (a unit
   * vector) of `seedLength`, so a parade standing still at the start already stands in a line.
   */
  constructor(
    start: Point,
    behind: Point,
    seedLength: number,
    private readonly _step = CRUMB_STEP,
    private readonly _maxLength = TRAIL_MAX,
  ) {
    this._points = [];
    for (let d = seedLength; d > 0; d -= this._step) {
      this._points.push({ x: start.x + behind.x * d, y: start.y + behind.y * d });
    }
    this._points.push({ ...start });
  }

  /** How many crumbs are held. */
  get length(): number {
    return this._points.length;
  }

  /** Records where Granny is now (a crumb only when she has moved a step from the last). */
  push(at: Point): void {
    const last = this._points[this._points.length - 1];
    if (last && dist(last, at) < this._step) return;
    this._points.push({ x: at.x, y: at.y });
    this._trim();
  }

  /** The point `distance` behind `head` along the trail (the oldest crumb when the trail is shorter). */
  pointBehind(head: Point, distance: number): Point {
    let remaining = Math.max(0, distance);
    let from = head;
    for (let i = this._points.length - 1; i >= 0; i--) {
      const to = this._points[i] as Point;
      const leg = dist(from, to);
      if (leg >= remaining && leg > 0) {
        const t = remaining / leg;
        return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
      }
      remaining -= leg;
      from = to;
    }
    return { x: from.x, y: from.y };
  }

  /** Forgets the path and starts again at `at` (Granny was put somewhere else). */
  reset(at: Point, behind: Point, seedLength: number): void {
    this._points = [];
    for (let d = seedLength; d > 0; d -= this._step) {
      this._points.push({ x: at.x + behind.x * d, y: at.y + behind.y * d });
    }
    this._points.push({ ...at });
  }

  private _trim(): void {
    let total = 0;
    for (let i = this._points.length - 1; i > 0; i--) {
      total += dist(this._points[i] as Point, this._points[i - 1] as Point);
      if (total > this._maxLength) {
        this._points.splice(0, i - 1);
        return;
      }
    }
  }
}
