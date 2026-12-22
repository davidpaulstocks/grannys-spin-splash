/** The warden: the boss's picture swooping in over the cage and hovering there until the real boss takes over. */

import type Phaser from 'phaser';

export class ArcWarden {
  private readonly _img: Phaser.GameObjects.Image | null;
  private readonly _size: number;
  private _on = true;

  constructor(
    scene: Phaser.Scene,
    key: string | null,
    private readonly _cx: number,
    size: number,
    depth: number,
  ) {
    this._size = size;
    this._img = key ? scene.add.image(0, -400, key).setDepth(depth).setVisible(false) : null;
    this._img?.setScale(size / this._img.height);
  }

  /** The warden leaves the stage (the real boss takes over). */
  dismiss(): void {
    this._on = false;
    this._img?.setVisible(false);
  }

  /** One frame: `k` is the swoop (0 to 1), `hoverY` where it hangs once in. */
  update(age: number, k: number, hoverY: number): void {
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
