/** The faint wet splats left on the wall where creatures burst, fading over seconds (pooled; the oldest is reused). */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { SPLATS } from './juice.data';
import { JUICE_ART, WET_R, WET_VARIANTS, toward } from './juiceArt';
import { splatAlpha, splatScale, takeOldest, type Pooled } from './juiceRules';

/** The baked patch's width at scale 1, logical px. */
const SPLAT_PX = WET_R * 2;

interface Splat extends Pooled {
  readonly img: Phaser.GameObjects.Image;
}

export class WallSplats {
  private readonly _pool: Splat[];
  private _clock = 0;
  private _n = 0;

  constructor(
    scene: Phaser.Scene,
    cap: number,
    private readonly _lifeS: number,
  ) {
    this._pool = Array.from({ length: cap }, () => ({
      img: scene.add.image(0, 0, JUICE_ART.wet(0)).setDepth(SPLATS.depth).setVisible(false),
      on: false,
      bornS: 0,
    }));
  }

  /** A splat at (x, y) for a creature `size` px across, in water colour `tint`. */
  leave(x: number, y: number, size: number, tint: number): void {
    const s = takeOldest(this._pool);
    if (!s) return;
    s.on = true;
    s.bornS = this._clock;
    this._n++;
    s.img
      .setTexture(JUICE_ART.wet(this._n % WET_VARIANTS))
      .setPosition(x, y)
      .setRotation((this._n * 2.39996) % (Math.PI * 2))
      .setScale(BAKED_SCALE * splatScale(size, SPLAT_PX))
      .setTint(toward(tint, COLOUR.cloud, SPLATS.lighten))
      .setAlpha(SPLATS.alpha)
      .setVisible(true);
  }

  /** Steps the splats by `dt` seconds. */
  update(dt: number): void {
    this._clock += dt;
    for (const s of this._pool) {
      if (!s.on) continue;
      const a = splatAlpha(this._clock - s.bornS, this._lifeS);
      if (a === null) {
        s.on = false;
        s.img.setVisible(false);
      } else s.img.setAlpha(a);
    }
  }

  /** Clears the wall (a new world). */
  clear(): void {
    for (const s of this._pool) {
      s.on = false;
      s.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const s of this._pool) s.img.destroy();
  }
}
