/**
 * A boomerang's sounds and its catch on screen (the `pay` arm; its loop in `boomerang.ts`): a whirr as
 * it leaves, and when it comes home a gold flash and a clack in Granny's hands, then the host's small
 * bonus and the next shot ready at once (`FireHost.caught`). Two pooled flash rings.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import type { Bolt } from '../../controls/fire.types';
import { WATER_ART } from '../../water/waterTextures';
import { playPaySound } from './paySound';

const FLASHES = 2;
const DEPTH = 46;
const CROWN_HALF_PX = 60;
/** The catch's flash: how long it lasts, s, and how wide it grows, px. */
const FLASH_S = 0.32;
const FLASH_FROM_PX = 14;
const FLASH_TO_PX = 70;

interface Flash {
  img: Phaser.GameObjects.Image;
  t: number;
}

export class BoomerangFx {
  private readonly _flashes: Flash[];

  constructor(
    scene: Phaser.Scene,
    private readonly _caught: (x: number, y: number) => void,
  ) {
    this._flashes = Array.from({ length: FLASHES }, () => ({
      img: scene.add
        .image(0, 0, WATER_ART.crown)
        .setDepth(DEPTH)
        .setTint(COLOUR.sunnyGold)
        .setVisible(false),
      t: 0,
    }));
  }

  /** A boomerang has just left from screen x `x`. */
  thrown(x: number): void {
    playPaySound('boomerangWhirr', x);
  }

  /** Boomerang `b` came home to (x, y), round the end of its loop: caught. */
  home(b: Bolt, x: number, y: number): void {
    if (!b.path) return;
    b.path = null;
    const f = this._flashes.find((q) => q.t <= 0) ?? this._flashes[0];
    if (f) {
      f.t = FLASH_S;
      f.img.setPosition(x, y).setVisible(true);
    }
    playPaySound('boomerangCatch', x);
    this._caught(x, y);
  }

  /** One frame: the flashes grow and fade. `dt` seconds. */
  update(dt: number): void {
    for (const f of this._flashes) {
      if (f.t <= 0) continue;
      f.t -= dt;
      const k = 1 - Math.max(0, f.t) / FLASH_S;
      const r = FLASH_FROM_PX + (FLASH_TO_PX - FLASH_FROM_PX) * k;
      f.img
        .setScale((BAKED_SCALE * r) / CROWN_HALF_PX)
        .setAlpha(1 - k)
        .setVisible(f.t > 0);
    }
  }

  clear(): void {
    for (const f of this._flashes) {
      f.t = 0;
      f.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const f of this._flashes) f.img.destroy();
  }
}
