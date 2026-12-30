/** The water bomb's baked shapes (white and light grey, so a tint makes them the blaster's colour). */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { paintBombSplash } from '../standins/paintedWater';
import { SPLAT } from './waterBomb.data';

export const WATER_ART = {
  bomb: 'wb_bomb',
  crown: 'wb_crown',
  puddle: 'wb_puddle',
  splat: (i: number): string => `wb_splat${i}`,
} as const;

/** Radius of the plain baked bomb, px (the sling's pouch is laid out for it). */
export const BOMB_R = 22;
/** Radius of the splash crown, px. */
export const CROWN_R = 60;
const SPLAT_R = 66;
const OUTLINE = 3.5;

/** A tiny seeded sequence, so a splat's shape is the same every run. */
function seeded(seed: number): () => number {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function bakeSplat(scene: Phaser.Scene, i: number): void {
  bakeGraphics(scene, WATER_ART.splat(i), SPLAT_R + OUTLINE, (g) => {
    const rnd = seeded(i + 3);
    const lobes = Array.from({ length: 9 }, (_, k) => ({
      a: (k / 9) * Math.PI * 2 + rnd() * 0.5,
      len: 30 + rnd() * 26,
      r: 7 + rnd() * 6,
    }));
    const dots = Array.from({ length: 5 }, () => ({
      a: rnd() * Math.PI * 2,
      len: 50 + rnd() * 12,
      r: 2.5 + rnd() * 3,
    }));
    const paint = (grow: number, colour: number): void => {
      g.fillStyle(colour, 1).fillCircle(0, 0, 25 + grow);
      for (const l of lobes) {
        const x = Math.cos(l.a) * l.len;
        const y = Math.sin(l.a) * l.len;
        g.fillCircle(x, y, l.r + grow);
        g.fillCircle(x * 0.55, y * 0.55, l.r * 1.6 + grow);
      }
      for (const d of dots) g.fillCircle(Math.cos(d.a) * d.len, Math.sin(d.a) * d.len, d.r + grow);
    };
    paint(OUTLINE, COLOUR.ink);
    paint(0, 0xffffff);
    g.fillStyle(0xdbe9f5, 0.9).fillCircle(4, 5, 14);
    g.fillStyle(0xffffff, 1).fillCircle(-7, -8, 6);
  });
}

/** Bakes every water shape (idempotent). */
export function bakeWaterArt(scene: Phaser.Scene): void {
  const stains = { key: WATER_ART.splat, r: SPLAT_R, count: SPLAT.variants };
  paintBombSplash(scene, { key: WATER_ART.crown, r: CROWN_R }, stains, OUTLINE);
  bakeGraphics(scene, WATER_ART.bomb, BOMB_R + OUTLINE, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, BOMB_R + OUTLINE * 0.6);
    g.fillTriangle(-BOMB_R - 8, -7, -BOMB_R - 8, 7, -BOMB_R + 6, 0);
    g.fillStyle(0xdbe9f5, 1).fillCircle(0, 0, BOMB_R - 1);
    g.fillStyle(0xbcd4e8, 1).fillEllipse(3, 7, BOMB_R * 1.3, BOMB_R * 0.9);
    g.fillStyle(0xffffff, 1).fillEllipse(-7, -8, 12, 8);
    g.fillStyle(0xffffff, 1).fillCircle(5, -11, 2.5);
  });
  bakeGraphics(scene, WATER_ART.crown, CROWN_R + OUTLINE, (g) => {
    const spikes = 12;
    const paint = (grow: number, colour: number): void => {
      g.fillStyle(colour, 1);
      for (let k = 0; k < spikes; k++) {
        const a = (k / spikes) * Math.PI * 2;
        const long = k % 2 ? 0.72 : 1;
        const w = 0.2 + grow * 0.01;
        const r0 = 12;
        const r1 = CROWN_R * long + grow;
        g.fillTriangle(
          Math.cos(a - w) * r0,
          Math.sin(a - w) * r0,
          Math.cos(a + w) * r0,
          Math.sin(a + w) * r0,
          Math.cos(a) * r1,
          Math.sin(a) * r1,
        );
        g.fillCircle(Math.cos(a) * (r1 - 3), Math.sin(a) * (r1 - 3), 3.5 + grow * 0.5);
      }
      g.fillCircle(0, 0, 16 + grow);
    };
    paint(OUTLINE, COLOUR.ink);
    paint(0, 0xffffff);
  });
  bakeGraphicsRect(scene, WATER_ART.puddle, 56, 30, (g) => {
    g.lineStyle(OUTLINE + 2, COLOUR.ink, 1).strokeEllipse(0, 0, 100, 46);
    g.lineStyle(OUTLINE, 0xffffff, 1).strokeEllipse(0, 0, 100, 46);
    g.fillStyle(0xffffff, 0.55).fillEllipse(0, 0, 78, 32);
  });
  for (let i = 0; i < SPLAT.variants; i++) bakeSplat(scene, i);
}
