/**
 * A sticky blob on screen (the `pay` arm; rules in `sticky.ts`): where its shot lands it stays (on a
 * creature it rides along), a gloopy splat pulsing inside a faint pool and a dashed rim as wide as it
 * reaches; whatever touches the rim is caught and wears a dab of goo; after `STICKY.stickS` it pops and
 * every one caught is hit at once, flung outward. Baked pictures in capped pools (half on a slow
 * phone); a throw that finds every blob in use pops the oldest at once, so no throw is ever lost.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { dashedPic } from '../../controls/aim/aimArt';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { WATER_ART } from '../../water/waterTextures';
import { cleanOff, plainTarget, type HitAt } from './areaHit';
import type { SplashAt } from './ClusterFx';
import { STICKY } from './payload2.data';
import { playPaySound } from './paySound';
import { blobPulse, newlyCaught, rideOn } from './sticky';

/** The pool under the creatures, the blob and its rim over them (10), the goo dabs on them. */
const POOL_DEPTH = 9;
const DEPTH = 31;
const DAB_DEPTH = 12;
/** The baked splat's radius and the puddle's half size, px (`waterTextures.ts`). */
const SPLAT_R = 66;
const PUDDLE_HALF_PX = 50;
/** The blob's radius, a dab's, px; the pool's alpha; the rim's dashes and alpha. */
const BLOB_R = 30;
const DAB_R = 15;
const POOL_ALPHA = 0.3;
const RIM_DASHES = 24;
const RIM_ALPHA = 0.85;
/** A blob riding a creature sits no further from its middle than this share of its radius. */
const RIDE_SHARE = 0.6;
/** The blob turns slowly as it pulses, rad/s; a dab sits this share of its creature's radius above its middle. */
const BLOB_TURN_RAD_S = 0.8;
const DAB_LIFT_SHARE = 0.35;

interface Blob {
  pool: Phaser.GameObjects.Image;
  rim: Phaser.GameObjects.Image;
  body: Phaser.GameObjects.Image;
  on: boolean;
  x: number;
  y: number;
  ride: number | null;
  dx: number;
  dy: number;
  age: number;
  life: number;
  r: number;
  tint: number;
  bolt: Bolt | null;
  caught: Set<number>;
}

interface Dab {
  img: Phaser.GameObjects.Image;
  blob: Blob | null;
  id: number;
}

