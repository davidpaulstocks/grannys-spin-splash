/**
 * The anticipation before the crate: a small chest silhouette in a ring that fills as the bank nears
 * the next blaster's price, beside the coin counter. It is an icon, never a target. Pieces are baked
 * and the ring is swapped only when its step changes.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { uiKey } from '../uiArt';
import { COUNTER_DEPTH } from '../concertPlay.data';
import { arc, crateBody } from './crateArt';
import { CRATE_HINT } from './crate.data';
import { chargeStep } from './ghostCharge';

export class CrateHint {
  private readonly _root: Phaser.GameObjects.Container;
  private _arc: Phaser.GameObjects.Image | null = null;
  private _step = -1;

  constructor(private readonly _scene: Phaser.Scene) {
    const key = uiKey(_scene, 'chest_prize');
    const body: Phaser.GameObjects.Image = key
      ? _scene.add
          .image(0, 2, key)
          .setScale(CRATE_HINT.bodyPx / _scene.textures.get(key).getSourceImage().width)
      : crateBody(_scene, CRATE_HINT.bodyPx);
    body.setTintFill(COLOUR.ink).setAlpha(CRATE_HINT.alpha);
    const track = arc(
      _scene,
      CRATE_HINT.radius,
      CRATE_HINT.steps,
      CRATE_HINT.steps,
      COLOUR.cloud,
      CRATE_HINT.ringPx,
    ).setAlpha(0.5);
    this._root = _scene.add
      .container(0, 0, [track, body])
      .setDepth(COUNTER_DEPTH)
      .setVisible(false);
  }

  /** Shows the icon at `at` with `share` (0 to 1) of the price held, or hides it when `share` is null. */
  show(share: number | null, at: { x: number; y: number }): void {
    if (share === null) {
      this._root.setVisible(false);
      return;
    }
    this._root.setPosition(at.x, at.y).setVisible(true);
    const step = chargeStep(share, CRATE_HINT.steps);
    if (step === this._step) return;
    this._step = step;
    this._arc?.destroy();
    this._arc = null;
    if (step <= 0) return;
    this._arc = arc(
      this._scene,
      CRATE_HINT.radius,
      step,
      CRATE_HINT.steps,
      COLOUR.sunnyGold,
      CRATE_HINT.ringPx,
    );
    this._root.add(this._arc);
  }

  /** Takes it away. */
  destroy(): void {
    this._root.destroy();
  }
}
