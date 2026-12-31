/** The rules of when a 3D part that failed is given up for good, and of a clock that only counts time the page had (pure, unit-tested). */

import { FORGIVE, TICK } from './look3d.data';

/** The failures of one 3D part (the stage, the launcher), and whether they are too many. */
export class Failures {
  private _at: number[] = [];

  /** It failed for `why` at `now`: true when it is to stay away for the session. Too slow is always for good. */
  forGood(why: string, now: number, on: boolean): boolean {
    if (!on || why === 'slow') return true;
    this._at = [...this._at.filter((t) => now - t < FORGIVE.windowMs), now];
    return this._at.length >= FORGIVE.times;
  }

  reset(): void {
    this._at = [];
  }
}

/** What a tick of `ms` adds to the look's clock. */
export const counted = (ms: number, hidden: boolean): number =>
  hidden || !(ms > 0) ? 0 : Math.min(ms, TICK.mostMs);
