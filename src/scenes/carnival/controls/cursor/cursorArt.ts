/** The desktop aim cursor's two baked pictures: free (cream core, navy outline, gold outer ring, four ticks, a soft shadow) and on the weak point (gold core, diagonal ticks). */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';

export const CURSOR_ART = { free: 'carn_aimcur_free', weak: 'carn_aimcur_weak' } as const;

/** The reload ring's pictures, one per step (`reloadArtKey(i)`), and a gold one for a click kept until the pouch is full. */
const RELOAD_KEY = 'carn_aimcur_reload_';
export function reloadArtKey(step: number, waiting: boolean): string {
  return `${RELOAD_KEY}${waiting ? 'w' : ''}${step}`;
}
const RING_HALF = 38;
const RING_R = 31;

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

/** A reload arc from the top, clockwise, `share` of the way round: navy under, water blue (gold when a click waits) on top. */
function drawArc(g: Phaser.GameObjects.Graphics, share: number, waiting: boolean): void {
  const a0 = -Math.PI / 2;
  const a1 = a0 + Math.max(0.08, share) * Math.PI * 2;
  g.lineStyle(7, COLOUR.ink, 0.85);
  g.beginPath();
  g.arc(0, 0, RING_R, a0, a1, false);
  g.strokePath();
  g.lineStyle(3.5, waiting ? COLOUR.sunnyGold : COLOUR.waterBlue, 1);
  g.beginPath();
  g.arc(0, 0, RING_R, a0, a1, false);
  g.strokePath();
}

/** Bakes the pictures once (a no-op when they exist). */
export function bakeCursorArt(scene: Phaser.Scene, steps: number): void {
  bakeGraphics(scene, CURSOR_ART.free, HALF, (g) => draw(g, false));
  bakeGraphics(scene, CURSOR_ART.weak, HALF, (g) => draw(g, true));
  for (let i = 0; i < steps; i++) {
    for (const waiting of [false, true]) {
      bakeGraphics(scene, reloadArtKey(i, waiting), RING_HALF, (g) =>
        drawArc(g, (i + 1) / steps, waiting),
      );
    }
  }
}
