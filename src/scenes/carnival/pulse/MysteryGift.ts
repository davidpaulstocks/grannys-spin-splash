/**
 * The mystery present: a wrapped box with a bow drifting slowly across the play area under a soft glow,
 * rocking as it bobs. A prop the water can reach: popped, it calls back with where; missed, it simply
 * floats off (nothing is lost). Moved by the scene's update, so a pause stops it where it is.
 */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { Hittable } from '../controls/fire.types';
import { GIFT_LOOK as L } from './pulse.data';
import { PULSE_ART } from './pulseArt';

export const PULSE_GIFT_ID = -8778;
type Img = Phaser.GameObjects.Image;

export class MysteryGift {
  readonly hit: Hittable;
  private readonly _glow: Img;
  private readonly _box: Img;
  private _ms = 0;
  private _speed = 1;
  private _gone = false;
  private readonly _x0: number;
  private readonly _x1: number;
  private readonly _y: number;
  private readonly _phase: number;

  constructor(
    scene: Phaser.Scene,
    left: number,
    right: number,
    top: number,
    bottom: number,
    r1: number,
    r2: number,
    private readonly _onHit: (x: number, y: number) => void,
  ) {
    const dir = r1 < 0.5 ? 1 : -1;
    const size = L.sizePx[view.portrait ? 'portrait' : 'landscape'];
    const m = size;
    this._x0 = dir > 0 ? left - m : right + m;
    this._x1 = dir > 0 ? right + m : left - m;
    this._y = top + (bottom - top) * (L.topShare + (L.bottomShare - L.topShare) * r2);
    this._phase = r2 * Math.PI * 2;
    this._glow = scene.add
      .image(0, 0, PULSE_ART.glow)
      .setDepth(L.depth - 0.1)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale((size * 2.1) / 128);
    this._box = scene.add
      .image(0, 0, PULSE_ART.gift)
      .setDepth(L.depth)
      .setScale(size / 210);
    this.hit = {
      id: PULSE_GIFT_ID,
      kind: 'prop',
      x: this._x0,
      y: this._y,
      r: size * L.hitShare,
      ref: { hitAt: (x: number, y: number) => this._struck(x, y) },
    };
    this._place();
  }

  get gone(): boolean {
    return this._gone;
  }

  /** Share of the crossing done. */
  get t(): number {
    return Math.min(1, this._ms / L.crossMs);
  }

  /** On screen and still to be hit. */
  get inPlay(): boolean {
    return !this._gone && this.t > 0.03 && this.t < 0.97;
  }

  get at(): { x: number; y: number } {
    return { x: this.hit.x, y: this.hit.y };
  }

  /** Where it will be `ms` from now. */
  ahead(ms: number): { x: number; y: number } {
    return this._pos(this._ms + ms * this._speed);
  }

  /** Off it goes, fast (a golden creature came, or the stage was taken). */
  hurry(): void {
    this._speed = L.hurry;
  }

  /** One frame; true the frame it leaves the far side. */
  update(dt: number): boolean {
    if (this._gone) return false;
    this._ms += dt * this._speed;
    this._place();
    if (this.t < 1) return false;
    this._gone = true;
    this._hide();
    return true;
  }

  private _pos(ms: number): { x: number; y: number } {
    const t = Math.min(1, ms / L.crossMs);
    const bob = Math.sin(t * Math.PI * 2 * L.bobWaves + this._phase) * L.bobPx;
    return { x: this._x0 + (this._x1 - this._x0) * t, y: this._y + bob };
  }

  private _place(): void {
    const p = this._pos(this._ms);
    this.hit.x = p.x;
    this.hit.y = p.y;
    const rock = Math.sin(this._ms / 260 + this._phase) * 0.16;
    this._box.setPosition(p.x, p.y).setRotation(rock);
    const pulse = 0.85 + 0.15 * Math.sin(this._ms / 180);
    this._glow.setPosition(p.x, p.y).setAlpha(0.75 * pulse);
  }

  private _struck(x: number, y: number): void {
    if (!this.inPlay) return;
    this._gone = true;
    this._hide();
    this._onHit(x, y);
  }

  private _hide(): void {
    this._glow.setVisible(false);
    this._box.setVisible(false);
  }

  destroy(): void {
    this._glow.destroy();
    this._box.destroy();
  }
}
