/** The Gong: a baked brass disc on a stand high on the wall, always shootable. Pure looks; the controller decides what a strike does. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { Hittable } from '../CarnivalFire';
import { GONG } from './gong.data';

const FRAME_KEY = 'gong_frame';
const DISC_KEY = 'gong_disc';
const FRAME_HALF = 84;
const DISC_R = 46;
const DEPTH = 40;
/** Hittable ids are positive for targets; the Gong takes a number no target will reach. */
export const GONG_HIT_ID = -7001;

/** Bakes the stand and the disc (idempotent). */
export function bakeGongArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, FRAME_KEY, FRAME_HALF, (g) => {
    const wood = 0x8a5a2b;
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -FRAME_HALF + 4,
      -FRAME_HALF + 4,
      14,
      2 * FRAME_HALF - 8,
      5,
    );
    g.fillRoundedRect(FRAME_HALF - 18, -FRAME_HALF + 4, 14, 2 * FRAME_HALF - 8, 5);
    g.fillRoundedRect(-FRAME_HALF + 2, -FRAME_HALF + 2, 2 * FRAME_HALF - 4, 16, 6);
    g.fillStyle(wood, 1).fillRoundedRect(
      -FRAME_HALF + 7,
      -FRAME_HALF + 8,
      8,
      2 * FRAME_HALF - 14,
      3,
    );
    g.fillRoundedRect(FRAME_HALF - 15, -FRAME_HALF + 8, 8, 2 * FRAME_HALF - 14, 3);
    g.fillRoundedRect(-FRAME_HALF + 6, -FRAME_HALF + 5, 2 * FRAME_HALF - 12, 10, 4);
  });
  bakeGraphics(scene, DISC_KEY, DISC_R + 6, (g) => {
    const brass = COLOUR.sunnyGold;
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, DISC_R + 4);
    g.fillStyle(shade(brass, 0.8), 1).fillCircle(0, 0, DISC_R);
    g.fillStyle(brass, 1).fillCircle(-2, -2, DISC_R - 5);
    g.lineStyle(3, shade(brass, 0.7), 1).strokeCircle(0, 0, DISC_R - 12);
    g.lineStyle(3, shade(brass, 0.7), 1).strokeCircle(0, 0, DISC_R - 24);
    g.fillStyle(shade(brass, 1.3), 1).fillCircle(0, 0, 9);
    g.fillStyle(0xffffff, 0.7).fillCircle(-16, -17, 6);
  });
}

export class Gong {
  private readonly _frame: Phaser.GameObjects.Image;
  private readonly _disc: Phaser.GameObjects.Image;
  private _swingMs = 0;
  private _t = 0;
  readonly x: number;
  readonly y: number;
  private readonly _hit: Hittable;

  constructor(scene: Phaser.Scene, ref: unknown) {
    bakeGongArt(scene);
    this.x = view.right - GONG.marginX;
    this.y = view.top + GONG.marginY;
    this._frame = scene.add.image(this.x, this.y, FRAME_KEY).setDepth(DEPTH).setScale(BAKED_SCALE);
    this._disc = scene.add
      .image(this.x, this.y + 6, DISC_KEY)
      .setDepth(DEPTH + 1)
      .setScale(BAKED_SCALE);
    this._hit = { id: GONG_HIT_ID, kind: 'gong', x: this.x, y: this.y, r: GONG.radius, ref };
  }

  /** Shows or hides the whole Gong (it steps aside while a boss has the stage). */
  setShown(on: boolean): void {
    this._frame.setVisible(on);
    this._disc.setVisible(on);
  }

  /** The record a bolt tests against. */
  get hittable(): Hittable {
    return this._hit;
  }

  /** A strike: the disc swings and flashes. */
  strike(): void {
    this._swingMs = GONG.swingMs;
    this._disc.setTint(0xffffff);
  }

  /** Per frame; `cooling` is 0 to 1 (1 just after a strike), which keeps the disc shivering and dim. */
  update(dtMs: number, cooling: number): void {
    this._t += dtMs / 1000;
    this._swingMs = Math.max(0, this._swingMs - dtMs);
    const swing = (this._swingMs / GONG.swingMs) ** 2;
    const shiver = cooling * GONG.shiverTilt * Math.sin(this._t * Math.PI * 2 * GONG.shiverHz);
    this._disc.setRotation(swing * GONG.strikeTilt * Math.sin(this._t * 14) + shiver);
    this._disc.setAlpha(cooling > 0 ? 0.78 : 1);
    if (this._swingMs < GONG.swingMs * 0.8) this._disc.clearTint();
  }

  destroy(): void {
    this._frame.destroy();
    this._disc.destroy();
  }
}
