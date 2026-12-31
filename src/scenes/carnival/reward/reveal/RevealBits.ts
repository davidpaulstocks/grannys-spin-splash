/** The reveal's confetti and, for a golden world, its rain of coins: one small pool, capped by the player's mode, moved with the frame. */

import type Phaser from 'phaser';

import { coinTextureKey, coinLoaded } from '../../../../ui/coinArt';
import { BAKED_SCALE } from '../../../../utils/bake';
import { CONFETTI } from '../../fxPool';
import { bakeGoldCoin, bakePaper } from './revealArt';

const GRAVITY = 1250;
const COIN_PX = 40;

interface Bit {
  readonly img: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  spin: number;
  life: number;
}

export class RevealBits {
  private readonly _bits: Bit[] = [];
  private readonly _paper: string;
  private readonly _coin: string;
  private _drop = 0;

  constructor(scene: Phaser.Scene, root: Phaser.GameObjects.Container, cap: number) {
    this._paper = bakePaper(scene);
    this._coin = coinLoaded(scene, 'coin_mini') ? coinTextureKey('coin_mini') : bakeGoldCoin(scene);
    for (let i = 0; i < cap; i++) {
      const img = scene.add.image(0, 0, this._paper).setVisible(false);
      root.add(img);
      this._bits.push({ img, vx: 0, vy: 0, spin: 0, life: 0 });
    }
  }

  private _free(): Bit | undefined {
    return this._bits.find((b) => b.life <= 0);
  }

  /** A burst of paper from both sides of the card. */
  burst(cx: number, y: number, half: number, n: number): void {
    for (let i = 0; i < n; i++) {
      const b = this._free();
      if (!b) return;
      const side = i % 2 ? 1 : -1;
      b.vx = -side * (40 + Math.random() * 300);
      b.vy = -520 - Math.random() * 560;
      b.spin = (Math.random() - 0.5) * 12;
      b.life = 1.1 + Math.random() * 0.5;
      b.img
        .setTexture(this._paper)
        .setTint(CONFETTI[i % CONFETTI.length] ?? 0xffffff)
        .setScale(BAKED_SCALE * (0.9 + Math.random() * 0.7))
        .setPosition(cx + side * half * (0.7 + Math.random() * 0.3), y);
    }
  }

  /** Coins fall from the top of the screen for as long as this is called, about one every 28 ms. */
  rain(dtS: number, left: number, right: number, top: number): void {
    this._drop += dtS;
    while (this._drop > 0.028) {
      this._drop -= 0.028;
      const b = this._free();
      if (!b) return;
      b.vx = (Math.random() - 0.5) * 60;
      b.vy = 480 + Math.random() * 380;
      b.spin = (Math.random() - 0.5) * 8;
      b.life = 1.4;
      b.img
        .setTexture(this._coin)
        .clearTint()
        .setPosition(left + Math.random() * (right - left), top - 30);
      b.img.setScale(COIN_PX / Math.max(1, b.img.height));
    }
  }

  update(dtS: number): void {
    for (const b of this._bits) {
      if (b.life <= 0) continue;
      b.life -= dtS;
      b.vy += GRAVITY * dtS;
      b.img.x += b.vx * dtS;
      b.img.y += b.vy * dtS;
      b.img.rotation += b.spin * dtS;
      b.img.setAlpha(Math.min(1, Math.max(0, b.life * 3))).setVisible(b.life > 0);
    }
  }

  clear(): void {
    for (const b of this._bits) {
      b.life = 0;
      b.img.setVisible(false);
    }
  }
}
