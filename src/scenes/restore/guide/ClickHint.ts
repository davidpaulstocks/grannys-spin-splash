/** The mouse picture (lane 6, desktop only): a baked mouse whose left button is lit, until the first press. */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { addBaked, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { RESTORE_DEPTH } from '../restore.data';
import { MOUSE } from './guide.data';
import { approach } from './guideRules';

const BODY_KEY = 'restore_guide_mouse';
const LIT_KEY = 'restore_guide_mouse_lit';
const CORNER_PX = 28;

export class ClickHint {
  private readonly _body: Phaser.GameObjects.Image;
  private readonly _lit: Phaser.GameObjects.Image;
  private _fade = 0;
  private _on = false;

  constructor(scene: Phaser.Scene) {
    const hw = MOUSE.width / 2;
    const hh = MOUSE.height / 2;
    bakeGraphicsRect(scene, BODY_KEY, hw + MOUSE.outlinePx, hh + MOUSE.outlinePx, (g) => {
      g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(-hw, -hh, MOUSE.width, MOUSE.height, CORNER_PX);
      g.lineStyle(MOUSE.outlinePx, COLOUR.ink, 1).strokeRoundedRect(
        -hw,
        -hh,
        MOUSE.width,
        MOUSE.height,
        CORNER_PX,
      );
      const split = -hh + MOUSE.height * MOUSE.buttonHeightShare;
      g.lineBetween(-hw, split, hw, split);
      g.lineBetween(0, -hh, 0, split);
    });
    const bw = MOUSE.width * MOUSE.buttonShare;
    const bh = MOUSE.height * MOUSE.buttonHeightShare;
    bakeGraphics(scene, LIT_KEY, Math.max(bw, bh), (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, CORNER_PX / 2);
    });
    const depth = RESTORE_DEPTH.guide;
    this._body = addBaked(scene, BODY_KEY).setDepth(depth).setVisible(false);
    this._lit = addBaked(scene, LIT_KEY)
      .setDepth(depth + 1)
      .setVisible(false);
  }

  /** True while the picture is on show. */
  get visible(): boolean {
    return this._on;
  }

  /** Shows it (fading in), the button pulsing with `time`; `delta` ms since the last call. */
  show(time: number, delta: number): void {
    this._on = true;
    this._fade = approach(this._fade, 1, delta, MOUSE.fadeMs);
    const x = view.right - MOUSE.edgeXPx;
    const y = view.bottom - MOUSE.edgeYPx;
    const pulse = 0.5 + 0.5 * Math.sin((time / MOUSE.pulseMs) * Math.PI * 2);
    const hh = MOUSE.height / 2;
    this._body
      .setVisible(true)
      .setPosition(x, y)
      .setAlpha(MOUSE.alpha * this._fade);
    this._lit
      .setVisible(true)
      .setPosition(
        x - MOUSE.width / 2 + (MOUSE.width * MOUSE.buttonShare) / 2,
        y - hh + (MOUSE.height * MOUSE.buttonHeightShare) / 2,
      )
      .setAlpha((0.45 + 0.55 * pulse) * this._fade);
  }

  /** Takes it away at once. */
  hide(): void {
    this._on = false;
    this._fade = 0;
    this._body.setVisible(false);
    this._lit.setVisible(false);
  }

  destroy(): void {
    this._body.destroy();
    this._lit.destroy();
  }
}
