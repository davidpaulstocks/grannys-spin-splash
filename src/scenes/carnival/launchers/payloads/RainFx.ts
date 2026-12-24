/**
 * A rain cloud on screen (phase 3; rules in `rain.ts`): where its shot lands a cloud parks above the
 * spot and rains on a column down to it for `RAIN.seconds`, drifting toward the nearest creature not yet
 * rained on; whatever stands in the rain is hit, at most once in `RAIN.tickS`. A baked cloud and a strip
 * of falling rain (a tile sprite scrolled downward) in a small pool (half on a slow phone); nothing is
 * left on screen once it has rained out.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { view } from '../../../../utils/view';
import { TOP_STRIP_PX } from '../../carnival.data';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { cleanOff, laterBolt, livePlain, type HitAt } from './areaHit';
import { columnMayHit } from './geyser';
import { RAIN } from './payload4.data';
import { playPaySound } from './paySound';
import { P3_ART, P3_SIZE, bakePhase3Art } from './phase3Art';
import { cloudSpot, driftTarget, driftToward, inRain, rainReach } from './rain';

const DEPTH = 29;
/** It fades in and out over this long, s. */
const FADE_S = 0.25;
/** The cloud is drawn this many times the column's width. */
const CLOUD_PER_WIDTH = 1.3;
/** It rains straight down: what it hits is pushed down, the water reaching it this share of its radius above its middle. */
const DOWN = Math.PI / 2;
const ABOVE_SHARE = 0.5;

interface Cloud {
  cloud: Phaser.GameObjects.Image;
  rain: Phaser.GameObjects.TileSprite;
  on: boolean;
  cx: number;
  cloudY: number;
  groundY: number;
  width: number;
  age: number;
  life: number;
  bolt: Bolt | null;
  /** When each thing was last rained on, s of its age (its keys are the things already wet). */
  seen: Map<number, number>;
  wet: Set<number>;
}

export class RainFx {
  private readonly _clouds: Cloud[];

  constructor(
    scene: Phaser.Scene,
    private readonly _hit: HitAt,
  ) {
    bakePhase3Art(scene);
    const n = LOW_POWER ? Math.ceil(RAIN.pool / 2) : RAIN.pool;
    this._clouds = Array.from({ length: n }, () => ({
      cloud: scene.add
        .image(0, 0, P3_ART.cloud)
        .setDepth(DEPTH + 0.2)
        .setVisible(false),
      rain: scene.add
        .tileSprite(0, 0, P3_SIZE.rainW, P3_SIZE.rainH, P3_ART.rain)
        .setOrigin(0.5, 0)
        .setDepth(DEPTH)
        .setTileScale(BAKED_SCALE, BAKED_SCALE)
        .setVisible(false),
      on: false,
      cx: 0,
      cloudY: 0,
      groundY: 0,
      width: 0,
      age: 0,
      life: 0,
      bolt: null,
      seen: new Map<number, number>(),
      wet: new Set<number>(),
    }));
  }

  /** A rain shot `b` landed at (x, y): its cloud parks above and starts to rain. */
  rainAt(b: Bolt, x: number, y: number, tint: number): void {
    const load = b.landing;
    if (!load || load.kind !== 'rain') return;
    b.landing = null;
    const c = this._clouds.find((q) => !q.on) ?? this._oldest();
    if (!c) return;
    const spot = cloudSpot({ x, y }, view.top + TOP_STRIP_PX);
    Object.assign(c, { on: true, cx: spot.x, cloudY: spot.y, groundY: y + RAIN.belowPx });
    Object.assign(c, {
      width: load.r,
      age: 0,
      life: load.s,
      bolt: { ...laterBolt(b), angle: DOWN },
    });
    c.seen.clear();
    c.wet.clear();
    c.cloud.setTint(tint).setVisible(true);
    c.rain.setTint(tint).setVisible(true);
    playPaySound('rainStart', x);
  }

  /** One frame: clouds drift, rain, hit what stands in their rain and fade when done. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    const plain = things.filter(livePlain);
    for (const c of this._clouds) {
      if (!c.on) continue;
      c.age += dt;
      if (c.age >= c.life) {
        this._off(c);
        continue;
      }
      const to = driftTarget(plain, c.cx, c.cloudY, c.groundY, c.wet);
      if (to !== null) c.cx = driftToward(c.cx, to, dt);
      const fade = Math.min(1, c.age / FADE_S, (c.life - c.age) / FADE_S);
      const reach = rainReach(c.cloudY, c.groundY, c.age);
      c.rain
        .setPosition(c.cx, c.cloudY)
        .setSize(c.width, Math.max(1, reach - c.cloudY))
        .setAlpha(fade);
      c.rain.tilePositionY -= (RAIN.fallPxS * dt) / BAKED_SCALE;
      const k = (c.width * CLOUD_PER_WIDTH) / P3_SIZE.cloudW;
      c.cloud
        .setPosition(c.cx, c.cloudY)
        .setScale(BAKED_SCALE * k)
        .setAlpha(fade);
      if (!c.bolt) continue;
      for (const t of plain) {
        if (!inRain(t.x, t.y, t.r, c.cx, c.cloudY, reach, c.width)) continue;
        if (!columnMayHit(c.seen.get(t.id), c.age)) continue;
        c.seen.set(t.id, c.age);
        c.wet.add(t.id);
        this._hit(t, c.bolt, cleanOff(t.r), t.x, t.y - t.r * ABOVE_SHARE);
      }
    }
  }

  private _oldest(): Cloud | undefined {
    return this._clouds.reduce<Cloud | undefined>(
      (a, q) => (!a || q.age > a.age ? q : a),
      undefined,
    );
  }

  private _off(c: Cloud): void {
    c.on = false;
    c.bolt = null;
    c.cloud.setVisible(false);
    c.rain.setVisible(false);
  }

  clear(): void {
    for (const c of this._clouds) this._off(c);
  }

  destroy(): void {
    for (const c of this._clouds) {
      c.cloud.destroy();
      c.rain.destroy();
    }
  }
}
