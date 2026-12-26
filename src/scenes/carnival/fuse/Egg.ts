/** The egg in its nest: it wobbles when shot and never hatches in a session (it is the return hook, and a question that stays open). */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { EGG, PROP_DEPTH } from './sheet.data';
import { PROP_ART } from './propArt';
import type { StageProp } from './StageProp';

const PIC_BOX_PX = 128;

export class Egg implements StageProp {
  readonly radius = EGG.hitRadius;
  private readonly _img: Phaser.GameObjects.Image;
  private _wobbleMs = 0;

  constructor(
    scene: Phaser.Scene,
    readonly x: number,
    readonly y: number,
  ) {
    this._img = scene.add
      .image(x, y, PROP_ART.egg)
      .setDepth(PROP_DEPTH)
      .setScale(BAKED_SCALE * (EGG.sizePx / PIC_BOX_PX));
  }

  hitAt(): void {
    // Its funnel name (`loop/egg/start`) was retired for `charge/hold/start` (chargeFunnel.ts).
    this._wobbleMs = EGG.wobbleMs;
  }

  update(dtMs: number): void {
    this._wobbleMs = Math.max(0, this._wobbleMs - dtMs);
    const k = this._wobbleMs / EGG.wobbleMs;
    this._img.setAngle(Math.sin(this._wobbleMs * 0.03) * EGG.wobbleDeg * k);
  }

  destroy(): void {
    this._img.destroy();
  }
}
