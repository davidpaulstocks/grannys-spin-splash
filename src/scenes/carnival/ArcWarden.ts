/** The warden: the boss's picture swooping in over the cage and hovering there until the real boss takes over. */

import type Phaser from 'phaser';

import { WARDEN_SHOWN } from './arc.data';

export class ArcWarden {
  private _img: Phaser.GameObjects.Image | null = null;
  private readonly _size: number;
  private _on = WARDEN_SHOWN;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _key: string | null,
    private readonly _cx: number,
    size: number,
    private readonly _depth: number,
  ) {
    this._size = size;
    this._adopt();
  }

  /** Builds the picture as soon as its texture exists (the art gate may build the stage before it lands). */
  private _adopt(): void {
    if (this._img || !this._key || !this._scene.textures.exists(this._key)) return;
    this._img = this._scene.add.image(0, -400, this._key).setDepth(this._depth).setVisible(false);
    this._img.setScale(this._size / this._img.height);
  }

  /** The warden leaves the stage (the real boss takes over). */
  dismiss(): void {
    this._on = false;
    this._img?.setVisible(false);
  }

  /** One frame: `k` is the swoop (0 to 1), `hoverY` where it hangs once in. */
  update(age: number, k: number, hoverY: number): void {
    this._adopt();
    if (!this._img || !this._on) return;
    const y = -300 + (hoverY + 300) * (1 - (1 - k) * (1 - k));
    this._img
      .setVisible(k > 0)
      .setPosition(
        this._cx + Math.sin(age * 1.6) * 90 * k + (1 - k) * -400,
        y + Math.sin(age * 3) * 10,
      )
      .setRotation(Math.sin(age * 1.6) * 0.08)
      .setScale((this._size / this._img.height) * (1 + 0.03 * Math.sin(age * 5)));
  }

  destroy(): void {
    this._img?.destroy();
  }
}
