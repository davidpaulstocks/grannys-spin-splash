/** The eye's breath on the Garden stage: a tiny spring-damped drift added to the eye's slide (rules and numbers in airRules.ts / air.data.ts). */

import { planNow } from '../../quality/tierNow';
import { LOW_POWER } from '../../../config';
import { airOn } from './air.data';
import { AT_REST, breathe, type Breath } from './airRules';

export class CameraLife {
  private _b: Breath = AT_REST;
  private readonly _on = airOn();

  /** The slide to add this frame (shares of the eye's distance); zero when off, on a weak device, or while a pull charges. */
  step(ageS: number, dtMs: number, dolly: number): { readonly x: number; readonly y: number } {
    if (!this._on || !planNow().camera) return AT_REST;
    this._b = breathe(this._b, ageS, dtMs, LOW_POWER, dolly);
    return this._b;
  }
}
