/**
 * The hoard's baked pictures (no download; the chest itself is the purse's painted chest when it is in):
 * a gold chain link, the half of a snapped link, the notch that cuts the boss bar into three parts, a
 * soft four-pointed glint, and a drawn chest for the moments before the painted one arrives.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR, shade } from '../../../../utils/colour';
import { HOARD_LINK } from './hoard.data';

export const HOARD_ART = {
  link: 'hoard-link',
  half: 'hoard-link-half',
  notch: 'hoard-notch',
  glint: 'hoard-glint',
  chest: 'hoard-chest',
} as const;

const OUT = 3;

/** Bakes every picture of the hoard (idempotent). */
export function bakeHoardArt(scene: Phaser.Scene): void {
  const w = HOARD_LINK.wPx / 2;
  const h = HOARD_LINK.hPx / 2;
  bakeGraphicsRect(scene, HOARD_ART.link, w + OUT, h + OUT, (g) => {
    g.lineStyle(7 + OUT * 2, COLOUR.ink, 1).strokeEllipse(0, 0, w * 2 - 7, h * 2 - 7);
    g.lineStyle(7, COLOUR.sunnyGold, 1).strokeEllipse(0, 0, w * 2 - 7, h * 2 - 7);
    g.lineStyle(2, 0xffffff, 0.7).strokeEllipse(-1.5, -1.5, w * 2 - 12, h * 2 - 12);
  });
  bakeGraphicsRect(scene, HOARD_ART.half, w + OUT, h / 2 + OUT, (g) => {
    g.lineStyle(7 + OUT * 2, COLOUR.ink, 1);
    g.beginPath();
    g.arc(0, h / 2, w - 3.5, Math.PI, 0, false);
    g.strokePath();
    g.lineStyle(7, COLOUR.sunnyGold, 1);
    g.beginPath();
    g.arc(0, h / 2, w - 3.5, Math.PI, 0, false);
    g.strokePath();
  });
  bakeGraphicsRect(scene, HOARD_ART.notch, 4, 18, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-3, -17, 6, 34, 3);
  });
  bakeGraphics(scene, HOARD_ART.glint, 20, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillPoints(
      [
        { x: 0, y: -19 },
        { x: 4, y: -4 },
        { x: 19, y: 0 },
        { x: 4, y: 4 },
        { x: 0, y: 19 },
        { x: -4, y: 4 },
        { x: -19, y: 0 },
        { x: -4, y: -4 },
      ],
      true,
    );
  });
  bakeGraphicsRect(scene, HOARD_ART.chest, 36, 28, (g) => {
    const wood = 0xb8733a;
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-34, -26, 68, 52, 9);
    g.fillStyle(wood, 1).fillRoundedRect(-31, -4, 62, 27, 5);
    g.fillStyle(shade(wood, 1.15), 1).fillRoundedRect(-31, -23, 62, 18, {
      tl: 12,
      tr: 12,
      bl: 2,
      br: 2,
    });
    g.fillStyle(COLOUR.sunnyGold, 1).fillRect(-31, -6, 62, 5);
    g.fillStyle(COLOUR.sunnyGold, 1).fillRect(-20, -23, 6, 46).fillRect(14, -23, 6, 46);
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-6, -9, 12, 14, 3);
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-4, -7, 8, 10, 2);
  });
}
