/**
 * The lock-on's baked pictures, in the aim's visual language (thin white lines on an Ink outline,
 * tinted gold in use): rounded corner brackets, a dashed inner ring, a lead chevron and the little
 * bomb. Brackets and the ring are baked in size steps (`ringBucket`) at the aim's density and shown
 * at their own size, so a big creature's lock is as crisp as a small one's (they used to be one small
 * picture stretched up to 2.4 times).
 */

import type Phaser from 'phaser';

import { LOW_POWER, RENDER_SCALE } from '../../../../config';
import { bakeGraphicsAt } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { ringMul } from '../../../../phone1/gardenLift';
import { dashedPic, type AimPic } from '../aim/aimArt';
import { aimDensity, ringBucket } from '../aim/aimLookRules';

export const LOCK_ART = {
  chevron: 'ctl-lock-chev',
  bomb: 'ctl-lock-bomb',
} as const;

/** The arm length of a bracket at scale 1, px. */
export const CORNER_ARM = 16;
/** The inner ring's radius at scale 1, px, and its dashes. */
export const RING_R = 30;
export const RING_DASHES = 8;
/** The bomb icon's radius, px. */
export const BOMB_ICON_R = 9;
/** Bracket lines: white and the Ink outline, px; the rounding of the corner. */
const WHITE_W = 2.8 * ringMul();
const INK_W = 5.6 * ringMul();
const ROUND = 4.5;
const PAD = 4;

/** The scale the chevron and the bomb are shown at (they are baked at the aim's density). */
export const LOCK_SCALE = 1 / aimDensity(RENDER_SCALE, LOW_POWER);

/** A bracket picture whose arms are `armPx` long: its texture, scale, and the origin that puts its corner on the point. */
export function cornerPic(scene: Phaser.Scene, armPx: number): AimPic & { origin: number } {
  const b = ringBucket(armPx);
  const key = `aim-corner-${b}`;
  const half = b / 2 + PAD;
  const d = aimDensity(RENDER_SCALE, LOW_POWER, half);
  bakeGraphicsAt(scene, key, half, half, d, (g) => {
    const v = -half + PAD;
    const draw = (w: number, colour: number, a: number): void => {
      g.lineStyle(w, colour, a).beginPath();
      g.moveTo(v, v + b);
      g.lineTo(v, v + ROUND);
      g.arc(v + ROUND, v + ROUND, ROUND, Math.PI, Math.PI * 1.5);
      g.lineTo(v + b, v);
      g.strokePath();
    };
    draw(INK_W, COLOUR.ink, 0.9);
    draw(WHITE_W, 0xffffff, 1);
    // Rounded ends: a dot on each arm's tip.
    for (const [w, c] of [
      [INK_W, COLOUR.ink],
      [WHITE_W, 0xffffff],
    ] as const) {
      g.fillStyle(c, c === COLOUR.ink ? 0.9 : 1);
      g.fillCircle(v, v + b, w / 2);
      g.fillCircle(v + b, v, w / 2);
    }
  });
  return { key, scale: armPx / b / d, origin: PAD / (half * 2) };
}

/** The dashed inner ring at radius `r`. */
export function lockRingPic(scene: Phaser.Scene, r: number): AimPic {
  return dashedPic(scene, r, RING_DASHES);
}

export function bakeLockArt(scene: Phaser.Scene): void {
  const d = 1 / LOCK_SCALE;
  bakeGraphicsAt(scene, LOCK_ART.chevron, 12, 12, d, (g) => {
    g.fillStyle(COLOUR.ink, 0.9).fillTriangle(-8, -9, 10, 0, -8, 9);
    g.fillStyle(0xffffff, 1).fillTriangle(-5.5, -5.8, 6, 0, -5.5, 5.8);
  });
  bakeGraphicsAt(scene, LOCK_ART.bomb, BOMB_ICON_R + 4, BOMB_ICON_R + 4, d, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, BOMB_ICON_R + 2.5);
    g.fillStyle(0x7fd0ff, 1).fillCircle(0, 0, BOMB_ICON_R);
    g.fillStyle(0xffffff, 0.9).fillCircle(-3, -3.5, 3);
  });
}
