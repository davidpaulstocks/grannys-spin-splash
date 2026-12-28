/**
 * How a rain cloud is drawn (its rules are the launcher's: `launchers/payloads/RainFx.ts`). The painted
 * one is two modelled clouds, a dark one raining and a fair one billowing behind it a little late, over
 * soft streaks and a feathered mist (a phone gets one cloud and the streaks); the flat one is the old picture and strip of rain. Pooled.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { mixColour } from '../controls/aim/aimLookRules';
import { P3_ART, P3_SIZE } from '../launchers/payloads/phase3Art';
import { RAIN } from '../launchers/payloads/payload4.data';
import { cloudPose, laneOf, streakAlpha, trailStep, type Lane } from './cloudRules';
import { MIST, MIST_KEY, STREAK_KEY } from './paintedPayloads';
import {
  CLOUD_LOOK,
  FAIR_CLOUDS,
  PAINTED_STANDINS_ON,
  RAIN_CLOUDS,
  RAIN_LOOK,
} from './standins.data';
import { cloudKey, wantClouds } from './standInPictures';

type Img = Phaser.GameObjects.Image;

/** Where the cloud is this frame: `reach` is how far down its rain has come, `fade` 0 to 1. */
export interface CloudFrame {
  readonly cx: number;
  readonly cloudY: number;
  readonly reach: number;
  readonly groundY: number;
  readonly width: number;
  readonly age: number;
  readonly fade: number;
  readonly dt: number;
}

export interface RainCloud {
  start(tint: number): void;
  place(f: CloudFrame): void;
  hide(): void;
  destroy(): void;
}

/** The flat cloud is drawn this many times the column's width. */
const FLAT_PER_WIDTH = 1.3;

class FlatCloud implements RainCloud {
  private readonly _cloud: Img;
  private readonly _rain: Phaser.GameObjects.TileSprite;

  constructor(scene: Phaser.Scene, depth: number) {
    this._cloud = scene.add
      .image(0, 0, P3_ART.cloud)
      .setDepth(depth + 0.2)
      .setVisible(false);
    this._rain = scene.add
      .tileSprite(0, 0, P3_SIZE.rainW, P3_SIZE.rainH, P3_ART.rain)
      .setOrigin(0.5, 0)
      .setDepth(depth)
      .setTileScale(BAKED_SCALE, BAKED_SCALE)
      .setVisible(false);
  }

  start(tint: number): void {
    this._cloud.setTint(tint).setVisible(true);
    this._rain.setTint(tint).setVisible(true);
  }

  place(f: CloudFrame): void {
    this._rain
      .setPosition(f.cx, f.cloudY)
      .setSize(f.width, Math.max(1, f.reach - f.cloudY))
      .setAlpha(f.fade);
    this._rain.tilePositionY -= (RAIN.fallPxS * f.dt) / BAKED_SCALE;
    this._cloud
      .setPosition(f.cx, f.cloudY)
      .setScale((BAKED_SCALE * f.width * FLAT_PER_WIDTH) / P3_SIZE.cloudW)
      .setAlpha(f.fade);
  }

  hide(): void {
    this._cloud.setVisible(false);
    this._rain.setVisible(false);
  }

  destroy(): void {
    this._cloud.destroy();
    this._rain.destroy();
  }
}

class PaintedCloud implements RainCloud {
  private readonly _front: Img;
  private readonly _back: Img;
  private readonly _mist: Img;
  private readonly _streaks: { img: Img; lane: Lane }[];
  private readonly _all: Img[];
  private _lag = 0;
  private _x: number | null = null;
  private _side = 1;

  constructor(
    private readonly _scene: Phaser.Scene,
    depth: number,
    private readonly _i: number,
  ) {
    const add = (key: string, d: number): Img =>
      _scene.add
        .image(0, 0, key)
        .setDepth(depth + d)
        .setVisible(false);
    const n = LOW_POWER ? RAIN_LOOK.streaksLow : RAIN_LOOK.streaks;
    this._mist = add(MIST_KEY, 0).setOrigin(0.5, 0);
    this._streaks = Array.from({ length: n }, (_, i) => ({
      img: add(STREAK_KEY, 0.05).setRotation(Math.atan(RAIN_LOOK.lean)),
      lane: laneOf(i, n),
    }));
    this._back = add(P3_ART.cloud, 0.1);
    this._front = add(P3_ART.cloud, 0.2);
    const streaks = this._streaks.map((s) => s.img);
    this._all = [this._front, ...streaks];
    if (!LOW_POWER) this._all.push(this._mist, this._back);
  }