export class StickyFx {
  private readonly _blobs: Blob[];
  private readonly _dabs: Dab[];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _splash: SplashAt,
    private readonly _hit: HitAt,
  ) {
    const add = (key: string, depth: number): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    const blobs = LOW_POWER ? Math.ceil(STICKY.pool / 2) : STICKY.pool;
    this._blobs = Array.from({ length: blobs }, () => ({
      pool: add(WATER_ART.puddle, POOL_DEPTH),
      rim: add(WATER_ART.puddle, DEPTH),
      body: add(WATER_ART.splat(0), DEPTH + 0.1),
      on: false,
      x: 0,
      y: 0,
      ride: null,
      dx: 0,
      dy: 0,
      age: 0,
      life: 0,
      r: 0,
      tint: 0,
      bolt: null,
      caught: new Set<number>(),
    }));
    const dabs = LOW_POWER ? Math.ceil(STICKY.dabs / 2) : STICKY.dabs;
    this._dabs = Array.from({ length: dabs }, (_, i) => ({
      img: add(WATER_ART.splat(1 + (i % 2)), DAB_DEPTH),
      blob: null,
      id: -1,
    }));
  }

  /** A sticky shot `b` landed at (x, y): it stays there (riding the creature it landed on, if any). */
  stick(b: Bolt, x: number, y: number, things: readonly Hittable[], tint: number): void {
    const load = b.stick;
    if (!load) return;
    b.stick = null;
    const free = this._blobs.find((q) => !q.on) ?? this._oldest();
    if (!free) return;
    if (free.on) this._pop(free, things.filter(plainTarget));
    const host = rideOn(x, y, things.filter(plainTarget));
    const blob = free;
    blob.on = true;
    blob.age = 0;
    blob.life = load.s;
    blob.r = load.r;
    blob.tint = tint;
    blob.ride = host?.id ?? null;
    const off = host
      ? Math.min(1, (host.r * RIDE_SHARE) / Math.max(1, Math.hypot(x - host.x, y - host.y)))
      : 1;
    blob.dx = host ? (x - host.x) * off : 0;
    blob.dy = host ? (y - host.y) * off : 0;
    blob.x = host ? host.x + blob.dx : x;
    blob.y = host ? host.y + blob.dy : y;
    blob.bolt = { ...b, hits: new Set() };
    blob.caught.clear();
    const rim = dashedPic(this._scene, blob.r, RIM_DASHES);
    blob.rim.setTexture(rim.key).setScale(rim.scale);
    for (const img of [blob.pool, blob.rim, blob.body]) img.setTint(tint).setVisible(true);
    playPaySound('stickySplat', blob.x);
  }

  /** One frame: blobs ride, catch what touches them and pop when their time is up; dabs follow. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    const plain = things.filter(plainTarget);
    for (const blob of this._blobs) {
      if (!blob.on) continue;
      blob.age += dt;
      if (blob.ride !== null) {
        const host = plain.find((t) => t.id === blob.ride);
        if (host) {
          blob.x = host.x + blob.dx;
          blob.y = host.y + blob.dy;
        } else blob.ride = null;
      }
      for (const id of newlyCaught(plain, blob.x, blob.y, blob.r, blob.caught)) {
        blob.caught.add(id);
        const dab = this._dabs.find((d) => !d.blob);
        if (dab) {
          dab.blob = blob;
          dab.id = id;
          dab.img
            .setTint(blob.tint)
            .setScale((BAKED_SCALE * DAB_R) / SPLAT_R)
            .setVisible(true);
        }
      }
      if (blob.age >= blob.life) this._pop(blob, plain);
      else this._draw(blob);
    }
    for (const d of this._dabs) {
      if (!d.blob) continue;
      const t = plain.find((q) => q.id === d.id);
      if (t) d.img.setPosition(t.x, t.y - t.r * DAB_LIFT_SHARE);
      else this._drop(d);
    }
  }

  private _draw(blob: Blob): void {
    const p = blobPulse(blob.age, blob.life);
    blob.body
      .setPosition(blob.x, blob.y)
      .setScale((BAKED_SCALE * BLOB_R * p.scale) / SPLAT_R)
      .setRotation(blob.age * BLOB_TURN_RAD_S);
    blob.pool
      .setPosition(blob.x, blob.y)
      .setScale((BAKED_SCALE * blob.r) / PUDDLE_HALF_PX)
      .setAlpha(POOL_ALPHA * (0.75 + 0.25 * p.glow));
    blob.rim.setPosition(blob.x, blob.y).setAlpha(RIM_ALPHA * (0.6 + 0.4 * p.glow));
  }

  /** The blob pops: every one it caught that is still here is hit at once, flung away from it. */
  private _pop(blob: Blob, plain: readonly Hittable[]): void {
    const bolt = blob.bolt;
    if (bolt) {
      for (const id of blob.caught) {
        const h = plain.find((t) => t.id === id);
        if (!h) continue;
        bolt.angle = Math.atan2(h.y - blob.y, h.x - blob.x);
        this._hit(h, bolt, cleanOff(h.r), h.x, h.y);
      }
      // Its ring, wide as its reach (there is nothing left for the ring itself to hit).
      this._splash(bolt, blob.x, blob.y, [], blob.tint, blob.r, true);
      playPaySound('stickyPop', blob.x);
    }
    this._put(blob);
  }

  private _oldest(): Blob | undefined {
    return this._blobs.reduce<Blob | undefined>((a, q) => (!a || q.age > a.age ? q : a), undefined);
  }

  private _put(blob: Blob): void {
    blob.on = false;
    blob.bolt = null;
    blob.caught.clear();
    for (const img of [blob.pool, blob.rim, blob.body]) img.setVisible(false);
    for (const d of this._dabs) if (d.blob === blob) this._drop(d);
  }

  private _drop(d: Dab): void {
    d.blob = null;
    d.id = -1;
    d.img.setVisible(false);
  }

  clear(): void {
    for (const b of this._blobs) this._put(b);
  }

  destroy(): void {
    for (const b of this._blobs) for (const img of [b.pool, b.rim, b.body]) img.destroy();
    for (const d of this._dabs) d.img.destroy();
  }
}
