/**
 * A villain's name on a small dark plate under his feet: shown when he is introduced at the start of
 * a world (the cold open) and again when he comes back for the fight, in the same place under the
 * same pose, so the second time reads "you again!". The name is the only word (it is also on his bar).
 */

import type Phaser from 'phaser';

import { bakePlate } from '../../../ui/glass/glassPaint';
import { glassOn } from '../../../ui/glass/glassOn';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { ART } from '../carnivalArt';
import { playBottom } from '../playArea';

const PAD_X = 22;
const PAD_Y = 8;
const PLATE_ALPHA = 0.72;
/** The plate keeps this far inside the view's sides, px. */
const EDGE_PX = 12;

export class NamePlate {
  private readonly _back: Phaser.GameObjects.Image;
  private readonly _text: Phaser.GameObjects.Text;
  private readonly _w: number;
  private readonly _h: number;

  constructor(scene: Phaser.Scene, name: string, depth: number) {
    this._text = scene.add
      .text(0, 0, name, textStyle('displayM', '#F5F2E8', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(depth + 1)
      .setVisible(false);
    this._w = this._text.width + PAD_X * 2;
    this._h = this._text.height + PAD_Y * 2;
    if (glassOn()) {
      const key = bakePlate(scene, 'dark', this._w, this._h, this._h / 2);
      this._back = scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
      return;
    }
    this._back = scene.add
      .image(0, 0, ART.dim)
      .setTint(COLOUR.ink)
      .setDepth(depth)
      .setVisible(false);
  }

  /** Shows the plate centred on (x, y) at size `k` (0 hides it), kept between `left` and `right` and clear of the launcher below the play line. */
  show(x: number, atY: number, k: number, left: number, right: number): void {
    const on = k > 0.01;
    this._back.setVisible(on);
    this._text.setVisible(on);
    if (!on) return;
    const y = Math.min(atY, playBottom() - this._h / 2 - EDGE_PX);
    const half = this._w / 2 + EDGE_PX;
    const cx = Math.min(right - half, Math.max(left + half, x));
    this._back.setPosition(cx, y).setAlpha((glassOn() ? 1 : PLATE_ALPHA) * k);
    if (glassOn()) this._back.setScale(BAKED_SCALE * k);
    else this._back.setDisplaySize(this._w * k, this._h * k);
    this._text.setPosition(cx, y).setScale(k).setAlpha(k);
  }

  hide(): void {
    this._back.setVisible(false);
    this._text.setVisible(false);
  }

  destroy(): void {
    this._back.destroy();
    this._text.destroy();
  }
}
