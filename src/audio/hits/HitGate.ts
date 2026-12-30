/**
 * The hits' voice cap (pure): a hit closer than a moment to the last is dropped, no more than a few
 * sound at once, and each one that lands on others is quieter, so a formation popping in a row is a
 * patter and a three-bomb launcher one splat, never a roar that clips. It refuses a new hit rather
 * than cutting an old one.
 */

import { HIT_GATE } from './hitVoices.data';

export class HitGate {
  private _last = Number.NEGATIVE_INFINITY;
  /** Audio times at which the hits now sounding end. */
  private _ends: number[] = [];

  constructor(
    private readonly _maxVoices: number = HIT_GATE.maxVoices,
    /** The longest a hit counts as sounding, seconds. */
    private readonly _busyS: number = Number.POSITIVE_INFINITY,
  ) {}

  /** How many hits are sounding at `nowS`. */
  sounding(nowS: number): number {
    return this._ends.filter((end) => end > nowS).length;
  }

  /**
   * The gain multiple for a hit that starts at `nowS` (audio seconds) and lasts `lengthS`, counting
   * it as sounding; null when it must be dropped (too soon after the last, or too many sounding).
   */
  admit(nowS: number, lengthS: number): number | null {
    this._ends = this._ends.filter((end) => end > nowS);
    if (nowS - this._last < HIT_GATE.minGapS) return null;
    if (this._ends.length >= this._maxVoices) return null;
    const gain = 1 / Math.sqrt(1 + HIT_GATE.stack * this._ends.length);
    this._ends.push(nowS + Math.min(lengthS, this._busyS));
    this._last = nowS;
    return gain;
  }

  /** Forgets everything (a new audio context). */
  reset(): void {
    this._last = Number.NEGATIVE_INFINITY;
    this._ends = [];
  }
}
