/** The water effects' pooled pieces: a bit's record, making a pool and moving it one step. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';

/** What a stain follows: a target that still has this id. */
export interface Anchor {
  id: number;
  x: number;
  y: number;
}

export interface Bit {
  img: Phaser.GameObjects.Image;
  on: boolean;
  t: number;
  max: number;
  vx: number;
  vy: number;
  g: number;
  s0: number;
  s1: number;
  rot: number;
  spin: number;
  a0: number;
  /** Stains only: the target followed, the offset from it, the drip clock. */
  ref: Anchor | null;
  ox: number;
  oy: number;
  drip: number;
}

/** Makes `n` hidden bits of texture `key`. */
export function makeBits(scene: Phaser.Scene, key: string, n: number, depth: number): Bit[] {
  return Array.from({ length: n }, () => ({
    img: scene.add.image(0, 0, key).setDepth(depth).setVisible(false),
    on: false,
    t: 0,
    max: 1,
    vx: 0,
    vy: 0,
    g: 0,
    s0: 1,
    s1: 1,
    rot: 0,
    spin: 0,
    a0: 1,
    ref: null,
    ox: 0,
    oy: 0,
    drip: 0,
  }));
}

/** Moves every live bit `dt` s: gravity, spin, a shrink or swell and a fade. */
export function moveBits(pool: Bit[], dt: number): void {
  for (const b of pool) {
    if (!b.on) continue;
    b.t += dt;
    if (b.t >= b.max) {
      b.on = false;
      b.ref = null;
      b.img.setVisible(false);
      continue;
    }
    b.vy += b.g * dt;
    b.img.x += b.vx * dt;
    b.img.y += b.vy * dt;
    b.rot += b.spin * dt;
    const k = b.t / b.max;
    const ease = 1 - (1 - k) * (1 - k);
    b.img
      .setScale((b.s0 + (b.s1 - b.s0) * ease) * BAKED_SCALE)
      .setRotation(b.rot)
      .setAlpha(b.a0 * (1 - k * k));
  }
}

/** A bit of `pool` that is free. */
export const takeBit = (pool: readonly Bit[]): Bit | null => pool.find((b) => !b.on) ?? null;

/** Shows `b` at (x, y) for `max` seconds. */
export function startBit(b: Bit, x: number, y: number, tint: number, max: number): void {
  b.on = true;
  b.t = 0;
  b.max = max;
  b.ref = null;
  b.drip = 0;
  b.img.setPosition(x, y).setTint(tint).setAlpha(1).setVisible(true);
}

export function stopBit(b: Bit): void {
  b.on = false;
  b.ref = null;
  b.img.setVisible(false);
}
