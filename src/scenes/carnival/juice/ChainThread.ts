/** The thread of water drawn from each splash of a chain to each creature it soaked, in the link's colour: it draws on from the splash and fades (pooled baked pictures). */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { DEPTH_FX } from '../fxPool';
import { THREAD } from './juice.data';
import { JUICE_ART, THREAD_PX } from './juiceArt';
import { linkColour, takeOldest, threadAt, threadLine, type Pooled } from './juiceRules';

interface Thread extends Pooled {
  readonly img: Phaser.GameObjects.Image;
  len: number;
}

export class ChainThread {
  private readonly _pool: Thread[];
  private _clock = 0;

  constructor(scene: Phaser.Scene, cap: number) {
    this._pool = Array.from({ length: cap }, () => ({
      img: scene.add
        .image(0, 0, JUICE_ART.thread)
        .setOrigin(0, 0.5)
        .setDepth(DEPTH_FX - 1)
        .setBlendMode('ADD')
        .setVisible(false),
      on: false,
      bornS: 0,
      len: 0,
    }));
  }

  /** A thread from the splash at (x0, y0) to the creature at (x1, y1), soaked as link `link`. */
  show(x0: number, y0: number, x1: number, y1: number, link: number): void {
    const line = threadLine(x0, y0, x1, y1);
    const t = line ? takeOldest(this._pool) : null;
    if (!line || !t) return;
    t.on = true;
    t.bornS = this._clock;
    t.len = line.len;
    t.img
      .setPosition(line.x, line.y)
      .setRotation(line.angle)
      .setTint(linkColour(link))
      .setScale(0, BAKED_SCALE)
      .setAlpha(THREAD.alpha)
      .setVisible(true);
  }

  /** Steps the threads by `dt` seconds. */
  update(dt: number): void {
    this._clock += dt;
    for (const t of this._pool) {
      if (!t.on) continue;
      const s = threadAt(this._clock - t.bornS);
      if (!s) {
        t.on = false;
        t.img.setVisible(false);
        continue;
      }
      t.img.setScale((BAKED_SCALE * t.len * s.drawn) / THREAD_PX, BAKED_SCALE).setAlpha(s.alpha);
    }
  }

  destroy(): void {
    for (const t of this._pool) t.img.destroy();
  }
}