  start(tint: number): void {
    wantClouds(this._scene);
    this._x = null;
    this._lag = 0;
    this._side = -this._side;
    const wet = mixColour(0xffffff, tint, RAIN_LOOK.tintShare);
    for (const s of this._streaks) s.img.setTint(wet);
    this._mist.setTint(wet);
    const paint = mixColour(0xffffff, tint, CLOUD_LOOK.tintShare);
    this._front.setTint(paint);
    this._back.setTint(paint);
    for (const img of this._all) img.setAlpha(0).setVisible(true);
  }

  /** Puts a cloud picture `width` px wide at (x, y): the modelled one, or the painted stand-in until it arrives. */
  private _put(
    img: Img,
    key: string | null,
    x: number,
    y: number,
    width: number,
    f: CloudFrame,
    phase: number,
  ): void {
    const want = key ?? P3_ART.cloud;
    if (img.texture.key !== want) img.setTexture(want);
    const p = cloudPose(f.age, phase);
    const k = (width / Math.max(1, img.width)) * p.size;
    img
      .setPosition(x, y + p.dy)
      .setScale(k * p.sx, k * p.sy)
      .setRotation(p.rot);
  }

  place(f: CloudFrame): void {
    const L = CLOUD_LOOK;
    const vx = this._x === null || f.dt <= 0 ? 0 : (f.cx - this._x) / f.dt;
    this._x = f.cx;
    this._lag = trailStep(this._lag, vx, f.dt);
    const wide = f.width * L.perWidth;
    const sc = this._scene;
    const front = cloudKey(sc, RAIN_CLOUDS, this._i);
    this._put(this._front, front, f.cx, f.cloudY, wide, f, this._i);
    this._front.setAlpha(f.fade);
    this._rain(f);
    if (LOW_POWER) return;
    const x = f.cx + this._side * L.backX * wide + this._lag;
    const y = f.cloudY + L.backY * wide;
    this._put(
      this._back,
      cloudKey(sc, FAIR_CLOUDS, this._i),
      x,
      y,
      wide * L.backShare,
      f,
      this._i + 2,
    );
    this._back.setAlpha(f.fade * L.backAlpha);
  }

  private _rain(f: CloudFrame): void {
    const R = RAIN_LOOK;
    const reach = f.reach - f.cloudY;
    const full = Math.max(1, f.groundY - f.cloudY);
    this._mist
      .setPosition(f.cx, f.cloudY)
      .setScale(
        (f.width * 1.15) / (MIST.w / BAKED_SCALE),
        Math.max(1, reach) / (MIST.h / BAKED_SCALE),
      )
      .setAlpha(R.mistAlpha * f.fade);
    for (const { img, lane } of this._streaks) {
      const down = (lane.start * full + f.age * RAIN.fallPxS * lane.pace) % full;
      const x = f.cx + lane.at * f.width - (down - full / 2) * R.lean;
      img
        .setPosition(x, f.cloudY + down)
        .setScale(BAKED_SCALE * lane.size)
        .setAlpha(R.alpha * lane.faint * streakAlpha(down, reach) * f.fade);
    }
  }

  hide(): void {
    for (const img of this._all) img.setVisible(false);
  }

  destroy(): void {
    for (const img of new Set([...this._all, this._mist, this._back])) img.destroy();
  }
}

/** Rain cloud `i` of the pool, hidden until it is started. */
export function makeRainCloud(scene: Phaser.Scene, depth: number, i: number): RainCloud {
  return PAINTED_STANDINS_ON ? new PaintedCloud(scene, depth, i) : new FlatCloud(scene, depth);
}
