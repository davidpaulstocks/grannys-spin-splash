/**
 * The unlock moment's baked picture (made once, drawn as an image, white where it is tinted): a
 * smooth glow (the carnival's own glow shows its eight steps at this size). The ribbon's band and
 * pips went with the ribbon (the launcher's name is now `name/nameArt.ts`).
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { WARM } from './unlock.data';

export const UNLOCK_ART = {
  glow: 'unlock_glow',
} as const;

/** Rings in the glow (more is smoother). */
const GLOW_STEPS = 28;
const GLOW_STEP_ALPHA = 0.045;

/** Bakes the glow (once). */
export function bakeUnlockGlow(scene: Phaser.Scene): void {
  const r = WARM.artRadius;
  bakeGraphics(scene, UNLOCK_ART.glow, r, (g) => {
    for (let i = GLOW_STEPS; i >= 1; i--)
      g.fillStyle(0xffffff, GLOW_STEP_ALPHA).fillCircle(0, 0, (r * i) / GLOW_STEPS);
  });
}
