/**
 * What a hit leaves on the glass: a white crack star and a splat that pop in where it landed, drips
 * that slide down, and shards that fly off and fall. One set of pooled pictures, baked once; it
 * fades by itself in about a second.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { ART } from '../carnivalArt';
import { DECAL } from './damageFeel.data';
import { CRACK_HALF, FEEL_ART, SPLAT_HALF } from './feelArt';

interface Shard {
  img: Phaser.GameObjects.Image;
  on: boolean;
  vx: number;
  vy: number;
  spin: number;
  ms: number;
  life: number;
}

/** Where each drip hangs under the splat's middle, as shares of the splat's width. */
const DRIP_AT: readonly (readonly [number, number])[] = [
  [-0.2, 0.2],
  [0.06, 0.28],
  [0.26, 0.16],
];
const CRACK_OVER_SPLAT = 1.3;
const POP_FROM = 0.45;
const POP_OVER = 1.12;

export class ImpactDecal {
  private readonly _crack: Phaser.GameObjects.Image;
  private readonly _splat: Phaser.GameObjects.Image;
  private readonly _drips: Phaser.GameObjects.Image[];
  private readonly _shards: Shard[];
  private _ms = Infinity;
  private _size = 1;
  private _x = 0;
  private _y = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly _lowPower: boolean,
  ) {
    const img = (key: string, depth: number): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    this._crack = img(FEEL_ART.crack, DECAL.depth);
    this._splat = img(FEEL_ART.splat, DECAL.depth + 1).setTint(DECAL.splatColour);
    this._drips = DRIP_AT.slice(0, _lowPower ? 2 : DECAL.drips).map(() =>
      img(ART.droplet, DECAL.depth + 1).setTint(DECAL.splatColour),
    );
    const cap = _lowPower ? Math.ceil(DECAL.shardCap / 2) : DECAL.shardCap;
    this._shards = Array.from({ length: cap }, () => ({
      img: img(FEEL_ART.shard, DECAL.depth + 2),
      on: false,
      vx: 0,
      vy: 0,
      spin: 0,
      ms: 0,
      life: 1,
    }));
  }

  /** A hit landed at (x, y): the splat of `size` (1 is a plain hit) and `shards` flying pieces. */
  show(x: number, y: number, size: number, shards: number): void {
    this._ms = 0;
    this._size = size;
    this._x = x;
    this._y = y;
    this._crack.setPosition(x, y).setRotation(Math.random() * Math.PI * 2);
    this._splat.setPosition(x, y).setRotation((Math.random() - 0.5) * 0.8);
    const n = this._lowPower ? Math.ceil(shards / 2) : shards;
    this._shards.slice(0, n).forEach((s, i) => {
      // Up and out: the hit is at the bottom of the screen, so most pieces fly over the stage.
      const a = -Math.PI * (0.08 + 0.84 * ((i + Math.random()) / n));
      const speed = (DECAL.shardSpeed + Math.random() * DECAL.shardSpeedRange) * Math.sqrt(size);
      s.on = true;
      s.ms = 0;
      s.life = DECAL.shardLifeMs * (0.7 + 0.6 * Math.random());
      s.vx = Math.cos(a) * speed;
      s.vy = Math.sin(a) * speed;
      s.spin = (Math.random() - 0.5) * (this._lowPower ? 0 : 16);
      s.img
        .setPosition(x, y)
        .setVisible(true)
        .setAlpha(1)
        .setTint(DECAL.colours[i % DECAL.colours.length] ?? 0xffffff);
    });
  }

  /** One frame of real time, ms. */
  update(dtMs: number): void {
    this._stepShards(dtMs);
    if (this._ms === Infinity) return;
    this._ms += dtMs;
    if (this._ms >= DECAL.fadeMs) {
      this._ms = Infinity;
      this._splat.setVisible(false);
      this._crack.setVisible(false);
      for (const d of this._drips) d.setVisible(false);
      return;
    }
    const k = this._ms / DECAL.fadeMs;
    const pop = Math.min(1, this._ms / DECAL.popMs);
    // A quick swell past its size, then it settles.
    const swell = pop < 1 ? POP_FROM + (POP_OVER - POP_FROM) * pop : 1 + (POP_OVER - 1) * (1 - k);
    const wide = DECAL.sizePx * this._size;
    const alpha = Math.min(1, (1 - k) * 1.6);
    this._splat
      .setVisible(true)
      .setAlpha(alpha)
      .setScale((BAKED_SCALE * wide * swell) / (SPLAT_HALF * 2));
    const crackK = Math.min(1, this._ms / DECAL.crackFadeMs);
    this._crack
      .setVisible(crackK < 1)
      .setAlpha(0.9 * (1 - crackK * crackK))
      .setScale((BAKED_SCALE * wide * CRACK_OVER_SPLAT * (0.7 + 0.3 * pop)) / (CRACK_HALF * 2));
    const slide = 1 - (1 - k) * (1 - k);
    this._drips.forEach((d, i) => {
      const at = DRIP_AT[i] ?? [0, 0];
      const s = BAKED_SCALE * (1.3 - 0.4 * k) * Math.sqrt(this._size);
      d.setVisible(true)
        .setAlpha(alpha)
        .setPosition(
          this._x + at[0] * wide,
          this._y + at[1] * wide + DECAL.dripPx * this._size * slide * (1 + i * 0.3),
        )
        .setScale(s, s * (1.2 + 0.8 * slide));
    });
  }

  private _stepShards(dtMs: number): void {
    const dt = dtMs / 1000;
    for (const s of this._shards) {
      if (!s.on) continue;
      s.ms += dtMs;
      if (s.ms >= s.life) {
        s.on = false;
        s.img.setVisible(false);
        continue;
      }
      const k = s.ms / s.life;
      s.vy += DECAL.shardGravity * dt;
      s.img.x += s.vx * dt;
      s.img.y += s.vy * dt;
      s.img.rotation += s.spin * dt;
      s.img.setAlpha(1 - k * k).setScale(BAKED_SCALE * (1.5 - 0.7 * k) * Math.sqrt(this._size));
    }
  }

  destroy(): void {
    this._crack.destroy();
    this._splat.destroy();
    for (const d of this._drips) d.destroy();
    for (const s of this._shards) s.img.destroy();
  }
}
