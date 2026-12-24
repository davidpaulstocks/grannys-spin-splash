/**
 * A price on a gold tag: an Ink rim (Mint Green at READY), a painted coin and the price in Ink, tilted.
 * The HUD hangs one under the next launcher's ring; the spend hangs a bigger one under the present,
 * counts it down and stamps it paid with a Mint Green tick. One container, so it turns and flies whole.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { bakeCarnivalCoins } from '../coins/carnCoinArt';
import { TAG } from './purse.data';
import { tagPlate } from './goldArt';
import { moneyText } from './purseRules';
import { RollingNumber } from './RollingNumber';
import { wearTick } from '../progress/tickSticker';

const TICK = 'purse-tick';
/** The baked coin's half size (`carnCoinArt`'s hud coin). */
const COIN_HALF = 18;

function bakeTick(scene: Phaser.Scene): void {
  bakeGraphics(scene, TICK, 30, (g) => {
    const pts = [
      { x: -18, y: 0 },
      { x: -6, y: 13 },
      { x: 19, y: -14 },
    ];
    g.lineStyle(15, COLOUR.ink, 1).strokePoints(pts, false);
    g.lineStyle(8, COLOUR.mintGreen, 1).strokePoints(pts, false);
  });
}

export class PriceTag {
  readonly box: Phaser.GameObjects.Container;
  private readonly _plate: Phaser.GameObjects.Image;
  private readonly _rim: Phaser.GameObjects.Image;
  private readonly _coin: Phaser.GameObjects.Image;
  private readonly _tick: Phaser.GameObjects.Image;
  private readonly _num: RollingNumber;
  private _value = -1;
  private _stampMs = -1;
  /** The tick's own scale: the baked tick's, or the tick sticker's at the same size (`progress/tickSticker.ts`). */
  private _tickBase = BAKED_SCALE;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeTick(_scene);
    const coin = bakeCarnivalCoins(_scene).hud;
    this._plate = _scene.make.image({ x: 0, y: 0, key: '__DEFAULT' }, false);
    this._rim = _scene.make.image({ x: 0, y: 0, key: '__DEFAULT' }, false);
    this._coin = _scene.make
      .image({ x: 0, y: 0, key: coin }, false)
      .setScale((BAKED_SCALE * TAG.coinPx) / (COIN_HALF * 2));
    this._num = new RollingNumber(_scene, 'menuBody', COLOUR_HEX.ink, COLOUR_HEX.ink);
    this._tick = _scene.make
      .image({ x: 0, y: 0, key: TICK }, false)
      .setScale(BAKED_SCALE)
      .setVisible(false);
    this.box = _scene.add
      .container(0, 0, [this._plate, this._rim, this._coin, this._num.box, this._tick])
      .setRotation(TAG.tilt);
    this.setReady(false);
  }

  /** Shows `value` (re-laid only when it changes). */
  setValue(value: number): void {
    const v = Math.max(0, Math.round(value));
    if (v === this._value) return;
    this._value = v;
    this._num.set(moneyText(v));
    const inner = TAG.coinPx + TAG.gapPx + this._num.width;
    const p = tagPlate(this._scene, inner + TAG.padPx * 2 + 8);
    this._plate.setTexture(p.plate).setScale(BAKED_SCALE);
    this._rim.setTexture(p.rim).setScale(BAKED_SCALE);
    const left = -inner / 2 + 4;
    this._coin.setPosition(left + TAG.coinPx / 2, 0);
    this._num.box.setPosition(left + TAG.coinPx + TAG.gapPx, 1);
  }

  /** READY: a Mint Green rim (else Ink). */
  setReady(on: boolean): void {
    this._rim.setTint(on ? COLOUR.mintGreen : COLOUR.ink);
  }

  /** Stamps it paid: a Mint Green tick slams on and the tag squashes flat and springs back. */
  stampPaid(): void {
    this._stampMs = 0;
    this._tickBase = wearTick(this._tick, TICK, BAKED_SCALE);
    this._tick
      .setVisible(true)
      .setScale(this._tickBase * 2.2)
      .setAlpha(0);
  }

  /** One frame: the digits' hops, the stamp's slam (over `stampMs`). */
  update(dtMs: number, stampMs: number): void {
    this._num.update(dtMs);
    if (this._stampMs < 0) return;
    this._stampMs += dtMs;
    const k = Math.min(1, this._stampMs / stampMs);
    this._tick.setAlpha(1).setScale(this._tickBase * (2.2 - 1.2 * Math.min(1, k * 1.6)));
    // Flat at the hit, then a spring back to its own shape.
    const sy = k >= 1 ? 1 : k < 0.4 ? 1 - k : 0.6 + 0.4 * Math.sin((k - 0.4) * 2.62);
    this.box.setScale(this.box.scaleX, this.box.scaleX * sy);
    if (k >= 1) this._stampMs = -1;
  }

  /** Back to a plain tag (no tick). */
  reset(): void {
    this._stampMs = -1;
    this._tick.setVisible(false);
  }

  destroy(): void {
    this._num.destroy();
    this.box.destroy();
  }
}
