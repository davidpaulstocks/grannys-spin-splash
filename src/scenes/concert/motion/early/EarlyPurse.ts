/** The cap on what the first minute's extra events may pay in all (so the Concert's restore times hold). */

import { MAP_PLACES } from '../../../../entities/world/mapPlaces.data';
import { CONCERT_ECONOMY, seatsForPlace } from '../../concertEconomy';
import { clipToBudget, earlyPayBudget } from './earlyScript';

const FIRST_BOUGHT_SEAT = 2;

export class EarlyPurse {
  private readonly _budget: number;
  private _spent = 0;

  constructor(placeIndex: number) {
    const id = MAP_PLACES[placeIndex]?.id ?? '';
    const prices: number[] = [];
    for (let s = FIRST_BOUGHT_SEAT; s <= seatsForPlace(placeIndex); s++)
      prices.push(CONCERT_ECONOMY.seatPrice(id, s));
    this._budget = placeIndex === 0 ? earlyPayBudget(prices) : Number.POSITIVE_INFINITY;
  }

  /** `pay` clipped to what is left in the purse, and spent. */
  clip(pay: number): number {
    const allowed = clipToBudget(pay, this._spent, this._budget);
    this._spent += allowed;
    return allowed;
  }

  /** Coins paid so far (tests and dev tools). */
  get spent(): number {
    return this._spent;
  }

  /** The most that may be paid in all. */
  get budget(): number {
    return this._budget;
  }
}
