/** The goal bar's flying stars: a small pool; a splashed creature launches one that arcs to the bar's fill head. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { sparkPoint } from '../goal/goalRules';
import { GB_KEYS } from './goalbarArt';
import { GOALBAR as G } from './goalbar.data';

interface Piece {
  readonly img: Phaser.GameObjects.Image;
  from: { x: number; y: number };
  t: number;
  on: boolean;
  px: number;
}

export class GoalPieces {
  private readonly _list: Piece[] = [];

  constructor(scene: Phaser.Scene, tint: number) {
    const cap = LOW_POWER ? G.pieces.capLow : G.pieces.cap;
    for (let i = 0; i < cap; i++)
      this._list.push({
        img: scene.add
          .image(0, 0, GB_KEYS.star)
          .setDepth(G.depth + 1)
          .setTint(tint)
          .setVisible(false),
        from: { x: 0, y: 0 },
        t: 0,
        on: false,
        px: G.pieces.small,
      });
  }

  launch(x: number, y: number, px: number): void {
    const k = this._list.find((q) => !q.on);
    if (!k) return;
    k.on = true;
    k.t = 0;
    k.px = px;
    k.from = { x, y };
    k.img.setVisible(true).setPosition(x, y).setAlpha(1);
  }

  /** Moves every piece toward `head`; returns how many landed this frame. */
  fly(dtMs: number, head: { x: number; y: number }): number {
    let landed = 0;
    for (const k of this._list) {
      if (!k.on) continue;
      k.t += dtMs / G.pieces.flightMs;
      if (k.t >= 1) {
        k.on = false;
        k.img.setVisible(false);
        landed++;
        continue;
      }
      const at = sparkPoint(k.from, head, k.t, G.pieces.arcPx);
      k.img
        .setPosition(at.x, at.y)
        .setScale(((BAKED_SCALE * k.px) / 24) * (1 - 0.4 * k.t))
        .setRotation(k.t * 5);
    }
    return landed;
  }

  hide(): void {
    for (const k of this._list) {
      k.on = false;
      k.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const k of this._list) k.img.destroy();
  }
}
