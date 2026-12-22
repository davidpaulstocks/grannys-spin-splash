/** The boss's missile art, baked once: an angry dark-red bomb with a lit fuse, a warning sign, and an ink splat for the blaster. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../utils/bake';
import { COLOUR, shade } from '../../utils/colour';

export const BOMB_ART = {
  bomb: 'carn_bomb',
  warn: 'carn_warn',
  ink: 'carn_ink',
} as const;

/** Half size of each texture, px. */
export const BOMB_R = 44;
const WARN_R = 30;
const INK_R = 150;
const BODY_R = 27;
const BODY_COLOUR = 0x7a1410;

function drawBomb(g: Phaser.GameObjects.Graphics): void {
  // The fuse first, so the body overlaps its root.
  g.lineStyle(7, COLOUR.ink, 1).lineBetween(0, -22, 8, -34).lineBetween(8, -34, 18, -36);
  g.lineStyle(4, 0xc98a4b, 1).lineBetween(0, -22, 8, -34).lineBetween(8, -34, 18, -36);
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 4, BODY_R + 3);
  g.fillStyle(BODY_COLOUR, 1).fillCircle(0, 4, BODY_R);
  g.fillStyle(shade(BODY_COLOUR, 1.5), 1).fillCircle(-10, -7, 9);
  // Angry eyes under heavy brows.
  for (const s of [-1, 1]) {
    g.fillStyle(0xffffff, 1).fillEllipse(s * 10, 1, 13, 15);
    g.fillStyle(COLOUR.ink, 1).fillCircle(s * 8, 3, 4);
    g.lineStyle(5, COLOUR.ink, 1).lineBetween(s * 20, -10, s * 2, -3);
  }
  // A snarl of teeth.
  g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-13, 14, 26, 11, 4);
  g.fillStyle(0xffffff, 1);
  for (const x of [-9, -2, 5]) g.fillTriangle(x, 15, x + 7, 15, x + 3.5, 21);
}

function drawWarn(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, WARN_R);
  g.fillStyle(COLOUR.danger, 1).fillCircle(0, 0, WARN_R - 4);
  g.fillStyle(0xffffff, 1).fillRoundedRect(-4, -17, 8, 20, 3).fillCircle(0, 11, 4.5);
}

function drawInk(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0x151326, 1).fillCircle(0, 0, 70);
  const blobs: [number, number, number][] = [
    [-70, -20, 42],
    [66, -34, 46],
    [-30, 62, 40],
    [48, 58, 36],
    [-100, 40, 24],
    [104, 20, 26],
    [10, -78, 34],
    [-52, -70, 22],
  ];
  for (const [x, y, r] of blobs) g.fillCircle(x, y, r);
  g.fillStyle(0x2a2748, 1).fillCircle(-24, -22, 22).fillCircle(30, 6, 14);
}

/** Bakes the three shapes (idempotent). */
export function bakeBombArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, BOMB_ART.bomb, BOMB_R, drawBomb);
  bakeGraphics(scene, BOMB_ART.warn, WARN_R + 2, drawWarn);
  bakeGraphics(scene, BOMB_ART.ink, INK_R, drawInk);
}
