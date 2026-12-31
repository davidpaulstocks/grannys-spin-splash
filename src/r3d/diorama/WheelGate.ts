/**
 * The 3D stage is not drawn while the wheel covers the screen. It keeps its last picture for the moment
 * the wheel takes to come up over it. Where the stage is drawn into the game's own canvas (a lean
 * device) it cannot simply stand still, so the painted backdrop takes its place behind the wheel.
 */

import { wheelCovers } from '../../scenes/carnival/wheel/wheelCover';

/** The wheel's own arrival: by then nothing shows behind it. Real time, ms. */
export const WHEEL_UP_MS = 400;

interface StageLike {
  readonly drawn: boolean;
  readonly plated: boolean;
  show(on: boolean): void;
}

export class WheelGate {
  private _since: number | null = null;

  constructor(
    private readonly _covers: () => boolean = wheelCovers,
    private readonly _now: () => number = () => performance.now(),
  ) {}

  /** Called once a frame: true when the stage must not draw. The frame after it is back, the host shows it again itself. */
  hides(layer: StageLike, painting: { setAlpha(a: number): unknown } | null): boolean {
    if (!this._covers()) {
      this._since = null;
      return false;
    }
    this._since ??= this._now();
    // The next world's stage draws its first picture behind the wheel, once.
    if (!layer.drawn || this._now() - this._since < WHEEL_UP_MS) return false;
    if (layer.plated) {
      painting?.setAlpha(1);
      layer.show(false);
    }
    return true;
  }
}

const gate = new WheelGate();
/** The one gate: there is one wheel and one stage. */
export const wheelHides = (
  layer: StageLike,
  painting: Parameters<WheelGate['hides']>[1],
): boolean => gate.hides(layer, painting);
