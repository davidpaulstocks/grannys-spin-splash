/**
 * The one big padlock's gold (the owner, 2026-12-23): a gold copy of the padlock's own picture, cropped
 * from the bottom to how far the fight has come, sits exactly over it; two notch lines at a third and
 * two thirds light gold as each milestone passes; a spark landing or a milestone swells it a little.
 * Nothing is drawn outside the padlock. Baked pictures only, no per-frame Graphics.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { SLOTS } from './goal.data';
import { riseTo } from './goalRules';

const NOTCH_KEY = 'goal-notch';
const NOTCH_W = 40;
const NOTCH_H = 7;

/** The padlock's picture when `at` is one (the arc hands it over for its drawn lock), else null. */
export function asImage(at: { x: number; y: number }): Phaser.GameObjects.Image | null {
  return 'setCrop' in at ? (at as Phaser.GameObjects.Image) : null;
}

export class LockFill {
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _notches: Phaser.GameObjects.Image[] = [];
  private _shown = 0;
  private _pulse = 0;
  private _key = '';

  constructor(_scene: Phaser.Scene) {
    bakeGraphics(_scene, NOTCH_KEY, NOTCH_W / 2 + 2, (g) => {
      g.fillStyle(0x000000, 1).fillRoundedRect(-NOTCH_W / 2, -NOTCH_H / 2, NOTCH_W, NOTCH_H, 3);
      g.fillStyle(0xffffff, 1).fillRoundedRect(
        -NOTCH_W / 2 + 1.5,
        -NOTCH_H / 2 + 1.5,
        NOTCH_W - 3,
        NOTCH_H - 3,
        2,
      );
    });
    this._fill = _scene.add.image(0, 0, '__DEFAULT').setVisible(false);
    for (let i = 0; i < 2; i++) {
      this._notches.push(_scene.add.image(0, 0, NOTCH_KEY).setVisible(false));
    }
  }

  /** A spark has landed: swell. */
  bump(strength = 1): void {
    this._pulse = Math.max(this._pulse, strength);
  }

  /** One frame. `lock` is the drawn padlock (null: hide), `target` 0..1 the whole fight's fill, `done` the milestones passed. */
  update(dtMs: number, lock: Phaser.GameObjects.Image | null, target: number, done: number): void {
    if (!lock || !lock.visible) return this.hide();
    this._shown = riseTo(this._shown, target, SLOTS.riseRate, dtMs);
    this._pulse = Math.max(0, this._pulse - dtMs / SLOTS.pulseMs);
    const f = this._fill;
    if (this._key !== lock.texture.key) {
      this._key = lock.texture.key;
      f.setTexture(this._key).setTintFill(COLOUR.sunnyGold);
    }
    const w = lock.frame.realWidth;
    const h = lock.frame.realHeight;
    const swell = 1 + SLOTS.pulse * this._pulse;
    f.setVisible(this._shown > 0.001)
      .setPosition(lock.x, lock.y)
      .setScale(lock.scaleX * swell, lock.scaleY * swell)
      .setAngle(lock.angle)
      .setAlpha(SLOTS.fillAlpha * lock.alpha)
      .setDepth(lock.depth + 0.1)
      .setCrop(0, h * (1 - this._shown), w, h * this._shown + 1);
    const dh = lock.displayHeight;
    this._notches.forEach((n, i) => {
      const reached = i < done;
      n.setVisible(true)
        .setPosition(lock.x, lock.y + (0.5 - (i + 1) / 3) * dh)
        .setScale(BAKED_SCALE * (lock.displayWidth / NOTCH_W) * 0.8 * swell, BAKED_SCALE)
        .setTint(reached ? COLOUR.sunnyGold : COLOUR.cloud)
        .setAlpha(reached ? 1 : 0.9)
        .setDepth(lock.depth + 0.2);
    });
  }

  hide(): void {
    this._fill.setVisible(false);
    for (const n of this._notches) n.setVisible(false);
  }

  destroy(): void {
    this._fill.destroy();
    for (const n of this._notches) n.destroy();
  }
}
