/** A finger has just gone down on a creature: gold corners snap round the one the tap will take, for two frames, before the finger is even lifted. */

import type Phaser from 'phaser';

import { COLOUR } from '../../../../utils/colour';
import { cornerPic } from '../../controls/lock/lockArt';
import { GRIP } from './throw.data';

const CORNERS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

export class TapBrackets {
  private readonly _imgs: Phaser.GameObjects.Image[];
  private _ms = Infinity;

  constructor(private readonly _scene: Phaser.Scene) {
    const { key } = cornerPic(_scene, 16);
    this._imgs = CORNERS.map((_, i) =>
      _scene.add
        .image(0, 0, key)
        .setDepth(GRIP.bracketDepth)
        .setRotation((i * Math.PI) / 2)
        .setTint(COLOUR.sunnyGold)
        .setVisible(false),
    );
  }

  /** Round a body of radius `r` at (x, y), drawn this very frame. */
  show(x: number, y: number, r: number): void {
    const half = r * GRIP.bracketOut;
    const pic = cornerPic(this._scene, Math.max(12, half * 2 * GRIP.bracketArm * 0.5));
    this._imgs.forEach((img, i) => {
      const [sx, sy] = CORNERS[i] ?? [0, 0];
      img
        .setTexture(pic.key)
        .setScale(pic.scale)
        .setOrigin(pic.origin)
        .setPosition(x + sx * half, y + sy * half)
        .setVisible(true);
    });
    this._ms = 0;
  }

  get shown(): boolean {
    return this._ms < Infinity;
  }

  update(dt: number): void {
    if (!this.shown) return;
    this._ms += dt;
    // Two frames at least, however long a frame is.
    if (this._ms - dt < GRIP.bracketMs) return;
    this._ms = Infinity;
    for (const i of this._imgs) i.setVisible(false);
  }

  destroy(): void {
    for (const i of this._imgs) i.destroy();
  }
}
