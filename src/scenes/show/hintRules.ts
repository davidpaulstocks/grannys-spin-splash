/**
 * When a hint hand is due (pure, unit-tested). The hand teaches, it does not nag: the gesture
 * hand shows only when the player has made no progress for a moment (no instrument's speed has
 * risen), except in a newcomer's very first show, where it opens by itself until the first speed
 * is won. The Dry-ling's hand shows when one has been out a while without taking any water.
 */

/** No instrument has risen for this long before a gesture hand shows, ms. */
export const HINT_IDLE_MS = 2500;
/** A speed must go up by more than this (of 100) in a frame to count as progress. */
export const RISE_EPSILON = 0.05;
/** A Dry-ling that has been out this long without taking water gets the hand, ms. */
export const DRYLING_HINT_AFTER_MS = 3000;
/** The Dry-ling's hand holds its fingertip this share of the Dry-ling's radius out from its middle and down from it. */
export const DRYLING_HAND_OUT = 0.95;
export const DRYLING_HAND_DOWN = 0.35;
/** The hand stays this far inside the view's side, px (its body hangs to the side of its fingertip). */
export const DRYLING_HAND_EDGE_ROOM = 150;

/** Watches whether the band is making progress: how long no instrument has risen. */
export class ProgressWatch<K> {
  private _last = new Map<K, number>();
  private _idleMs = 0;
  private _risen = false;

  /** Milliseconds since any instrument last rose. */
  get idleMs(): number {
    return this._idleMs;
  }

  /** True once any instrument has risen since this watch began (the newcomer has won a first speed). */
  get risen(): boolean {
    return this._risen;
  }

  /**
   * One frame: `entries` are each instrument and its speed. An instrument seen for the first time
   * is only noted (it came on stage, it did not rise). Returns the idle time.
   */
  update(entries: Iterable<readonly [K, number]>, deltaMs: number): number {
    const next = new Map<K, number>();
    let rose = false;
    for (const [key, speed] of entries) {
      const before = this._last.get(key);
      if (before !== undefined && speed - before > RISE_EPSILON) rose = true;
      next.set(key, speed);
    }
    this._last = next;
    if (rose) {
      this._risen = true;
      this._idleMs = 0;
    } else {
      this._idleMs += Math.max(0, deltaMs);
    }
    return this._idleMs;
  }

  /** Forgets how long it has been idle (an act began, or the band is not in play); what has been won stays won. */
  rest(): void {
    this._last = new Map();
    this._idleMs = 0;
  }
}

/** What decides whether a gesture hand is due. */
export interface GestureHintInput {
  /** How long no instrument has risen, ms. */
  readonly idleMs: number;
  /** A newcomer's very first show. */
  readonly firstShow: boolean;
  /** Whether any instrument has risen yet in this show. */
  readonly risen: boolean;
}

/** True when a gesture hand should be on screen: the player is stuck, or a newcomer has not yet started. */
export function gestureHintDue(i: GestureHintInput): boolean {
  if (i.firstShow && !i.risen) return true;
  return i.idleMs >= HINT_IDLE_MS;
}

/** True when the hand should come to a Dry-ling: out a while, no water yet, and not shown for it before. */
export function drylingHintDue(outMs: number, touched: boolean, shownBefore: boolean): boolean {
  return !touched && !shownBefore && outMs >= DRYLING_HINT_AFTER_MS;
}

/**
 * Where the Dry-ling's hand puts its fingertip, and which side of the Dry-ling that is: the side
 * with room (right, unless the Dry-ling is too near the right edge of the view for the hand's body).
 */
export function drylingHandSpot(
  at: { readonly x: number; readonly y: number },
  radius: number,
  viewRight: number,
): { readonly x: number; readonly y: number } {
  const side = at.x + radius + DRYLING_HAND_EDGE_ROOM > viewRight ? -1 : 1;
  return { x: at.x + side * radius * DRYLING_HAND_OUT, y: at.y + radius * DRYLING_HAND_DOWN };
}
