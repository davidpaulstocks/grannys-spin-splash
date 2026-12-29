/** The heart that was just lost, big at the middle of the screen: it swells, holds, cracks into two halves and falls away (timings in `bosshit.data.ts`, pose in `bossHitRules.popPose`). Two pooled pictures. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { HEART_ART } from '../jeopardy/heartArt';
import type { JeopardyHost } from '../jeopardy/jeopardyHost';
import { FEEL_ART } from '../jeopardy/feelArt';
import { BLOW } from './bosshit.data';
import { popPose, POP_TOTAL_MS } from './bossHitRules';

const HEART_TEX_PX = 68;
const HALF_TEX_PX = 68;

export class HeartPop {
  private readonly _whole: Phaser.GameObjects.Image;
  private readonly _l: Phaser.GameObjects.Image;
  private readonly _r: Phaser.GameObjects.Image;
  private _ms = Infinity;

  constructor(scene: Phaser.Scene, _h: JeopardyHost) {
    const mk = (key: string): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(BLOW.pop.depth).setVisible(false);
    this._whole = mk(HEART_ART.full);
    this._l = mk(FEEL_ART.halfL);
    this._r = mk(FEEL_ART.halfR);
  }

  start(): void {
    this._ms = 0;
  }

  update(dtMs: number): void {
    if (this._ms === Infinity) return;
    this._ms += dtMs;
    if (this._ms >= POP_TOTAL_MS) {
      this._ms = Infinity;
      for (const o of [this._whole, this._l, this._r]) o.setVisible(false);
      return;
    }
    const p = popPose(this._ms);
    const px = BLOW.pop.px * p.scale;
    const cx = view.centreX;
    const cy = view.centreY - 30 + p.dy;
    const whole = p.phase === 'swell' || p.phase === 'hold';
    this._whole
      .setVisible(whole)
      .setPosition(cx, cy)
      .setScale((BAKED_SCALE * px) / HEART_TEX_PX)
      .setAlpha(p.alpha);
    const half = (img: Phaser.GameObjects.Image, side: number): void => {
      img
        .setVisible(!whole)
        .setPosition(cx + side * p.spread * px * 0.5, cy)
        .setRotation(side * p.tilt)
        .setScale((BAKED_SCALE * px) / HALF_TEX_PX)
        .setAlpha(p.alpha);
    };
    half(this._l, -1);
    half(this._r, 1);
  }

  destroy(): void {
    for (const o of [this._whole, this._l, this._r]) o.destroy();
  }
}
