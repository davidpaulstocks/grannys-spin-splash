/** The mouse's reticle (lane 2): one small soft ring with a dot, baked once, never a crosshair. */

import Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { BAKED_SCALE, addBaked, bakeGraphics } from '../../../utils/bake';
import { RESTORE_DEPTH } from '../restore.data';
import { RETICLE } from './hose.data';

export class Reticle {
  private readonly _image: Phaser.GameObjects.Image;
  private _tween: Phaser.Tweens.Tween | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    const half = RETICLE.radius + RETICLE.outlinePx;
    bakeGraphics(_scene, RETICLE.textureKey, half, (g) => {
      g.lineStyle(RETICLE.ringPx + RETICLE.outlinePx * 2, COLOUR.ink, RETICLE.alpha * 0.7);
      g.strokeCircle(0, 0, RETICLE.radius);
      g.lineStyle(RETICLE.ringPx, COLOUR.cloud, 1);
      g.strokeCircle(0, 0, RETICLE.radius);
      g.fillStyle(COLOUR.ink, 0.8).fillCircle(0, 0, RETICLE.dotPx + 1);
      g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, RETICLE.dotPx);
    });
    this._image = addBaked(_scene, RETICLE.textureKey)
      .setDepth(RESTORE_DEPTH.splash)
      .setAlpha(RETICLE.alpha)
      .setVisible(false);
  }

  /** Puts the ring at (x, y), or hides it. */
  place(x: number, y: number, visible: boolean): void {
    this._image.setVisible(visible);
    if (visible) this._image.setPosition(x, y);
  }

  /** A press: the ring swells and settles. */
  pulse(): void {
    this._tween?.stop();
    this._image.setScale(BAKED_SCALE * RETICLE.pressScale);
    this._tween = this._scene.tweens.add({
      targets: this._image,
      scale: BAKED_SCALE,
      duration: RETICLE.settleMs,
      ease: 'Quad.easeOut',
    });
  }

  destroy(): void {
    this._tween?.stop();
    this._image.destroy();
  }
}
