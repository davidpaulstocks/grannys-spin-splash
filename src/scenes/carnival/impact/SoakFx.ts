/**
 * What a soaking looks like on a target that takes more than one splash: the picture gets wetter (a
 * bluer tint, a sag, drips), a row of drops over its head fills, and its send-off throws stars. Only the
 * target just splashed shows its row. Pooled, baked, lighter on a slow phone.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { makeBits, moveBits, type Bit } from '../water/waterBits';
import { GLOW_ART } from './glowArt';
import { IMPACT_TINT } from './impact.data';
import { PIPS, SOAK, SOAK_CAPS, SOAK_GOLD } from './soak.data';
import { pipCount, pipFill, wetLook } from './soakRules';

/** What the soak reads and sets of a target (a `CarnivalTarget`). */
export interface Soakable {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly alive: boolean;
  readonly state: string;
  onPlace: ((img: Phaser.GameObjects.Image) => void) | null;
}

const DEPTH = 49;
const WATER = COLOUR.waterBlue;

export class SoakFx {
  private readonly _empty: Phaser.GameObjects.Image[];
  private readonly _full: Phaser.GameObjects.Image[];
  private readonly _drips: Bit[];
  private readonly _stars: Bit[];
  private readonly _wet = new WeakMap<Soakable, { share: number; next: number }>();
  private _clock = 0;
  private _owner: Soakable | null = null;
  private _n = 0;
  private _taken = 0;
  private _total = 1;
  private _leftMs = 0;
  private _popI = -1;
  private _popMs = 0;
  private _x = 0;
  private _y = 0;

  constructor(scene: Phaser.Scene) {
    const mk = (key: string, d: number): Phaser.GameObjects.Image[] =>
      Array.from({ length: PIPS.max }, () =>
        scene.add.image(0, 0, key).setDepth(d).setScale(BAKED_SCALE).setVisible(false),
      );
    this._empty = mk(GLOW_ART.pipEmpty, DEPTH);
    this._full = mk(GLOW_ART.pipFull, DEPTH + 1);
    this._drips = makeBits(
      scene,
      ART.droplet,
      LOW_POWER ? SOAK_CAPS.dripsLow : SOAK_CAPS.drips,
      DEPTH - 2,
    );
    this._stars = makeBits(
      scene,
      ART.spark,
      LOW_POWER ? SOAK_CAPS.starsLow : SOAK_CAPS.stars,
      DEPTH,
    );
  }

  /** `t` is now `share` wet (0 to 1): its picture wears the wet look from here on, and drips. */
  wet(t: Soakable, share: number): void {
    const w = this._wet.get(t);
    if (w) {
      w.share = Math.max(w.share, share);
      return;
    }
    if (t.onPlace) return;
    const rec = { share, next: 0 };
    this._wet.set(t, rec);
    t.onPlace = (img) => {
      const look = wetLook(rec.share);
      img.setTint(look.tint);
      const flying = t.state !== 'live';
      if (!flying) {
        img.setScale(img.scaleX * (1 + look.droop * 0.5), img.scaleY * (1 - look.droop));
        img.y += t.size * look.droop * 0.5;
      }
      if (this._clock < rec.next) return;
      rec.next = this._clock + (flying ? SOAK.dripFlyS : look.dripEveryS);
      this._drip(
        t.x + (Math.random() - 0.5) * t.size * 0.6,
        t.y + t.size * (flying ? 0 : 0.25),
        flying,
      );
    };
  }

  private _take(pool: Bit[], x: number, y: number, tint: number, max: number): Bit | null {
    const b = pool.find((q) => !q.on);
    if (!b) return null;
    Object.assign(b, { on: true, t: 0, max, ref: null, drip: 0, rot: 0, spin: 0, a0: 1, g: 0 });
    b.img.setPosition(x, y).setTint(tint).setAlpha(1).setVisible(true);
    return b;
  }

  private _drip(x: number, y: number, flung: boolean): void {
    const b = this._take(this._drips, x, y, IMPACT_TINT, flung ? 0.4 : 0.55);
    if (!b) return;
    const side = flung ? (Math.random() - 0.5) * 520 : (Math.random() - 0.5) * 30;
    Object.assign(b, {
      vx: side,
      vy: flung ? -160 : 20,
      g: 1100,
      s0: 0.55 + Math.random() * 0.4,
      s1: 0.3,
    });
  }

