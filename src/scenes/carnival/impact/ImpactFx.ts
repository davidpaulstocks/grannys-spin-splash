/** What a hit leaves at the contact point: a white flash, a shockwave ring, droplets flung off the target the way the bomb was going, a camera nudge. All pooled and baked. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { COLOUR } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import { makeBits, moveBits, type Bit } from '../water/waterBits';
import { CAPS, NUDGE, SHOCK, SPRAY } from './impact.data';
import { nudgeAmount, sprayCount } from './impactRules';

/** Above the stains (46) and the burst's crown (47), under the text (60). */
const DEPTH = 48;

export class ImpactFx {
  private readonly _spray: Bit[];
  private readonly _rings: Bit[];
  private readonly _flashes: Bit[];
  private readonly _low = LOW_POWER;

  constructor(private readonly _scene: Phaser.Scene) {
    this._spray = makeBits(_scene, ART.droplet, this._low ? CAPS.sprayLow : CAPS.spray, DEPTH);
    this._rings = makeBits(_scene, ART.ring, CAPS.rings, DEPTH - 1);
    this._flashes = makeBits(_scene, ART.spark, CAPS.flashes, DEPTH + 1);
  }

  private _start(pool: Bit[], x: number, y: number, tint: number, max: number): Bit | null {
    const b = pool.find((q) => !q.on);
    if (!b) return null;
    b.on = true;
    b.t = 0;
    b.max = max;
    b.ref = null;
    b.drip = 0;
    b.img.setPosition(x, y).setTint(tint).setAlpha(1).setVisible(true);
    return b;
  }

  /**
   * A hit of `strength` at (x, y), the bomb having flown along (dx, dy): flash, shockwave, spray off the target in
   * that direction, and a camera nudge.
   */
  hit(x: number, y: number, dx: number, dy: number, strength: number, tint: number): void {
    const f = this._start(this._flashes, x, y, COLOUR.cloud, SHOCK.flashLifeS);
    if (f)
      Object.assign(f, {
        vx: 0,
        vy: 0,
        g: 0,
        s0: SHOCK.flashScale * strength,
        s1: SHOCK.flashScale * strength * 1.7,
        rot: Math.random() * 3,
        spin: 4,
        a0: 1,
      });
    const r = this._start(this._rings, x, y, tint, SHOCK.lifeS);
    if (r)
      Object.assign(r, {
        vx: 0,
        vy: 0,
        g: 0,
        s0: SHOCK.startScale,
        s1: SHOCK.endScale * strength,
        rot: 0,
        spin: 0,
        a0: 0.9,
      });
    const len = Math.hypot(dx, dy) || 1;
    const base = Math.atan2(dy / len, dx / len);
    for (let i = 0; i < sprayCount(strength, this._low); i++) {
      const a = base + (Math.random() - 0.5) * 2 * SPRAY.spread;
      const sp =
        (SPRAY.speedMin + Math.random() * (SPRAY.speedMax - SPRAY.speedMin)) * Math.sqrt(strength);
      const b = this._start(
        this._spray,
        x,
        y,
        tint,
        SPRAY.lifeMin + Math.random() * (SPRAY.lifeMax - SPRAY.lifeMin),
      );
      if (!b) break;
      Object.assign(b, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 90,
        g: SPRAY.gravity,
        s0: (0.8 + Math.random() * 0.9) * Math.min(1.5, strength),
        s1: 0.2,
        rot: 0,
        spin: 0,
        a0: 1,
      });
    }
    if (!this._low) this._scene.cameras.main.shake(NUDGE.ms, nudgeAmount(strength));
  }

  /** Steps every bit by `dt` real seconds. */
  update(dt: number): void {
    for (const pool of [this._spray, this._rings, this._flashes]) moveBits(pool, dt);
  }

  /** Hides everything. */
  clear(): void {
    for (const pool of [this._spray, this._rings, this._flashes])
      for (const b of pool) {
        b.on = false;
        b.img.setVisible(false);
      }
  }

  destroy(): void {
    for (const pool of [this._spray, this._rings, this._flashes])
      for (const b of pool) b.img.destroy();
  }
}
