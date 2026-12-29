/** One pool of small additive or plain bits for the big charge (sparks drawn in, droplets, glints, puffs): pooled images, moved here, nothing created in play. */

import type Phaser from 'phaser';

import { CHG } from '../charge/chargeArt';
import { BIG_POOL } from './bigcharge.data';

interface Bit {
  img: Phaser.GameObjects.Image;
  on: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  age: number;
  life: number;
  s0: number;
  s1: number;
  a0: number;
  /** Aim at this point instead of flying free (a spark drawn in): the point, and the spin round it. */
  pull?: { x: number; y: number; spin: number } | undefined;
  from?: { x: number; y: number } | undefined;
}

export interface BitOpts {
  vx?: number;
  vy?: number;
  g?: number;
  lifeMs: number;
  s0: number;
  s1: number;
  alpha?: number;
  tint: number;
  add?: boolean;
  drop?: boolean;
  pull?: { x: number; y: number; spin: number } | undefined;
}

export class BigParticles {
  private readonly _bits: Bit[] = [];

  constructor(scene: Phaser.Scene, depth: number, size: number = BIG_POOL.size) {
    for (let i = 0; i < size; i++)
      this._bits.push({
        img: scene.add.image(0, 0, CHG.glow).setDepth(depth).setVisible(false),
        on: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        g: 0,
        age: 0,
        life: 1,
        s0: 1,
        s1: 0,
        a0: 1,
      });
  }

  /** Starts a bit at (x, y); a full pool drops it. */
  emit(x: number, y: number, o: BitOpts): void {
    const b = this._bits.find((q) => !q.on);
    if (!b) return;
    b.on = true;
    b.x = x;
    b.y = y;
    b.vx = o.vx ?? 0;
    b.vy = o.vy ?? 0;
    b.g = o.g ?? 0;
    b.age = 0;
    b.life = o.lifeMs / 1000;
    b.s0 = o.s0;
    b.s1 = o.s1;
    b.a0 = o.alpha ?? 1;
    b.pull = o.pull;
    b.from = o.pull ? { x, y } : undefined;
    b.img
      .setTexture(o.drop ? CHG.drop : CHG.glow)
      .setTint(o.tint)
      .setBlendMode(o.add === false ? 0 : 1)
      .setVisible(true);
  }

  update(dt: number): void {
    for (const b of this._bits) {
      if (!b.on) continue;
      b.age += dt;
      const k = b.age / b.life;
      if (k >= 1) {
        b.on = false;
        b.img.setVisible(false);
        continue;
      }
      if (b.pull && b.from) {
        // Drawn in along a turning curve: the angle round the point advances while the radius closes.
        const dx = b.from.x - b.pull.x;
        const dy = b.from.y - b.pull.y;
        const r = Math.hypot(dx, dy) * (1 - k * k);
        const a = Math.atan2(dy, dx) + b.pull.spin * k;
        b.x = b.pull.x + Math.cos(a) * r;
        b.y = b.pull.y + Math.sin(a) * r;
      } else {
        b.vy += b.g * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
      const grow = b.s0 + (b.s1 - b.s0) * k;
      b.img
        .setPosition(b.x, b.y)
        .setScale(grow)
        .setAlpha(b.a0 * (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85));
    }
  }

  destroy(): void {
    for (const b of this._bits) b.img.destroy();
    this._bits.length = 0;
  }
}
