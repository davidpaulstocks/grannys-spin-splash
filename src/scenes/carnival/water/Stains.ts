/** The stains a water bomb leaves on what it hit: each rides on its creature, drips and dries. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { CAPS, SPLAT } from './waterBomb.data';
import { fitStain, stainAlpha, stainDrips, stainPop } from './waterBombRules';
import { makeBits, startBit, stopBit, takeBit, type Anchor, type Bit } from './waterBits';
import { WATER_ART } from './waterTextures';

export class Stains {
  readonly all: Bit[];
  private _variant = 0;

  /** `trail`: the pool its drips come from. */
  constructor(
    scene: Phaser.Scene,
    depth: number,
    private readonly _trail: Bit[],
  ) {
    this.all = makeBits(scene, WATER_ART.splat(0), CAPS.splats, depth);
  }

  /** A splat of `k` on `anchor`, no bigger than those already there leave room for. */
  add(x: number, y: number, tint: number, wanted: number, anchor: Anchor): void {
    const k = fitStain(
      this.all.filter((b) => b.on).map((b) => b.s0),
      wanted,
    );
    const b =
      takeBit(this.all) ?? this.all.reduce((o, v) => (v.t > o.t ? v : o), this.all[0] as Bit);
    this._variant = (this._variant + 1) % SPLAT.variants;
    startBit(b, x, y, tint, SPLAT.lifeS);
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

  update(dt: number): void {
    for (const b of this.all) {
      if (!b.on) continue;
      b.t += dt;
      if (b.t >= SPLAT.lifeS) {
        stopBit(b);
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
        const d = takeBit(this._trail);
        if (d) {
          startBit(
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
}
