/** The tutorial's baked pictures: one block arrow (pointing up), the little cross, the ring. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { ARROW_DIRS } from './tutorialRules';
import { TUT_ARROW, TUT_RING } from './tutorial.data';
import type { Pt } from './touchRules';

export const TUT_ARROW_KEY = 'thumb-tut-arrow';
export const TUT_CROSS_KEY = 'thumb-tut-cross';
export const TUT_RING_KEY = 'thumb-tut-ring';

/** The block arrow's outline, pointing along (dx, dy), centred at (cx, cy), `s` big. */
function arrowPoints(cx: number, cy: number, dx: number, dy: number, s: number): Pt[] {
  const local = [
    [0, -0.55],
    [0.6, 0.15],
    [0.22, 0.15],
    [0.22, 0.55],
    [-0.22, 0.55],
    [-0.22, 0.15],
    [-0.6, 0.15],
  ];
  // Up is (0,-1): local x runs along the arrow's right, local y backwards from the tip.
  return local.map(([x, y]) => ({
    x: cx + (x * -dy - y * dx) * s,
    y: cy + (x * dx - y * dy) * s,
  }));
}

function drawArrow(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
  s: number,
  stroke: number,
): void {
  const pts = arrowPoints(cx, cy, dx, dy, s);
  g.fillStyle(COLOUR.sunnyGold, 1).lineStyle(stroke, COLOUR.ink, 1);
  g.fillPoints(pts, true).strokePoints(pts, true);
}

/** Bakes the three textures (once per scene; a texture already there is kept). */
export function bakeTutorialArt(scene: Phaser.Scene): void {
  const s = TUT_ARROW.size;
  bakeGraphics(scene, TUT_ARROW_KEY, s, (g) => drawArrow(g, 0, 0, 0, -1, s, TUT_ARROW.stroke));
  bakeGraphics(scene, TUT_CROSS_KEY, s, (g) => {
    for (const d of ARROW_DIRS) drawArrow(g, d.x * s * 0.55, d.y * s * 0.55, d.x, d.y, s * 0.4, 4);
  });
  const r = TUT_RING.radius + TUT_RING.stroke + 6;
  bakeGraphics(scene, TUT_RING_KEY, r, (g) => {
    g.lineStyle(TUT_RING.stroke, COLOUR.sunnyGold, 1).strokeCircle(0, 0, TUT_RING.radius);
    g.lineStyle(3, COLOUR.ink, 0.9).strokeCircle(0, 0, TUT_RING.radius + TUT_RING.stroke / 2 + 1);
    g.lineStyle(3, COLOUR.ink, 0.9).strokeCircle(0, 0, TUT_RING.radius - TUT_RING.stroke / 2 - 1);
  });
}
