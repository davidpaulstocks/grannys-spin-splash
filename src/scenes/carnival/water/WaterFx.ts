/** The water bomb's pooled effects: its burst (crown, droplets, a stain that stays on the target, drips) and the puddle of a miss. (In flight it is drawn by projlook/.) */

import { lifeSplash } from '../../../r3d/look/life/lifeBus';
import { rowAt } from '../onebomb/oneAir';
import { PUDDLE_DEPTH } from '../onebomb/onebomb.weight.data';
import { veil } from '../onebomb/veil';
import { gardenSound } from '../../../audio/garden/gardenSound';
import { ONE_FX, ONE_MISS } from '../onebomb/onebomb.data';
import { oneBombNow, oneFew } from '../onebomb/onebombRules';
import { CALM_FX } from '../calm/calm.data';
import { fewer } from '../calm/calmRules';
import Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import { lowFeel } from '../../../systems/feelTier';
import { lightFx } from '../../../systems/lightFx';
import { ART } from '../carnivalArt';
import { CAPS, CROWN, DROPS, PUDDLE, SPLAT } from './waterBomb.data';
import {
  dropCount,
  fitStain,
  splatScale,
  stainAlpha,
  stainDrips,
  stainPop,
} from './waterBombRules';
import { BAKED_SCALE } from '../../../utils/bake';
import { makeBits, moveBits, type Anchor, type Bit } from './waterBits';
import { WATER_ART, bakeWaterArt } from './waterTextures';

/** Above the Gong (40, 41), its frame and every prop (up to 23), under the text (60). */
const DEPTH = 46;
export type { Anchor };

export class WaterFx {
  private readonly _drops: Bit[];
  private readonly _trail: Bit[];
  private readonly _splats: Bit[];
  private readonly _crowns: Bit[];
  private readonly _puddles: Bit[];
  private readonly _low = lowFeel();
  private _variant = 0;

  constructor(scene: Phaser.Scene) {
    bakeWaterArt(scene);
    const mk = (key: string, n: number, depth: number): Bit[] => makeBits(scene, key, n, depth);
    this._drops = mk(ART.droplet, this._low ? CAPS.dropsLow : CAPS.drops, DEPTH + 1);
    this._trail = mk(ART.droplet, this._low ? CAPS.trailLow : CAPS.trail, DEPTH - 1);
    this._splats = Array.from(
      { length: CAPS.splats },
      () => mk(WATER_ART.splat(0), 1, DEPTH)[0] as Bit,
    );
    this._crowns = mk(WATER_ART.crown, CAPS.crowns, DEPTH + 1);
    this._puddles = mk(WATER_ART.puddle, CAPS.puddles, DEPTH - 2);
  }

  private _take(pool: Bit[]): Bit | null {
    return pool.find((b) => !b.on) ?? null;
  }

  private _start(b: Bit, x: number, y: number, tint: number, max: number): void {
    b.on = true;
    b.t = 0;
    b.max = max;
    b.ref = null;
    b.drip = 0;
    b.img.setPosition(x, y).setTint(tint).setAlpha(1).setVisible(true);
  }

