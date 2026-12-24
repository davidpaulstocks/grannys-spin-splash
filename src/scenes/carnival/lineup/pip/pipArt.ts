/**
 * The Line-Up badge's pictures, each baked once (`utils/bake.ts`): the base (a soft shadow, two
 * collectible cards fanned behind, a navy outline, a gold rim and a cream face), the gloss laid over
 * the launcher, the stand-in face while the launcher's picture loads (three fanned cards with a gold
 * star), the hold ring's dark track and one gold segment (the ring is that segment shown turned, so it
 * fills with no drawing per frame), a gold sparkle and a soft gold halo. No words.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../../utils/bake';
import { COLOUR, shade } from '../../../../utils/colour';
import { BASE_HALF, FACE, RING } from './pip.data';

export const PIP_KEY = {
  base: 'pip2-base',
  gloss: 'pip2-gloss',
  stack: 'pip2-stack',
  track: 'pip2-track',
  segment: 'pip2-seg',
  sparkle: 'pip2-sparkle',
  halo: 'pip2-halo',
} as const;

const R = FACE / 2;
const RING_R = R + RING.outPx;
const GOLD_DARK = shade(COLOUR.sunnyGold, 0.78);
const GOLD_LIGHT = shade(COLOUR.sunnyGold, 1.12);

/** A card `w` x `h` at (`x`, `y`) turned by `rot`: an ink outline, a coloured face and a cream inner line. */
function card(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  rot: number,
  face: number,
): void {
  const r = Math.min(w, h) * 0.18;
  g.save();
  g.translateCanvas(x, y);
  g.rotateCanvas(rot);
  g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-w / 2 - 3.5, -h / 2 - 3.5, w + 7, h + 7, r + 3);
  g.fillStyle(face, 1).fillRoundedRect(-w / 2, -h / 2, w, h, r);
  g.lineStyle(2.5, COLOUR.cloud, 0.85).strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, r * 0.6);
  g.restore();
}

/** A four-pointed star of radius `r` at (`x`, `y`). */
function star(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, waist: number): void {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const d = i % 2 === 0 ? r : r * waist;
    pts.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d });
  }
  g.fillPoints(pts, true);
}

function drawBase(g: Phaser.GameObjects.Graphics): void {
  // The soft shadow, lower right (the single light is upper left).
  for (const [grow, a] of [
    [9, 0.08],
    [6, 0.12],
    [3, 0.16],
  ] as const)
    g.fillStyle(COLOUR.ink, a).fillCircle(4, 6, R + 5 + grow);
  // Two cards of the collection fanned behind, their tops peeking out over the rim.
  card(g, -R * 0.56, -R * 0.66, 40, 54, -0.5, COLOUR.waterBlue);
  card(g, R * 0.56, -R * 0.66, 40, 54, 0.5, COLOUR.grannyPink);
  // The navy outline, the gold rim with its light and dark edges, and the cream face.
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, R + 6);
  g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, R + 2);
  g.lineStyle(2.5, GOLD_LIGHT, 1).beginPath();
  g.arc(0, 0, R + 0.5, Math.PI * 0.95, Math.PI * 1.6, false).strokePath();
  g.lineStyle(2.5, GOLD_DARK, 1).beginPath();
  g.arc(0, 0, R + 0.5, Math.PI * -0.05, Math.PI * 0.6, false).strokePath();
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, R - 3);
  g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, R - 5);
  // A faint inner shadow along the lower right of the face, so it reads as a shallow dish.
  g.lineStyle(5, COLOUR.ink, 0.08).beginPath();
  g.arc(0, 0, R - 8, Math.PI * -0.1, Math.PI * 0.75, false).strokePath();
}

function drawGloss(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(4, COLOUR.cloud, 0.7).beginPath();
  g.arc(0, 0, R - 10, Math.PI * 1.08, Math.PI * 1.42, false).strokePath();
  g.fillStyle(COLOUR.cloud, 0.75).fillCircle(Math.cos(Math.PI * 1.5) * (R - 10) + 6, -(R - 10) + 1, 2.4);
}

function drawStack(g: Phaser.GameObjects.Graphics): void {
  card(g, -10, 3, 26, 36, -0.36, COLOUR.waterBlue);
  card(g, 10, 3, 26, 36, 0.36, COLOUR.grannyPink);
  card(g, 0, 0, 28, 38, 0, COLOUR.cloud);
  g.fillStyle(COLOUR.ink, 1);
  star(g, 0, 0, 13, 0.46);
  g.fillStyle(COLOUR.sunnyGold, 1);
  star(g, 0, 0, 9.5, 0.42);
}

function drawTrack(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(RING.trackPx, COLOUR.ink, 0.38).strokeCircle(0, 0, RING_R);
}

function drawSegment(g: Phaser.GameObjects.Graphics): void {
  const step = (Math.PI * 2) / RING.segments;
  // A hair longer than its share, so lit segments join with no seam; it starts at twelve o'clock.
  g.lineStyle(RING.px, COLOUR.sunnyGold, 1).beginPath();
  g.arc(0, 0, RING_R, -Math.PI / 2 - 0.01, -Math.PI / 2 + step + 0.02, false).strokePath();
  g.lineStyle(2, GOLD_LIGHT, 1).beginPath();
  g.arc(0, 0, RING_R - 2, -Math.PI / 2 - 0.01, -Math.PI / 2 + step + 0.02, false).strokePath();
}

function drawSparkle(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(COLOUR.ink, 1);
  star(g, 0, 0, 15, 0.38);
  g.fillStyle(COLOUR.sunnyGold, 1);
  star(g, 0, 0, 11.5, 0.34);
  g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, 2.6);
}

function drawHalo(g: Phaser.GameObjects.Graphics): void {
  for (let i = 0; i < 6; i++) g.lineStyle(4, COLOUR.sunnyGold, 0.07 + i * 0.04).strokeCircle(0, 0, R + 22 - i * 3);
}

/** Bakes every picture of the badge (once a game: a texture already made is kept). */
export function bakePipArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, PIP_KEY.base, BASE_HALF, drawBase);
  bakeGraphics(scene, PIP_KEY.gloss, R, drawGloss);
  bakeGraphics(scene, PIP_KEY.stack, R, drawStack);
  bakeGraphics(scene, PIP_KEY.track, RING_R + RING.trackPx, drawTrack);
  bakeGraphics(scene, PIP_KEY.segment, RING_R + RING.px, drawSegment);
  bakeGraphics(scene, PIP_KEY.sparkle, 18, drawSparkle);
  bakeGraphics(scene, PIP_KEY.halo, R + 26, drawHalo);
}
