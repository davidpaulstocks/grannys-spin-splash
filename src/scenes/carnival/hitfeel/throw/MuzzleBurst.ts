/** The water bursting from the fork as the band lets go: three painted pictures, one after the other, turned the way the bomb goes. Its art is fetched behind the play. */

import type Phaser from 'phaser';

import { FX_ART } from '../fxArt.data';
import { MUZZLE } from './throw.data';

const ART = FX_ART.muzzle;

export class MuzzleBurst {
  private readonly _img: Phaser.GameObjects.Image;
  private _ms = Infinity;

  constructor(private readonly _scene: Phaser.Scene) {
    this._img = _scene.add.image(0, 0, '__DEFAULT').setDepth(MUZZLE.depth).setVisible(false);
  }

  /** Fetches the picture (once; asked for again it does nothing). */
  fetch(): void {
    if (this._scene.textures.exists(ART.key)) return;
    this._scene.load.spritesheet(ART.key, ART.path, {
      frameWidth: ART.frameWidth,
      frameHeight: ART.frameHeight,
    });
    this._scene.load.start();
  }

  /** From (x, y), the water leaving along `angle`; `of` 0 to 1 is its strength. */
  show(x: number, y: number, angle: number, of: number, tint: number): void {
    if (!this._scene.textures.exists(ART.key)) return;
    this._ms = -MUZZLE.delayMs;
    this._img
      .setTexture(ART.key, 0)
      .setOrigin(ART.originX, ART.originY)
      .setPosition(x + Math.cos(angle) * MUZZLE.upPx, y + Math.sin(angle) * MUZZLE.upPx)
      .setRotation(angle + Math.PI / 2)
      .setTint(tint)
      .setAlpha(MUZZLE.alpha)
      .setScale((MUZZLE.tapWide + (MUZZLE.wide - MUZZLE.tapWide) * of) / ART.frameWidth)
      .setVisible(false);
  }

  update(dt: number): void {
    if (this._ms === Infinity) return;
    const frame = Math.floor(this._ms / MUZZLE.frameMs);
    this._ms += dt;
    if (frame < 0) return;
    if (frame < ART.frames) return void this._img.setFrame(frame).setVisible(true);
    this._ms = Infinity;
    this._img.setVisible(false);
  }

  destroy(): void {
    this._img.destroy();
  }
}