  /** The bomb burst at (x, y): `angle` is the way it was flying, `anchor` the target it stains. */
  burst(
    x: number,
    y: number,
    angle: number,
    chain: number,
    tint: number,
    size: number,
    anchor: Anchor | null,
  ): void {
    lifeSplash(x, y, chain, size);
    const k = splatScale(chain, size);
    this._crown(x, y, tint, k * CROWN.baseScale);
    if (anchor)
      this._stain(
        x,
        y,
        tint,
        fitStain(
          this._splats.filter((b) => b.on).map((b) => b.s0),
          k,
        ),
        anchor,
      );
    const row = anchor && rowAt(anchor.y);
    if (row && !row.fence) this._puddle(x, row.y, tint, size);
    const n = oneFew(fewer(dropCount(chain, lightFx()), CALM_FX.drops), ONE_FX.drops);
    const back = angle + Math.PI;
    for (let i = 0; i < n; i++) {
      const b = this._take(this._drops);
      if (!b) break;
      const toBack = Math.random() < DROPS.backShare;
      const a = toBack
        ? back + (Math.random() - 0.5) * 2 * DROPS.backSpread
        : Math.random() * Math.PI * 2;
      const sp = DROPS.speedMin + Math.random() * (DROPS.speedMax - DROPS.speedMin);
      this._start(b, x, y, tint, DROPS.lifeMin + Math.random() * (DROPS.lifeMax - DROPS.lifeMin));
      Object.assign(b, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 140,
        g: DROPS.gravity,
        s0: (0.9 + Math.random() * 0.9) * Math.min(1.5, k),
        s1: 0.2,
        rot: 0,
        spin: 0,
        a0: 1,
      });
    }
  }

  /** A bomb that hit nothing: a small crown and a puddle ring where it burst, and a soft splash. */
  miss(x: number, y: number, tint: number, size: number, fence = false): void {
    const one = oneBombNow();
    this._crown(x, y, tint, (one ? ONE_MISS.crown : 0.6) * size);
    if (one && !fence) this._puddle(x, y, tint, size);
    const p = one ? null : this._take(this._puddles);
    if (p) {
      this._start(p, x, y + 8, tint, PUDDLE.lifeS);
      Object.assign(p, {
        vx: 0,
        vy: 0,
        g: 0,
        s0: PUDDLE.startScale * PUDDLE.missScale,
        s1: PUDDLE.endScale * PUDDLE.missScale * size,
        rot: 0,
        spin: 0,
        a0: 0.9,
      });
    }
    const drops = one ? (lightFx() ? ONE_MISS.dropsLow : ONE_MISS.drops) : lightFx() ? 2 : 4;
    for (let i = 0; i < drops; i++) {
      const b = this._take(this._drops);
      if (!b) break;
      this._start(b, x, y, tint, 0.45);
      Object.assign(b, {
        vx: (Math.random() - 0.5) * 260,
        vy: -140 - Math.random() * 160,
        g: DROPS.gravity,
        s0: 0.9,
        s1: 0.2,
        rot: 0,
        spin: 0,
        a0: 1,
      });
    }
    waterSound.splash((x / 1280) * 2 - 1);
    if (one && !fence) gardenSound.plop();
  }

  /** One bomb a throw: the water lies on the lawn, on the row the bomb came down on. */
  private _puddle(x: number, y: number, tint: number, size: number): void {
    const p = this._take(this._puddles);
    if (!p) return;
    this._start(p, x, y, tint, ONE_MISS.lifeS);
    p.img.setDepth(PUDDLE_DEPTH);
    Object.assign(p, {
      vx: 0,
      vy: 0,
      g: 0,
      s0: PUDDLE.startScale * PUDDLE.missScale,
      s1: PUDDLE.endScale * PUDDLE.missScale * ONE_MISS.ring * size,
      rot: 0,
      spin: 0,
      a0: 0.9 * veil(x, y),
    });
  }

  /** A single drop shed by the pouch balloon. */
  drip(x: number, y: number, tint: number): void {
    const b = this._take(this._trail);
    if (!b) return;
    this._start(b, x + (Math.random() - 0.5) * 14, y + 8, tint, 0.45);
    Object.assign(b, {
      vx: (Math.random() - 0.5) * 30,
      vy: 40,
      g: 800,
      s0: 0.8,
      s1: 0.2,
      rot: 0,
      spin: 0,
      a0: 1,
    });
  }

  private _crown(x: number, y: number, tint: number, scale: number): void {
    const b = this._take(this._crowns);
    if (!b) return;
    this._start(b, x, y, tint, CROWN.lifeS);
    Object.assign(b, {
      vx: 0,
      vy: 0,
      g: 0,
      s0: CROWN.startScale * scale,
      s1: CROWN.endScale * scale,
      rot: Math.random() * 6,
      spin: 0.8,
      a0: 0.95,
    });
  }

  private _stain(x: number, y: number, tint: number, k: number, anchor: Anchor): void {
    const b =
      this._take(this._splats) ??
      this._splats.reduce((o, v) => (v.t > o.t ? v : o), this._splats[0] as Bit);
    this._variant = (this._variant + 1) % SPLAT.variants;
    this._start(b, x, y, tint, SPLAT.lifeS);
    b.img.setTexture(WATER_ART.splat(this._variant));
    Object.assign(b, {
      vx: 0,
      vy: 0,
      g: 0,
      s0: k,
      s1: k,
      rot: Math.random() * 6.28,
      spin: 0,
      a0: SPLAT.alpha,
      ref: anchor,
      ox: x - anchor.x,
      oy: y - anchor.y,
    });
  }

  /** Steps every bit by `dt` real seconds. */
  update(dt: number): void {
    for (const pool of [this._drops, this._trail, this._crowns, this._puddles])
      this._move(pool, dt);
    this._stains(dt);
  }

  private _off(b: Bit): void {
    b.on = false;
    b.ref = null;
    b.img.setVisible(false);
  }

  private _move(pool: Bit[], dt: number): void {
    moveBits(pool, dt);
  }

  private _stains(dt: number): void {
    for (const b of this._splats) {
      if (!b.on) continue;
      b.t += dt;
      if (b.t >= SPLAT.lifeS) {
        this._off(b);
        continue;
      }
      // The stain rides on its target; a target that has gone leaves it where it was.
      const r = b.ref;
      if (r) {
        b.img.x = r.x + b.ox;
        b.img.y = r.y + b.oy;
      }
      b.img
        .setScale(b.s0 * stainPop(b.t) * BAKED_SCALE)
        .setRotation(b.rot)
        .setAlpha(stainAlpha(b.t));
      b.drip -= dt;
      if (b.drip <= 0 && stainDrips(b.t)) {
        b.drip = SPLAT.dripGapS;
        const d = this._take(this._trail);
        if (d) {
          this._start(
            d,
            b.img.x + (Math.random() - 0.5) * 30 * b.s0,
            b.img.y + 14 * b.s0,
            b.img.tintTopLeft,
            0.55,
          );
          Object.assign(d, { vx: 0, vy: 20, g: 750, s0: 0.85, s1: 0.25, rot: 0, spin: 0, a0: 1 });
        }
      }
    }
  }

  /** Hides everything. */
  clear(): void {
    for (const pool of [this._drops, this._trail, this._splats, this._crowns, this._puddles])
      for (const b of pool) this._off(b);
  }

  destroy(): void {
    for (const pool of [this._drops, this._trail, this._splats, this._crowns, this._puddles])
      for (const b of pool) b.img.destroy();
  }
}
