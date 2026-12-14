/** A coloured glow around the screen's edges for a moment (a chain word): one baked frame texture stretched over the view, no Graphics on screen. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { bakeGraphicsRect } from '../../../utils/bake';
import { view } from '../../../utils/view';

const KEY = 'edge-glow';
const W = 160;
const H = 90;
const LAYERS = 10;
const DEPTH = 205;

export class EdgeGlow {
  private readonly _image: Phaser.GameObjects.Image | null;

  constructor(private readonly _scene: Phaser.Scene) {
    if (LOW_POWER) {
      this._image = null;
      return;
    }
    bakeGraphicsRect(_scene, KEY, W / 2, H / 2, (g) => {
      for (let i = 0; i < LAYERS; i++) {
        g.lineStyle(4, 0xffffff, 0.5 * (1 - i / LAYERS));
        g.strokeRect(-W / 2 + 2 + i * 4, -H / 2 + 2 + i * 4, W - 4 - i * 8, H - 4 - i * 8);
      }
    });
    this._image = _scene.add.image(0, 0, KEY).setDepth(DEPTH).setAlpha(0);
  }

  /** Flashes the glow in `colour`. */
  pulse(colour: number): void {
    const image = this._image;
    if (!image) return;
    image
      .setTint(colour)
      .setPosition(view.centreX, view.centreY)
      .setDisplaySize(view.width, view.height)
      .setAlpha(0.9);
    this._scene.tweens.killTweensOf(image);
    this._scene.tweens.add({ targets: image, alpha: 0, duration: 450 });
  }
}
