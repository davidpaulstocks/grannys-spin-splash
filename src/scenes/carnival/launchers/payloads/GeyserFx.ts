/**
 * A geyser on screen (the `pay` arm; rules in `geyser.ts`): where its shot burrows, a rumble, and after
 * `GEYSER.delayMs` a burst at the foot and a column of water (three at stage 3) that shoots up to the
 * top of the field, stands its time and sinks; whatever stands in a column is hit (at most once in
 * `GEYSER.tickS`) and tossed up. One baked column picture stretched to height and the water's crown
 * at its top, in a capped pool (half the columns and no crowns on a slow phone); nothing is left on
 * screen once a column has sunk.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { lightFx } from '../../../../systems/lightFx';
import { BAKED_SCALE } from '../../../../utils/bake';
import { view } from '../../../../utils/view';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { WATER_ART } from '../../water/waterTextures';
import { cleanOff, laterBolt, plainTarget, type HitAt } from './areaHit';
import type { SplashAt } from './ClusterFx';
import { columnMayHit, columnShare, columnXs, inColumn } from './geyser';
import { bakeGeyserColumn, COLUMN_HALF_H, COLUMN_HALF_W, GEYSER_COLUMN } from './geyserArt';
import { GEYSER } from './payload2.data';
import { playPaySound } from './paySound';

/** Over the creatures it hits (10), under the splash rings (30) and the bombs (45). */
const DEPTH = 29;
const CROWN_HALF_PX = 60;
/** The column's look: its alpha standing, how much it wobbles in width, and how fast. */
const ALPHA = 0.55;
/** The column is water, so the blaster's paint only tints it (a full orange or lava tint read as flat bars on pale backdrops: owner, Antarctica). */
const TINT_SHARE = 0.3;
const WOBBLE = 0.07;
const WOBBLE_RAD_S = 22;
/** The crown is a flattened ring this many times the column's width. */
const CROWN_WIDTH_MUL = 1.6;
const CROWN_FLAT = 0.45;
/** A thing it hits is tossed up: the water reaches it here, below its middle, going straight up. */
const UP = -Math.PI / 2;
const BELOW_SHARE = 0.5;
const SHAKE_MS = 140;
const SHAKE_PER_UNIT = 0.0008;

/** `tint` mostly washed to white, so a column looks like water in the blaster's colour. */
function paleTint(tint: number): number {
  const mix = (c: number): number => Math.round(255 - (255 - c) * TINT_SHARE);
  return (mix((tint >> 16) & 255) << 16) | (mix((tint >> 8) & 255) << 8) | mix(tint & 255);
}

interface Eruption {
  left: number;
  x: number;
  y: number;
  tint: number;
  load: NonNullable<Bolt['burrow']>;
  bolt: Bolt;
}

interface Column {
  img: Phaser.GameObjects.Image;
  crown: Phaser.GameObjects.Image | null;
  on: boolean;
  x: number;
  foot: number;
  age: number;
  life: number;
  bolt: Bolt | null;
  /** When each thing was last hit by this column, s of its age. */
  seen: Map<number, number>;
}

export class GeyserFx {
  private readonly _cols: Column[];
  private readonly _waits: Eruption[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _splash: SplashAt,
    private readonly _hit: HitAt,
  ) {
    bakeGeyserColumn(_scene);
    const n = LOW_POWER ? Math.ceil(GEYSER.pool / 2) : GEYSER.pool;
    this._cols = Array.from({ length: n }, () => ({
      img: _scene.add
        .image(0, 0, GEYSER_COLUMN)
        .setOrigin(0.5, 1)
        .setDepth(DEPTH)
        .setVisible(false),
      crown: LOW_POWER
        ? null
        : _scene.add
            .image(0, 0, WATER_ART.crown)
            .setDepth(DEPTH + 0.1)
            .setVisible(false),
      on: false,
      x: 0,
      foot: 0,
      age: 0,
      life: 0,
      bolt: null,
      seen: new Map<number, number>(),
    }));
  }

