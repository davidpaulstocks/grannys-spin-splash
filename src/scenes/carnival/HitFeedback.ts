/** What a landed missile looks like to the player: ink on the blaster, a red flash, and ONE big "-N" by the counter. */

import Phaser from 'phaser';

import { textStyle } from '../../utils/typography';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { BOMB_ART } from './bossBombArt';
import { ART } from './carnivalArt';
import { foldLoss } from './missileRules';

const INK_DEPTH = 70;
const TEXT_DEPTH = 72;
const INK_MS = 1500;
const INK_HOLD_MS = 600;
const INK_ALPHA = 0.92;
const INK_BOTTOM_PX = 150;
const FLASH_MS = 420;
const FLASH_ALPHA = 0.5;
const LOSS_MS = 1300;
const FOLD_MS = 900;

export class HitFeedback {
  private readonly _ink: Phaser.GameObjects.Image;
  private readonly _flash: Phaser.GameObjects.Image;
  private readonly _text: Phaser.GameObjects.Text;
  private _shown = 0;
  private _at = -Infinity;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _counter: () => { x: number; y: number },
  ) {
    this._ink = _scene.add
      .image(0, 0, BOMB_ART.ink)
      .setDepth(INK_DEPTH)
      .setScale(BAKED_SCALE)
      .setVisible(false);
    this._flash = _scene.add
      .image(view.centreX, view.centreY, ART.vignette)
      .setDepth(INK_DEPTH - 1)
      .setTint(COLOUR.danger)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setAlpha(0)
      .setVisible(false);
    this._text = _scene.add
      .text(0, 0, '', textStyle('displayL', '#E5383B', '#1F2138'))
      .setOrigin(0, 0.5)
      .setDepth(TEXT_DEPTH)
      .setVisible(false);
  }

  /** The blaster is hit: ink over it that fades, a red flash, and the lost amount shown once. */
  oof(lost: number, blasterX: number): void {
    const s = this._scene;
    // The "-N" keeps its own fade unless a new loss replaces it: a hit that costs nothing used to
    // kill the fade and leave the last "-N" on screen for good.
    s.tweens.killTweensOf([this._ink, this._flash]);
    const y = view.bottom - INK_BOTTOM_PX;
    this._ink
      .setPosition(blasterX, y)
      .setAngle(Math.random() * 360)
      .setScale(BAKED_SCALE * 0.4)
      .setAlpha(INK_ALPHA)
      .setVisible(true);
    s.tweens.add({ targets: this._ink, scale: BAKED_SCALE * 1.5, duration: 160, ease: 'Back.Out' });
    s.tweens.add({
      targets: this._ink,
      alpha: 0,
      delay: INK_HOLD_MS,
      duration: INK_MS - INK_HOLD_MS,
      onComplete: () => this._ink.setVisible(false),
    });
    this._flash.setVisible(true).setAlpha(FLASH_ALPHA);
    s.tweens.add({ targets: this._flash, alpha: 0, duration: FLASH_MS });
    if (lost <= 0) return;
    this._shown = foldLoss(this._shown, s.time.now - this._at, lost, FOLD_MS);
    this._at = s.time.now;
    s.tweens.killTweensOf(this._text);
    const c = this._counter();
    this._text
      .setText(`-${this._shown.toLocaleString('en-GB')}`)
      .setPosition(c.x - 20, c.y + 52)
      .setVisible(true)
      .setAlpha(1)
      .setScale(1.5);
    s.tweens.add({ targets: this._text, scale: 1, duration: 180, ease: 'Back.Out' });
    s.tweens.add({
      targets: this._text,
      alpha: 0,
      y: c.y + 80,
      delay: LOSS_MS - 400,
      duration: 400,
      onComplete: () => this._text.setVisible(false),
    });
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._ink, this._flash, this._text]);
    this._ink.destroy();
    this._flash.destroy();
    this._text.destroy();
  }
}
