/** The throw's ground arc: a pooled row of baked red dots marching from the boss to the landing ring. Pictures only. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { ARC, arcPoint, dotLook, type Pt } from './attackArcRules';

const KEY = 'bh_arc_dot';
const HALF = 12;

export class AttackArc {
  private readonly _dots: Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene) {
    bakeGraphics(scene, KEY, HALF, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, HALF - 1);
      g.fillStyle(COLOUR.danger, 1).fillCircle(0, 0, HALF - 5);
      g.fillStyle(0xfff4d6, 0.9).fillCircle(-3, -3, 3);
    });
    this._dots = Array.from({ length: ARC.dots }, () =>
      scene.add.image(0, 0, KEY).setDepth(ARC.depth).setVisible(false),
    );
  }

  /** One frame while the throw is coming: `from` the boss, `to` the ring; `k` 0..1 how near it is. */
  show(from: Pt, to: Pt, clockMs: number, k: number): void {
    this._dots.forEach((d, i) => {
      const l = dotLook(i, this._dots.length, clockMs / 1000, k);
      const p = arcPoint(from, to, l.u);
      d.setVisible(true)
        .setPosition(p.x, p.y)
        .setAlpha(l.alpha)
        .setScale((BAKED_SCALE * ARC.dotPx * l.scale) / (HALF * 2));
    });
  }

  hide(): void {
    for (const d of this._dots) d.setVisible(false);
  }

  destroy(): void {
    for (const d of this._dots) d.destroy();
  }
}
