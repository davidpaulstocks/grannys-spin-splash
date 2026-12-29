/** The stage's eye follows the bomb and answers the pull. The play plane never moves for it, so nothing aimed at shifts; the painted Garden, which has no depth, stays as it is. */

import { view } from '../../../utils/view';
import { FOLLOW, PARALLAX } from './clarity.data';
import { clear } from './clarityFlag';
import { HOME, easeLean, followLean, pullLean, together, type Lean } from './eyeRules';
import type { Incoming } from './flightWatch';

/** What the stage adds to its own slide and dolly (`DioramaHost` reads it). */
export const clarityEye: { lean: Lean } = { lean: HOME };

/** The player asked the system for less motion. */
const still = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export class ClarityEye {
  private _follow = HOME;
  private _pull = HOME;
  private _to = HOME;
  private _holdMs = 0;
  private readonly _still = still();

  /** `pull` 0 to 1, `aimX` the aimed place, px. */
  step(dtMs: number, coming: readonly Incoming[], pull: number, aimX: number): void {
    if (this._still) return;
    const across = (x: number): number => (x - view.centreX) / (view.width / 2);
    const newest = clear('follow') ? coming.at(-1) : undefined;
    if (newest && newest.power >= FOLLOW.fromPower) {
      const down = (newest.endY - view.centreY) / (view.height / 2);
      this._to = followLean(across(newest.endX), down, newest.power);
      this._holdMs = FOLLOW.holdMs;
    } else if (this._holdMs > 0) this._holdMs -= dtMs;
    else this._to = HOME;
    const tau = this._to === HOME ? FOLLOW.homeTauMs : FOLLOW.outTauMs;
    this._follow = easeLean(this._follow, this._to, dtMs, tau);
    const want = clear('parallax') ? pullLean(across(aimX), pull) : HOME;
    this._pull = easeLean(this._pull, want, dtMs, PARALLAX.tauMs);
    clarityEye.lean = together(this._follow, this._pull);
  }
}
