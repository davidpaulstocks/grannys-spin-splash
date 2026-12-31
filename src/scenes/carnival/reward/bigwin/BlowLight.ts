/** The killing blow's light: the sequence's one flash, the cracks of light on the frozen villain, and the star he bursts in. */

import Phaser from 'phaser';

import { COLOUR } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import { ART } from '../../carnivalArt';
import { WIN_ART } from '../../win/winArt';
import { FLASH } from '../reward.data';
import { BIG_WIN_ART, BIG_WIN_DEPTH } from './bigwinArt';
import { BIG_WIN, through } from './bigwinRules';

const REDUCED_FLASH_ALPHA = 0.25;
const STAR_MS = 420;

export class BlowLight {
  private readonly _flash: Phaser.GameObjects.Image;
  private readonly _cracks: Phaser.GameObjects.Image;
  private readonly _star: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    private readonly _v: { readonly x: number; readonly y: number; readonly size: number },
    private readonly _reduced: boolean,
  ) {
    const image = (key: string, depth: number): Phaser.GameObjects.Image =>
      scene.add.image(_v.x, _v.y, key).setDepth(depth).setVisible(false);
    this._flash = image(ART.white, BIG_WIN_DEPTH.flash)
      .setPosition(view.centreX, view.centreY)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setTint(_reduced ? COLOUR.sunnyGold : 0xffffff);
    this._cracks = image(BIG_WIN_ART.cracks, BIG_WIN_DEPTH.burst);
    this._cracks.setBlendMode(Phaser.BlendModes.ADD);
    this._star = image(WIN_ART.bigStar, BIG_WIN_DEPTH.burst);
  }

  /** One frame at the win's time `t`. */
  update(t: number): void {
    const size = this._v.size;
    const k = through(t, 0, this._reduced ? FLASH.reducedMs : FLASH.ms);
    this._flash
      .setVisible(k < 1)
      .setAlpha((this._reduced ? REDUCED_FLASH_ALPHA : FLASH.maxAlpha) * (1 - k));
    const c = through(t, 0, BIG_WIN.burstMs);
    this._cracks
      .setVisible(c < 1)
      .setScale((size * (0.7 + 0.6 * c)) / Math.max(1, this._cracks.width));
    const s = through(t, BIG_WIN.burstMs, STAR_MS);
    this._star
      .setVisible(s > 0 && s < 1)
      .setAlpha(1 - s * s)
      .setRotation(s * 0.5)
      .setScale((size * (1.3 + 1.1 * s)) / Math.max(1, this._star.width));
  }

  destroy(): void {
    this._flash.destroy();
    this._cracks.destroy();
    this._star.destroy();
  }
}
