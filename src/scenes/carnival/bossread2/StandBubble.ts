/** The bubble a villain makes his stand in, in place of a scatter of shields: one clear thing round him that says nothing hurts him yet, wobbles and thins with each throw, and bursts. */

import type Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalTarget } from '../CarnivalTarget';
import { BUBBLE as B } from './bossClear.data';
import { BUBBLE_R, CLEAR_ART, prepareClearArt } from './clearArt';
import { bubbleAt, bubblePop } from './clearRules';

export class StandBubble {
  private readonly _img: Phaser.GameObjects.Image;
  private _ms = 0;
  private _hitS = Infinity;
  private _popMs = -1;
  private _left: number;

  constructor(
    private readonly _t: CarnivalTarget,
    private readonly _fx: CarnivalFx,
    private readonly _total: number,
  ) {
    prepareClearArt(_t.scene);
    this._left = _total;
    this._img = _t.scene.add.image(-9999, 0, CLEAR_ART.bubble).setDepth(B.depth).setAlpha(0);
  }

  /** A throw landed on it: it wobbles, water flies off the side the throws come from, and it is a little thinner. */
  hit(): void {
    this._left = Math.max(0, this._left - 1);
    this._hitS = 0;
    const t = this._t;
    const at = t.y + t.size * B.ry * 0.8;
    this._fx.splash(t.x + (Math.random() - 0.5) * t.size * 0.4, at, 8, 1.1, COLOUR.waterBlue);
  }

  /** It bursts: he can be hurt again. */
  pop(): void {
    if (this._popMs >= 0) return;
    this._popMs = 0;
    const n = lightFx() ? B.popDropsLight : B.popDrops;
    const t = this._t;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const [x, y] = [t.x + Math.cos(a) * t.size * B.rx, t.y + Math.sin(a) * t.size * B.ry];
      this._fx.splash(x, y, 2, 0.9, COLOUR.waterBlue);
    }
  }

  /** One frame of `dt` seconds; false once it is gone. */
  update(dt: number): boolean {
    this._ms += dt * 1000;
    this._hitS += dt;
    if (this._popMs >= 0) this._popMs += dt * 1000;
    const gone = this._popMs >= 0 ? bubblePop(this._popMs) : null;
    const b = gone ?? bubbleAt(this._ms, this._hitS, this._left, this._total);
    const t = this._t;
    const k = (BAKED_SCALE * t.size) / BUBBLE_R;
    this._img
      .setPosition(t.x, t.y)
      .setScale(k * B.rx * b.sx, k * B.ry * b.sy)
      .setAlpha(b.alpha);
    return !gone?.done;
  }

  destroy(): void {
    this._img.destroy();
  }
}
