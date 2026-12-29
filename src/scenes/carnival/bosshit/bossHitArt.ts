/** The boss's blow and hearts, drawn once into textures: a stuffed straw fist, its plaid sleeve, motion lines, the comic burst, feathers, straw, a crow, the red landing ring, the gold hearts and the straw-hat badge. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { heartPoints } from '../jeopardy/heartArt';
import { BOSSHEARTS } from './bosshit.data';

export const HIT_ART = {
  fist: 'bh_fist',
  sleeve: 'bh_sleeve',
  smear: 'bh_smear',
  pow: 'bh_pow',
  feather: 'bh_feather',
  straw: 'bh_straw',
  crow: 'bh_crow',
  ring: 'bh_ring',
  heartFull: 'bh_heart_full',
  heartHalf: 'bh_heart_half',
  heartEmpty: 'bh_heart_empty',
  badge: 'bh_badge',
} as const;

export const FIST_HALF = 80;
/** The baked picture's width, and how wide the glove drawn in it is, logical px. */
export const FIST_TEX_W = (FIST_HALF + 12) * 2;
export const FIST_GLOVE_W = 142;
export const SLEEVE_HALF_W = 40;
export const SLEEVE_HALF_H = 60;
export const SMEAR_HALF_W = 60;
export const SMEAR_HALF_H = 90;
export const POW_HALF = 130;
export const RING_HALF_W = 110;
export const RING_HALF_H = 44;
export const BOSS_HEART_HALF = 26;
export const BADGE_HALF = 24;
const STRAW = 0xf3d98c;
const PLAID = 0xb5543a;
const COAT = 0x8a5fb0;
const HEART_R = 21;

type G = Phaser.GameObjects.Graphics;

function fist(g: G): void {
  const ink = COLOUR.ink;
  // The cuff and a straw tuft where the sleeve meets the glove.
  g.fillStyle(ink, 1).fillRoundedRect(-44, 40, 88, 36, 10);
  g.fillStyle(PLAID, 1).fillRoundedRect(-39, 44, 78, 28, 8);
  g.lineStyle(3, shade(PLAID, 0.7), 1)
    .lineBetween(-39, 58, 39, 58)
    .lineBetween(-12, 44, -12, 72)
    .lineBetween(14, 44, 14, 72);
  // The palm and four fat fingers, ink first then straw.
  const blobs: [number, number, number][] = [
    [0, 8, 56],
    [-38, -28, 21],
    [-13, -44, 22],
    [13, -44, 22],
    [38, -28, 21],
    [-52, 14, 19],
  ];
  for (const [x, y, r] of blobs) g.fillStyle(ink, 1).fillCircle(x, y, r + 7);
  for (const [x, y, r] of blobs) g.fillStyle(STRAW, 1).fillCircle(x, y, r);
  g.fillStyle(shade(STRAW, 0.85), 1).fillEllipse(8, 22, 70, 30);
  g.fillStyle(STRAW, 1).fillEllipse(0, 4, 78, 54);
  g.fillStyle(0xfff0b8, 0.9).fillEllipse(-18, -10, 26, 14);
  // Dark creases between the fingers so it reads as a fist, not a ball.
  g.lineStyle(4, ink, 1)
    .lineBetween(-26, -38, -22, -12)
    .lineBetween(0, -46, 0, -14)
    .lineBetween(26, -38, 22, -12);
  // Stitches across the knuckles and a few straws poking out.
  g.lineStyle(3, shade(STRAW, 0.5), 1);
  for (const x of [-26, 0, 26])
    g.lineBetween(x - 5, -14, x + 5, -8).lineBetween(x - 5, -8, x + 5, -14);
  g.lineStyle(4, ink, 1).lineBetween(-30, 40, -40, 30).lineBetween(-4, 44, -4, 36);
  g.lineStyle(3, STRAW, 1)
    .lineBetween(-34, 74, -46, 90)
    .lineBetween(34, 74, 48, 90)
    .lineBetween(0, 76, 4, 92);
}

function sleeve(g: G): void {
  // A long coat sleeve, wide at the shoulder (top) and narrower at the wrist (bottom), purple like his coat with an orange patch and two stitched seams.
  const w = SLEEVE_HALF_W - 2;
  const wrist = w * 0.66;
  const h = SLEEVE_HALF_H - 2;
  const shape = (pad: number): { x: number; y: number }[] => [
    { x: -w - pad, y: -h - pad },
    { x: w + pad, y: -h - pad },
    { x: wrist + pad, y: h + pad },
    { x: -wrist - pad, y: h + pad },
  ];
  g.fillStyle(COLOUR.ink, 1).fillPoints(shape(4), true);
  g.fillStyle(COAT, 1).fillPoints(shape(0), true);
  g.fillStyle(shade(COAT, 1.25), 1).fillTriangle(
    -w * 0.55,
    -h + 6,
    -w * 0.15,
    -h + 6,
    -wrist * 0.4,
    h - 6,
  );
  g.lineStyle(3, shade(COAT, 0.6), 1)
    .lineBetween(-w * 0.2, -h + 8, -wrist * 0.1, h - 8)
    .lineBetween(w * 0.45, -h + 8, wrist * 0.45, h - 8);
  g.fillStyle(COLOUR.heatOrange, 1).fillRoundedRect(-14, -8, 28, 24, 5);
  g.lineStyle(3, COLOUR.ink, 1).strokeRoundedRect(-14, -8, 28, 24, 5);
  g.lineStyle(2, COLOUR.ink, 0.8).lineBetween(-8, 0, 8, 0).lineBetween(-8, 8, 8, 8);
}

