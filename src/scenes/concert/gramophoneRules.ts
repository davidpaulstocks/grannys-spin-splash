/**
 * The rewarded placements' rules (pure, unit-tested). Nothing here runs on a clock that decides
 * when to ask: Poki lists internal ad timers as an anti-pattern, so the golden gramophone floats
 * past only when an EVENT calls it (a padlock about to break, a weather front starting), at most
 * once per place, and the "next one now" chip shows only for the item being saved for, once per
 * item. Play time counts only for how long things stay on screen and how long coins stay doubled.
 */

import {
  CHIP_MIN_SHARE,
  DOUBLE_COINS_FACTOR,
  DOUBLE_COINS_MS,
  GRAMOPHONE_FLOAT_MS,
} from './gramophone.data';

/** What `advance` reports. */
export type GramophoneEvent = 'left' | null;

/** The moments that may call the gramophone. */
export type OfferEvent = 'padlock' | 'weather';

/** The gramophone's visits: an event calls it, it floats for 10 s, once per place. */
export class GramophoneVisit {
  private _floatMs: number | null = null;
  private _reason: OfferEvent | null = null;

  /** `seen` is the set of places that already had their visit (kept by the caller for the session). */
  constructor(private readonly _seen: Set<string>) {}

  /** Ms into the current float, or null while it is away. */
  get floatMs(): number | null {
    return this._floatMs;
  }

  /** The event that called the current (or last) visit. */
  get reason(): OfferEvent | null {
    return this._reason;
  }

  /**
   * An event asks for the gramophone. It floats only when it is away, this place has not had its
   * visit, and coins are not already doubled. True when it started.
   */
  offer(placeId: string, reason: OfferEvent, boosted = false): boolean {
    if (this._floatMs !== null || boosted || this._seen.has(placeId)) return false;
    this._seen.add(placeId);
    this._reason = reason;
    this._floatMs = 0;
    return true;
  }

  /** One frame. `playing` is false while paused or before the first input (nothing advances). */
  advance(deltaMs: number, playing: boolean): GramophoneEvent {
    if (!playing || this._floatMs === null) return null;
    this._floatMs += deltaMs;
    if (this._floatMs < GRAMOPHONE_FLOAT_MS) return null;
    this._floatMs = null;
    return 'left';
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

/** One thing on the buy bar that is for sale. */
export interface ChipCandidate {
  readonly kind: 'seat' | 'blaster' | 'helper';
  readonly price: number;
}

/** What names one item for the once-per-item rule. */
export function chipKey(item: ChipCandidate): string {
  return `${item.kind}:${item.price}`;
}

/**
 * The chip's item: held at least half of the price and short of all of it; the one nearest to
 * afforded wins. Null when none, or when every such item already had its video (`offered` holds
 * their keys: one rewarded offer per item, no timer).
 */
export function chipItem(
  items: readonly ChipCandidate[],
  coins: number,
  offered: ReadonlySet<string>,
): ChipCandidate | null {
  let best: ChipCandidate | null = null;
  for (const item of items) {
    if (offered.has(chipKey(item))) continue;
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

/**
 * The height the gramophone floats at: its whole picture (and its bob) below the HUD band, so its
 * path never crosses the bank counter, the "+N/s" line, the cage or the pause button.
 */
export function floatY(
  bandBottom: number,
  pictureHeight: number,
  bob: number,
  gap: number,
): number {
  return bandBottom + gap + bob + pictureHeight / 2;
}

/** Padlocks that must be broken before any rewarded offer is made (a place opens with one already open, so this means one the player earned): earn first, be asked after. */
export const OFFERS_AFTER_PADLOCKS = 2;

/** True once a player has broken enough padlocks for a rewarded offer (the gramophone or the chip) to appear. */
export function rewardedOffersOpen(padlocksBroken: number): boolean {
  return padlocksBroken >= OFFERS_AFTER_PADLOCKS;
}

/** The items for sale that the chip may offer: those the bar shows, with a price. */
export function chipCandidates(
  shown: { readonly musician: boolean; readonly blaster: boolean; readonly helper: boolean },
  offers: {
    readonly seat: number | null;
    readonly blaster: { readonly price: number } | null;
    readonly helper: number | null;
  },
): ChipCandidate[] {
  const items: ChipCandidate[] = [];
  if (shown.musician && offers.seat !== null) items.push({ kind: 'seat', price: offers.seat });
  if (shown.blaster && offers.blaster) items.push({ kind: 'blaster', price: offers.blaster.price });
  if (shown.helper && offers.helper !== null) items.push({ kind: 'helper', price: offers.helper });
  return items;
}

/** A box by its centre. */
export interface BubbleBox {
  readonly x: number;
  readonly y: number;
}

/**
 * Where the offer bubble sits: beside the gramophone (on the side with more room), at the
 * gramophone's own height in the top strip, clamped inside the screen's safe margins. Never
 * below it, so it stays off the middle of the wall.
 */
export function bubbleCentre(
  gramophoneX: number,
  gramophoneY: number,
  size: number,
  bubbleW: number,
  gap: number,
  left: number,
  right: number,
  margin: number,
): BubbleBox {
  const toRight = right - gramophoneX >= gramophoneX - left;
  const raw = gramophoneX + (toRight ? 1 : -1) * (size / 2 + gap + bubbleW / 2);
  const x = Math.min(right - margin - bubbleW / 2, Math.max(left + margin + bubbleW / 2, raw));
  return { x, y: gramophoneY };
}
