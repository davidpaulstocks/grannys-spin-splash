/**
 * The first minute, measured (Breakthrough strategy A6): pure buckets for the first press and the
 * first coin, and a clock of live play time that names the minute marks as they are reached. Live
 * time runs only while a show is being played, so it stops on the map and in a pause.
 */

/** The first press, in seconds since the scene's first frame: `lt2`, `lt5`, `lt10` or `gt10`. */
export function firstPressBucket(seconds: number): string {
  if (seconds < 2) return 'lt2';
  if (seconds < 5) return 'lt5';
  return seconds < 10 ? 'lt10' : 'gt10';
}

/** The first coin, in seconds since the scene's first frame: `lt3`, `lt6`, `lt10` or `gt10`. */
export function firstCoinBucket(seconds: number): string {
  if (seconds < 3) return 'lt3';
  if (seconds < 6) return 'lt6';
  return seconds < 10 ? 'lt10' : 'gt10';
}

/** The minutes of live play time that are reported, a short fixed list. */
export const MINUTE_MARKS = [1, 2, 3, 5, 10] as const;
const MS_PER_MINUTE = 60_000;

/** Live play time and the one-a-session flags, so each event is reported once. */
export class SessionClock {
  private _liveMs = 0;
  private _next = 0;
  private _pressed = false;
  private _coined = false;

  /** Adds a frame of live time (nothing while not live) and returns the minute marks it crossed. */
  advance(deltaMs: number, live: boolean): number[] {
    if (live) this._liveMs += Math.max(0, deltaMs);
    const crossed: number[] = [];
    while (this._next < MINUTE_MARKS.length) {
      const mark = MINUTE_MARKS[this._next] as number;
      if (this._liveMs < mark * MS_PER_MINUTE) break;
      crossed.push(mark);
      this._next++;
    }
    return crossed;
  }

  /** The bucket of the session's first press, once: null on every later call. */
  press(seconds: number): string | null {
    if (this._pressed) return null;
    this._pressed = true;
    return firstPressBucket(seconds);
  }

  /** The bucket of the session's first coin, once: null on every later call. */
  coin(seconds: number): string | null {
    if (this._coined) return null;
    this._coined = true;
    return firstCoinBucket(seconds);
  }

  /** Live play time so far, ms. */
  get liveMs(): number {
    return this._liveMs;
  }
}

/** The session's one clock. */
export const sessionClock = new SessionClock();
