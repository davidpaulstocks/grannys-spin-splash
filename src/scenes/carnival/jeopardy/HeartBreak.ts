/**
 * A heart breaking and a heart mending, for the heart row: the lost heart splits in two halves that
 * fly apart and fall (in the row, and bigger where the hit landed, so the loss is seen where the eyes
 * are), with a few red crumbs; a mended heart gets a gold glow, a green ring and sparkles. Pooled.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { ART } from '../carnivalArt';
import { BREAK, HEAL } from './damageFeel.data';
import { halfPose } from './damageFeelRules';
import { FEEL_ART } from './feelArt';
import { HEART_RED } from './heartArt';

interface Pt {
  x: number;
  y: number;
}

interface Pair {
  l: Phaser.GameObjects.Image;
  r: Phaser.GameObjects.Image;
  ms: number;
  x: number;
  y: number;
  /** The halves' size (already times the baked scale) and how far they fly against a row heart. */
  size: number;
  reach: number;
}

interface Bit {
  img: Phaser.GameObjects.Image;
  ms: number;
  life: number;
  vx: number;
  vy: number;
  g: number;
}

const DEPTH = 72;
const CRUMB_SPEED = 260;
const CRUMB_LIFE_MS = 520;
const SPARK_SPEED = 170;
const SPARK_LIFE_MS = 480;
/** The mended heart's glow and ring, in heart-widths, and the widths of what they are drawn with, px. */
const MEND_GLOW_WIDTHS = 3;
const MEND_RING_WIDTHS = 2.2;
const HEART_PX = 54;
const GLOW_TEX_PX = 240;
const RING_TEX_PX = 120;

export class HeartBreak {
  private readonly _pairs: Pair[];
  private readonly _crumbs: Bit[];
  private readonly _sparks: Bit[];
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private _mendMs = Infinity;
  private _mendUnit = 1;

  constructor(scene: Phaser.Scene) {
    const img = (key: string): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(DEPTH).setVisible(false);
    const pair = (): Pair => ({
      l: img(FEEL_ART.halfL),
      r: img(FEEL_ART.halfR),
      ms: Infinity,
      x: 0,
      y: 0,
      size: 1,
      reach: 1,
    });
    this._pairs = [pair(), pair()];
    const bit = (key: string, tint: number): Bit => ({
      img: img(key).setTint(tint),
      ms: Infinity,
      life: 1,
      vx: 0,
      vy: 0,
      g: 0,
    });
    this._crumbs = Array.from({ length: BREAK.crumbs }, () => bit(FEEL_ART.shard, HEART_RED));
    this._sparks = Array.from({ length: HEAL.sparkles }, (_, i) =>
      bit(ART.spark, i % 2 ? HEAL.gold : HEAL.colour),
    );
    this._glow = img(ART.glow).setTint(HEAL.gold).setBlendMode(Phaser.BlendModes.ADD);
    this._ring = img(ART.ring).setTint(HEAL.colour);
  }

  /** A heart of scale `unit` broke in the row at `slot`, and a big one where the hit landed, `at`. */
  shatter(slot: Pt, unit: number, at: Pt | null): void {
    this._start(this._pairs[0], slot, BAKED_SCALE * unit, 1);
    if (at) this._start(this._pairs[1], at, BAKED_SCALE * unit * BREAK.bigScale, BREAK.bigScale);
    this._crumbs.forEach((c, i) => {
      const a = (i / this._crumbs.length) * Math.PI * 2 + Math.random();
      c.ms = 0;
      c.life = CRUMB_LIFE_MS * (0.7 + 0.6 * Math.random());
      c.vx = Math.cos(a) * CRUMB_SPEED;
      c.vy = Math.sin(a) * CRUMB_SPEED - 120;
      c.g = BREAK.gravity;
      c.img.setPosition(slot.x, slot.y).setVisible(true);
    });
  }

  private _start(p: Pair | undefined, at: Pt, size: number, reach: number): void {
    if (!p) return;
    p.ms = 0;
    p.x = at.x;
    p.y = at.y;
    p.size = size;
    p.reach = reach;
  }

  /** A heart of scale `unit` was mended at `slot`: glow, ring and sparkles. */
  mend(slot: Pt, unit: number): void {
    this._mendMs = 0;
    this._mendUnit = unit;
    this._glow.setPosition(slot.x, slot.y);
    this._ring.setPosition(slot.x, slot.y);
    this._sparks.forEach((s, i) => {
      const a = (i / this._sparks.length) * Math.PI * 2;
      s.ms = 0;
      s.life = SPARK_LIFE_MS;
      s.vx = Math.cos(a) * SPARK_SPEED;
      s.vy = Math.sin(a) * SPARK_SPEED;
      s.g = 0;
      s.img.setPosition(slot.x, slot.y).setVisible(true);
    });
  }

  /** One frame of real time, seconds. */
  update(dtS: number): void {
    const dtMs = dtS * 1000;
    for (const p of this._pairs) this._stepPair(p, dtMs);
    for (const b of [...this._crumbs, ...this._sparks]) this._stepBit(b, dtS);
    if (this._mendMs === Infinity) return;
    this._mendMs += dtMs;
    const k = this._mendMs / HEAL.glowMs;
    if (k >= 1) {
      this._mendMs = Infinity;
      this._glow.setVisible(false);
      this._ring.setVisible(false);
      return;
    }
    const heart = BAKED_SCALE * this._mendUnit * HEART_PX;
    this._glow
      .setVisible(true)
      .setAlpha(HEAL.glowAlpha * (1 - k))
      .setScale((heart * MEND_GLOW_WIDTHS * (0.6 + 0.6 * k)) / GLOW_TEX_PX);
    this._ring
      .setVisible(true)
      .setAlpha(1 - k * k)
      .setScale((heart * MEND_RING_WIDTHS * (0.3 + 0.9 * k)) / RING_TEX_PX);
  }

  private _stepPair(p: Pair, dtMs: number): void {
    if (p.ms === Infinity) return;
    p.ms += dtMs;
    const l = halfPose(p.ms, -1, p.reach);
    const r = halfPose(p.ms, 1, p.reach);
    if (!l || !r) {
      p.ms = Infinity;
      p.l.setVisible(false);
      p.r.setVisible(false);
      return;
    }
    p.l
      .setVisible(true)
      .setPosition(p.x + l.x, p.y + l.y)
      .setRotation(l.rot)
      .setAlpha(l.alpha)
      .setScale(p.size);
    p.r
      .setVisible(true)
      .setPosition(p.x + r.x, p.y + r.y)
      .setRotation(r.rot)
      .setAlpha(r.alpha)
      .setScale(p.size);
  }

  private _stepBit(b: Bit, dtS: number): void {
    if (b.ms === Infinity) return;
    b.ms += dtS * 1000;
    if (b.ms >= b.life) {
      b.ms = Infinity;
      b.img.setVisible(false);
      return;
    }
    const k = b.ms / b.life;
    b.vy += b.g * dtS;
    b.img.x += b.vx * dtS;
    b.img.y += b.vy * dtS;
    b.img.setAlpha(1 - k * k).setScale(BAKED_SCALE * (1 - 0.5 * k));
  }

  destroy(): void {
    for (const p of this._pairs) {
      p.l.destroy();
      p.r.destroy();
    }
    for (const b of [...this._crumbs, ...this._sparks]) b.img.destroy();
    this._glow.destroy();
    this._ring.destroy();
  }
}
