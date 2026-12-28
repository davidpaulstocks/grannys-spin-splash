/**
 * The moments' own effects, pooled and capped (`POOL`; a touch screen or a slow phone gets the smaller
 * pool): shock rings with a bright front edge, stars and chunky drops that fly, spin and fall, and one set
 * of turning sun rays. Everything is a baked picture; moved by the scene's update in real time.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { MOMENT_ART, RAYS_R, SHOCK_R, bakeMomentArt } from './momentArt';
import { MOMENT_DEPTH, POOL } from './moments.data';

type Img = Phaser.GameObjects.Image;

interface Bit {
  readonly img: Img;
  vx: number;
  vy: number;
  g: number;
  spin: number;
  life: number;
  max: number;
  scale: number;
}

interface Shock {
  readonly img: Img;
  t: number;
  ms: number;
  r: number;
  wait: number;
}

export interface BitOpts {
  /** Speed, px a second (each piece takes 0.5 to 1 of it). */
  readonly speed?: number;
  /** The fan's middle, radians (up by default), and its width (all round by default). */
  readonly aim?: number;
  readonly fan?: number;
  readonly gravity?: number;
  readonly size?: number;
  readonly lifeS?: number;
  readonly depth?: number;
  readonly tint?: number;
}

/** The figure for this session: full, or the light mode's. */
export const pickLight = (pair: readonly [number, number]): number => pair[lightFx() ? 1 : 0];

export class MomentFx {
  private readonly _bits: Bit[] = [];
  private readonly _shocks: Shock[] = [];
  private readonly _rays: Img;
  private _raysMs = 0;
  private _raysLife = 0;
  private _raysSize = 1;

  constructor(scene: Phaser.Scene) {
    bakeMomentArt(scene);
    for (let i = 0; i < pickLight(POOL.bits); i++)
      this._bits.push({
        img: scene.add.image(0, 0, MOMENT_ART.star).setVisible(false),
        vx: 0,
        vy: 0,
        g: 0,
        spin: 0,
        life: 0,
        max: 1,
        scale: 1,
      });
    for (let i = 0; i < pickLight(POOL.shocks); i++)
      this._shocks.push({
        img: scene.add
          .image(0, 0, MOMENT_ART.shock)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setVisible(false),
        t: -1,
        ms: 1,
        r: 1,
        wait: 0,
      });
    this._rays = scene.add
      .image(0, 0, MOMENT_ART.rays)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
  }

  /** How many pieces are flying (debug). */
  get flying(): number {
    return this._bits.filter((b) => b.life > 0).length;
  }

  /** A shock ring from (x, y) out to `r` px over `ms`, after `wait` ms. */
  shock(
    x: number,
    y: number,
    r: number,
    tint: number = COLOUR.cloud,
    ms = 420,
    wait = 0,
    depth: number = MOMENT_DEPTH.fx,
    key: string = MOMENT_ART.shock,
  ): void {
    const s = this._shocks.find((q) => q.t < 0);
    if (!s) return;
    s.t = 0;
    s.ms = ms;
    s.r = r;
    s.wait = wait;
    s.img
      .setTexture(key)
      .setPosition(x, y)
      .setTint(tint)
      .setDepth(depth)
      .setRotation(key === MOMENT_ART.shock ? 0 : Math.random() * 6)
      // A firework's colour has to survive a pale sky: it is painted, the ring is light.
      .setBlendMode(key === MOMENT_ART.shock ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL)
      .setVisible(false);
  }

  /** A firework opens at (x, y): a wide flower in `tint` with a smaller one in `inner` inside it. */
  bloom(x: number, y: number, r: number, tint: number, inner: number, depth: number): void {
    this.shock(x, y, r, tint, 760, 0, depth, MOMENT_ART.bloom);
    this.shock(x, y, r * 0.55, inner, 620, 70, depth, MOMENT_ART.bloom);
  }

