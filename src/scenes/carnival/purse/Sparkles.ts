/**
 * A small pool of glints (the baked `ART.spark`): one that twinkles where it is put (swells and fades,
 * turning) or flies out a little. Used by the purse at READY, the launcher's name and the bar's notches
 * (a burst). Nothing is made after the pool; a glint asked for when all are busy is dropped.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { ART } from '../carnivalArt';

/** A burst's glints live this long, ms. */
const BURST_LIFE_MS = 520;

interface Glint {
  readonly img: Phaser.GameObjects.Image;
  on: boolean;
  t: number;
  life: number;
  vx: number;
  vy: number;
  size: number;
}

export class Sparkles {
  private readonly _pool: Glint[] = [];

  constructor(scene: Phaser.Scene, cap: number, depth: number) {
    for (let i = 0; i < cap; i++) {
      const img = scene.add
        .image(0, 0, ART.spark)
        .setDepth(depth)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setVisible(false);
      this._pool.push({ img, on: false, t: 0, life: 1, vx: 0, vy: 0, size: 1 });
    }
  }

  /** A glint at (x, y), `size` times the spark, living `lifeMs`, drifting at (vx, vy) px a second, tinted. */
  put(x: number, y: number, size: number, lifeMs: number, tint = 0xffffff, vx = 0, vy = 0): void {
    const g = this._pool.find((p) => !p.on);
    if (!g) return;
    Object.assign(g, { on: true, t: 0, life: Math.max(1, lifeMs), vx, vy, size });
    g.img.setPosition(x, y).setTint(tint).setVisible(true).setScale(0).setRotation(Math.random());
  }

  /** `n` glints flying out of (x, y) at about `speed` px a second, about `size` times the spark. */
  burst(x: number, y: number, n: number, speed: number, size: number, tint = 0xffffff): void {
    for (let i = 0; i < n; i++) {
      const a = (i / Math.max(1, n)) * Math.PI * 2 + Math.random() * 0.6;
      const sp = speed * (0.6 + Math.random() * 0.6);
      const k = 0.7 + Math.random() * 0.5;
      this.put(x, y, size * k, BURST_LIFE_MS, tint, Math.cos(a) * sp, Math.sin(a) * sp);
    }
  }

  /** One frame, real ms. */
  update(dtMs: number): void {
    for (const g of this._pool) {
      if (!g.on) continue;
      g.t += dtMs;
      const k = g.t / g.life;
      if (k >= 1) {
        g.on = false;
        g.img.setVisible(false);
        continue;
      }
      g.img.x += (g.vx * dtMs) / 1000;
      g.img.y += (g.vy * dtMs) / 1000;
      g.img
        .setScale(BAKED_SCALE * g.size * Math.sin(k * Math.PI))
        .setRotation(g.img.rotation + dtMs / 300)
        .setAlpha(1 - k * 0.5);
    }
  }

  /** Every glint gone at once. */
  clear(): void {
    for (const g of this._pool) {
      g.on = false;
      g.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const g of this._pool) g.img.destroy();
  }
}