  /** A geyser's shot `b` went in at (x, y): a rumble now, its eruption after `GEYSER.delayMs`. */
  burrow(b: Bolt, x: number, y: number, tint: number): void {
    const load = b.burrow;
    if (!load) return;
    b.burrow = null;
    this._waits.push({
      left: GEYSER.delayMs / 1000,
      x,
      y,
      tint,
      load,
      bolt: laterBolt(b),
    });
    playPaySound('geyserRumble', x);
  }

  /** One frame: eruptions due go off, columns rise, stand (hitting what is in them) and sink. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    for (let i = this._waits.length - 1; i >= 0; i--) {
      const e = this._waits[i] as Eruption;
      e.left -= dt;
      if (e.left > 0) continue;
      this._waits.splice(i, 1);
      this._erupt(e, things);
    }
    for (const c of this._cols) if (c.on) this._stand(c, dt, things);
  }

  private _erupt(e: Eruption, things: readonly Hittable[]): void {
    this._splash(e.bolt, e.x, e.y, things, e.tint, e.load.foot, true);
    if (e.load.shake > 0 && !lightFx())
      this._scene.cameras.main.shake(SHAKE_MS, e.load.shake * SHAKE_PER_UNIT);
    playPaySound('geyserGush', e.x);
    for (const x of columnXs(e.x, e.load.columns, GEYSER.spacingPx, view.left, view.right)) {
      const c = this._cols.find((q) => !q.on);
      if (!c) break;
      c.on = true;
      c.x = x;
      c.foot = e.y;
      c.age = 0;
      c.life = e.load.seconds;
      c.seen.clear();
      c.bolt = { ...e.bolt, hits: new Set(), angle: UP };
      c.img.setTint(paleTint(e.tint)).setPosition(x, e.y).setScale(0).setVisible(true);
      c.crown?.setTint(paleTint(e.tint)).setVisible(true);
    }
  }

  private _stand(c: Column, dt: number, things: readonly Hittable[]): void {
    c.age += dt;
    if (c.age >= c.life) return this._sink(c);
    const k = columnShare(c.age, c.life);
    const full = Math.max(1, c.foot - view.top);
    const top = c.foot - full * k;
    const wobble = LOW_POWER ? 1 : 1 + WOBBLE * Math.sin(c.age * WOBBLE_RAD_S);
    const w = (GEYSER.widthPx / (COLUMN_HALF_W * 2)) * wobble;
    c.img
      .setScale(BAKED_SCALE * w, (BAKED_SCALE * full * k) / (COLUMN_HALF_H * 2))
      .setAlpha(ALPHA * Math.min(1, k * 2));
    const crown = (GEYSER.widthPx * CROWN_WIDTH_MUL) / (CROWN_HALF_PX * 2);
    c.crown
      ?.setPosition(c.x, top)
      .setScale(BAKED_SCALE * crown * wobble, BAKED_SCALE * crown * CROWN_FLAT)
      .setAlpha(Math.min(1, k * 2));
    if (k <= 0 || !c.bolt) return;
    for (const h of things) {
      if (!plainTarget(h) || !inColumn(h.x, h.y, h.r, c.x, c.foot, top)) continue;
      if (!columnMayHit(c.seen.get(h.id), c.age)) continue;
      c.seen.set(h.id, c.age);
      this._hit(h, c.bolt, cleanOff(h.r), h.x, h.y + h.r * BELOW_SHARE);
    }
  }

  private _sink(c: Column): void {
    c.on = false;
    c.bolt = null;
    c.img.setVisible(false);
    c.crown?.setVisible(false);
  }

  clear(): void {
    this._waits.length = 0;
    for (const c of this._cols) this._sink(c);
  }

  destroy(): void {
    for (const c of this._cols) {
      c.img.destroy();
      c.crown?.destroy();
    }
  }
}
