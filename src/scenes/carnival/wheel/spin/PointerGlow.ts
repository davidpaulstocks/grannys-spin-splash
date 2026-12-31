/** The pointer's soft gold halo, which pulses on every tick, and the sparks its pegs throw after a full pull (a small pool of baked dots). */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import type { WheelLayout } from '../upliftRules';
import { bakeDot, bakeGlow, pictureOr } from '../wheelArt';
import { GLOW } from './spin.data';

interface Spark {
  readonly img: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  at: number;
}

export class PointerGlow {
  readonly root: Phaser.GameObjects.Container;
  private readonly _halo: Phaser.GameObjects.Image;
  private readonly _sparks: Spark[] = [];
  private _tickAt = -1e9;
  private _next = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly _l: WheelLayout,
    pool: number,
  ) {
    this.root = scene.add.container(0, 0);
    const d = _l.busSize * GLOW.size;
    this._halo = scene.add
      .image(
        _l.cx,
        _l.busY,
        pictureOr(scene, 'glow', () => bakeGlow(scene, d / 2)),
      )
      .setDisplaySize(d, d);
    this.root.add(this._halo);
    const key = bakeDot(scene, 7, 0xffc93c);
    for (let i = 0; i < pool; i++) {
      const img = scene.add.image(0, 0, key).setScale(BAKED_SCALE).setVisible(false);
      this.root.add(img);
      this._sparks.push({ img, vx: 0, vy: 0, at: -1e9 });
    }
  }

  /** A peg went by at `ms`. */
  tick(ms: number, sparks: boolean): void {
    this._tickAt = ms;
    if (!sparks || this._sparks.length === 0) return;
    for (let i = 0; i < GLOW.sparks; i++) {
      const s = this._sparks[this._next++ % this._sparks.length];
      if (!s) return;
      s.at = ms;
      const a = -0.2 - Math.random() * 1.1; // off to the right, the way the pegs fly
      const v = 420 + Math.random() * 380;
      s.vx = Math.cos(a) * v;
      s.vy = Math.sin(a) * v;
    }
  }

  update(ms: number): void {
    const k = Math.max(0, 1 - (ms - this._tickAt) / GLOW.pulseMs);
    this._halo.setAlpha(GLOW.rest + GLOW.pulse * k);
    const y0 = this._l.busY + this._l.busSize / 2;
    for (const s of this._sparks) {
      const t = (ms - s.at) / 1000;
      const live = t >= 0 && t * 1000 < GLOW.sparkMs;
      s.img.setVisible(live);
      if (!live) continue;
      s.img
        .setPosition(this._l.cx + s.vx * t, y0 + s.vy * t + 900 * t * t)
        .setAlpha(1 - (t * 1000) / GLOW.sparkMs);
    }
  }
}
