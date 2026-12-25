/** The angry creatures' marks, baked once: a red glow ring, an angry badge, the aim line's dots and head, and a flash ring. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { bakeBombArt } from '../bossBombArt';

export const SHOOT_ART = {
  ring: 'carn_shoot_ring',
  badge: 'carn_shoot_badge',
  dot: 'carn_shoot_dot',
  head: 'carn_shoot_head',
  flash: 'carn_shoot_flash',
} as const;

/** Half sizes of the textures, px (what scales are worked out from). */
export const RING_R = 64;
export const BADGE_R = 26;
export const DOT_R = 12;
export const HEAD_R = 22;
export const FLASH_R = 48;

const RED = COLOUR.danger;

function drawRing(g: Phaser.GameObjects.Graphics): void {
  // A red glow behind the creature, brightest at its rim, and a crisp outlined ring.
  for (let i = 0; i < 8; i++) g.fillStyle(RED, 0.05 + i * 0.012).fillCircle(0, 0, 60 - i * 4);
  g.lineStyle(9, COLOUR.ink, 0.9).strokeCircle(0, 0, 58);
  g.lineStyle(5, RED, 1).strokeCircle(0, 0, 58);
}

function drawBadge(g: Phaser.GameObjects.Graphics): void {
  // A little red angry face: heavy brows, a frown, steam puffs. No words.
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 24);
  g.fillStyle(RED, 1).fillCircle(0, 0, 20);
  g.fillStyle(0xff8f8f, 1).fillCircle(-7, -8, 5);
  for (const s of [-1, 1]) {
    g.fillStyle(0xffffff, 1).fillEllipse(s * 7, 1, 8, 9);
    g.fillStyle(COLOUR.ink, 1).fillCircle(s * 6, 2.5, 2.5);
    g.lineStyle(4, COLOUR.ink, 1).lineBetween(s * 14, -9, s * 2, -3);
    g.fillStyle(COLOUR.cloud, 0.95)
      .fillCircle(s * 21, -16, 3.5)
      .fillCircle(s * 24, -21, 2.5);
  }
  g.lineStyle(3.5, COLOUR.ink, 1);
  g.beginPath();
  g.arc(0, 15, 6, Math.PI * 1.15, Math.PI * 1.85, false);
  g.strokePath();
}

function drawDot(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(COLOUR.ink, 0.95).fillCircle(0, 0, 11);
  g.fillStyle(RED, 1).fillCircle(0, 0, 7.5);
  g.fillStyle(0xff9a9a, 1).fillCircle(-2.5, -2.5, 2.5);
}

function drawHead(g: Phaser.GameObjects.Graphics): void {
  // An arrowhead pointing right (+x), outlined.
  g.fillStyle(COLOUR.ink, 1).fillTriangle(-14, -17, 21, 0, -14, 17);
  g.fillStyle(RED, 1).fillTriangle(-9, -11, 13, 0, -9, 11);
}

function drawFlash(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(8, 0xffffff, 1).strokeCircle(0, 0, 40);
  g.lineStyle(3, RED, 1).strokeCircle(0, 0, 44);
}

/** Bakes every shape (idempotent), the angry bomb they throw included. */
export function bakeShooterArt(scene: Phaser.Scene): void {
  bakeBombArt(scene);
  bakeGraphics(scene, SHOOT_ART.ring, RING_R, drawRing);
  bakeGraphics(scene, SHOOT_ART.badge, BADGE_R, drawBadge);
  bakeGraphics(scene, SHOOT_ART.dot, DOT_R, drawDot);
  bakeGraphics(scene, SHOOT_ART.head, HEAD_R, drawHead);
  bakeGraphics(scene, SHOOT_ART.flash, FLASH_R, drawFlash);
}
