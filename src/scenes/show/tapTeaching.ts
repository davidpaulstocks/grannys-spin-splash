/**
 * When the tap hint is due (pure, unit-tested). A struck instrument is played by tapping, but a
 * player who only drags never learns that, so the painted hand shows it. The hand is due once the
 * aim has rested on or near a struck instrument for TAP_IDLE_MS without a tap, and it stays due
 * until the player taps. It teaches until TAUGHT_TAPS taps have been made in all; after that only
 * when a whole act goes by with no tap at all, until the next one.
 */

import { TAP_IDLE_MS, TAUGHT_TAPS } from './gestures';

export class TapTeaching {
  private _total: number;
  private _actTaps = 0;
  private _late = false;
  private _nearMs = 0;

  /** @param tapsMade the taps already counted in the save. */
  constructor(tapsMade: number) {
    this._total = Math.max(0, tapsMade);
  }

  /** The taps counted so far. */
  get total(): number {
    return this._total;
  }

  /** True while the hint may be shown: still learning, or an act has just gone by with no tap. */
  get active(): boolean {
    return this._total < TAUGHT_TAPS || this._late;
  }

  /** The player has made a real tap on a struck instrument. */
  tap(): void {
    this._total += 1;
    this._actTaps += 1;
    this._late = false;
    this._nearMs = 0;
  }

  /** A new act has begun: if the one before it had no tap, the teaching starts again. */
  actChanged(): void {
    if (this._actTaps === 0) this._late = true;
    this._actTaps = 0;
  }

  /** One frame: `near` is whether the aim is on or near a struck instrument; time spent there adds up until a tap. */
  watch(near: boolean, deltaMs: number): void {
    if (near && this.active) this._nearMs += deltaMs;
  }

  /** The aim has gone away from the instrument the hand was shown on: the rest starts over. */
  leave(): void {
    this._nearMs = 0;
  }

  /** True when the hand should be showing. */
  due(): boolean {
    return this.active && this._nearMs >= TAP_IDLE_MS;
  }
}
