/** A stream of droplets strung along a curve (Granny's arcs in the cold open): a head that moves and a tail behind it. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { ART } from '../carnivalArt';
import { ARC_SHOT } from './coldOpen.data';
import { curvePoint } from './coldOpenRules';

interface P {
  x: number;
  y: number;
}
const HIDE_PAST = 1.6;

export class WaterArc {
  private readonly _imgs: Phaser.GameObjects.Image[];
  private _a: P = { x: 0, y: 0 };
  private _c: P = { x: 0, y: 0 };
  private _b: P = { x: 0, y: 0 };

  constructor(scene: Phaser.Scene, depth: number) {
    this._imgs = Array.from({ length: ARC_SHOT.droplets }, (_, i) =>
      scene.add
        .image(0, 0, ART.droplet)
        .setDepth(depth)
        .setVisible(false)
        .setScale(BAKED_SCALE * ARC_SHOT.dropletScale * (1 - (i / ARC_SHOT.droplets) * 0.45)),
    );
  }

  /** The curve from `a` to `b`, bowed up by `lift` and sideways by `bow` of its span. */
  setCurve(a: P, b: P, lift: number, bow = 0): void {
    this._a = a;
    this._b = b;
    const span = Math.hypot(b.x - a.x, b.y - a.y);
    this._c = { x: (a.x + b.x) / 2 + span * bow, y: (a.y + b.y) / 2 - span * lift };
  }

  /** The point at `u` on the curve (for effects at the end). */
  at(u: number): P {
    return curvePoint(this._a, this._c, this._b, u);
  }

  /** Puts the head at `head` and the tail behind it; a droplet not yet on the curve or well past it is hidden. */
  show(head: number): void {
    this._imgs.forEach((img, i) => {
      const u = head - i * ARC_SHOT.spacing;
      const on = u >= 0 && u <= HIDE_PAST;
      img.setVisible(on);
      if (on) {
        const q = curvePoint(this._a, this._c, this._b, u);
        img.setPosition(q.x, q.y);
      }
    });
  }

  hide(): void {
    for (const i of this._imgs) i.setVisible(false);
  }

  destroy(): void {
    for (const i of this._imgs) i.destroy();
  }
}
