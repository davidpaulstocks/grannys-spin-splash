/** The Concert HUD's small rules (pure, unit-tested): the income rate and the words the HUD shows. */

import { formatCount } from '../../utils/formatCount';
import { RATE_HIDE_BELOW, RATE_KEEP_PER_SECOND } from './concertHud.data';

/**
 * Coins a second the bank is rising by, smoothed. Feed it the bank's coins every frame: only a
 * rise counts as income (a purchase or a thief's theft that lowers the bank is not a negative rate).
 */
export class IncomeMeter {
  private _last: number | null = null;
  private _rate = 0;

  /** One frame: `coins` is the bank now, `deltaMs` the frame's length. */
  feed(coins: number, deltaMs: number): void {
    if (this._last === null) {
      this._last = coins;
      return;
    }
    const seconds = Math.max(deltaMs, 1) / 1000;
    const gained = Math.max(0, coins - this._last);
    this._last = coins;
    const keep = Math.pow(RATE_KEEP_PER_SECOND, seconds);
    this._rate = this._rate * keep + (gained / seconds) * (1 - keep);
  }

  /** The smoothed rate, coins a second. */
  get rate(): number {
    return this._rate;
  }
}

/** The rate's words: "+12/s", or nothing while the band earns nothing. */
export function rateText(rate: number): string {
  if (rate < RATE_HIDE_BELOW) return '';
  return `+${formatCount(Math.max(1, Math.round(rate)))}/s`;
}

/** The prize strip's number: bandleaders still to free, or "!" when a prize is waiting. */
export function prizeText(stepsToGo: number): string {
  return stepsToGo <= 0 ? '!' : String(stepsToGo);
}
