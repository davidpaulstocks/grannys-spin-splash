/**
 * The carnival's flying coins: painted spinning coins, stacks and heaps for big payouts, mini glints; all
 * pooled. A burst worth a lot against the next launcher's price flies as gold bars or money bags (the
 * purse's pictures; `purse/goldPieces.ts`) in place of its coins.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COIN_CAP } from '../carnival.data';
import { COIN_HOME_AFTER, DEPTH_FX, makePool, type Particle } from '../fxPool';
import { PURSE_ART, bakePurseArt } from '../purse/goldArt';
import { PURSE_ART as PAINTED } from '../purse/purseArt.data';
import type { PieceKind } from '../purse/goldPieces';
import { GOLD_PIECES } from '../purse/purse.data';
import { bakeCarnivalCoins, type CoinSet } from './carnCoinArt';
import { homePoint, spinFrame, splitPayout } from './coinRules';

const BIG_CAP = 8;
const GLINT_CAP = 14;
/** A big piece lands this much bigger than a coin. */
const BIG_SCALE = 1.1;
/** One coin in this many of a boss's rain is a stack. */
const RAIN_STACK_EVERY = 7;

export class CoinFx {
  private readonly _set: CoinSet;
  private readonly _coins: Particle[];
  private readonly _big: Particle[];
  private readonly _glints: Particle[];
  private readonly _phase = new WeakMap<Particle, number>();
  /** Coins flying as a gold bar or a money bag: they keep that picture instead of the coin's spin. */
  private readonly _dressed = new WeakSet<Particle>();
  /** Where each homing coin set off from and how long it has been flying home. */
  private readonly _home = new Map<Particle, { x: number; y: number; t: number }>();

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _counter: () => { x: number; y: number },
    private readonly _arrive: () => void,
    /** Where coins taken leave from (the counter itself, when coins land somewhere else). */
    private readonly _from: () => { x: number; y: number } = _counter,
  ) {
    const scene = _scene;
    this._set = bakeCarnivalCoins(scene);
    bakePurseArt(scene);
    const first = this._set.frames[0] ?? this._set.stack;
    this._coins = makePool(scene, first, COIN_CAP, BAKED_SCALE);
    this._big = makePool(scene, this._set.stack, BIG_CAP, BAKED_SCALE);
    this._glints = makePool(scene, this._set.mini, GLINT_CAP, BAKED_SCALE);
    for (const p of this._coins) p.img.setDepth(DEPTH_FX + 1);
    for (const p of this._big) p.img.setDepth(DEPTH_FX + 2);
    for (const p of this._glints) p.img.setDepth(DEPTH_FX + 3);
    for (const p of this._coins) this._phase.set(p, Math.random() * 4);
  }

  private _emit(pool: Particle[], x: number, y: number, o: Partial<Particle>): Particle | null {
    const p = pool.find((q) => !q.on);
    if (!p) return null;
    if (this._dressed.delete(p)) p.img.setTexture(this._set.frames[0] ?? this._set.stack);
    p.on = true;
    p.vx = o.vx ?? 0;
    p.vy = o.vy ?? 0;
    p.g = o.g ?? 0;
    p.life = 0;
    p.max = o.max ?? 0.5;
    p.s0 = o.s0 ?? 1;
    p.s1 = o.s1 ?? 1;
    p.spin = this._set.painted ? 0 : (o.spin ?? 0);
    p.homeAt = o.homeAt ?? Infinity;
    p.img.setPosition(x, y).setVisible(true).setAlpha(1).setRotation(0);
    return p;
  }

  /** `n` coins burst out of (x, y) and fly to the counter, drawn as `kind`; a big payout sends a stack or a heap too. */
  burst(x: number, y: number, n: number, kind: PieceKind = 'coin'): void {
    const pay = splitPayout(n);
    if (kind === 'coin') this._launch(this._coins, x, y, pay.singles, 1.15, 0.8);
    else {
      // The painted bar or bag once it is in (as the splurge's shower does), else the drawn one.
      const art = kind === 'bar' ? PAINTED.goldBar : PAINTED.moneyBag;
      const painted = this._scene.textures.exists(art.key);
      const px = GOLD_PIECES.paintedPx[kind];
      const k = 1 / (art.h * BAKED_SCALE);
      const [s0, s1] = painted ? [px[0] * k, px[1] * k] : GOLD_PIECES.scale[kind];
      this._launch(this._coins, x, y, pay.singles, s0, s1, painted ? art.key : PURSE_ART[kind]);
    }
    this._launch(this._big, x, y, pay.stacks, BIG_SCALE, BIG_SCALE * 0.8, this._set.stack);
    this._launch(this._big, x, y, pay.heaps, BIG_SCALE * 1.1, BIG_SCALE * 0.9, this._set.heap);
    if (n >= 3) this._glint(x, y, Math.min(3, Math.ceil(n / 4)));
  }

  private _launch(
    pool: Particle[],
    x: number,
    y: number,
    count: number,
    s0: number,
    s1: number,
    key?: string,
  ): void {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const sp = 260 + Math.random() * 380;
      const p = this._emit(pool, x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        g: 1300,
        max: 1.6,
        s0,
        s1,
        spin: 6,
        homeAt: COIN_HOME_AFTER + i * 0.025,
      });
      if (!p || !key) continue;
      p.img.setTexture(key);
      if (pool === this._coins) this._dressed.add(p);
    }
  }

  /** Little painted coins that twinkle up from (x, y) and fade. */
  private _glint(x: number, y: number, n: number): void {
    for (let i = 0; i < n; i++) {
      this._emit(this._glints, x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 30, {
        vx: (Math.random() - 0.5) * 120,
        vy: -140 - Math.random() * 120,
        g: 260,
        max: 0.55,
        s0: 0.9,
        s1: 0.3,
        spin: 3,
      });
    }
  }

  /** A shower of coins from the top (the boss's defeat), with a stack now and then. */
  rain(n: number, left: number, width: number, top: number): void {
    for (let i = 0; i < n; i++) {
      const big = i % RAIN_STACK_EVERY === RAIN_STACK_EVERY - 1;
      const p = this._emit(
        big ? this._big : this._coins,
        left + Math.random() * width,
        top - 20 - Math.random() * 300,
        {
          vx: (Math.random() - 0.5) * 80,
          vy: 300 + Math.random() * 300,
          g: 500,
          max: 1.7,
          s0: big ? BIG_SCALE * 1.2 : 1.3,
          s1: big ? BIG_SCALE : 1,
          spin: 5,
          homeAt: 1.0 + Math.random() * 0.4,
        },
      );
      if (p && big) p.img.setTexture(i % 2 ? this._set.heap : this._set.stack);
    }
  }

  /** Coins fly out of the counter toward (toX, toY) (a thief's or missile's take). */
  fromCounter(toX: number, toY: number, n: number): void {
    const c = this._from();
    for (let i = 0; i < n; i++) {
      const p = this._emit(this._coins, c.x, c.y, {
        vx: (toX - c.x) * 1.6 + (Math.random() - 0.5) * 200,
        vy: (toY - c.y) * 1.6 - 120,
        max: 0.8,
        s0: 1,
        s1: 0.6,
        spin: 8,
      });
      if (p) p.g = 200;
    }
  }

  /** Steps every piece by `dt` real seconds. */
  update(dt: number): void {
    this._step(this._coins, dt, true);
    this._step(this._big, dt, true);
    this._step(this._glints, dt, false);
  }

  private _step(pool: Particle[], dt: number, flies: boolean): void {
    const c = this._counter();
    for (const p of pool) {
      if (!p.on) continue;
      p.life += dt;
      if (flies && p.life >= p.homeAt) {
        // Home in a fixed time, whatever the frame rate and however far (a coin used to run out of
        // life on its way to a far bar and vanish, so nothing ever landed).
        let h = this._home.get(p);
        if (!h) this._home.set(p, (h = { x: p.img.x, y: p.img.y, t: 0 }));
        h.t += dt;
        const at = homePoint(h, c, h.t);
        p.img.setPosition(at.x, at.y);
        if (at.done) {
          this._home.delete(p);
          this._off(p);
          this._arrive();
          continue;
        }
      } else {
        p.vy += p.g * dt;
        p.img.x += p.vx * dt;
        p.img.y += p.vy * dt;
      }
      p.img.rotation += p.spin * dt;
      const k = Math.min(1, p.life / p.max);
      p.img.setScale((p.s0 + (p.s1 - p.s0) * k) * BAKED_SCALE);
      if (!flies) p.img.setAlpha(1 - k * k);
      else if (pool === this._coins && this._set.painted && !this._dressed.has(p))
        p.img.setTexture(
          this._set.frames[spinFrame(p.life, this._phase.get(p) ?? 0)] ?? this._set.frames[0] ?? '',
        );
      if (p.life >= p.max && !this._home.has(p)) this._off(p);
    }
  }

  private _off(p: Particle): void {
    this._home.delete(p);
    p.on = false;
    p.img.setVisible(false);
  }

  /** The counter's baked coin picture key (the HUD wears it). */
  get hudKey(): string {
    return this._set.hud;
  }

  destroy(): void {
    for (const p of [...this._coins, ...this._big, ...this._glints]) p.img.destroy();
  }
}
