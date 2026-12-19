/** The Mint Green ring on the instrument the aim has snapped to (gold on the Golden Spinner), popping in when the target changes. */

import type Phaser from 'phaser';

import {
  AIM_BONUS_RING_STROKE,
  AIM_RING_PADDING,
  AIM_RING_POP_FROM,
  AIM_RING_POP_MS,
  AIM_RING_STROKE,
} from '../../config';
import type { Spinner } from '../../entities/spinner/Spinner';
import { COLOUR } from '../../utils/colour';

export class AimRing {
  private readonly _ring: Phaser.GameObjects.Arc;
  private _targetId: number | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    this._ring = _scene.add
      .circle(0, 0, 1, COLOUR.mintGreen, 0)
      .setStrokeStyle(AIM_RING_STROKE, COLOUR.mintGreen)
      .setVisible(false);
  }

  /** The id of the instrument ringed now, or null. */
  get targetId(): number | null {
    return this._targetId;
  }

  /** Rings `spinner`, or hides the ring when null. */
  show(spinner: Spinner | null): void {
    const ring = this._ring;
    // A destroyed ring (its scene restarted under a frame still running) has no geometry left to set.
    if (!ring.active) return;
    if (!spinner) {
      this._targetId = null;
      ring.setVisible(false);
      return;
    }
    if (spinner.id !== this._targetId) {
      this._targetId = spinner.id;
      this._scene.tweens.killTweensOf(ring);
      ring.setScale(AIM_RING_POP_FROM);
      this._scene.tweens.add({
        targets: ring,
        scale: 1,
        duration: AIM_RING_POP_MS,
        ease: 'Quad.easeOut',
      });
    }
    const bonus = spinner.def.isGolden === true;
    ring
      .setStrokeStyle(
        bonus ? AIM_BONUS_RING_STROKE : AIM_RING_STROKE,
        bonus ? COLOUR.sunnyGold : COLOUR.mintGreen,
      )
      .setVisible(true)
      .setPosition(spinner.x, spinner.y)
      .setRadius(spinner.def.r * spinner.scaleX + AIM_RING_PADDING);
  }
}
