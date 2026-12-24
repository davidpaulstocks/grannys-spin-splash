/** What a launched bomb does where it lands: a splash that hits the targets around it, a soaking puddle that keeps hitting, a thump. */

import type Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import type { Bolt, FireHost, Hittable } from '../controls/fire.types';
import { WATER_ART, bakeWaterArt } from '../water/waterTextures';
import { inRadius, PUDDLE_TICK_S, type Spot } from './launcherRules';
import { payOn } from './payArm';
import { PayloadFx } from './payloads/PayloadFx';

const RINGS = 6;
const PUDDLES = 4;
const RING_LIFE_S = 0.38;
const CROWN_HALF_PX = 60;
const PUDDLE_HALF_PX = 50;
const DEPTH = 29;
const FADE_S = 0.45;
const SHAKE_MS = 110;
const SHAKE_PER_UNIT = 0.0008;

interface Ring {
  img: Phaser.GameObjects.Image;
  t: number;
  radius: number;
}

interface Zone {
  img: Phaser.GameObjects.Image;
  on: boolean;
  x: number;
  y: number;
  r: number;
  left: number;
  total: number;
  tick: number;
  bolt: Bolt | null;
}

/** A target that is not the boss (a splash or a puddle never reaches the boss's weak spot). */
function plain(h: Hittable): boolean {
  return h.kind === 'target' && !(h.ref as { isBoss?: boolean } | null)?.isBoss;
}

export class LauncherFx {
  private readonly _rings: Ring[];
  private readonly _zones: Zone[];
  /** The `pay` arm's payloads (a cluster's bomblets, a roller's roll, a mega's marker, a geyser, ...); null with it off. */
  private readonly _pay: PayloadFx | null;

  /**
   * Effects for the fire's bolts (`bolts`, its pool: the `pay` arm's payloads watch them from launch to
   * landing) on `_scene`, hitting through `_host`; `tintFor` is a bolt's water colour by its tier.
   */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _host: FireHost,
    bolts: readonly Bolt[] = [],
    tintFor: (tier: number) => number = () => 0xffffff,
  ) {
    bakeWaterArt(_scene);
    this._rings = Array.from({ length: RINGS }, () => ({
      img: _scene.add
        .image(0, 0, WATER_ART.crown)
        .setDepth(DEPTH + 1)
        .setVisible(false),
      t: 0,
      radius: 0,
    }));
    this._zones = Array.from({ length: PUDDLES }, () => ({
      img: _scene.add
        .image(0, 0, WATER_ART.puddle)
        .setDepth(DEPTH - 1)
        .setVisible(false),
      on: false,
      x: 0,
      y: 0,
      r: 0,
      left: 0,
      total: 0,
      tick: 0,
      bolt: null,
    }));
    const splash = (
      b: Bolt,
      x: number,
      y: number,
      things: readonly Hittable[],
      tint: number,
      r: number,
      ring: boolean,
    ): void => this.splashAt(b, x, y, things, tint, r, ring);
    const host = {
      hit: (h: Hittable, b: Bolt, off: number, x: number, y: number) =>
        this._host.onHit(h, b, off, x, y),
      caught: (x: number, y: number) => this._host.caught?.(x, y),
    };
    this._pay = payOn() ? new PayloadFx(_scene, splash, host, bolts, tintFor) : null;
  }

  /**
   * The bomb `b` landed at (x, y) (on `hit` or on the floor): splash around it, leave a puddle, thump;
   * then what its payload does there. True when it lives on (the `pay` arm's roller rolls on).
   */
  impact(b: Bolt, x: number, y: number, things: readonly Hittable[], tint: number): boolean {
    if ((b.splash ?? 0) > 0) this.splashAt(b, x, y, things, tint, b.splash ?? 0);
    if (b.puddle) this._puddle(b, x, y, tint);
    if (b.shake !== undefined && b.shake > 0 && !lightFx())
      this._scene.cameras.main.shake(SHAKE_MS, b.shake * SHAKE_PER_UNIT);
    return this._pay?.impact(b, x, y, things, tint) ?? false;
  }

  /** Hits the targets within `radius` of (x, y) for `b` (never one it has hit), and shows a ring there when `ring`. */
  splashAt(
    b: Bolt,
    x: number,
    y: number,
    things: readonly Hittable[],
    tint: number,
    radius: number,
    ring = true,
  ): void {
    const spots: Spot[] = things.filter(plain).map((h) => ({ x: h.x, y: h.y, r: h.r, id: h.id }));
    for (const s of inRadius(spots, x, y, radius, b.hits)) {
      const h = things.find((q) => q.id === s.id);
      if (!h) continue;
      b.hits.add(h.id);
      this._host.onHit(h, b, Math.hypot(s.x - x, s.y - y), h.x, h.y);
    }
    if (!ring) return;
    const r = this._rings.find((q) => q.t <= 0) ?? this._rings[0];
    if (!r) return;
    r.t = RING_LIFE_S;
    r.radius = radius;
    r.img.setPosition(x, y).setTint(tint).setVisible(true);
  }

  private _puddle(b: Bolt, x: number, y: number, tint: number): void {
    const z = this._zones.find((q) => !q.on) ?? this._zones[0];
    if (!z || !b.puddle) return;
    z.on = true;
    z.x = x;
    z.y = y;
    z.r = b.puddle.r;
    z.left = z.total = b.puddle.s;
    z.tick = 0;
    z.bolt = { ...b, hits: new Set<number>() };
    z.img.setPosition(x, y).setTint(tint).setVisible(true);
  }

  /** One frame: the rings fade, the puddles hit what stands in them, the payloads play on. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    this._pay?.update(dt, things);
    for (const r of this._rings) {
      if (r.t <= 0) continue;
      r.t -= dt;
      const k = 1 - Math.max(0, r.t) / RING_LIFE_S;
      r.img
        .setScale((r.radius / CROWN_HALF_PX) * (0.5 + 0.5 * k) * BAKED_SCALE)
        .setAlpha(Math.max(0, 1 - k))
        .setVisible(r.t > 0);
    }
    for (const z of this._zones) {
      if (!z.on) continue;
      z.left -= dt;
      if (z.left <= 0) {
        z.on = false;
        z.img.setVisible(false);
        continue;
      }
      const grow = Math.min(1, (z.total - z.left) / 0.15);
      z.img
        .setScale((z.r / PUDDLE_HALF_PX) * grow * BAKED_SCALE)
        .setAlpha(Math.min(1, z.left / FADE_S) * (0.75 + 0.15 * Math.sin(z.left * 9)));
      z.tick -= dt;
      if (z.tick > 0 || !z.bolt) continue;
      z.tick = PUDDLE_TICK_S;
      for (const h of things) {
        if (!plain(h) || Math.hypot(h.x - z.x, h.y - z.y) - h.r > z.r) continue;
        z.bolt.hits.clear();
        this._host.onHit(h, z.bolt, 0, h.x, h.y);
      }
    }
  }

  clear(): void {
    this._pay?.clear();
    for (const r of this._rings) {
      r.t = 0;
      r.img.setVisible(false);
    }
    for (const z of this._zones) {
      z.on = false;
      z.img.setVisible(false);
    }
  }

  destroy(): void {
    this._pay?.destroy();
    for (const r of this._rings) r.img.destroy();
    for (const z of this._zones) z.img.destroy();
  }
}
