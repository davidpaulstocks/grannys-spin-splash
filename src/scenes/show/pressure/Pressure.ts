/** The pressure of the player's blaster: reads presses and holds, moves the rules on, tells the scene about surges. */

import { jetStrength, newPressure, press, stepPressure, type PressureState } from './pressureRules';

export class Pressure {
  private readonly _s: PressureState = newPressure();
  private _surges = 0;

  constructor(private readonly _onSurge: () => void) {}

  /** A press landed (the button, a click or Space). */
  press(): void {
    if (press(this._s)) {
      this._surges += 1;
      this._onSurge();
    }
  }

  /** One frame; `held` is true while the player is holding the trigger. */
  update(deltaMs: number, held: boolean): void {
    stepPressure(this._s, deltaMs, held);
  }

  /** 0 to 1, for the gauge. */
  get level(): number {
    return this._s.level;
  }

  get surging(): boolean {
    return this._s.surgeMs > 0;
  }

  /** The jet's strength: 1 idle, up to 2.2 in a surge. */
  get strength(): number {
    return jetStrength(this._s);
  }

  /** MAX surges so far this show (the funnel's pressure count). */
  get surges(): number {
    return this._surges;
  }
}