  private _throw(key: string, x: number, y: number, n: number, o: BitOpts): void {
    const fan = o.fan ?? Math.PI * 2;
    const aim = o.aim ?? -Math.PI / 2;
    let made = 0;
    for (const b of this._bits) {
      if (made >= n) break;
      if (b.life > 0) continue;
      // Spread evenly round the fan with a little chance, so a burst of seven still looks like a burst.
      const a = aim + ((made + Math.random()) / Math.max(1, n) - 0.5) * fan;
      const v = (o.speed ?? 520) * (0.5 + Math.random() * 0.5);
      made++;
      b.vx = Math.cos(a) * v;
      b.vy = Math.sin(a) * v;
      b.g = o.gravity ?? 1100;
      b.spin = (Math.random() - 0.5) * 12;
      b.max = (o.lifeS ?? 0.9) * (0.75 + Math.random() * 0.5);
      b.life = b.max;
      b.scale = BAKED_SCALE * (o.size ?? 1) * (0.65 + Math.random() * 0.6);
      b.img
        .setTexture(key)
        .setPosition(x, y)
        .setRotation(Math.random() * 6)
        .setDepth(o.depth ?? MOMENT_DEPTH.fx)
        .setAlpha(1)
        .setVisible(true);
      if (o.tint === undefined) b.img.clearTint();
      else b.img.setTint(o.tint);
    }
  }

  /** `n` gold stars burst out of (x, y). */
  stars(x: number, y: number, n: number, o: BitOpts = {}): void {
    this._throw(MOMENT_ART.star, x, y, n, o);
  }

  /** `n` fat drops of water burst out of (x, y). */
  drops(x: number, y: number, n: number, o: BitOpts = {}): void {
    this._throw(MOMENT_ART.drop, x, y, n, o);
  }

  /** `n` puffs of dust roll out of (x, y). */
  puffs(x: number, y: number, n: number, o: BitOpts = {}): void {
    this._throw(MOMENT_ART.cloud, x, y, n, o);
  }

  /** The sun rays turn behind (x, y), `size` px across, for `ms`. */
  rays(x: number, y: number, size: number, ms: number, depth: number): void {
    this._raysMs = 0;
    this._raysLife = ms;
    this._raysSize = size / (RAYS_R * 2);
    this._rays.setPosition(x, y).setDepth(depth).setVisible(true).setAlpha(0);
  }

  update(dtMs: number): void {
    const dt = dtMs / 1000;
    for (const b of this._bits) {
      if (b.life <= 0) continue;
      b.life -= dt;
      if (b.life <= 0) {
        b.img.setVisible(false);
        continue;
      }
      b.vy += b.g * dt;
      b.vx *= 1 - 0.9 * dt;
      b.img.x += b.vx * dt;
      b.img.y += b.vy * dt;
      b.img.rotation += b.spin * dt;
      const k = b.life / b.max;
      b.img.setScale(b.scale * Math.min(1, k * 2.6)).setAlpha(Math.min(1, k * 4));
    }
    for (const s of this._shocks) {
      if (s.t < 0) continue;
      if (s.wait > 0) {
        s.wait -= dtMs;
        continue;
      }
      s.t += dtMs;
      const k = Math.min(1, s.t / s.ms);
      const e = 1 - (1 - k) ** 3;
      s.img
        .setVisible(k < 1)
        .setScale((s.r * (0.12 + 0.88 * e)) / SHOCK_R)
        .setAlpha((1 - k) ** 1.3);
      if (k >= 1) s.t = -1;
    }
    if (this._raysLife > 0) {
      this._raysMs += dtMs;
      const k = this._raysMs / this._raysLife;
      const show = Math.min(1, this._raysMs / 140) * Math.min(1, (1 - k) * 4);
      this._rays
        .setRotation(this._raysMs / 900)
        .setScale(this._raysSize * (0.6 + 0.4 * Math.min(1, this._raysMs / 180)))
        .setAlpha(Math.max(0, show))
        .setVisible(k < 1);
      if (k >= 1) this._raysLife = 0;
    }
  }

  destroy(): void {
    for (const o of [...this._bits, ...this._shocks]) o.img.destroy();
    this._rays.destroy();
  }
}
