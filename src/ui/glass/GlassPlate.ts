/** A plate of glass on screen: one picture, swapped (never drawn again) when its box changes size. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import type { LookName } from './glass.data';
import { bakePlate } from './glassPaint';
import { onGrid } from './glassRules';

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** A plain picture of a plate `w` by `h`, centred on (x, y). */
export function addGlass(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  look: LookName = 'dark',
  r?: number,
): Phaser.GameObjects.Image {
  return scene.add.image(x, y, bakePlate(scene, look, w, h, r)).setScale(BAKED_SCALE);
}

export class GlassPlate {
  readonly image: Phaser.GameObjects.Image;
  private _w = 0;
  private _h = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    depth: number,
    private readonly _look: LookName = 'dark',
    private readonly _r?: number,
  ) {
    this.image = _scene.add.image(0, 0, '__WHITE').setDepth(depth).setVisible(false);
  }

  /** Covers `b` (its width and height go up to the 8 px grid), growing evenly about its middle. */
  cover(b: Box): this {
    const w = onGrid(b.w);
    const h = onGrid(b.h);
    if (w !== this._w || h !== this._h) {
      this._w = w;
      this._h = h;
      this.image
        .setTexture(bakePlate(this._scene, this._look, w, h, this._r))
        .setScale(BAKED_SCALE);
    }
    this.image.setPosition(b.x + b.w / 2, b.y + b.h / 2);
    return this;
  }

  setVisible(on: boolean): this {
    if (this.image.visible !== on) this.image.setVisible(on);
    return this;
  }

  setAlpha(a: number): this {
    this.image.setAlpha(a);
    return this;
  }

  destroy(): void {
    this.image.destroy();
  }
}
