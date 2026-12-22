/** The wind-up tell: a big warning sign pulses over the boss's head while it readies an attack. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { BOMB_ART } from './bossBombArt';
import { HEART_ART } from './jeopardy/heartArt';
import { activeJeopardy } from './jeopardy/jeopardyRuntime';

const DEPTH = 47;
const PULSE_HZ = 11;
const BASE = 1.5;
const LIFT_SHARE = 0.32;
const SIDE_SHARE = 0.34;

export class BossTell {
  private readonly _img: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    this._img = scene.add
      .image(0, 0, activeJeopardy() ? HEART_ART.warn : BOMB_ART.warn)
      .setDepth(DEPTH)
      .setScale(BAKED_SCALE)
      .setVisible(false);
  }

  /** Follows a boss: the sign over its right shoulder while `on`. */
  follow(on: boolean, t: { x: number; y: number; size: number }, ms: number): void {
    this.update(on, t.x + t.size * SIDE_SHARE, t.y, t.size * LIFT_SHARE, ms);
  }

  /** Shows the sign above (x, y - lift) while `on`, hides it otherwise; `ms` is the fight's clock. */
  update(on: boolean, x: number, y: number, lift: number, ms: number): void {
    if (!on) {
      this._img.setVisible(false);
      return;
    }
    const k = BASE * (1 + 0.2 * Math.sin((ms / 1000) * PULSE_HZ * Math.PI * 2));
    this._img
      .setVisible(true)
      .setPosition(x, y - lift)
      .setScale(BAKED_SCALE * k);
  }

  destroy(): void {
    this._img.destroy();
  }
}
