/** The dotted shot-line preview: a pool of baked dots marching along a polyline and a ring where it ends. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { CTL } from './controls.data';
import { dotsAlong } from './previewRules';
import type { Pt } from './slingRules';

const DOT = 'ctl-dot';
export const RING_KEY = 'ctl-end';
const RING = RING_KEY;
const MARCH_PX_S = 60;
/** Radius of the baked end ring, px: a splash or puddle ring grows from it. */
const END_RING_PX = 26;

export function bakeControlArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, DOT, 8, (g) => {
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 5.5);
    g.lineStyle(2.5, COLOUR.ink, 1).strokeCircle(0, 0, 5.5);
  });
  bakeGraphics(scene, RING, 34, (g) => {
    g.lineStyle(7, COLOUR.ink, 1).strokeCircle(0, 0, 26);
    g.lineStyle(4, 0xffffff, 1).strokeCircle(0, 0, 26);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 5);
  });
}

export class PreviewLine {
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _end: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    bakeControlArt(scene);
    for (let i = 0; i < CTL.dotMax; i++)
      this._dots.push(
        scene.add.image(0, 0, DOT).setScale(BAKED_SCALE).setDepth(CTL.dotDepth).setVisible(false),
      );
    this._end = scene.add
      .image(0, 0, RING)
      .setScale(BAKED_SCALE)
      .setDepth(CTL.dotDepth)
      .setVisible(false);
  }

  /** Draws the line along `points`; `hot` tints it gold (it reaches something), `strength` 0..1 fades it. */
  show(
    points: readonly Pt[],
    end: Pt,
    hot: boolean,
    timeMs: number,
    strength = 1,
    endRadius = 0,
  ): void {
    const pts = dotsAlong(points, CTL.dotGapPx, (timeMs / 1000) * MARCH_PX_S, CTL.dotMax);
    const tint = hot ? COLOUR.sunnyGold : 0xffffff;
    this._dots.forEach((d, i) => {
      const p = pts[i];
      if (!p) return void d.setVisible(false);
      d.setVisible(true)
        .setPosition(p.x, p.y)
        .setTint(tint)
        .setAlpha((0.35 + 0.65 * (1 - i / CTL.dotMax)) * strength);
    });
    this._end
      .setVisible(true)
      .setPosition(end.x, end.y)
      .setScale(BAKED_SCALE * Math.max(1, endRadius / END_RING_PX))
      .setTint(tint)
      .setAlpha(0.5 + 0.5 * strength);
  }

  hide(): void {
    for (const d of this._dots) d.setVisible(false);
    this._end.setVisible(false);
  }

  destroy(): void {
    for (const d of this._dots) d.destroy();
    this._end.destroy();
  }
}
