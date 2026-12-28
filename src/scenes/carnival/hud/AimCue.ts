/** The aim cue's arrow: one baked gold arrow that bounces over a creature and follows it. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { DANGER_ARROW_HALF, drawDangerArrow } from '../dangerArrow';
import { AIM_CUE } from './hudLean.data';

const KEY = 'hud_aim_cue';

export class AimCue {
  private readonly _img: Phaser.GameObjects.Image;
  private _alpha = 0;
  private _ms = 0;

  constructor(scene: Phaser.Scene) {
    bakeGraphics(scene, KEY, DANGER_ARROW_HALF, (g) => drawDangerArrow(g, COLOUR.sunnyGold));
    this._img = scene.add.image(0, 0, KEY).setDepth(AIM_CUE.depth).setVisible(false);
  }

  get showing(): boolean {
    return this._img.visible;
  }

  /** One frame: over `at` (its centre and size), or fading out when null. */
  update(dtMs: number, at: { x: number; y: number; size: number } | null): void {
    const step = dtMs / AIM_CUE.fadeMs;
    this._alpha = Math.max(0, Math.min(1, this._alpha + (at ? step : -step)));
    this._img.setVisible(this._alpha > 0).setAlpha(this._alpha);
    if (!at) return;
    this._ms += dtMs;
    const k = AIM_CUE.scale[view.portrait ? 'portrait' : 'landscape'];
    const hop = Math.abs(Math.sin((this._ms / AIM_CUE.bounceMs) * Math.PI)) * AIM_CUE.bouncePx;
    const y = at.y - at.size / 2 - AIM_CUE.gapPx - DANGER_ARROW_HALF * k - hop;
    this._img.setPosition(at.x, y).setScale(BAKED_SCALE * k);
  }

  destroy(): void {
    this._img.destroy();
  }
}
