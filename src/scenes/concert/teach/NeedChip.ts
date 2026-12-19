/**
 * The waiting padlock's need as a chip over the arrow (Poki playtests, 2026-12-19: players did not
 * know what the last padlock asked for): a small gold padlock pill with the number of instruments
 * that must still be playing. The picture is baked once; only the number changes.
 */

import type Phaser from 'phaser';

import { addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { NEED_CHIP } from './teach.data';

const KEY = 'concert-need-chip';

export class NeedChip {
  private readonly _pill: Phaser.GameObjects.Image;
  private readonly _text: Phaser.GameObjects.Text;
  private _shown = -1;

  constructor(scene: Phaser.Scene) {
    const { halfW, halfH, depth } = NEED_CHIP;
    bakeGraphicsRect(scene, KEY, halfW + 4, halfH + 4, (g) => {
      g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(-halfW, -halfH, halfW * 2, halfH * 2, halfH);
      g.lineStyle(4, COLOUR.ink, 1).strokeRoundedRect(-halfW, -halfH, halfW * 2, halfH * 2, halfH);
      // A tiny padlock on the left: shackle, body and keyhole.
      const lx = -halfW + 22;
      g.lineStyle(4, COLOUR.sunnyGold, 1).strokeCircle(lx, -6, 7);
      g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(lx - 11, -4, 22, 18, 4);
      g.lineStyle(3, COLOUR.ink, 1).strokeRoundedRect(lx - 11, -4, 22, 18, 4);
      g.fillStyle(COLOUR.ink, 1).fillCircle(lx, 5, 3);
    });
    this._pill = addBaked(scene, KEY).setDepth(depth).setVisible(false);
    this._text = scene.add
      .text(0, 0, '', textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5)
      .setDepth(depth + 1)
      .setVisible(false);
  }

  /** Shows the chip with `left` instruments to go at `at`, or hides it (null, or nothing left). */
  show(at: { readonly x: number; readonly y: number } | null, left: number): void {
    const on = at !== null && left > 0;
    this._pill.setVisible(on);
    this._text.setVisible(on);
    if (!on || !at) return;
    this._pill.setPosition(at.x, at.y);
    this._text.setPosition(at.x + NEED_CHIP.textDx, at.y);
    if (left !== this._shown) {
      this._shown = left;
      this._text.setText(String(left));
    }
  }

  destroy(): void {
    this._pill.destroy();
    this._text.destroy();
  }
}
