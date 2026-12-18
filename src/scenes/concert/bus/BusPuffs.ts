/** Exhaust puffs behind the bus: a small pool of baked pictures that rise, grow and fade. Fewer on a slow phone. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { BUS_ART } from '../busArt';
import { PUFFS } from './busMap.data';

interface Puff {
  readonly image: Phaser.GameObjects.Image;
  age: number;
  x: number;
  y: number;
}

export class BusPuffs {
  private readonly _puffs: Puff[] = [];
  private _next = 0;
  private _since = 0;

  constructor(
    scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    private readonly _lowPower: boolean = LOW_POWER,
  ) {
    const max = this._lowPower ? Math.ceil(PUFFS.max / 2) : PUFFS.max;
    for (let i = 0; i < max; i++) {
      const image = scene.add.image(0, 0, BUS_ART.puff).setVisible(false);
      parent.add(image);
      this._puffs.push({ image, age: PUFFS.lifeMs, x: 0, y: 0 });
    }
  }

  /** Lets one puff out at (x, y) when enough time has passed since the last. */
  emit(dtMs: number, x: number, y: number): void {
    this._since += dtMs;
    const every = this._lowPower ? PUFFS.lowPowerEveryMs : PUFFS.everyMs;
    if (this._since < every) return;
    this._since = 0;
    const puff = this._puffs[this._next];
    this._next = (this._next + 1) % this._puffs.length;
    if (!puff) return;
    puff.age = 0;
    puff.x = x;
    puff.y = y;
    puff.image.setVisible(true);
  }

  /** Ages every live puff: it rises, grows and fades. */
  update(dtMs: number): void {
    for (const puff of this._puffs) {
      if (puff.age >= PUFFS.lifeMs) continue;
      puff.age += dtMs;
      const t = Math.min(1, puff.age / PUFFS.lifeMs);
      if (t >= 1) {
        puff.image.setVisible(false);
        continue;
      }
      puff.image
        .setPosition(puff.x, puff.y - PUFFS.rise * t)
        .setScale(BAKED_SCALE * (1 + (PUFFS.growTo - 1) * t))
        .setAlpha(1 - t);
    }
  }

  destroy(): void {
    for (const puff of this._puffs) puff.image.destroy();
    this._puffs.length = 0;
  }
}
