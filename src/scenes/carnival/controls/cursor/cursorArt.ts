/** The desktop aim cursor's two baked pictures: free (cream core, navy outline, gold outer ring, four ticks, a soft shadow) and on the weak point (gold core, diagonal ticks). */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';

export const CURSOR_ART = { free: 'carn_aimcur_free', weak: 'carn_aimcur_weak' } as const;

const HALF = 32;
const CORE_R = 13;
const OUTER_R = 21;
const TICK_IN = 16;
const TICK_OUT = 27;

function draw(g: Phaser.GameObjects.Graphics, weak: boolean): void {
  const core = weak ? COLOUR.sunnyGold : COLOUR.cloud;
  const outer = weak ? COLOUR.heatOrange : COLOUR.sunnyGold;
  const turn = weak ? Math.PI / 4 : 0;
  const ticks = (width: number, colour: number, dx = 0, dy = 0): void => {
    g.lineStyle(width, colour, 1);
    for (let i = 0; i < 4; i++) {
      const a = turn + (i * Math.PI) / 2;
      g.lineBetween(
        dx + Math.cos(a) * TICK_IN,
        dy + Math.sin(a) * TICK_IN,
        dx + Math.cos(a) * TICK_OUT,
        dy + Math.sin(a) * TICK_OUT,
      );
    }
  };
  // A soft dark shadow lower-right, so it reads on pale and busy backgrounds alike.
  g.lineStyle(10, COLOUR.ink, 0.28);
  g.strokeCircle(1.5, 2, CORE_R);
  g.strokeCircle(1.5, 2, OUTER_R);
  ticks(8, COLOUR.ink, 1.5, 2);
  // Navy outlines, then the colours on top.
  g.lineStyle(7, COLOUR.ink, 1);
  g.strokeCircle(0, 0, CORE_R);
  g.lineStyle(5.5, COLOUR.ink, 1);
  g.strokeCircle(0, 0, OUTER_R);
  ticks(6.5, COLOUR.ink);
  g.lineStyle(3.5, core, 1);
  g.strokeCircle(0, 0, CORE_R);
  g.lineStyle(2.5, outer, 1);
  g.strokeCircle(0, 0, OUTER_R);
  ticks(3, outer);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(0, 0, 3.4);
  g.fillStyle(weak ? COLOUR.heatOrange : COLOUR.cloud, 1);
  g.fillCircle(0, 0, 1.8);
}

/** Bakes both pictures once (a no-op when they exist). */
export function bakeCursorArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, CURSOR_ART.free, HALF, (g) => draw(g, false));
  bakeGraphics(scene, CURSOR_ART.weak, HALF, (g) => draw(g, true));
}
