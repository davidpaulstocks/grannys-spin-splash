/** The meter heat's moving parts: up to eight pooled bubbles rising inside the liquid (denser and faster as it heats) and two steam puffs over its top. Nothing is made after the constructor. */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { bakeHeat } from './heatArt';
import { bubblesBorn, steamAlpha, type Stage } from './heatRules';
import { HEAT } from './meterheat.data';

interface Bubble {
  img: Phaser.GameObjects.Image;
  on: boolean;
  /** Sideways offset from the bar's middle, and rise so far (px). */
  dx: number;
  rise: number;
  wob: number;
}

/** Where the liquid is this frame. */
export interface HeatFrame {
  now: number;
  dtMs: number;
  /** The bar's middle x, the liquid's foot y, and the top of the liquid. */
  x: number;
  footY: number;
  topY: number;
  stage: Stage;
  /** The sideways room for a bubble either side of the middle, px. */
  room: number;
  alpha: number;
}

export class HeatFx {
  private readonly _bubbles: Bubble[] = [];
  private readonly _steam: Phaser.GameObjects.Image[] = [];
  private _carry = 0;

  constructor(scene: Phaser.Scene, depth: number) {
    bakeHeat(scene);
    for (let i = 0; i < (LOW_POWER ? HEAT.bubbleMaxLow : HEAT.bubbleMax); i++) {
      const img = scene.add
        .image(0, 0, HEAT.keys.bubble)
        .setScale(BAKED_SCALE)
        .setDepth(depth + 2)
        .setVisible(false);
      this._bubbles.push({ img, on: false, dx: 0, rise: 0, wob: 0 });
    }
    for (let i = 0; i < (LOW_POWER ? 0 : 2); i++) {
      this._steam.push(
        scene.add
          .image(0, 0, HEAT.keys.steam)
          .setScale(BAKED_SCALE)
          .setDepth(depth + 6)
          .setVisible(false),
      );
    }
  }

  update(f: HeatFrame): void {
    const height = Math.max(0, f.footY - f.topY);
    const alive = this._bubbles.filter((b) => b.on).length;
    const born = bubblesBorn(
      f.stage,
      f.dtMs,
      this._carry,
      alive,
      height < 24,
      this._bubbles.length,
    );
    this._carry = born.carry;
    let spawn = born.born;
    const speed = HEAT.riseSpeed[f.stage] ?? 40;
    const size = HEAT.bubbleSize[f.stage] ?? 1;
    for (const b of this._bubbles) {
      if (!b.on && spawn > 0) {
        spawn--;
        b.on = true;
        b.dx = (Math.random() * 2 - 1) * f.room;
        b.rise = 6;
        b.wob = Math.random() * Math.PI * 2;
      }
      if (!b.on) {
        b.img.setVisible(false);
        continue;
      }
      b.rise += (speed * f.dtMs) / 1000;
      if (b.rise >= height - 6) {
        b.on = false;
        b.img.setVisible(false);
        continue;
      }
      const fade = Math.min(1, (height - b.rise) / 28);
      b.img
        .setVisible(true)
        .setPosition(f.x + b.dx + Math.sin(b.wob + b.rise / 14) * 2.5, f.footY - b.rise)
        .setScale(BAKED_SCALE * size)
        .setAlpha(f.alpha * fade * 0.9);
    }
    const sa = steamAlpha(f.stage);
    this._steam.forEach((s, i) => {
      if (sa <= 0 || height < 24) return void s.setVisible(false);
      const p = (f.now / HEAT.steamMs + i * 0.5) % 1;
      s.setVisible(true)
        .setPosition(f.x + Math.sin(p * 5 + i) * 6, f.topY - 6 - p * HEAT.steamRisePx)
        .setScale(BAKED_SCALE * (0.7 + p * 0.9))
        .setAlpha(f.alpha * sa * Math.sin(Math.PI * p));
    });
  }

  hide(): void {
    for (const b of this._bubbles) {
      b.on = false;
      b.img.setVisible(false);
    }
    for (const s of this._steam) s.setVisible(false);
    this._carry = 0;
  }

  destroy(): void {
    for (const b of this._bubbles) b.img.destroy();
    for (const s of this._steam) s.destroy();
  }
}
