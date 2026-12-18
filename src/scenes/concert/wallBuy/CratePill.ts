/** The price pill hanging from the blaster crate: a gold plate with a coin, the price and a thin bar of how much of it the bank holds. It is part of the crate, never a button. */

import Phaser from 'phaser';

import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import {
  CRATE_FLASH_RED_MS,
  CRATE_PILL_BAR,
  CRATE_PILL_COIN,
  CRATE_PILL_HEIGHT,
  CRATE_PILL_PAD,
} from './crate.data';
import { coin, pixel, plate } from './wallBuyArt';

const BAR_INSET = 14;
const BAR_FROM_BOTTOM = 6;
const COIN_X = 24;
const FLASH_SCALE = 1.3;

export class CratePill extends Phaser.GameObjects.Container {
  private readonly _label: Phaser.GameObjects.Text;
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _width: number;

  /** A pill for `price` text, wide enough for it. */
  constructor(scene: Phaser.Scene, price: string) {
    super(scene, 0, 0);
    this._label = scene.add
      .text(0, 0, price, textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0, 0.5);
    this._width = Math.max(CRATE_PILL_HEIGHT * 2, this._label.width + CRATE_PILL_PAD);
    const face = plate(scene, this._width, CRATE_PILL_HEIGHT, COLOUR.sunnyGold);
    const icon = coin(scene).setPosition(-this._width / 2 + COIN_X, -CRATE_PILL_BAR / 2);
    this._label.setPosition(icon.x + CRATE_PILL_COIN + 6, -CRATE_PILL_BAR / 2);
    const barW = this._width - BAR_INSET * 2;
    const barY = CRATE_PILL_HEIGHT / 2 - BAR_FROM_BOTTOM;
    const track = pixel(scene).setTint(COLOUR.ink).setAlpha(0.35);
    track.setPosition(0, barY).setDisplaySize(barW, CRATE_PILL_BAR);
    this._fill = pixel(scene).setOrigin(0, 0.5).setTint(COLOUR.mintGreen);
    this._fill.setPosition(-barW / 2, barY).setDisplaySize(0, CRATE_PILL_BAR);
    this.add([face, track, this._fill, icon, this._label]);
    scene.add.existing(this);
  }

  /** How much of the price is held, 0 to 1 (a full bar is mint). */
  setHeld(share: number): void {
    const barW = this._width - BAR_INSET * 2;
    this._fill.setDisplaySize(barW * Math.min(1, Math.max(0, share)), CRATE_PILL_BAR);
  }

  /** Short of coins: the price flashes red and swells once. */
  flashShort(): void {
    this._label.setColor(COLOUR_HEX.danger);
    this.scene.tweens.add({
      targets: this._label,
      scale: FLASH_SCALE,
      duration: CRATE_FLASH_RED_MS / 2,
      yoyo: true,
      onComplete: () => this._label.setColor(COLOUR_HEX.ink).setScale(1),
    });
  }
}
