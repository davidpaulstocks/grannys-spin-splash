/** The impact's baked light and the soak's drops: a soft glow that is mostly see-through, a small bright core, a starburst of streaks, and the full and empty drop of the row. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

export const GLOW_ART = {
  glow: 'carn_impact_glow',
  core: 'carn_impact_core',
  streaks: 'carn_impact_streaks',
  pipFull: 'carn_pip_full',
  pipEmpty: 'carn_pip_empty',
} as const;

/** The glow's radius in logical px (a picture of it at scale 1 is twice this across). */
export const GLOW_R = 64;
export const CORE_R = 22;
export const STREAK_R = 64;
const PIP_R = 8;

/** Rings of faint white laid over each other: bright in the middle, nothing at the edge. */
function soft(g: Phaser.GameObjects.Graphics, r: number, steps: number, each: number): void {
  for (let i = 0; i < steps; i++) g.fillStyle(0xffffff, each).fillCircle(0, 0, r * (1 - i / steps));
}

/** A water drop about (0, 0), `r` px round the belly. */
function drop(g: Phaser.GameObjects.Graphics, r: number): void {
  g.fillCircle(0, r * 0.3, r);
  g.fillTriangle(-r * 0.86, -r * 0.2, r * 0.86, -r * 0.2, 0, -r * 1.55);
}

/** Bakes the five pictures (idempotent). */
export function bakeGlowArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, GLOW_ART.glow, GLOW_R, (g) => soft(g, GLOW_R - 1, 18, 0.045));
  bakeGraphics(scene, GLOW_ART.core, CORE_R, (g) => soft(g, CORE_R - 1, 8, 0.16));
  bakeGraphics(scene, GLOW_ART.streaks, STREAK_R, (g) => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + (i % 2) * 0.12;
      const long = i % 2 === 0 ? STREAK_R - 2 : STREAK_R * 0.7;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const w = 2.6;
      g.fillStyle(0xffffff, 0.9).fillTriangle(
        c * 16 - s * w,
        s * 16 + c * w,
        c * 16 + s * w,
        s * 16 - c * w,
        c * long,
        s * long,
      );
    }
  });
  bakeGraphics(scene, GLOW_ART.pipEmpty, PIP_R * 2 + 2, (g) => {
    g.fillStyle(COLOUR.ink, 0.85);
    drop(g, PIP_R + 2.5);
    g.fillStyle(COLOUR.cloud, 0.28);
    drop(g, PIP_R);
  });
  bakeGraphics(scene, GLOW_ART.pipFull, PIP_R * 2 + 2, (g) => {
    g.fillStyle(0xffffff, 1);
    drop(g, PIP_R);
  });
}
