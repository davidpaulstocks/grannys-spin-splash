/**
 * The timing of the rewarded placements (pure, unit-tested): when the golden gramophone floats
 * past, how long coins stay doubled after a video, and when the "next one now" chip may show.
 * Play time is what counts, so a paused or not-yet-started Concert never advances any of it.
 */

import {
  AD_ITEM_COOLDOWN_MS,
  CHIP_MIN_SHARE,
  DOUBLE_COINS_FACTOR,
  DOUBLE_COINS_MS,
  GRAMOPHONE_EVERY_MS,
  GRAMOPHONE_FIRST_MS,
  GRAMOPHONE_FLOAT_MS,
} from './gramophone.data';

/** What `advance` reports. */
export type GramophoneEvent = 'appeared' | 'left' | null;

/** The gramophone's visits: first at 120 s of play, then every 150 s, each floating for 10 s. */
export class GramophoneClock {
  private _playMs = 0;
  private _visit = 0;
  private _floatMs: number | null = null;

  /** Ms into the current float, or null while it is away. */
  get floatMs(): number | null {
    return this._floatMs;
  }

  /** Ms of play so far. */
  get playMs(): number {
    return this._playMs;
  }

  /** Where the next visit starts, in ms of play. */
  get nextAtMs(): number {
    return GRAMOPHONE_FIRST_MS + this._visit * GRAMOPHONE_EVERY_MS;
  }

  /**
   * One frame. `playing` is false while paused or before the first input (nothing advances).
   * `boosted` is true while coins are already doubled: a visit that falls then is skipped.
   */
  advance(deltaMs: number, playing: boolean, boosted = false): GramophoneEvent {
    if (!playing) return null;
    this._playMs += deltaMs;
    if (this._floatMs !== null) {
      this._floatMs += deltaMs;
      if (this._floatMs >= GRAMOPHONE_FLOAT_MS) {
        this._floatMs = null;
        return 'left';
      }
      return null;
    }
    if (this._playMs < this.nextAtMs) return null;
    this._visit++;
    if (boosted) return null;
    this._floatMs = 0;
    return 'appeared';
  }

  /** It was tapped (or caught): it goes away. */
  dismiss(): void {
    this._floatMs = null;
  }
}

/** Double coins for a minute after a video. */
export class DoubleCoins {
  private _leftMs = 0;

  /** Ms of doubling left. */
  get remainingMs(): number {
    return this._leftMs;
  }

  get active(): boolean {
    return this._leftMs > 0;
  }

  /** 2 while it lasts, else 1. */
  get multiplier(): number {
    return this.active ? DOUBLE_COINS_FACTOR : 1;
  }

  /** A video was watched: a full minute starts (it never stacks past one). */
  start(): void {
    this._leftMs = DOUBLE_COINS_MS;
  }

  /** One frame of play. */
  advance(deltaMs: number, playing: boolean): void {
    if (playing && this._leftMs > 0) this._leftMs = Math.max(0, this._leftMs - deltaMs);
  }

  /** The extra coins owed on `earned` coins that arrived this frame (none when not doubled or when coins fell). */
  extra(earned: number): number {
    return this.active && earned > 0 ? earned * (DOUBLE_COINS_FACTOR - 1) : 0;
  }
}

/** The "next one now" offer rests after one video, in ms of play. */
export class ItemAdCooldown {
  private _sinceMs = Infinity;

  /** One frame of play. */
  advance(deltaMs: number, playing: boolean): void {
    if (playing && this._sinceMs < Infinity) this._sinceMs += deltaMs;
  }

  /** True when a video may be offered for an item. */
  get ready(): boolean {
    return this._sinceMs >= AD_ITEM_COOLDOWN_MS;
  }

  /** A video bought an item: the offer rests. */
  mark(): void {
    this._sinceMs = 0;
  }
}

/** One thing on the buy bar that is for sale. */
export interface ChipCandidate {
  readonly kind: 'seat' | 'blaster' | 'helper';
  readonly price: number;
}

/** The chip's item: held at least half of the price and short of all of it; the one nearest to afforded wins. Null when none, or on cooldown. */
export function chipItem(
  items: readonly ChipCandidate[],
  coins: number,
  cooldownReady: boolean,
): ChipCandidate | null {
  if (!cooldownReady) return null;
  let best: ChipCandidate | null = null;
  for (const item of items) {
    if (item.price <= 0 || coins >= item.price || coins < item.price * CHIP_MIN_SHARE) continue;
    if (!best || coins / item.price > coins / best.price) best = item;
  }
  return best;
}

/** Where the gramophone is across the top: it enters at the right and leaves at the left, `t` 0 to 1. */
export function floatX(t: number, left: number, right: number, size: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return right + size - (right - left + size * 2) * clamped;
}
