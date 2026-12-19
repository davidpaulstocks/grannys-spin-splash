/**
 * Watches a new player for a stall and throws the rescue treat (rescueRules.ts): a big, slow lob
 * that pays a share of what the next musician still lacks. The thrower only decides; the director
 * draws and judges the flight like any other thrown musician.
 */

import type { Launch, WallBox } from '../wave/flyerRules';
import { popupLaunches } from './popupRules';
import { RESCUE_SPEC } from './rescue.data';
import { rescueDue, rescuePay } from './rescueRules';

/** What the thrower asks of the Concert each frame. */
export interface RescueSense {
  /** Musicians on stage now. */
  seats(): number;
  /** Coins the next musician still lacks, or null when the band is full. */
  gap(): number | null;
}

export class RescueThrower {
  private _seats = -1;
  private _lastProgressMs = 0;
  private _lastRescueMs = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly _placeIndex: number,
    private readonly _sense: RescueSense,
    private readonly _area: WallBox,
    private readonly _beatMs: number,
    private readonly _rand: () => number,
  ) {}

  /** One frame of play: the rescue to throw now, or null. `free` is true when nothing else is out. */
  update(playMs: number, free: boolean): Launch | null {
    const seats = this._sense.seats();
    if (seats !== this._seats) {
      // A purchase (or the first look): the stall clock starts again.
      this._seats = seats;
      this._lastProgressMs = playMs;
    }
    const gap = this._sense.gap();
    const due = rescueDue({
      placeIndex: this._placeIndex,
      playMs,
      lastProgressMs: this._lastProgressMs,
      lastRescueMs: this._lastRescueMs,
      gap,
    });
    if (!due || !free || gap === null) return null;
    this._lastRescueMs = playMs;
    const [launch] = popupLaunches(RESCUE_SPEC, 0, this._area, this._beatMs, this._rand);
    return launch ? { ...launch, payCoins: rescuePay(gap) } : null;
  }
}
