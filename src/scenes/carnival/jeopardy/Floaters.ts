/**
 * Things that drift up the play area for the water to hit: the heart balloon and the coins a
 * knock-out spilt. One small pool of pictures, each also a `Hittable` (kind 'prop': the blaster's
 * assist pulls onto it and the scene's router calls `hitAt`). Splash everything: a hit is never a penalty.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import type { Hittable } from '../controls/fire.types';

export type FloaterKind = 'heart' | 'coin';

export interface FloaterSpec {
  readonly kind: FloaterKind;
  readonly texture: string;
  readonly x: number;
  readonly y: number;
  /** Rise speed px/s, sideways sway width px. */
  readonly rise: number;
  readonly sway: number;
  /** Picture size across, px, and how long it stays, ms. */
  readonly sizePx: number;
  readonly lifeMs: number;
  readonly value: number;
  /** The texture's own width at base scale, px (to scale it to `sizePx`). */
  readonly texPx: number;
  readonly hitShare: number;
}

interface Slot {
  readonly img: Phaser.GameObjects.Image;
  readonly hit: Hittable;
  on: boolean;
  spec: FloaterSpec | null;
  ageMs: number;
  baseX: number;
  phase: number;
}

const DEPTH = 63;
const ID_BASE = -8100;
const FLOATER_ID_SPAN = 100;
const FADE_MS = 500;
const SWAY_HZ = 0.6;
const NONE: Hittable[] = [];

/** Whether a hittable id is one of the floaters (the heart balloon, a spilt coin). */
export const isFloaterId = (id: number): boolean => id <= ID_BASE && id > ID_BASE - FLOATER_ID_SPAN;

export interface FloaterHit {
  readonly spec: FloaterSpec;
  readonly x: number;
  readonly y: number;
}

export class Floaters {
  private readonly _slots: Slot[];
  /** Called when one is hit (by water) or leaves un-hit. */
  onHit: (h: FloaterHit) => void = () => undefined;
  onGone: (spec: FloaterSpec) => void = () => undefined;

  constructor(scene: Phaser.Scene, cap: number) {
    this._slots = Array.from({ length: cap }, (_, i) => {
      const hit: Hittable = {
        id: ID_BASE - i,
        kind: 'prop',
        x: 0,
        y: 0,
        r: 0,
        ref: null,
      };
      const slot: Slot = {
        img: scene.add.image(0, 0, '__DEFAULT').setDepth(DEPTH).setVisible(false),
        hit,
        on: false,
        spec: null,
        ageMs: 0,
        baseX: 0,
        phase: i,
      };
      hit.ref = {
        hitAt: (px: number, py: number) => this._take(slot, px, py),
      };
      return slot;
    });
  }

  /** Puts one up (false when the pool is full). */
  add(spec: FloaterSpec): boolean {
    const s = this._slots.find((q) => !q.on);
    if (!s) return false;
    s.on = true;
    s.spec = spec;
    s.ageMs = 0;
    s.baseX = spec.x;
    s.img.setTexture(spec.texture).setVisible(true).setAlpha(1);
    s.hit.x = spec.x;
    s.hit.y = spec.y;
    s.hit.r = spec.sizePx * spec.hitShare;
    this._place(s);
    return true;
  }

  private _place(s: Slot): void {
    const sp = s.spec;
    if (!sp) return;
    const t = s.ageMs / 1000;
    s.hit.x = s.baseX + Math.sin((t + s.phase) * SWAY_HZ * Math.PI * 2) * sp.sway;
    s.hit.y = sp.y - sp.rise * t;
    s.img
      .setPosition(s.hit.x, s.hit.y)
      .setScale((BAKED_SCALE * sp.sizePx) / sp.texPx)
      .setRotation(Math.sin((t + s.phase) * SWAY_HZ * Math.PI * 2) * 0.12);
  }

  private _take(s: Slot, px: number, py: number): void {
    if (!s.on || !s.spec) return;
    const spec = s.spec;
    this._off(s);
    this.onHit({ spec, x: px, y: py });
  }

  private _off(s: Slot): void {
    s.on = false;
    s.spec = null;
    s.img.setVisible(false);
  }

  /** Every live one, as hittables (the same objects each frame). */
  hittables(): Hittable[] {
    if (!this._slots.some((s) => s.on)) return NONE;
    return this._slots.filter((s) => s.on).map((s) => s.hit);
  }

  /** How many of `kind` are up. */
  count(kind: FloaterKind): number {
    return this._slots.filter((s) => s.on && s.spec?.kind === kind).length;
  }

  /** Where the first of `kind` is, or null. */
  find(kind: FloaterKind): { x: number; y: number } | null {
    const s = this._slots.find((q) => q.on && q.spec?.kind === kind);
    return s ? { x: s.hit.x, y: s.hit.y } : null;
  }

  /** Steps them by `dtMs` of real time; one that has stayed its time (or risen off the top) goes, un-hit. */
  update(dtMs: number, topY: number): void {
    for (const s of this._slots) {
      if (!s.on || !s.spec) continue;
      s.ageMs += dtMs;
      this._place(s);
      const left = s.spec.lifeMs - s.ageMs;
      s.img.setAlpha(Math.min(1, Math.max(0, left / FADE_MS)));
      if (left <= 0 || s.hit.y < topY - s.spec.sizePx) {
        const spec = s.spec;
        this._off(s);
        this.onGone(spec);
      }
    }
  }

  /** Takes every one away without a hit or a miss. */
  clear(kind?: FloaterKind): void {
    for (const s of this._slots) if (s.on && (!kind || s.spec?.kind === kind)) this._off(s);
  }

  destroy(): void {
    for (const s of this._slots) s.img.destroy();
  }
}