  /** The row of drops over `t` shows `taken` of `total` splashes, the newest drop popping. */
  pips(t: Soakable, taken: number, total: number): void {
    const n = pipCount(total);
    const before = this._owner === t ? this._taken : 0;
    this._owner = t;
    this._n = n;
    this._taken = taken;
    this._total = total;
    this._leftMs = taken >= total ? PIPS.fullMs : PIPS.showMs;
    this._popI = -1;
    for (let i = 0; i < n; i++)
      if (pipFill(i, taken, total, n) > pipFill(i, before, total, n)) this._popI = i;
    this._popMs = PIPS.popMs;
  }

  /** `n` gold stars burst out of (x, y), flung `scale` times as far. */
  stars(x: number, y: number, n: number, scale = 1): void {
    for (let i = 0; i < n; i++) {
      const b = this._take(
        this._stars,
        x,
        y,
        i % 3 === 0 ? COLOUR.cloud : SOAK_GOLD,
        0.45 + Math.random() * 0.25,
      );
      if (!b) return;
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const sp = (380 + Math.random() * 420) * scale;
      Object.assign(b, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 120,
        g: 500,
        s0: 1.1 + Math.random() * 0.7 * scale,
        s1: 0.2,
        spin: (Math.random() - 0.5) * 16,
      });
    }
  }

  /** One gold star left behind a body flying off (its streak). */
  streak(x: number, y: number): void {
    const b = this._take(this._stars, x, y, SOAK_GOLD, 0.3);
    if (b) Object.assign(b, { vx: 0, vy: 0, s0: 1.2, s1: 0.1, spin: 9 });
  }

  /** Steps the drips, stars and the row by `dt` real seconds. */
  update(dt: number): void {
    this._clock += dt;
    moveBits(this._drips, dt);
    moveBits(this._stars, dt);
    if (this._leftMs <= 0) return;
    this._leftMs -= dt * 1000;
    this._popMs = Math.max(0, this._popMs - dt * 1000);
    const t = this._owner;
    const done = this._taken >= this._total;
    if (this._leftMs <= 0 || !t || (!done && (!t.alive || t.state !== 'live'))) return this._hide();
    if (t.alive && t.state === 'live') {
      const half = ((this._n - 1) * PIPS.gapPx) / 2 + 14;
      this._x = Math.max(view.left + half, Math.min(view.right - half, t.x));
      // Over its head (the health cue reads at a glance); under it only where the top edge is too near.
      const above = t.y - t.size * PIPS.dropShare - PIPS.dropPx;
      const below = Math.min(view.bottom - 20, t.y + t.size * PIPS.dropShare + PIPS.dropPx);
      this._y = above > view.top + PIPS.topClearPx ? above : below;
    }
    const alpha = Math.min(1, this._leftMs / PIPS.fadeMs);
    for (let i = 0; i < PIPS.max; i++) {
      const e = this._empty[i];
      const f = this._full[i];
      if (!e || !f) continue;
      const on = i < this._n;
      const fill = on ? pipFill(i, this._taken, this._total, this._n) : 0;
      const x = this._x + (i - (this._n - 1) / 2) * PIPS.gapPx;
      const pop = i === this._popI ? 1 + PIPS.pop * (this._popMs / PIPS.popMs) : 1;
      e.setVisible(on).setPosition(x, this._y).setAlpha(alpha);
      f.setVisible(on && fill > 0)
        .setPosition(x, this._y)
        .setAlpha(alpha)
        .setTint(done ? SOAK_GOLD : WATER)
        .setScale(BAKED_SCALE * (0.35 + 0.65 * fill) * pop);
    }
  }

  private _hide(): void {
    this._leftMs = 0;
    this._owner = null;
    for (const p of [...this._empty, ...this._full]) p.setVisible(false);
  }

  /** Hides everything. */
  clear(): void {
    this._hide();
    for (const b of [...this._drips, ...this._stars]) {
      b.on = false;
      b.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const p of [...this._empty, ...this._full]) p.destroy();
    for (const b of [...this._drips, ...this._stars]) b.img.destroy();
  }
}
