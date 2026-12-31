/** The dust a footfall kicks and the blades of grass a landing throws: two small baked pictures, pooled, nothing drawn in code each frame. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { DUST } from './grounded.data';
import type { Event } from './groundedState';

const PUFF = 'grounded-puff';
const BLADE = 'grounded-blade';
const PX = 24;

interface Bit {
  readonly img: Phaser.GameObjects.Image;
  on: boolean;
  age: number;
  vx: number;
  vy: number;
  blade: boolean;
  s: number;
}

export class GroundFx {
  private readonly _bits: Bit[];
  /** Live ones, last frame (the test read-out). */
  live = 0;

  /** `_bitColour`: the colour of what a landing throws (grass by default). */
  constructor(
    scene: Phaser.Scene,
    max: number,
    private readonly _bitColour: number = DUST.blade.colour,
  ) {
    bakeGraphics(scene, PUFF, PX, (g) => {
      for (let i = 0; i < 4; i++) g.fillStyle(0xffffff, 0.3).fillCircle(0, 0, PX * (1 - i * 0.2));
    });
    bakeGraphics(scene, BLADE, PX / 2, (g) => {
      g.fillStyle(0xffffff, 1).fillTriangle(-3, 10, 3, 10, 0, -10);
    });
    this._bits = Array.from({ length: max }, (_, i) => ({
      img: scene.add
        .image(0, 0, i < max - DUST.blades ? PUFF : BLADE)
        .setDepth(DUST.depth)
        .setVisible(false),
      on: false,
      age: 0,
      vx: 0,
      vy: 0,
      blade: i >= max - DUST.blades,
      s: 1,
    }));
  }

  /** A footfall or a landing at (x, y) of a creature `size` px: dust, and blades when it is a landing. */
  emit(e: Event): void {
    if (!e.dust) return;
    const puffs = e.kind === 'land' ? 3 : 1;
    for (let i = 0; i < puffs; i++) {
      const b = this._take(false);
      if (!b) break;
      const side = e.kind === 'land' ? (i - 1) * 0.5 : -e.dir * 0.25;
      this._start(b, e.x + side * e.size * 0.5, e.y, e.size * DUST.puff.size, side * 30, 0);
    }
    if (e.kind !== 'land') return;
    for (let i = 0; i < 3; i++) {
      const b = this._take(true);
      if (!b) break;
      const v = (i - 1) * DUST.blade.side * (0.6 + 0.4 * ((e.x * 7 + i) % 1));
      this._start(
        b,
        e.x + (i - 1) * e.size * 0.18,
        e.y,
        e.size * DUST.blade.size,
        v,
        -DUST.blade.up,
      );
    }
  }

  private _take(blade: boolean): Bit | null {
    return this._bits.find((b) => !b.on && b.blade === blade) ?? null;
  }

  private _start(b: Bit, x: number, y: number, size: number, vx: number, vy: number): void {
    b.on = true;
    b.age = 0;
    b.vx = vx;
    b.vy = vy;
    b.s = size;
    b.img.setVisible(true).setPosition(x, y).setAlpha(0);
    b.img.setTint(b.blade ? this._bitColour : DUST.puff.colour);
  }

  update(dtS: number): void {
    let n = 0;
    for (const b of this._bits) {
      if (!b.on) continue;
      b.age += dtS * 1000;
      const k = b.age / DUST.ms;
      if (k >= 1) {
        b.on = false;
        b.img.setVisible(false);
        continue;
      }
      n++;
      if (b.blade) {
        b.vy += DUST.blade.g * dtS;
        b.img
          .setPosition(b.img.x + b.vx * dtS, b.img.y + b.vy * dtS)
          .setRotation(b.vx * 0.01 + k * 5)
          .setScale((BAKED_SCALE * b.s) / 10)
          .setAlpha(1 - k * k);
      } else {
        b.img
          .setPosition(b.img.x + b.vx * dtS, b.img.y - DUST.puff.rise * dtS)
          .setScale((BAKED_SCALE * b.s * (1 + (DUST.puff.grow - 1) * k)) / (PX / 2))
          .setAlpha(DUST.puff.alpha * (1 - k) * Math.min(1, k * 8));
      }
    }
    this.live = n;
  }

  destroy(): void {
    for (const b of this._bits) b.img.destroy();
  }
}
