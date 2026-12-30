/** The shards that fly from a hit on the boss to the hearts it breaks (looks only; `BossHearts` owns the times). */

import type Phaser from 'phaser';

import { FX_ART } from '../hitfeel/fxArt.data';
import { FEEL_ART } from '../jeopardy/feelArt';
import { SHARD, STAMP } from './bossread.data';
import { shardAt, type Pt } from './bossReadRules';

interface Flight {
  readonly img: Phaser.GameObjects.Image;
  from: Pt;
  to: () => Pt;
  start: number;
  end: number;
  on: boolean;
}

export class HeartShards {
  private readonly _all: Flight[];

  constructor(private readonly _scene: Phaser.Scene) {
    this._all = Array.from({ length: SHARD.pool }, () => ({
      img: _scene.add.image(0, 0, FEEL_ART.shard).setDepth(SHARD.depth).setVisible(false),
      from: { x: 0, y: 0 },
      to: () => ({ x: 0, y: 0 }),
      start: 0,
      end: 0,
      on: false,
    }));
  }

  /** One leaves `from` at `now` and is at `to` at `end` (the row's clock, ms). */
  fly(from: Pt, to: () => Pt, now: number, end: number, gold: boolean): void {
    const f = this._all.find((q) => !q.on);
    if (!f) return;
    Object.assign(f, { from, to, start: now, end, on: true });
    const painted = this._scene.textures.exists(FX_ART.spark.key);
    f.img
      .setTexture(painted ? FX_ART.spark.key : FEEL_ART.shard)
      .setTint(gold ? STAMP.gold : STAMP.white)
      .setPosition(from.x, from.y)
      .setVisible(true);
    this._pose(f, 0);
  }

  private _pose(f: Flight, k: number): void {
    const p = shardAt(f.from, f.to(), k);
    const px = SHARD.px * (1.25 - 0.35 * k);
    f.img
      .setPosition(p.x, p.y)
      .setDisplaySize(px, px)
      .setRotation(k * SHARD.turns * Math.PI * 2);
  }

  update(now: number): void {
    for (const f of this._all) {
      if (!f.on) continue;
      const k = (now - f.start) / Math.max(1, f.end - f.start);
      if (k >= 1) {
        f.on = false;
        f.img.setVisible(false);
      } else this._pose(f, Math.max(0, k));
    }
  }

  /** Where they are now (the tests' and the harness's eye). */
  get flying(): readonly Pt[] {
    return this._all.filter((f) => f.on).map((f) => ({ x: f.img.x, y: f.img.y }));
  }

  hide(): void {
    for (const f of this._all) {
      f.on = false;
      f.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const f of this._all) f.img.destroy();
  }
}
