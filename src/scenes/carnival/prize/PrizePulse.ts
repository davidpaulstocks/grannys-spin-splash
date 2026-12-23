/**
 * The gold pulse a won launcher lands with (desktop playtest, 2026-12-23: the launcher "turned from
 * blue to pink after the first padlock and nobody reacted"). Where it reaches Granny's hands, gold
 * rays swell and settle three times over a second and a gold ring goes out on each beat, so the new
 * launcher is seen arriving, without a word. The rays are the freed singer's baked picture.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';
import { FREED_RAYS } from '../freed/freedArt';
import { pulseAt, PRIZE_PULSE } from './prizeRules';

export class PrizePulse {
  private readonly _rays: Phaser.GameObjects.Image;
  private _t = -1;
  private _beat = -1;
  private _at = { x: 0, y: 0 };

  constructor(
    scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    depth: number,
  ) {
    this._rays = scene.add
      .image(0, 0, FREED_RAYS)
      .setDepth(depth)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
  }

  /** Starts the pulse where the launcher reached her hands. */
  start(x: number, y: number): void {
    this._at = { x, y };
    this._t = 0;
    this._beat = -1;
  }

  /** Each frame, real ms. */
  update(deltaMs: number, follow?: { x: number; y: number }): void {
    if (this._t < 0) return;
    this._t += deltaMs;
    if (follow) this._at = follow;
    const p = pulseAt(this._t);
    if (!p) {
      this._t = -1;
      this._rays.setVisible(false);
      return;
    }
    if (p.beat !== this._beat) {
      this._beat = p.beat;
      this._fx.ring(this._at.x, this._at.y, PRIZE_PULSE.ringScale, COLOUR.sunnyGold);
    }
    this._rays
      .setVisible(true)
      .setPosition(this._at.x, this._at.y)
      .setAlpha(p.alpha)
      .setScale((BAKED_SCALE * PRIZE_PULSE.raysPx * p.scale) / 440)
      .setRotation((this._t / 1000) * PRIZE_PULSE.spin);
  }

  destroy(): void {
    this._rays.destroy();
  }
}
