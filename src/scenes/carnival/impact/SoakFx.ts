/**
 * What a soaking looks like on a target that takes more than one splash: the picture gets wetter (a
 * bluer tint, a sag, drips), a row of drops over its head empties (`HealthRows`: from its first splash
 * until it leaves, one row a creature), and its send-off throws stars. Pooled, baked, lighter on a
 * slow phone.
 */

import type Phaser from 'phaser';

import { lowFeel } from '../../../systems/feelTier';
import { COLOUR } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import { makeBits, moveBits, type Bit } from '../water/waterBits';
import { HealthRows } from './HealthRows';
import { IMPACT_TINT } from './impact.data';
import { SOAK, SOAK_CAPS, SOAK_GOLD } from './soak.data';
import { wetLook } from './soakRules';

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

export class SoakFx {
  private readonly _rows: HealthRows;
  private readonly _drips: Bit[];
  private readonly _stars: Bit[];
  private readonly _wet = new WeakMap<Soakable, { share: number; next: number }>();
  private _clock = 0;

  constructor(scene: Phaser.Scene) {
    this._rows = new HealthRows(scene);
    this._rows.onEmpty = (x, y) => this._drip(x, y, false);
    this._drips = makeBits(
      scene,
      ART.droplet,
      lowFeel() ? SOAK_CAPS.dripsLow : SOAK_CAPS.drips,
      DEPTH - 2,
    );
    this._stars = makeBits(
      scene,
      ART.spark,
      lowFeel() ? SOAK_CAPS.starsLow : SOAK_CAPS.stars,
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
    const rec = { share, next: 0 };
    this._wet.set(t, rec);
    // Laid over any look it already has (a set piece's loom and spin used to stop it ever looking wet).
    const own = t.onPlace;
    t.onPlace = (img) => {
      own?.(img);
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
        (flying ? img.x : t.x) + (Math.random() - 0.5) * t.size * 0.6,
        flying ? img.y : t.y + t.size * 0.25,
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

  /** The row of drops over `t` shows `taken` of `total` splashes (the first `shield` a shield's), the newest drop popping; it stays until `t` leaves. */
  pips(t: Soakable, taken: number, total: number, shield = 0): void {
    this._rows.show(t, taken, total, shield);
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
    this._rows.update(dt);
  }

  /** Hides everything. */
  clear(): void {
    this._rows.clear();
    for (const b of [...this._drips, ...this._stars]) {
      b.on = false;
      b.img.setVisible(false);
    }
  }

  destroy(): void {
    this._rows.destroy();
    for (const b of [...this._drips, ...this._stars]) b.img.destroy();
  }
}
