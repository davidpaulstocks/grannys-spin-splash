/** The bomb in flight stands out from everything: one baked picture under it, a soft pale light. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { ONE_HALO } from './onebomb.data';

const KEY = 'onebomb-halo';
const STEPS = 7;

export class BombHalo {
  private readonly _img: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    const r = ONE_HALO.bakePx;
    bakeGraphics(scene, KEY, r, (g) => {
      for (let i = 0; i < STEPS; i++)
        g.fillStyle(COLOUR.cloud, 0.11).fillCircle(0, 0, r * (1 - (i / STEPS) * 0.55));
    });
    this._img = scene.add.image(0, 0, KEY).setDepth(ONE_HALO.depth).setVisible(false);
  }

  /** Under a bomb drawn at `of` with radius `r`, `p` of the way there. */
  show(of: Phaser.GameObjects.Image, r: number, p: number): void {
    const H = ONE_HALO;
    const k = Math.max(0, Math.min(1, (p - H.inFrom) / (H.inTo - H.inFrom)));
    this._img
      .setVisible(of.visible && k > 0)
      .setPosition(of.x, of.y)
      .setAlpha(H.alpha * k)
      .setScale(((r * H.radii) / H.bakePx) * BAKED_SCALE);
  }

  hide(): void {
    this._img.setVisible(false);
  }

  destroy(): void {
    this._img.destroy();
  }
}
