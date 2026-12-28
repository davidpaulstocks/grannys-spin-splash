/** The moment's own few effects, over its pictures (the scene's effects sit under them): confetti that falls and rings that swell. Pooled, capped, baked. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import { splashRing } from '../standins/paintedWater';
import { WIN_DEPTH } from './win.data';

const CONFETTI_CAP = 44;
const RING_CAP = 4;
const TINTS = [
  COLOUR.sunnyGold,
  COLOUR.grannyPink,
  COLOUR.waterBlue,
  COLOUR.mintGreen,
  COLOUR.cloud,
];
const GRAVITY = 1500;

interface Bit {
  img: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  spin: number;
  life: number;
}

export class WinFx {
  private readonly _bits: Bit[] = [];
  private readonly _rings: { img: Phaser.GameObjects.Image; t: number; to: number }[] = [];

  constructor(scene: Phaser.Scene) {
    for (let i = 0; i < CONFETTI_CAP; i++)
      this._bits.push({
        img: scene.add.image(0, 0, ART.white).setDepth(WIN_DEPTH.fx).setVisible(false),
        vx: 0,
        vy: 0,
        spin: 0,
        life: 0,
      });
    for (let i = 0; i < RING_CAP; i++)
      this._rings.push({
        img: scene.add.image(0, 0, splashRing(ART.ring)).setDepth(WIN_DEPTH.fx).setVisible(false),
        t: 0,
        to: 0,
      });
  }

  /** A burst of `n` pieces from (x, y). */
  confetti(x: number, y: number, n: number, power = 1): void {
    let made = 0;
    for (const b of this._bits) {
      if (made >= n) break;
      if (b.life > 0) continue;
      made++;
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
      const v = (260 + Math.random() * 520) * power;
      b.vx = Math.cos(a) * v;
      b.vy = Math.sin(a) * v - 180;
      b.spin = (Math.random() - 0.5) * 14;
      b.life = 0.9 + Math.random() * 0.5;
      b.img
        .setPosition(x, y)
        .setVisible(true)
        .setAlpha(1)
        .setTint(TINTS[made % TINTS.length] ?? COLOUR.sunnyGold)
        .setDisplaySize(9 + Math.random() * 7, 14 + Math.random() * 8);
    }
  }

  /** A ring that swells to `scale` and fades. */
  ring(x: number, y: number, scale: number, tint: number = COLOUR.sunnyGold): void {
    const r = this._rings.find((q) => q.t <= 0) ?? this._rings[0];
    if (!r) return;
    r.t = 1;
    r.to = scale;
    r.img.setPosition(x, y).setTint(tint).setVisible(true);
  }

  update(dtS: number): void {
    for (const b of this._bits) {
      if (b.life <= 0) continue;
      b.life -= dtS;
      b.vy += GRAVITY * dtS;
      b.img.x += b.vx * dtS;
      b.img.y += b.vy * dtS;
      b.img.rotation += b.spin * dtS;
      b.img.setAlpha(Math.min(1, b.life * 3)).setVisible(b.life > 0);
    }
    for (const r of this._rings) {
      if (r.t <= 0) continue;
      r.t -= dtS * 2.6;
      const k = 1 - Math.max(0, r.t);
      r.img
        .setScale(BAKED_SCALE * (0.3 + k * r.to))
        .setAlpha(Math.max(0, r.t))
        .setVisible(r.t > 0);
    }
  }

  /** Everything away at once. */
  clear(): void {
    for (const b of this._bits) {
      b.life = 0;
      b.img.setVisible(false);
    }
    for (const r of this._rings) {
      r.t = 0;
      r.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const b of this._bits) b.img.destroy();
    for (const r of this._rings) r.img.destroy();
  }
}
