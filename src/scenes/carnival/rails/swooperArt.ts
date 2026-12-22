/** The swooper's baked pictures (glow, warning arrow), its funny motions and its fill ring. */
import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { FULL_PLAY, MOTION_MIN, type MOTIONS } from './swoop.data';

export const AURA_KEY = 'swoop-aura';
export const ARROW_KEY = 'swoop-arrow';
export const AURA_BASE_R = 100;
export const AURA_REACH = 1.8;
export const ARROW_HALF = 44;
export const RING_W = 12;
export const TAU = Math.PI * 2;

export type SwoopMotion = (typeof MOTIONS)[number];

export function bakeSwoopArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, AURA_KEY, AURA_BASE_R * AURA_REACH, (g) => {
    const steps = 9;
    for (let i = steps; i >= 1; i--) {
      g.fillStyle(COLOUR.sunnyGold, 0.05 + (steps - i) * 0.01);
      g.fillCircle(0, 0, AURA_BASE_R * (1 + ((AURA_REACH - 1) * i) / steps));
    }
  });
  bakeGraphics(scene, ARROW_KEY, ARROW_HALF, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.lineStyle(6, COLOUR.ink, 1);
    for (const dx of [-14, 12]) {
      g.beginPath();
      g.moveTo(dx - 16, -30);
      g.lineTo(dx + 16, 0);
      g.lineTo(dx - 16, 30);
      g.lineTo(dx - 6, 0);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }
  });
}

/** How strongly the funny motion plays at a play level (0 to 100): lively from the first, wild at a full solo. */
export function motionStrength(play: number): number {
  return MOTION_MIN + (1 - MOTION_MIN) * Math.min(1, play / FULL_PLAY);
}

/** The body's look this frame: its rotation, stretch and hop from the motion it was given. */
export function swooperPose(
  motion: SwoopMotion,
  t: number,
  roll: number,
  dir: 1 | -1,
  won: boolean,
  play: number,
  sad: number,
): { rot: number; sx: number; sy: number; dy: number } {
  const k = won ? 1.2 : motionStrength(play) * (1 - 0.8 * sad);
  switch (motion) {
    case 'roll':
      return { rot: roll, sx: 1, sy: 1, dy: 0 };
    case 'cartwheel': {
      const f = (t * (0.5 + 0.7 * k)) % 1;
      const e = f * f * (3 - 2 * f);
      return { rot: dir * TAU * e, sx: 1 - 0.1 * Math.sin(e * Math.PI), sy: 1, dy: 0 };
    }
    case 'flap':
      return {
        rot: 0.1 * k * Math.sin(t * 8),
        sx: 1 - 0.12 * k * Math.sin(t * 16),
        sy: 1 + 0.2 * k * Math.sin(t * 16),
        dy: -14 * k * Math.abs(Math.sin(t * 8)),
      };
    case 'dance':
      return {
        rot: 0.3 * k * Math.sin(t * 7),
        sx: 1,
        sy: 1,
        dy: -26 * k * Math.abs(Math.sin(t * 7)),
      };
    default:
      return {
        rot: 0.38 * k * Math.sin(t * 5),
        sx: 1 + 0.08 * k * Math.sin(t * 10),
        sy: 1 + 0.08 * k * Math.sin(t * 10 + 1),
        dy: 0,
      };
  }
}

/** Draws the fill ring: an arc of `frac` (0 to 1) round the origin at radius `r`. */
export function drawFillRing(
  g: Phaser.GameObjects.Graphics,
  r: number,
  frac: number,
  alpha: number,
): void {
  g.clear();
  if (frac <= 0) return;
  g.lineStyle(RING_W + 6, COLOUR.ink, 0.55 * alpha);
  g.beginPath();
  g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * frac, false);
  g.strokePath();
  g.lineStyle(RING_W, frac >= 1 ? COLOUR.mintGreen : COLOUR.sunnyGold, alpha);
  g.beginPath();
  g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * frac, false);
  g.strokePath();
}
