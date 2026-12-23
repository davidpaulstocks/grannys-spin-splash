/**
 * One small pool of bits for everything a boss's missile leaves behind: its trail in the air, the
 * burst when water knocks it down, the mark where it lands and the flying copies of itself as it
 * pops. Capped, pooled, and halved on a slow phone; a bit that finds the pool busy is dropped.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { AMMO_ART } from './ammoArt';
import type { DriftId, TrailSpec } from './ammo.types';

interface Bit {
  img: Phaser.GameObjects.Image;
  on: boolean;
  vx: number;
  vy: number;
  g: number;
  life: number;
  max: number;
  s0: number;
  s1: number;
  flat: number;
  spin: number;
  sway: number;
  a0: number;
  /** True for a baked shape (drawn at the canvas's density), false for a painted picture. */
  baked: boolean;
}

export const BITS_CAP = 56;
/** Over the water's droplets and the coins, so a pop reads as the missile's own. */
const DEPTH = 34;
const TRAIL_EVERY_MS = 70;

/** How a dropped trail bit behaves, by drift: [vx spread, vy, gravity, life s, from, to, spin, sway px]. */
const DRIFT: Readonly<Record<DriftId, readonly number[]>> = {
  rise: [24, -60, -40, 0.6, 0.6, 1.7, 1, 0],
  fall: [50, 30, 760, 0.6, 0.85, 0.5, 8, 0],
  hang: [16, 0, 0, 0.45, 0.95, 0.1, 5, 0],
  sway: [20, 45, 130, 0.85, 0.9, 0.7, 4, 26],
};

const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)] as T;

export class AmmoBits {
  private readonly _bits: Bit[];
  private readonly _thin = LOW_POWER ? 2 : 1;
  private _trailMs = 0;
  /** Counts trail beats, so a harmless missile can skip most of them. */
  beat = 0;

  constructor(scene: Phaser.Scene) {
    this._bits = Array.from({ length: BITS_CAP }, () => ({
      img: scene.add.image(0, 0, AMMO_ART.bit('puff')).setDepth(DEPTH).setVisible(false),
      on: false,
      vx: 0,
      vy: 0,
      g: 0,
      life: 0,
      max: 1,
      s0: 1,
      s1: 1,
      flat: 1,
      spin: 0,
      sway: 0,
      a0: 1,
      baked: true,
    }));
  }

  private _take(key: string, x: number, y: number, tint: number | null): Bit | null {
    const b = this._bits.find((q) => !q.on);
    if (!b) return null;
    b.on = true;
    b.life = 0;
    b.flat = 1;
    b.sway = 0;
    b.a0 = 1;
    b.baked = true;
    b.img.setTexture(key).setPosition(x, y).setVisible(true).setRotation(0);
    if (tint === null) b.img.clearTint();
    else b.img.setTint(tint);
    return b;
  }

  /** True on the frames a trail bit is due (about fourteen a second, half that on a slow phone). */
  trailDue(dtMs: number): boolean {
    this._trailMs += dtMs;
    if (this._trailMs < TRAIL_EVERY_MS * this._thin) return false;
    this._trailMs = 0;
    this.beat++;
    return true;
  }

  /** One bit of a missile's trail, dropped at (x, y). */
  trail(spec: TrailSpec, x: number, y: number, size = 1): void {
    const d = DRIFT[spec.drift];
    const b = this._take(AMMO_ART.bit(spec.bit), x, y, pick(spec.tints));
    if (!b) return;
    b.vx = (Math.random() - 0.5) * 2 * (d[0] as number);
    b.vy = (d[1] as number) * (0.7 + 0.6 * Math.random());
    b.g = d[2] as number;
    b.max = (d[3] as number) * (0.8 + 0.4 * Math.random());
    b.s0 = (d[4] as number) * size;
    b.s1 = (d[5] as number) * size;
    b.spin = (Math.random() - 0.5) * 2 * (d[6] as number);
    b.sway = d[7] as number;
    b.a0 = 0.9;
  }

