/** The jeopardy's pictures, baked once: hearts (red with a white glint), the empty and cracked heart, the heart balloon, the bubble shield and the spill bubble. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';

export const HEART_ART = {
  full: 'jeop_heart',
  empty: 'jeop_heart_empty',
  cracked: 'jeop_heart_cracked',
  balloon: 'jeop_balloon',
  bubble: 'jeop_bubble',
  badge: 'jeop_badge',
  spill: 'jeop_spill',
  /** The orange "danger" sign of a bomb aimed at Granny. */
  warn: 'jeop_warn',
  /** A custard splat (the pie that hits the blaster). */
  custard: 'jeop_custard',
  /** An orange glow around the screen's edge, hollow in the middle. */
  edge: 'jeop_edge',
} as const;

/** Half the baked heart's size, px (the heart itself is about this wide). */
export const HEART_HALF = 34;
const BALLOON_HALF = 90;
const BUBBLE_HALF = 128;
const BADGE_HALF = 24;
const SPILL_HALF = 44;
const WARN_HALF = 34;
const WARN_R = 30;
const CUSTARD_HALF = 70;
const EDGE_W = 160;
const EDGE_H = 90;
const EDGE_STEPS = 9;
const EDGE_BAND = 7;
export const HEART_RED = 0xe0344f;
const POINTS = 44;

/** The classic heart curve as points, `r` px across from the middle. */
export function heartPoints(r: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < POINTS; i++) {
    const t = (i / POINTS) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    out.push({ x: (x / 17) * r, y: (y / 17) * r + r * 0.06 });
  }
  return out;
}

function fullHeart(g: Phaser.GameObjects.Graphics, r: number, outline: number): void {
  g.fillStyle(COLOUR.ink, 1).fillPoints(heartPoints(r + outline), true);
  g.fillStyle(HEART_RED, 1).fillPoints(heartPoints(r), true);
  g.fillStyle(shade(HEART_RED, 0.8), 1).fillEllipse(r * 0.35, r * 0.45, r * 0.6, r * 0.5);
  g.fillStyle(HEART_RED, 1).fillPoints(heartPoints(r * 0.92), true);
  g.fillStyle(0xffffff, 0.95).fillEllipse(-r * 0.42, -r * 0.34, r * 0.34, r * 0.22);
  g.fillCircle(-r * 0.12, -r * 0.5, r * 0.07);
}

function crack(g: Phaser.GameObjects.Graphics, r: number): void {
  g.lineStyle(5, COLOUR.ink, 1);
  g.beginPath();
  g.moveTo(r * 0.05, -r * 0.55);
  g.lineTo(-r * 0.2, -r * 0.15);
  g.lineTo(r * 0.12, r * 0.1);
  g.lineTo(-r * 0.1, r * 0.55);
  g.strokePath();
}

/** Bakes every picture (idempotent). */
export function bakeHeartArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, HEART_ART.full, HEART_HALF, (g) => fullHeart(g, 27, 4));
  bakeGraphics(scene, HEART_ART.cracked, HEART_HALF, (g) => {
    fullHeart(g, 27, 4);
    crack(g, 27);
  });
  bakeGraphics(scene, HEART_ART.empty, HEART_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 0.35).fillPoints(heartPoints(27), true);
    g.lineStyle(5, COLOUR.cloud, 0.9).strokePoints(heartPoints(27), true);
  });
  bakeGraphics(scene, HEART_ART.balloon, BALLOON_HALF, (g) => {
    g.lineStyle(5, COLOUR.ink, 1);
    g.beginPath();
    g.moveTo(0, 36);
    g.lineTo(-10, 54);
    g.lineTo(10, 70);
    g.lineTo(-8, 86);
    g.strokePath();
    g.lineStyle(2.5, COLOUR.cloud, 1);
    g.beginPath();
    g.moveTo(0, 36);
    g.lineTo(-10, 54);
    g.lineTo(10, 70);
    g.lineTo(-8, 86);
    g.strokePath();
    g.fillStyle(COLOUR.cloud, 1).fillPoints(heartPoints(52), true);
    fullHeart(g, 48, 4);
    g.fillStyle(COLOUR.ink, 1).fillTriangle(-6, 40, 6, 40, 0, 32);
  });
  bakeGraphics(scene, HEART_ART.bubble, BUBBLE_HALF, (g) => {
    g.fillStyle(COLOUR.waterBlue, 0.22).fillCircle(0, 0, 120);
    g.lineStyle(6, COLOUR.cloud, 0.8).strokeCircle(0, 0, 120);
    g.fillStyle(0xffffff, 0.55).fillEllipse(-48, -62, 46, 24);
    g.fillStyle(0xffffff, 0.35).fillCircle(60, -40, 7);
  });
  bakeGraphics(scene, HEART_ART.badge, BADGE_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 21);
    g.fillStyle(COLOUR.waterBlue, 0.9).fillCircle(0, 0, 17);
    g.fillStyle(0xffffff, 0.85).fillEllipse(-6, -7, 9, 5);
  });
  bakeGraphics(scene, HEART_ART.warn, WARN_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, WARN_R);
    g.fillStyle(COLOUR.heatOrange, 1).fillCircle(0, 0, WARN_R - 4);
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-4, -17, 8, 20, 3).fillCircle(0, 11, 4.5);
  });
  bakeGraphics(scene, HEART_ART.custard, CUSTARD_HALF, (g) => {
    const blobs = [
      [0, 0, 44],
      [-34, -14, 24],
      [30, -22, 22],
      [34, 22, 20],
      [-26, 28, 18],
      [4, -46, 14],
      [-52, 6, 10],
    ] as const;
    for (const [x, y, r] of blobs) g.fillStyle(COLOUR.ink, 1).fillCircle(x, y, r + 4);
    for (const [x, y, r] of blobs) g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(x, y, r);
    g.fillStyle(0xffffff, 0.55).fillEllipse(-12, -16, 26, 14);
  });
  bakeGraphicsRect(scene, HEART_ART.edge, EDGE_W, EDGE_H, (g) => {
    for (let i = 0; i < EDGE_STEPS; i++) {
      const inset = i * EDGE_BAND;
      g.lineStyle(EDGE_BAND, COLOUR.heatOrange, 0.55 * (1 - i / EDGE_STEPS) ** 2);
      g.strokeRect(
        -EDGE_W + inset + EDGE_BAND / 2,
        -EDGE_H + inset + EDGE_BAND / 2,
        EDGE_W * 2 - inset * 2 - EDGE_BAND,
        EDGE_H * 2 - inset * 2 - EDGE_BAND,
      );
    }
  });
  bakeGraphics(scene, HEART_ART.spill, SPILL_HALF, (g) => {
    g.fillStyle(COLOUR.waterBlue, 0.3).fillCircle(0, 0, 38);
    g.lineStyle(4, COLOUR.cloud, 0.9).strokeCircle(0, 0, 38);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 2, 19);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 2, 16);
    g.lineStyle(3, shade(COLOUR.sunnyGold, 0.7), 1).strokeCircle(0, 2, 10);
    g.fillStyle(0xffffff, 0.7).fillEllipse(-22, -22, 12, 6);
  });
}
