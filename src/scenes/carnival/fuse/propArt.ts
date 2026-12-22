/** Baked shapes for the dust sheet, its three silhouettes, the foot, the egg and its nest. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

export const PROP_ART = {
  sheet: 'bt1_sheet',
  foot: 'bt1_foot',
  egg: 'bt1_egg',
  silhouette: (n: number): string => `bt1_silhouette_${n}`,
} as const;

const BOX = 80;

/** Bakes the prop shapes (idempotent). */
export function bakePropArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, PROP_ART.sheet, BOX, (g) => {
    g.fillStyle(0x000000, 0.18).fillEllipse(0, 56, 120, 20);
    g.fillStyle(COLOUR.cloud, 1);
    g.beginPath().moveTo(-58, 56).lineTo(-50, -10).lineTo(-26, -52).lineTo(0, -64).lineTo(28, -50);
    g.lineTo(52, -8).lineTo(60, 56);
    for (let i = 5; i >= 0; i--) g.lineTo(-58 + i * 20 + (i % 2 ? 4 : -2), 56 + (i % 2 ? 8 : -4));
    g.closePath().fillPath();
    g.lineStyle(4, COLOUR.ink, 1).strokePath();
    g.lineStyle(3, 0xb9b5a6, 0.9);
    g.beginPath().moveTo(-20, -40).lineTo(-26, 30).strokePath();
    g.beginPath().moveTo(18, -44).lineTo(24, 24).strokePath();
  });
  bakeGraphics(scene, PROP_ART.foot, 24, (g) => {
    g.fillStyle(COLOUR.heatOrange, 1).fillEllipse(0, 0, 40, 20);
    g.lineStyle(3, COLOUR.ink, 1).strokeEllipse(0, 0, 40, 20);
    g.fillStyle(COLOUR.ink, 1).fillRect(-6, -14, 12, 8);
  });
  bakeGraphics(scene, PROP_ART.egg, 64, (g) => {
    g.fillStyle(0x8a6a3c, 1).fillEllipse(0, 46, 112, 34);
    g.lineStyle(4, COLOUR.ink, 1).strokeEllipse(0, 46, 112, 34);
    g.fillStyle(COLOUR.cloud, 1).fillEllipse(0, 4, 70, 92);
    g.fillStyle(COLOUR.grannyPink, 1);
    for (const [x, y, r] of [
      [-16, -12, 8],
      [14, 6, 10],
      [-8, 26, 6],
      [18, -22, 6],
    ] as const)
      g.fillCircle(x, y, r);
    g.lineStyle(4, COLOUR.ink, 1).strokeEllipse(0, 4, 70, 92);
    g.fillStyle(0x8a6a3c, 1).fillEllipse(0, 38, 100, 24);
    g.lineStyle(3, COLOUR.ink, 1).strokeEllipse(0, 38, 100, 24);
  });
  const ink = COLOUR.ink;
  bakeGraphics(scene, PROP_ART.silhouette(0), BOX, (g) => {
    g.fillStyle(ink, 1).fillRoundedRect(-30, 6, 60, 34, 12);
    g.fillRect(-4, -44, 12, 56).fillRoundedRect(-4, -54, 30, 16, 8);
    for (const x of [-24, -8, 8, 22]) g.fillRect(x, 34, 8, 26);
  });
  bakeGraphics(scene, PROP_ART.silhouette(1), BOX, (g) => {
    g.fillStyle(ink, 1).fillRoundedRect(-46, -20, 92, 44, 8);
    g.fillRect(-44, 20, 8, 38).fillRect(36, 20, 8, 38);
    g.fillStyle(0xffffff, 0.5);
    for (let x = -38; x < 40; x += 12) g.fillRect(x, 8, 5, 16);
  });
  bakeGraphics(scene, PROP_ART.silhouette(2), BOX, (g) => {
    g.fillStyle(ink, 1).fillRoundedRect(-34, -34, 68, 18, 8);
    g.fillEllipse(-20, 4, 54, 62).fillEllipse(20, 4, 54, 62);
    g.fillRect(-26, 28, 18, 24).fillRect(8, 28, 18, 24);
  });
}