  /** A burst of `n` bits flung out of (x, y); `power` scales how far and how big. */
  burst(spec: TrailSpec, x: number, y: number, n: number, power = 1): void {
    const count = Math.ceil(n / this._thin);
    for (let i = 0; i < count; i++) {
      const b = this._take(AMMO_ART.bit(spec.bit), x, y, pick(spec.tints));
      if (!b) return;
      const a = Math.random() * Math.PI * 2;
      const sp = (150 + Math.random() * 300) * power;
      b.vx = Math.cos(a) * sp;
      b.vy = Math.sin(a) * sp - 140 * power;
      b.g = 900;
      b.max = 0.45 + Math.random() * 0.3;
      b.s0 = (0.9 + Math.random() * 0.6) * power;
      b.s1 = 0.3;
      b.spin = (Math.random() - 0.5) * 16;
    }
  }

  /** Small copies of the missile's own picture fly apart (the pop), `sizePx` is the missile's size. */
  shards(key: string, x: number, y: number, sizePx: number, n = 3): void {
    for (let i = 0; i < Math.ceil(n / this._thin); i++) {
      const b = this._take(key, x, y, null);
      if (!b) return;
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.9 + (Math.random() - 0.5) * 0.4;
      const frame = b.img.frame;
      const fit = sizePx / Math.max(1, Math.max(frame.width, frame.height));
      b.baked = false;
      b.vx = Math.cos(a) * 260;
      b.vy = Math.sin(a) * 320;
      b.g = 1100;
      b.max = 0.55;
      b.s0 = fit * 0.55;
      b.s1 = fit * 0.3;
      b.spin = (Math.random() - 0.5) * 22;
    }
  }

  /** The missile itself swells and fades where it was hit. */
  ghost(key: string, x: number, y: number, sizePx: number, rot: number): void {
    const b = this._take(key, x, y, null);
    if (!b) return;
    const frame = b.img.frame;
    const fit = sizePx / Math.max(1, Math.max(frame.width, frame.height));
    b.baked = false;
    b.img.setRotation(rot);
    b.vx = 0;
    b.vy = -40;
    b.g = 0;
    b.max = 0.26;
    b.s0 = fit;
    b.s1 = fit * 1.9;
    b.spin = 0;
  }

  /** The flat mark a landed missile leaves on the ground, in its own colour, fading over a second. */
  mark(x: number, y: number, tint: number, size = 1): void {
    const b = this._take(AMMO_ART.mark, x, y, tint);
    if (!b) return;
    b.vx = 0;
    b.vy = 0;
    b.g = 0;
    b.max = 1.1;
    b.s0 = 0.5 * size;
    b.s1 = 1.25 * size;
    b.spin = 0;
    b.a0 = 0.75;
  }

  /** Steps every live bit by `dt` real seconds. */
  update(dt: number): void {
    for (const b of this._bits) {
      if (!b.on) continue;
      b.life += dt;
      const k = Math.min(1, b.life / b.max);
      b.vy += b.g * dt;
      b.img.x += (b.vx + (b.sway ? Math.cos(b.life * 9) * b.sway * 4 : 0)) * dt;
      b.img.y += b.vy * dt;
      b.img.rotation += b.spin * dt;
      // A mark spreads fast and then only fades; everything else changes size steadily.
      const grow = b.img.texture.key === AMMO_ART.mark ? Math.min(1, k * 5) : k;
      const s = (b.s0 + (b.s1 - b.s0) * grow) * (b.baked ? BAKED_SCALE : 1);
      b.img.setScale(s * b.flat, s).setAlpha(b.a0 * (1 - k * k));
      if (b.life >= b.max) {
        b.on = false;
        b.img.setVisible(false);
      }
    }
  }

  /** How many bits are live (the tests of the scene and the performance read-out). */
  get live(): number {
    return this._bits.filter((b) => b.on).length;
  }

  destroy(): void {
    for (const b of this._bits) b.img.destroy();
  }
}
