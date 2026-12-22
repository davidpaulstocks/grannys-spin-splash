/** The carnival's two extras, each a toy inside the toy: soak-to-find (hidden critters) and the beach ball. Kept apart so the scene needs only a few lines to host them. */

import type Phaser from 'phaser';

import type { CarnivalFire } from './CarnivalFire';
import type { CarnivalFx } from './CarnivalFx';
import { Hidden } from './hidden/Hidden';
import type { Box } from './hidden/hiddenRules';
import { Ball } from './props/Ball';
import { PROPS_UNLOCK_MS } from './props/props.data';

export interface ExtrasHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly fire: CarnivalFire;
  readonly bounds: Box;
  readonly placeId: string;
  pay(gold: number, x: number, y: number): void;
  shout(text: string): void;
}

export class CarnivalExtras {
  readonly hidden: Hidden;
  readonly ball: Ball;
  private readonly _scene: Phaser.Scene;

  constructor(h: ExtrasHost) {
    this._scene = h.scene;
    this.hidden = new Hidden(h);
    this.ball = new Ball(h);
    h.fire.onLand = (x, y) => this.hidden.landed(x, y);
    h.fire.onStep = (x0, y0, x1, y1, angle, size) =>
      this.ball.bolt(x0, y0, x1, y1, angle, size, this._scene.time.now);
  }

  /** One frame: `dtS` world seconds, `runMs` ms of play. */
  update(dtS: number, runMs: number): void {
    this.hidden.update(dtS, runMs);
    if (runMs >= PROPS_UNLOCK_MS) this.ball.show();
    this.ball.update(dtS);
  }

  destroy(): void {
    this.hidden.destroy();
    this.ball.destroy();
  }
}
