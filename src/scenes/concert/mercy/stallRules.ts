/** The stall breaker's rules (pure, unit-tested): numbers in stall.data.ts. */

import { MERCY_PLACES } from './mercy.data';
import {
  NEW_PLACE_RELAX_FROM_MS,
  NEW_PLACE_STEP_MS,
  STALL_BREAK_MS,
  STALL_HARD_MS,
  STALL_RELAX_FROM_MS,
  STALL_STEP_MS,
} from './stall.data';

/** The entry for padlock `n` (the third's for anything past it). */
function at(list: readonly number[], n: number): number {
  return list[Math.min(Math.max(0, n), list.length - 1)] ?? Infinity;
}

/**
 * Musicians the wait alone forgives: none before the padlock's relax time, then one, and one more
 * every `STALL_STEP_MS`; never so many that nobody must play (`seated - 1`).
 */
export function stallForgive(waitingMs: number, padlockIndex: number, seated: number): number {
  const from = at(STALL_RELAX_FROM_MS, padlockIndex);
  if (seated < 2 || waitingMs < from) return 0;
  const steps = 1 + Math.floor((waitingMs - from) / STALL_STEP_MS);
  return Math.min(seated - 1, steps);
}

/** True once the padlock has waited long enough that it simply breaks. */
export function stallBreaks(waitingMs: number, padlockIndex: number): boolean {
  return waitingMs >= at(STALL_BREAK_MS, padlockIndex);
}

/**
 * Extra forgiveness for a new place's FIRST padlock (place index 1 and up; the Garden has its own
 * rules): after `NEW_PLACE_RELAX_FROM_MS` of the place being open, one more musician per `NEW_PLACE_STEP_MS`.
 */
export function newPlaceForgive(
  placeIndex: number,
  padlockIndex: number,
  openMs: number,
  seated: number,
): number {
  if (placeIndex < 1 || padlockIndex !== 0 || seated < 2 || openMs < NEW_PLACE_RELAX_FROM_MS) {
    return 0;
  }
  const steps = 1 + Math.floor((openMs - NEW_PLACE_RELAX_FROM_MS) / NEW_PLACE_STEP_MS);
  return Math.min(seated - 1, steps);
}

/**
 * Coins that make the next chair affordable the moment the FIRST padlock breaks in the first
 * places, so there is always one visible next thing the player can take; 0 otherwise.
 */
export function afterBreakGift(
  placeIndex: number,
  padlocksNow: number,
  coins: number,
  price: number,
): number {
  if (placeIndex < 0 || placeIndex >= MERCY_PLACES || padlocksNow !== 1 || price <= 0) return 0;
  return Math.max(0, price - coins);
}

/** True while the lit "next chair" window of an after-break moment is open (`untilMs` is an absolute time, or -Infinity). */
export function nextChairLit(nowMs: number, untilMs: number): boolean {
  return nowMs < untilMs;
}

/** What the clock is told every frame. */
export interface StallTick {
  readonly dtMs: number;
  /** The run is going: started, live and not leaving. */
  readonly counting: boolean;
  /** The next padlock only waits for the band (the band is big enough). */
  readonly waiting: boolean;
  /** Which padlock (0 to 2) is next. */
  readonly padlock: number;
  /** Musicians seated now. */
  readonly seated: number;
}

/** The clock's verdict for a frame. */
export interface StallVerdict {
  /** Musicians the wait alone forgives. */
  readonly forgive: number;
  /** The padlock must break now. */
  readonly forced: boolean;
}

/**
 * The stall breaker's clock: how long the next padlock has been the only thing left. `waitingMs`
 * starts over on a purchase (a buying player is not stuck); `hardMs` never does, only a padlock
 * breaking restarts it, so `STALL_HARD_MS` is a cap whatever the player did meanwhile.
 */
export class StallClock {
  private _waitingMs = 0;
  private _hardMs = 0;
  private _padlock = -1;

  /** Milliseconds the padlock has waited since the last purchase. */
  get waitingMs(): number {
    return this._waitingMs;
  }

  /** A seat or blaster was bought: the forgiving wait starts over, the hard cap does not. */
  purchased(): void {
    this._waitingMs = 0;
  }

  /** The padlock broke or the place changed: both waits start over. */
  reset(): void {
    this._waitingMs = 0;
    this._hardMs = 0;
  }

  /** Advances one frame. */
  tick(t: StallTick): StallVerdict {
    if (t.padlock !== this._padlock) {
      this._padlock = t.padlock;
      this.reset();
    }
    if (t.counting) {
      if (t.waiting) {
        this._waitingMs += t.dtMs;
        this._hardMs += t.dtMs;
      } else this._waitingMs = 0;
    }
    const waiting = t.waiting && this._hardMs > 0;
    const forced =
      waiting && (stallBreaks(this._waitingMs, t.padlock) || this._hardMs >= STALL_HARD_MS);
    const forgive = stallForgive(this._waitingMs, t.padlock, t.seated);
    return { forgive: forced ? Math.max(1, forgive) : forgive, forced };
  }
}
