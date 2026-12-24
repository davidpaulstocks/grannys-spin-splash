/**
 * The boss's guard as a plate held low in front of him (owner, 2026-12-24: the round shield over the
 * chef's face was "strange... wouldn't it be better if it was underneath the character and actively
 * deflecting"): a wide oval shield, Water Blue with a gold rim, rivets and a gold star, baked once
 * (no download); and a baked "clang" star where a quick lob bounces off it.
 * docs/CARNIVAL_LEGIBILITY_2026-12-24.md.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';

export const GUARD_ART = {
  /** The plate: a wide oval shield. */
  plate: 'skill-guard-plate',
  /** The clang: a white star with an ink rim and a gold heart. */
  clang: 'skill-clang',
} as const;

/** The baked plate's half-width and half-height, and the clang's radius, logical px. */
export const PLATE_HW = 110;
export const PLATE_HH = 42;
export const CLANG_R = 40;

function starPts(r: number, inner: number, n: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const rr = i % 2 === 0 ? r : r * inner;
    pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr });
  }
  return pts;
}

/** Bakes the plate and the clang (idempotent). */
export function prepareGuardArt(scene: Phaser.Scene): void {
  const W = PLATE_HW * 2;
  const H = PLATE_HH * 2;
  bakeGraphicsRect(scene, GUARD_ART.plate, PLATE_HW + 8, PLATE_HH + 10, (g) => {
    const blue = shade(COLOUR.waterBlue, 0.88);
    g.fillStyle(COLOUR.ink, 0.3).fillEllipse(4, 7, W, H);
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 0, W, H);
    g.fillStyle(COLOUR.sunnyGold, 1).fillEllipse(0, 0, W - 10, H - 10);
    g.fillStyle(shade(COLOUR.sunnyGold, 0.75), 1).fillEllipse(2, 4, W - 18, H - 16);
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 0, W - 24, H - 22);
    g.fillStyle(blue, 1).fillEllipse(0, 0, W - 30, H - 28);
    g.fillStyle(shade(blue, 0.78), 1).fillEllipse(6, 8, W - 44, H - 36);
    g.fillStyle(blue, 1).fillEllipse(-3, -3, W - 52, H - 44);
    g.fillStyle(COLOUR.cloud, 0.7).fillEllipse(
      -PLATE_HW * 0.38,
      -PLATE_HH * 0.42,
      W * 0.3,
      H * 0.16,
    );
    // Rivets at each end, a gold star in the middle.
    for (const sx of [-1, 1]) {
      const rx = sx * (PLATE_HW - 30);
      g.fillStyle(COLOUR.ink, 1).fillCircle(rx, 0, 8);
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(rx, 0, 5);
    }
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPts(26, 0.45, 5), true);
    g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(starPts(20, 0.45, 5), true);
    g.fillStyle(COLOUR.cloud, 0.8).fillCircle(-5, -6, 4);
  });
  bakeGraphics(scene, GUARD_ART.clang, CLANG_R + 4, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPts(CLANG_R, 0.42, 6), true);
    g.fillStyle(0xffffff, 1).fillPoints(starPts(CLANG_R - 6, 0.4, 6), true);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, CLANG_R * 0.28);
  });
}
