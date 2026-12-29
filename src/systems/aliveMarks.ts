/**
 * The tagged survival staircase (docs/BREAKTHROUGH_STRATEGY.md E2): the marks of live play time at
 * which a player is counted as still alive, and a pure clock that names the marks a frame crossed.
 */

/** Seconds of live play at which `alive/<s>/start` is reported (eight names: 45, 150 and 480 were let go on 2026-12-29 for the name budget; comparable with Poki's playtime histogram). */
export const ALIVE_MARKS_S: readonly number[] = [15, 30, 60, 90, 120, 180, 240, 300];

const MS_PER_S = 1000;

/** Live play time, advanced a frame at a time; time that is not live adds nothing. */
export class AliveMarks {
  private _liveMs = 0;
  private _next = 0;

  /** Adds a frame of live time and returns, in order and once each, the marks it crossed. */
  advance(deltaMs: number, live: boolean): number[] {
    if (live) this._liveMs += Math.max(0, deltaMs);
    const crossed: number[] = [];
    while (this._next < ALIVE_MARKS_S.length) {
      const mark = ALIVE_MARKS_S[this._next] as number;
      if (this._liveMs < mark * MS_PER_S) break;
      crossed.push(mark);
      this._next++;
    }
    return crossed;
  }

  /** Live play time so far, ms. */
  get liveMs(): number {
    return this._liveMs;
  }
}
