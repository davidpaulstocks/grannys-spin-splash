/** What a bomb leaves behind it: a few drops that fall and wet the lawn under it (the full feel), and at a long chain a rainbow of drops (every feel but the least). Pooled baked pictures. */

import type Phaser from 'phaser';

import { feelTier } from '../../../../systems/feelTier';
import { BAKED_SCALE } from '../../../../utils/bake';
import { putInWorld, takeFromWorld } from '../../clarity/inWorld';
import { linkColour } from '../../juice/juiceRules';
import { BOMB_R, WATER_ART } from '../../water/waterTextures';
import { STREAK_BOMB } from '../streakLook.data';
import { FALLING } from './throw.data';
import { dropShares } from './throwRules';

interface Drop {
  readonly img: Phaser.GameObjects.Image;
  ms: number;
  vy: number;
  scale: number;
  /** The lawn under it. */
  floor: number;
}

/** Half the baked puddle's width, px. */
const PUDDLE_R = 50;

/** The bomb this frame, as it is drawn. */
export interface TrailBomb {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  /** 0 at the pouch, 1 where it lands. */
  readonly p: number;
  /** The lawn right under it. */
  readonly floor: number;
}

export class BombTrail {
  private readonly _fall: Drop[];
  private readonly _wet: Drop[];
  private readonly _bow: Drop[];
  private readonly _shares = dropShares();
  private _next = 0;
  private _run = 0;
  private _n = 0;
  private _was: { x: number; y: number } | null = null;

  constructor(
    scene: Phaser.Scene,
    private readonly _drips: boolean,
  ) {
    const make = (n: number, key: string, depth: number): Drop[] =>
      Array.from({ length: n }, () => ({
        img: scene.add.image(0, 0, key).setDepth(depth).setVisible(false),
        ms: Infinity,
        vy: 0,
        scale: 1,
        floor: 0,
      }));
    this._fall = make(FALLING.pool, WATER_ART.bomb, STREAK_BOMB.depth);
    this._wet = make(FALLING.pool, WATER_ART.puddle, 5.9);
    this._bow = make(STREAK_BOMB.pool, WATER_ART.bomb, STREAK_BOMB.depth);
    putInWorld(...this._wet.map((d) => d.img));
  }

  /** A new throw: its drops are all still to fall. */
  launch(): void {
    this._next = 0;
    this._run = 0;
    this._was = null;
  }

  /** The bomb has moved. `rainbow`: the chain is long enough. */
  follow(b: TrailBomb, tint: number, rainbow: boolean): void {
    const tier = feelTier();
    const due = this._shares[this._next];
    if (this._drips && tier === 'full' && due !== undefined && b.p >= due) {
      this._next++;
      const d = this._take(this._fall);
      d.vy = 0;
      d.floor = b.floor;
      d.scale = ((b.r * FALLING.size) / BOMB_R) * BAKED_SCALE;
      const side = (this._next % 2 ? 1 : -1) * b.r * 0.5;
      d.img.setTint(tint).setPosition(b.x + side, b.y + b.r * 0.6);
    }
    if (rainbow && tier !== 'min') this._rainbow(b);
    this._was = { x: b.x, y: b.y };
  }

  private _rainbow(b: TrailBomb): void {
    const from = this._was ?? b;
    const far = Math.hypot(b.x - from.x, b.y - from.y);
    this._run += far;
    while (this._run >= STREAK_BOMB.everyPx) {
      this._run -= STREAK_BOMB.everyPx;
      const back = far > 0 ? Math.min(1, this._run / far) : 0;
      const d = this._take(this._bow);
      d.scale = ((b.r * STREAK_BOMB.size) / BOMB_R) * BAKED_SCALE;
      d.img
        .setTint(linkColour(2 + this._n++))
        .setPosition(b.x + (from.x - b.x) * back, b.y + (from.y - b.y) * back);
    }
  }

  private _take(pool: Drop[]): Drop {
    const d = pool.reduce((a, b) => (b.ms > a.ms ? b : a));
    d.ms = 0;
    d.img.setVisible(true).setAlpha(1);
    return d;
  }

  update(dt: number): void {
    for (const d of this._bow) {
      if (!d.img.visible) continue;
      const k = 1 - (d.ms += dt) / STREAK_BOMB.lifeMs;
      if (k <= 0) d.img.setVisible(false);
      else d.img.setScale(d.scale * k).setAlpha(Math.min(1, k * 2));
    }
    for (const d of this._fall) {
      if (!d.img.visible) continue;
      d.ms += dt;
      d.vy += (FALLING.gravity * dt) / 1000;
      d.img.y += (d.vy * dt) / 1000;
      d.img.setScale(d.scale * 0.85, d.scale * 1.2);
      if (d.img.y < d.floor) continue;
      d.img.setVisible(false);
      this._soak(d);
    }
    for (const d of this._wet) {
      if (!d.img.visible) continue;
      const k = (d.ms += dt) / FALLING.wetMs;
      if (k >= 1) d.img.setVisible(false);
      else d.img.setAlpha(FALLING.wetAlpha * Math.min(1, (1 - k) * 2));
    }
  }

  private _soak(of: Drop): void {
    const w = this._take(this._wet);
    const s = (FALLING.wetWide / (PUDDLE_R * 2)) * BAKED_SCALE;
    w.img
      .setTint(of.img.tintTopLeft)
      .setPosition(of.img.x, of.floor)
      .setScale(s, s * 0.7)
      .setAlpha(FALLING.wetAlpha);
  }

  destroy(): void {
    takeFromWorld(...this._wet.map((d) => d.img));
    for (const d of [...this._fall, ...this._wet, ...this._bow]) d.img.destroy();
  }
}
