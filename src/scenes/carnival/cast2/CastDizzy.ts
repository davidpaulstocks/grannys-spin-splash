/** The dizzy spiral over a struck gang member that takes several hits (baked once, pooled; none on a handheld, which must not get heavier). */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { CarnivalTarget } from '../CarnivalTarget';
import { SOGGY, SPIRAL_MAX } from './cast2.data';
import { isSoggy } from './browRules';
import { markIdOf } from './markAlias';

function drawSpiral(g: Phaser.GameObjects.Graphics): void {
  const pts: { x: number; y: number }[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 * SOGGY.turns;
    const r = (i / steps) * SOGGY.bakeR * 0.9;
    pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
  }
  g.lineStyle(13, SOGGY.rim, 1).strokePoints(pts, false);
  g.lineStyle(7, SOGGY.colour, 1).strokePoints(pts, false);
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 3.5);
}

export class CastDizzy {
  private readonly _pool: Phaser.GameObjects.Image[] = [];
  private _t = 0;

  constructor(scene: Phaser.Scene) {
    if (LOW_POWER) return;
    bakeGraphics(scene, SOGGY.spiralKey, SOGGY.bakeR, drawSpiral);
    for (let i = 0; i < SPIRAL_MAX; i++)
      this._pool.push(scene.add.image(0, 0, SOGGY.spiralKey).setVisible(false));
  }

  update(list: readonly CarnivalTarget[], dtMs: number): void {
    this._t += dtMs / 1000;
    let n = 0;
    for (const t of list) {
      if (!t.solid || !markIdOf(t.def.id) || !isSoggy(t)) continue;
      const g = this._pool[n];
      if (!g) break;
      n++;
      const im = t.image;
      const size = Math.max(im.displayWidth, im.displayHeight);
      g.setVisible(true)
        .setPosition(t.x, t.y - size * SOGGY.rise)
        .setScale((BAKED_SCALE * size * SOGGY.size) / (SOGGY.bakeR * 2))
        .setRotation(this._t * SOGGY.spin)
        .setDepth(im.depth + 2)
        .setAlpha(SOGGY.alpha * Math.min(1, im.alpha));
    }
    for (let i = n; i < this._pool.length; i++) {
      const g = this._pool[i];
      if (g?.visible) g.setVisible(false);
    }
  }

  destroy(): void {
    for (const g of this._pool) g.destroy();
  }
}
