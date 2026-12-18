/**
 * Restored places keep paying while the player is elsewhere (pure, then a small accumulator): each
 * complete place other than the one being played adds `concertEconomy.passiveIncome` coins a
 * second. `passiveRate` is the "+N/s" the HUD shows.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { formatCount } from '../../utils/formatCount';
import type { SaveData } from '../../types/save';
import { passiveIncome } from './concertEconomy';
import { isComplete } from './concertState';

const MS_PER_SECOND = 1000;
/** Whole coins are paid into the bank at most this often, ms (it writes the save). */
export const PASSIVE_PAY_EVERY_MS = 1000;

/** Coins a second the restored places pay while `placeId` is played. */
export function passiveRate(save: SaveData, placeId: string): number {
  let total = 0;
  MAP_PLACES.forEach((place, index) => {
    if (place.id !== placeId && isComplete(save, place.id)) total += passiveIncome(index);
  });
  return total;
}

/** The HUD's line: "+N/s" (empty when nothing is restored yet). */
export function passiveLabel(rate: number): string {
  const whole = Math.floor(rate);
  return whole >= 1 ? `+${formatCount(whole)}/s` : '';
}

/** Turns time into whole coins, keeping the fraction. */
export class PassiveIncome {
  private _owed = 0;
  private _sincePay = 0;

  constructor(private readonly _rate: number) {}

  /** The rate, coins a second. */
  get rate(): number {
    return this._rate;
  }

  /** Adds a frame; returns whole coins to pay now (zero between payments). */
  tick(deltaMs: number): number {
    this._owed += (this._rate * deltaMs) / MS_PER_SECOND;
    this._sincePay += deltaMs;
    if (this._sincePay < PASSIVE_PAY_EVERY_MS) return 0;
    this._sincePay = 0;
    const whole = Math.floor(this._owed);
    this._owed -= whole;
    return whole;
  }
}
