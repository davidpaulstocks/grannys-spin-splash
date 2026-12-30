/** The one splat of a hit: full size on the frame of contact, still while the creature is held, then a little wider and gone. (The painted crown until its own art is in.) */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { putInWorld, takeFromWorld } from '../clarity/inWorld';
import { CROWN_R, WATER_ART } from '../water/waterTextures';
import { HIT_SPLAT } from './hitfeel.data';

interface Splat {
  readonly img: Phaser.GameObjects.Image;
  from: number;
  scale: number;
}

export class Splats {
  private readonly _all: Splat[];

  constructor(scene: Phaser.Scene) {
    this._all = Array.from({ length: HIT_SPLAT.pool }, () => ({
      img: scene.add.image(0, 0, WATER_ART.crown).setDepth(HIT_SPLAT.depth).setVisible(false),
      from: 0,
      scale: 1,
    }));
    putInWorld(...this._all.map((s) => s.img));
  }

  /** A splat `wide` px across at (x, y), held for `holdMs` from `now`. */
  show(x: number, y: number, wide: number, tint: number, holdMs: number, now: number): void {
    const s =
      this._all.find((q) => !q.img.visible) ??
      this._all.reduce((a, b) => (b.from < a.from ? b : a), this._all[0] as Splat);
    s.from = now + holdMs;
    s.scale = (wide / (CROWN_R * 2)) * BAKED_SCALE;
    s.img
      .setPosition(x, y)
      .setTint(tint)
      .setScale(s.scale)
      .setRotation(Math.random() * Math.PI * 2)
      .setAlpha(HIT_SPLAT.alpha)
      .setVisible(true);
  }

  update(now: number): void {
    for (const s of this._all) {
      if (!s.img.visible || now < s.from) continue;
      const k = (now - s.from) / HIT_SPLAT.fadeMs;
      if (k >= 1) s.img.setVisible(false);
      else
        s.img
          .setScale(s.scale * (1 + (HIT_SPLAT.swell - 1) * k))
          .setAlpha(HIT_SPLAT.alpha * (1 - k));
    }
  }

  destroy(): void {
    takeFromWorld(...this._all.map((s) => s.img));
    for (const s of this._all) s.img.destroy();
  }
}
