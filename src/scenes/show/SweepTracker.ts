/**
 * Detects sweeps: the aim point crossing an instrument's disc. Fed the aim point each frame (mouse
 * and touch alike) it works out, from the straight path between frames, when the point has entered
 * a disc and left it on the far side having travelled at least one radius inside: that is one
 * crossing, and its speed says how hard it was. No Phaser: plain numbers, so it is unit-tested.
 */

import { SWEEP_MIN_RADII, sweepGain } from './gestures';

/** An instrument's disc. */
export interface SweepBody {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** One crossing. */
export interface Crossing {
  readonly id: number;
  /** The speed it adds. */
  readonly gain: number;
}

interface Entry {
  readonly x: number;
  readonly y: number;
  path: number;
  ms: number;
}

const MS_PER_SECOND = 1000;
/** A crossing is never timed as faster than this (a pointer that jumped across in one frame). */
const MIN_MS = 4;

/** Where the segment p0 to p1 is inside a disc (shared with the arrival detection): the parameters (0 to 1) it enters and leaves at, or null. */
export function chordOf(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  body: SweepBody,
): { t0: number; t1: number } | null {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const fx = p0.x - body.x;
  const fy = p0.y - body.y;
  const a = dx * dx + dy * dy;
  if (a === 0) {
    return fx * fx + fy * fy <= body.r * body.r ? { t0: 0, t1: 1 } : null;
  }
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - body.r * body.r;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;
  const root = Math.sqrt(disc);
  const t0 = Math.max(0, (-b - root) / (2 * a));
  const t1 = Math.min(1, (-b + root) / (2 * a));
  return t0 > t1 ? null : { t0, t1 };
}

export class SweepTracker {
  private _last: { x: number; y: number } | null = null;
  private readonly _inside = new Map<number, Entry>();

  /** Forgets the path (the pointer left, or play paused). */
  reset(): void {
    this._last = null;
    this._inside.clear();
  }

  /** One frame: the aim point (null when there is none yet) and the discs that can be swept. Returns the crossings completed. */
  update(
    point: { readonly x: number; readonly y: number } | null,
    bodies: readonly SweepBody[],
    deltaMs: number,
  ): Crossing[] {
    if (!point) {
      this.reset();
      return [];
    }
    const from = this._last ?? point;
    this._last = { x: point.x, y: point.y };
    const length = Math.hypot(point.x - from.x, point.y - from.y);
    const crossings: Crossing[] = [];
    const live = new Set(bodies.map((b) => b.id));
    for (const id of [...this._inside.keys()]) if (!live.has(id)) this._inside.delete(id);
    for (const body of bodies) {
      const span = chordOf(from, point, body);
      let entry = this._inside.get(body.id);
      if (!span) {
        this._inside.delete(body.id);
        continue;
      }
      if (!entry) {
        entry = {
          x: from.x + (point.x - from.x) * span.t0,
          y: from.y + (point.y - from.y) * span.t0,
          path: 0,
          ms: 0,
        };
        this._inside.set(body.id, entry);
      }
      entry.path += length * (span.t1 - span.t0);
      entry.ms += deltaMs * (span.t1 - span.t0);
      const stillInside = span.t1 >= 1 && Math.hypot(point.x - body.x, point.y - body.y) <= body.r;
      if (stillInside) continue;
      this._inside.delete(body.id);
      const exit = {
        x: from.x + (point.x - from.x) * span.t1,
        y: from.y + (point.y - from.y) * span.t1,
      };
      const far =
        (entry.x - body.x) * (exit.x - body.x) + (entry.y - body.y) * (exit.y - body.y) < 0;
      if (!far || entry.path < body.r * SWEEP_MIN_RADII) continue;
      const pxPerSecond = (entry.path / Math.max(MIN_MS, entry.ms)) * MS_PER_SECOND;
      crossings.push({ id: body.id, gain: sweepGain(pxPerSecond) });
    }
    return crossings;
  }
}
