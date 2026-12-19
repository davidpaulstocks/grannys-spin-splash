/** The stall breaker's rules (pure, unit-tested): numbers in stall.data.ts. */

import { MERCY_SOFT_PLACES } from './mercy.data';
import {
  CHAIR_TIP_AFTER_MS,
  NEW_PLACE_RELAX_FROM_MS,
  NEW_PLACE_STEP_MS,
  STALL_BREAK_LATER_MS,
  STALL_BREAK_MS,
  STALL_HARD_LATER_MS,
  STALL_HARD_MS,
  STALL_LATER_FROM_PLACE,
  STALL_LATER_UNTIL_PLACE,
  STALL_RELAX_FROM_MS,
  STALL_RELAX_LATER_MS,
  STALL_STEP_MS,
} from './stall.data';

/** True for places 2 to 10 (index 1 to 9), whose stall rules are quicker. */
export function isLaterStallPlace(placeIndex: number): boolean {
  return placeIndex >= STALL_LATER_FROM_PLACE && placeIndex < STALL_LATER_UNTIL_PLACE;
}

/** The hard cap (ms) a padlock may stay the only thing left in `placeIndex`. */
export function stallHardMs(placeIndex = 0): number {
  return isLaterStallPlace(placeIndex) ? STALL_HARD_LATER_MS : STALL_HARD_MS;
}

/** Seconds after which padlock `padlockIndex` of `placeIndex` breaks by itself (the model player's ceiling). */
export function stallBreakS(placeIndex: number, padlockIndex: number): number {
  const list = isLaterStallPlace(placeIndex) ? STALL_BREAK_LATER_MS : STALL_BREAK_MS;
  return at(list, padlockIndex) / 1000;
}

/** The entry for padlock `n` (the third's for anything past it). */
function at(list: readonly number[], n: number): number {
  return list[Math.min(Math.max(0, n), list.length - 1)] ?? Infinity;
}

/**
 * Musicians the wait alone forgives: none before the padlock's relax time, then one, and one more
 * every `STALL_STEP_MS`; never so many that nobody must play (`seated - 1`).
 */
export function stallForgive(
  waitingMs: number,
  padlockIndex: number,
  seated: number,
  placeIndex = 0,
): number {
  const from = at(
    isLaterStallPlace(placeIndex) ? STALL_RELAX_LATER_MS : STALL_RELAX_FROM_MS,
    padlockIndex,
  );
  if (seated < 2 || waitingMs < from) return 0;
  const steps = 1 + Math.floor((waitingMs - from) / STALL_STEP_MS);
  return Math.min(seated - 1, steps);
}

/** True once the padlock has waited long enough that it simply breaks. */
export function stallBreaks(waitingMs: number, padlockIndex: number, placeIndex = 0): boolean {
  return waitingMs >= stallBreakS(placeIndex, padlockIndex) * 1000;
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
 * Coins that make the next chair affordable the moment a padlock breaks in the first ten places
 * (the first padlock in the Garden, the first and second after it), so there is always one visible next thing the player can take; 0 otherwise.
 */
export function afterBreakGift(
  placeIndex: number,
  padlocksNow: number,
  coins: number,
  price: number,
): number {
  if (placeIndex < 0 || placeIndex >= MERCY_SOFT_PLACES || price <= 0) return 0;
  // The Garden gifts after its first padlock only; places 2 to 10 after the first and the second.
  const gifted = placeIndex === 0 ? padlocksNow === 1 : padlocksNow === 1 || padlocksNow === 2;
  return gifted ? Math.max(0, price - coins) : 0;
}

/**
 * Coins that make an unaffordable chair affordable once it has been out of reach for
 * `CHAIR_TIP_AFTER_MS` in places 2 to 10 (the Garden's pay is eased by `afterBreakGift`); else 0.
 */
export function chairTip(
  placeIndex: number,
  unaffordableMs: number,
  coins: number,
  price: number,
): number {
  if (!isLaterStallPlace(placeIndex) || price <= 0 || unaffordableMs < CHAIR_TIP_AFTER_MS) return 0;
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
  /** Which place (0 is the Garden); places 2 to 10 break and forgive sooner. Absent means the Garden's rules. */
  readonly placeIndex?: number;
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
    const place = t.placeIndex ?? 0;
    const forced =
      waiting &&
      (stallBreaks(this._waitingMs, t.padlock, place) || this._hardMs >= stallHardMs(place));
    const forgive = stallForgive(this._waitingMs, t.padlock, t.seated, place);
    return { forgive: forced ? Math.max(1, forgive) : forgive, forced };
  }
}
