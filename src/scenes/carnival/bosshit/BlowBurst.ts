/** What flies and flashes at a blow: the comic burst at Granny's hands, the red-orange flash over the picture, straw and feathers, and the crows that scatter as he rears back. Pooled pictures, no per-frame drawing. */

import Phaser from 'phaser';

import { lowFeel } from '../../../systems/feelTier';
import { takeScreenFlash } from '../../../systems/screenFlashGate';
import { BAKED_SCALE } from '../../../utils/bake';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { HIT_ART } from './bossHitArt';
import { BLOW, WARN } from './bosshit.data';

interface Bit {
  img: Phaser.GameObjects.Image;
  ms: number;
  life: number;
  vx: number;
  vy: number;
  spin: number;
}

const GRAVITY = 900;
const CROW_GRAVITY = 80;
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

export class BlowBurst {
  private readonly _pow: Phaser.GameObjects.Image;
  private readonly _flash: Phaser.GameObjects.Image;
  /** The comic word over the burst (one Text, set only when a blow lands). */
  private readonly _word: Phaser.GameObjects.Text;
  private readonly _bits: Bit[];
  private readonly _crows: Bit[];
  private _powMs = Infinity;
  private _powScale = 1;
  private _flashMs = Infinity;
  private _flashPeak = 0;

  constructor(scene: Phaser.Scene) {
    const mk = (key: string, d: number): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(d).setVisible(false);
    this._pow = mk(HIT_ART.pow, 45.5);
    this._flash = mk(ART.white, 79).setTint(0xff5a2a);
    this._word = scene.add
      .text(0, 0, '', textStyle('displayXL', '#FFF6C8', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(78.5)
      .setVisible(false);
    const bit = (key: string, d: number): Bit => ({
      img: mk(key, d),
      ms: Infinity,
      life: 1,
      vx: 0,
      vy: 0,
      spin: 0,
    });
    this._bits = Array.from({ length: lowFeel() ? BLOW.lowPieces : BLOW.pieces }, (_, i) =>
      bit(i % 2 === 0 ? HIT_ART.feather : HIT_ART.straw, 77),
    );
    this._crows = Array.from({ length: WARN.crows }, () => bit(HIT_ART.crow, WARN.crowDepth));
  }

  /** The crows scatter up and away from (x, y). */
  scatter(x: number, y: number): void {
    this._crows.forEach((c, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      c.ms = 0;
      c.life = WARN.crowMs * (0.8 + 0.1 * i);
      c.img
        .setPosition(x + side * (12 + i * 9), y - 40)
        .setVisible(true)
        .setFlipX(side > 0);
      c.vx = side * (160 + i * 55);
      c.vy = -(220 + i * 40);
      c.spin = side * 0.5;
    });
  }

  /** The blow lands at `at`, `k` times a full one (a minion's is smaller). */
  impact(at: { x: number; y: number }, k: number, word: string): void {
    this._word
      .setText(word)
      .setPosition(at.x, at.y - 30)
      .setRotation(-0.12);
    this._powMs = 0;
    this._powScale = k;
    this._pow.setPosition(at.x, at.y - 20).setRotation((Math.random() - 0.5) * 0.4);
    this._flashMs = takeScreenFlash(performance.now()) ? 0 : Infinity;
    this._flashPeak = (lowFeel() ? BLOW.flashLowAlpha : BLOW.flashAlpha) * Math.min(1, k);
    this._bits.forEach((b, i) => {
      const a =
        -Math.PI / 2 + ((i / this._bits.length) * 2 - 1) * 1.3 + (Math.random() - 0.5) * 0.3;
      const v = BLOW.pieceReach * (0.8 + Math.random() * 0.6) * Math.min(1, k + 0.2);
      b.ms = 0;
      b.life = BLOW.pieceMs * (0.8 + Math.random() * 0.4);
      b.vx = Math.cos(a) * v * 2;
      b.vy = Math.sin(a) * v * 2.2;
      b.spin = (Math.random() - 0.5) * 12;
      b.img
        .setPosition(at.x, at.y)
        .setVisible(true)
        .setScale(BAKED_SCALE * (0.7 + Math.random() * 0.5));
    });
  }

  update(dtMs: number): void {
    const dt = dtMs / 1000;
    this._stepPow(dtMs);
    this._stepFlash(dtMs);
    for (const b of [...this._bits, ...this._crows]) {
      if (b.ms === Infinity) continue;
      b.ms += dtMs;
      if (b.ms >= b.life) {
        b.ms = Infinity;
        b.img.setVisible(false);
        continue;
      }
      const crow = this._crows.includes(b);
      b.vy += (crow ? CROW_GRAVITY : GRAVITY) * dt;
      b.img.x += b.vx * dt;
      b.img.y += b.vy * dt;
      b.img.rotation += b.spin * dt;
      const left = 1 - b.ms / b.life;
      b.img.setAlpha(Math.min(1, left * 2.5));
      if (crow) {
        const flap = 1 + 0.15 * Math.sin(b.ms / 50);
        b.img.setScale(((BAKED_SCALE * WARN.crowPx) / 80) * (1 - 0.35 * (1 - left)) * flap);
      }
    }
  }

  private _stepPow(dtMs: number): void {
    if (this._powMs === Infinity) return;
    this._powMs += dtMs;
    const k = this._powMs / BLOW.powMs;
    if (k >= 1) {
      this._powMs = Infinity;
      this._pow.setVisible(false);
      this._word.setVisible(false);
      return;
    }
    const grow = k < 0.25 ? lerp(0.3, 1.1, k / 0.25) : lerp(1.1, 1.25, (k - 0.25) / 0.75);
    this._word
      .setVisible(true)
      .setAlpha(k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4)
      .setScale(grow * 0.9 * this._powScale);
    this._pow
      .setVisible(true)
      .setAlpha(k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4)
      .setScale((BAKED_SCALE * BLOW.powPx * grow * this._powScale) / 260);
  }

  private _stepFlash(dtMs: number): void {
    if (this._flashMs === Infinity) return;
    this._flashMs += dtMs;
    const k = this._flashMs / BLOW.flashMs;
    if (k >= 1) {
      this._flashMs = Infinity;
      this._flash.setVisible(false);
      return;
    }
    this._flash
      .setVisible(true)
      .setPosition(view.centreX, view.centreY)
      .setDisplaySize(view.width * 1.4, view.height * 1.4)
      .setAlpha(this._flashPeak * (1 - k) * (1 - k));
  }

  destroy(): void {
    for (const o of [
      this._pow,
      this._flash,
      ...this._bits.map((b) => b.img),
      ...this._crows.map((b) => b.img),
    ])
      o.destroy();
  }
}
