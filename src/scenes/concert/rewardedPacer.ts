/**
 * One shared pace for every rewarded-offer surface (the golden gramophone, the "next one now"
 * chip, the guest's Encore): none in the session's first `FIRST_OFFER_AFTER_MS` of play (a player
 * is asked only after they have been rewarded for a while), then at most one per `REWARDED_COOLDOWN_MS`. A surface claims the pace when it appears and holds it while it is on
 * screen; when it goes away the cooldown starts. Pure, no Phaser; the clock is play time that a
 * caller advances, never a timer that asks for an ad.
 */

import { FIRST_OFFER_AFTER_MS, REWARDED_COOLDOWN_MS } from './gramophone.data';
import { chipItem, type ChipCandidate } from './gramophoneRules';
import { itemOffers } from './rewardedAsk';

/** The surfaces that can hold the pace. */
export type OfferSurface = 'gramophone' | 'chip' | 'guest';

export class RewardedPacer {
  private _held: OfferSurface | null = null;
  /** Play time since the session began (before the first offer) or since the last one left. */
  private _sinceMs = 0;
  private _offered = false;

  /** Play time passes (only while play is live). */
  advance(deltaMs: number, playing: boolean): void {
    if (playing && this._held === null) this._sinceMs += deltaMs;
  }

  /** True when `surface` holds the pace now. */
  holds(surface: OfferSurface): boolean {
    return this._held === surface;
  }

  /**
   * Asks to show `surface`. True when it already holds the pace, or nothing holds it and the
   * cooldown has passed (it then takes it); false otherwise.
   */
  tryClaim(surface: OfferSurface): boolean {
    if (this._held === surface) return true;
    const wait = this._offered ? REWARDED_COOLDOWN_MS : FIRST_OFFER_AFTER_MS;
    if (this._held !== null || this._sinceMs < wait) return false;
    this._held = surface;
    this._offered = true;
    return true;
  }

  /** `surface` is gone: if it held the pace, the cooldown starts now. */
  release(surface: OfferSurface): void {
    if (this._held !== surface) return;
    this._held = null;
    this._sinceMs = 0;
  }

  /** Dev tools: the next offer may show at once. */
  reset(): void {
    this._held = null;
    this._offered = true;
    this._sinceMs = Number.POSITIVE_INFINITY;
  }
}

/** The session's one pace. */
export const rewardedPacer = new RewardedPacer();

/**
 * The chip's pick after the shared pace: a forced dev offer, else the item nearest afforded that
 * has not had its video; null while `hold` (busy, or offers not open yet), and when it cannot
 * hold or take the pace (a forced offer skips it). With nothing to offer the chip lets go.
 */
export function chipPick(
  forced: ChipCandidate | null,
  items: readonly ChipCandidate[],
  coins: number,
  hold: boolean,
): ChipCandidate | null {
  const candidate = forced ?? chipItem(items, coins, itemOffers);
  if (!candidate) {
    rewardedPacer.release('chip');
    return null;
  }
  if (hold) return null;
  return forced || rewardedPacer.tryClaim('chip') ? candidate : null;
}
