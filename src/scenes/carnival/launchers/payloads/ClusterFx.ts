/**
 * A cluster's bomblets on screen (the `pay` arm; rules in `cluster.ts`): where its balloon lands they
 * hop outward, each a small copy of it, and each splashes small where it lands, sharing what the
 * balloon already hit so nothing is paid twice. Bomblets are not bolts: they never take one from the
 * bolt pool and never burst again. Pooled images; half the splash rings on a slow phone.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../../../audio/WaterSound';
import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { DESIGN_WIDTH, view } from '../../../../utils/view';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { playBottom } from '../../playArea';
import { WATER_ART } from '../../water/waterTextures';
import { bombletLift, clusterHops, type ClusterLoad } from './cluster';
import { CLUSTER } from './payload.data';

/** Hits the creatures within `radius` of (x, y) for bolt `b` (never one in `b.hits`); `ring` shows its ring. */
export type SplashAt = (
  b: Bolt,
  x: number,
  y: number,
  things: readonly Hittable[],
  tint: number,
  radius: number,
  ring: boolean,
) => void;

const DEPTH = 45.2;
const RING_DEPTH = 30;
const CROWN_HALF_PX = 60;
const SPIN_RAD_S = 9;

interface Bomblet {
  img: Phaser.GameObjects.Image;
  on: boolean;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
  scale: number;
  spin: number;
  /** The balloon as it burst, with the hits every bomblet of its burst shares. */
  bolt: Bolt | null;
  splash: number;
  tint: number;
}

interface Ring {
  img: Phaser.GameObjects.Image;
  t: number;
  radius: number;
}

export class ClusterFx {
  private readonly _bits: Bomblet[];
  private readonly _rings: Ring[];

  constructor(
    scene: Phaser.Scene,
    private readonly _splash: SplashAt,
  ) {
    this._bits = Array.from({ length: CLUSTER.pool }, () => ({
      img: scene.add.image(0, 0, WATER_ART.bomb).setDepth(DEPTH).setVisible(false),
      on: false,
      x0: 0,
      y0: 0,
      x1: 0,
      y1: 0,
      t: 0,
      scale: 1,
      spin: 0,
      bolt: null,
      splash: 0,
      tint: 0xffffff,
    }));
    const rings = LOW_POWER ? Math.ceil(CLUSTER.rings / 2) : CLUSTER.rings;
    this._rings = Array.from({ length: rings }, () => ({
      img: scene.add.image(0, 0, WATER_ART.crown).setDepth(RING_DEPTH).setVisible(false),
      t: 0,
      radius: 0,
    }));
  }

  /** The balloon `b` burst at (x, y) with `load`: its bomblets hop out, sharing what it has already hit. */
  burst(
    b: Bolt,
    x: number,
    y: number,
    things: readonly Hittable[],
    tint: number,
    load: ClusterLoad,
  ): void {
    const box = { left: view.left, right: view.right, top: view.top, bottom: playBottom() };
    const spots = clusterHops(x, y, load.count, b.angle, box, load.hop ?? 1);
    const shared: Bolt = {
      ...b,
      hits: new Set(b.hits),
      perfect: false,
      size: b.size * CLUSTER.bombletScale,
    };
    const key = b.img.texture.key;
    const scale = ((Math.abs(b.img.scaleX) + Math.abs(b.img.scaleY)) / 2) * CLUSTER.bombletScale;
    for (const p of spots) {
      const s = this._bits.find((q) => !q.on);
      if (!s) {
        // No image free (more bursts at once than the pool holds): it splashes where it lands at once.
        this._splash(shared, p.x, p.y, things, tint, load.splash, false);
        continue;
      }
      Object.assign(s, { on: true, x0: x, y0: y, x1: p.x, y1: p.y, t: 0, scale, bolt: shared });
      Object.assign(s, { spin: (Math.random() - 0.5) * SPIN_RAD_S, splash: load.splash, tint });
      s.img.setTexture(key).setPosition(x, y).setScale(scale).setAlpha(1).setVisible(true);
    }
  }

  /** One frame: bomblets hop on and splash where they land, rings fade. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    for (const s of this._bits) {
      if (!s.on) continue;
      s.t += (dt * 1000) / CLUSTER.hopMs;
      const p = Math.min(1, s.t);
      const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
      const x = s.x0 + (s.x1 - s.x0) * p;
      const y = s.y0 + (s.y1 - s.y0) * p - bombletLift(p, len);
      s.img.setPosition(x, y).setRotation(s.img.rotation + s.spin * dt);
      if (p < 1) continue;
      s.on = false;
      s.img.setVisible(false);
      if (s.bolt) this._splash(s.bolt, s.x1, s.y1, things, s.tint, s.splash, false);
      this._ring(s.x1, s.y1, s.splash, s.tint);
      // A small splash each (the water layer spaces them out, so a burst patters rather than roars).
      waterSound.splash((s.x1 / DESIGN_WIDTH) * 2 - 1);
    }
    for (const r of this._rings) {
      if (r.t <= 0) continue;
      r.t -= dt;
      const k = 1 - Math.max(0, r.t) / CLUSTER.ringLifeS;
      r.img
        .setScale((r.radius / CROWN_HALF_PX) * (0.5 + 0.5 * k) * BAKED_SCALE)
        .setAlpha(Math.max(0, 1 - k))
        .setVisible(r.t > 0);
    }
  }

  private _ring(x: number, y: number, radius: number, tint: number): void {
    const r = this._rings.find((q) => q.t <= 0);
    if (!r) return;
    r.t = CLUSTER.ringLifeS;
    r.radius = radius;
    r.img.setPosition(x, y).setTint(tint).setVisible(true);
  }

  clear(): void {
    for (const s of this._bits) {
      s.on = false;
      s.bolt = null;
      s.img.setVisible(false);
    }
    for (const r of this._rings) {
      r.t = 0;
      r.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const s of this._bits) s.img.destroy();
    for (const r of this._rings) r.img.destroy();
  }
}
