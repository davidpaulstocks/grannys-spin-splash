/**
 * Detects arrivals: the aim point ENTERING an instrument's disc from outside, by a drag or by the
 * mouse moving. Each entry is one strike, so a finger run from drum to drum plays them like a
 * stick along railings. An instrument takes at most one arrival per entry and no more than one
 * every ARRIVE_COOLDOWN_MS. Sits beside the sweep-crossing detection and shares its chord test;
 * no Phaser, plain numbers, unit-tested.
 */

import { ARRIVE_COOLDOWN_MS, ARRIVE_LEAVE_RADII } from './gestures';
import { chordOf, type SweepBody } from './SweepTracker';

export class ArrivalTracker {
  private _last: { x: number; y: number } | null = null;
  private readonly _inside = new Map<number, boolean>();
  private readonly _lastAt = new Map<number, number>();

  /** Forgets the path (a new touch began, or play paused): the next point enters nothing. */
  reset(): void {
    this._last = null;
    this._inside.clear();
  }

  /** One frame: the aim point (null when there is none) and the discs that can be struck. Returns the ids entered. */
  update(
    point: { readonly x: number; readonly y: number } | null,
    bodies: readonly SweepBody[],
    nowMs: number,
  ): number[] {
    if (!point) {
      this.reset();
      return [];
    }
    const from = this._last ?? point;
    const first = this._last === null;
    this._last = { x: point.x, y: point.y };
    const arrivals: number[] = [];
    for (const body of bodies) {
      const wasInside =
        this._inside.get(body.id) ?? Math.hypot(from.x - body.x, from.y - body.y) <= body.r;
      // An instrument pulses when struck, so its disc breathes: the aim has left it only once it is clearly clear.
      const away = Math.hypot(point.x - body.x, point.y - body.y);
      this._inside.set(
        body.id,
        away <= body.r || (wasInside && away <= body.r * ARRIVE_LEAVE_RADII),
      );
      if (first || wasInside || !chordOf(from, point, body)) continue;
      const since = nowMs - (this._lastAt.get(body.id) ?? -Infinity);
      if (since < ARRIVE_COOLDOWN_MS) continue;
      this._lastAt.set(body.id, nowMs);
      arrivals.push(body.id);
    }
    return arrivals;
  }
}