function smear(g: G): void {
  g.fillStyle(0xffffff, 1);
  for (const [x, w, top] of [
    [-38, 7, -60],
    [-18, 8, -90],
    [0, 10, -70],
    [20, 8, -88],
    [40, 7, -56],
  ] as const) {
    g.fillTriangle(x - w, 90, x + w, 90, x, top);
  }
}

function burst(g: G): void {
  const pts = (r1: number, r2: number): { x: number; y: number }[] =>
    Array.from({ length: 24 }, (_, i) => {
      const r = i % 2 === 0 ? r1 : r2;
      const a = (i / 24) * Math.PI * 2;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r };
    });
  g.fillStyle(COLOUR.ink, 1).fillPoints(pts(POW_HALF, 78), true);
  g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(pts(POW_HALF - 9, 72), true);
  g.fillStyle(COLOUR.heatOrange, 1).fillPoints(pts(88, 52), true);
  g.fillStyle(0xfff6c8, 1).fillPoints(pts(50, 30), true);
}

function crow(g: G): void {
  g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 4, 36, 22);
  g.fillTriangle(-6, 0, -34, -24, -22, 8).fillTriangle(6, 0, 34, -24, 22, 8);
  g.fillCircle(16, -6, 9);
  g.fillStyle(COLOUR.sunnyGold, 1).fillTriangle(24, -8, 36, -4, 24, -2);
  g.fillStyle(0xffffff, 1).fillCircle(18, -8, 2);
}

function ring(g: G): void {
  g.lineStyle(14, COLOUR.ink, 1).strokeEllipse(0, 0, RING_HALF_W * 2 - 18, RING_HALF_H * 2 - 14);
  g.lineStyle(8, COLOUR.danger, 1).strokeEllipse(0, 0, RING_HALF_W * 2 - 18, RING_HALF_H * 2 - 14);
  g.fillStyle(COLOUR.danger, 0.22).fillEllipse(0, 0, RING_HALF_W * 2 - 30, RING_HALF_H * 2 - 24);
}

function heart(g: G, fillHalf: boolean | 'full' | 'empty'): void {
  const outline = 4;
  g.fillStyle(COLOUR.ink, 1).fillPoints(heartPoints(HEART_R + outline), true);
  const pts = heartPoints(HEART_R);
  g.fillStyle(0x4a3866, 1).fillPoints(pts, true);
  if (fillHalf === 'empty') return;
  const gold = fillHalf === 'full' ? pts : pts.slice(Math.floor(pts.length / 2));
  g.fillStyle(BOSSHEARTS.gold, 1).fillPoints(gold, true);
  g.fillStyle(0xffffff, 0.9).fillEllipse(
    -HEART_R * 0.42,
    -HEART_R * 0.34,
    HEART_R * 0.34,
    HEART_R * 0.22,
  );
}

function badge(g: G): void {
  const r = BADGE_HALF;
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, r);
  g.fillStyle(BOSSHEARTS.purple, 1).fillCircle(0, 0, r - 3);
  g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 3, 38, 11).fillTriangle(-9, 2, 9, 2, 0, -17);
  g.fillStyle(STRAW, 1).fillEllipse(0, 3, 34, 8).fillTriangle(-7, 2, 7, 2, 0, -14);
  g.fillStyle(PLAID, 1).fillRect(-7, -1, 14, 3);
}

/** Bakes what is missing; safe to call every time a scene starts. */
export function bakeHitArt(scene: Phaser.Scene): void {
  if (scene.textures.exists(HIT_ART.fist)) return;
  bakeGraphics(scene, HIT_ART.fist, FIST_HALF + 12, fist);
  bakeGraphicsRect(scene, HIT_ART.sleeve, SLEEVE_HALF_W + 2, SLEEVE_HALF_H + 2, sleeve);
  bakeGraphicsRect(scene, HIT_ART.smear, SMEAR_HALF_W, SMEAR_HALF_H, smear);
  bakeGraphics(scene, HIT_ART.pow, POW_HALF + 2, burst);
  bakeGraphicsRect(scene, HIT_ART.ring, RING_HALF_W, RING_HALF_H, ring);
  bakeGraphics(scene, HIT_ART.crow, 40, crow);
  bakeGraphicsRect(scene, HIT_ART.feather, 10, 24, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 0, 16, 44);
    g.fillStyle(0xf5f2e8, 1).fillEllipse(0, 0, 11, 38);
    g.lineStyle(2, COLOUR.ink, 1).lineBetween(0, -18, 0, 20);
  });
  bakeGraphicsRect(scene, HIT_ART.straw, 4, 22, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-4, -22, 8, 44, 3);
    g.fillStyle(STRAW, 1).fillRoundedRect(-2, -20, 4, 40, 2);
  });
  bakeGraphics(scene, HIT_ART.heartFull, BOSS_HEART_HALF, (g) => heart(g, 'full'));
  bakeGraphics(scene, HIT_ART.heartHalf, BOSS_HEART_HALF, (g) => heart(g, true));
  bakeGraphics(scene, HIT_ART.heartEmpty, BOSS_HEART_HALF, (g) => heart(g, 'empty'));
  bakeGraphics(scene, HIT_ART.badge, BADGE_HALF + 2, badge);
}
