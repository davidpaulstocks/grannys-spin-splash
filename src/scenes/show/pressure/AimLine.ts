/**
 * The always-on aim line (report D1): a faint dotted line from the nozzle to the crosshair
 * that thickens and warms while the stream is landing on an instrument. A pool of baked dots,
 * no Graphics on screen.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

const KEY = 'aim-dot';
const DOTS = 14;
const DEPTH = 60;
const IDLE = { scale: 0.4, alpha: 0.16 } as const;
const LANDING = { scale: 0.55, alpha: 0.3 } as const;
/** The line stops this far short of the crosshair so the two do not blur. */
const STOP_SHORT = 26;

export class AimLine {
  private readonly _dots: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene) {
    bakeGraphics(scene, KEY, 8, (g) => {
      g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, 5);
      g.lineStyle(2, COLOUR.ink, 0.8).strokeCircle(0, 0, 5);
    });
    for (let i = 0; i < DOTS; i++) {
      this._dots.push(
        scene.add.image(0, 0, KEY).setScale(BAKED_SCALE).setDepth(DEPTH).setVisible(false),
      );
    }
  }

  /** Lays the dots from `from` to `to`; hidden with no `to`. `landing` thickens and warms them. */
  update(
    from: { readonly x: number; readonly y: number },
    to: { readonly x: number; readonly y: number } | null,
    landing: boolean,
    dip = 0,
  ): void {
    if (!to) {
      for (const d of this._dots) d.setVisible(false);
      return;
    }
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy);
    const reach = Math.max(0, len - STOP_SHORT);
    const look = landing ? LANDING : IDLE;
    this._dots.forEach((dot, i) => {
      const t = ((i + 1) / DOTS) * (reach / Math.max(1, len));
      dot
        .setVisible(reach > 30)
        .setPosition(from.x + dx * t, from.y + dy * t + len * dip * t * t)
        .setScale(BAKED_SCALE * look.scale)
        .setAlpha(look.alpha)
        .setTint(landing ? COLOUR.sunnyGold : COLOUR.cloud);
    });
  }

  destroy(): void {
    for (const d of this._dots) d.destroy();
  }
}
