/**
 * The guide's stillness check (law 3's one exception: help after stillness). It keeps no timer of
 * its own: it reads the scene's clock and the last time soak rose, so a paused scene stops it.
 */

export interface StillnessReading {
  /** The glove is due. */
  readonly hand: boolean;
  /** The bandleader should sniffle now (once per stillness). */
  readonly nudge: boolean;
}

export class StillnessWatch {
  private _since = 0;
  private _lastSoak = -1;
  private _nudged = false;

  constructor(
    private readonly _handAfterMs: number,
    private readonly _nudgeAfterMs: number,
  ) {}

  /** Restarts the clock from `now` (the opening has ended, a place has begun). */
  reset(now: number): void {
    this._since = now;
  }

  /** Reads the clock: `lastSoakAt` is when soak last rose anywhere. */
  read(now: number, lastSoakAt: number): StillnessReading {
    if (lastSoakAt !== this._lastSoak) {
      this._lastSoak = lastSoakAt;
      this._nudged = false;
    }
    const idle = now - Math.max(lastSoakAt, this._since);
    const nudge = !this._nudged && idle >= this._nudgeAfterMs;
    if (nudge) this._nudged = true;
    return { hand: idle >= this._handAfterMs, nudge };
  }
}
