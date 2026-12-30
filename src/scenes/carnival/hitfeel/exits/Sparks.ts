/** Painted sparks: the glint where a creature vanishes, and the one a drop throws as it is lost. A baked star until the painting is in. */

import type Phaser from 'phaser';

import { ART } from '../../carnivalArt';
import { FX_ART } from '../fxArt.data';
import { fxReady } from '../fxLoad';
import { SPARKS } from './reactions.data';

interface Spark {
  readonly img: Phaser.GameObjects.Image;
  t: number;
  ms: number;
  scale: number;
  turn: number;
}

export class Sparks {
  private readonly _all: Spark[];

  constructor(private readonly _scene: Phaser.Scene) {
    this._all = Array.from({ length: SPARKS.pool }, () => ({
      img: _scene.add.image(0, 0, ART.spark).setDepth(SPARKS.depth).setVisible(false),
      t: 0,
      ms: 1,
      scale: 1,
      turn: 0,
    }));
  }

  /** One `wide` px across at (x, y) for `ms`: it springs open, turns and shuts. */
  show(x: number, y: number, wide: number, tint: number, ms: number): void {
    const s = this._all.find((q) => !q.img.visible);
    if (!s) return;
    const art = FX_ART.spark;
    s.img.setTexture(fxReady(this._scene, art) ? art.key : ART.spark);
    s.scale = wide / Math.max(1, s.img.width);
    s.t = 0;
    s.ms = ms;
    s.turn = Math.random() < 0.5 ? -1 : 1;
    s.img
      .setPosition(x, y)
      .setTint(tint)
      .setRotation(Math.random() * Math.PI)
      .setVisible(true);
    this._pose(s, 0);
  }

  private _pose(s: Spark, k: number): void {
    const open = k < 0.25 ? 0.6 + 1.6 * k : 1 - ((k - 0.25) / 0.75) ** 2;
    s.img.setScale(s.scale * Math.max(0.01, open));
  }

  /** `dt` real seconds. */
  update(dt: number): void {
    for (const s of this._all) {
      if (!s.img.visible) continue;
      s.t += dt * 1000;
      if (s.t >= s.ms) {
        s.img.setVisible(false);
        continue;
      }
      s.img.rotation += s.turn * SPARKS.turn * dt;
      this._pose(s, s.t / s.ms);
    }
  }

  destroy(): void {
    for (const s of this._all) s.img.destroy();
  }
}
