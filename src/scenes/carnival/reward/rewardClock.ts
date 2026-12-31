/**
 * The sequence's wall clock (no Phaser, unit-tested): it follows real time, not frames, so a slow phone
 * sees the same lengths. One clock runs from the killing blow (T = 0) to the next world. Any number of
 * parts may `tick` it: each call only adds the real time since the last. The largest step is
 * `CLOCK_MAX_STEP_MS`, so a hidden tab or a long hitch does not jump over a beat.
 */

import { CLOCK_MAX_STEP_MS } from './reward.data';

export class RewardClock {
  private _ms = 0;
  private _last: number;

  constructor(private readonly _now: () => number = () => performance.now()) {
    this._last = _now();
  }

  /** The sequence's time at the last tick, ms. */
  get ms(): number {
    return this._ms;
  }

  /** Brings the clock up to real time and returns it. Call it once a frame. */
  tick(): number {
    const now = this._now();
    this._ms += Math.min(CLOCK_MAX_STEP_MS, Math.max(0, now - this._last));
    this._last = now;
    return this._ms;
  }

  /** Jumps forward to `ms` (a hurried beat); never back. */
  jumpTo(ms: number): void {
    this._ms = Math.max(this._ms, ms);
  }
}
