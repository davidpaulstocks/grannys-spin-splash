/**
 * The PERFECT combo as a small number beside the wetness bar's right-hand end (a number, never a
 * word). Hidden at zero; it pops each time it rises.
 */

import type Phaser from 'phaser';

import { COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import type { Rect } from '../game/gigLayout';

const DEPTH = 210;
const POP = { scale: 1.35, ms: 120 } as const;
/** How far above the bar's top edge the number's centre sits, and in from its right end. */
const LIFT_PX = 26;
const INSET_PX = 30;

export class ComboBadge {
  private readonly _text: Phaser.GameObjects.Text;
  private _shown = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    bar: Rect,
  ) {
    this._text = _scene.add
      .text(
        bar.x + bar.width - INSET_PX,
        bar.y - LIFT_PX,
        '',
        textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(DEPTH)
      .setVisible(false);
  }

  /** Shows `combo` (hidden at zero), with a pop when it has risen. */
  set(combo: number): void {
    if (combo === this._shown) return;
    const rose = combo > this._shown;
    this._shown = combo;
    this._text.setVisible(combo > 0).setText(String(combo));
    if (rose) {
      this._scene.tweens.add({
        targets: this._text,
        scale: { from: POP.scale, to: 1 },
        duration: POP.ms,
      });
    }
  }
}
