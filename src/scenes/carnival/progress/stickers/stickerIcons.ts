/**
 * The pictures on the stickers, in the bold style (`ui/sticker/stickerStyle.ts`): glossy airbrushed
 * gradients under a navy outline, a bright highlight, sparkles. Drawn round (0, 0) inside a face about
 * 104 px across. This file: the tick-stone (a wave cleared), the star (a clean wave), the drop throwing
 * a crown of splashes (a run of splashes), the ring of gold links (a chain; its length is laid over the
 * middle), the link bursting with coins (the hoard's link snapped) and the winged heart. The others are
 * in `stickerIcons2.ts`. docs/CARNIVAL_LEGIBILITY_2026-12-24.md.
 */

import type Phaser from 'phaser';

import { COLOUR, shade } from '../../../../utils/colour';
import {
  dropOutline,
  heartOutline,
  starPoints,
  type Outline,
} from '../../../../ui/sticker/stickerShapes';
import { shineSpot, sparkle, STICKER_CREAM } from '../../../../ui/sticker/stickerStyle';
import { chunkyLink, coin, ellipsePts, glossy, starOutline } from './iconKit';
import { STICKER_ICONS_2 } from './stickerIcons2';
import type { StickerArt } from './stickers.data';

type G = Phaser.GameObjects.Graphics;

/** A glossy blue water bead. */
function bead(g: G, x: number, y: number, r: number): void {
  g.fillStyle(COLOUR.ink, 1).fillCircle(x, y, r + 3.5);
  g.fillStyle(shade(COLOUR.waterBlue, 0.7), 1).fillCircle(x, y, r);
  g.fillStyle(COLOUR.waterBlue, 1).fillCircle(x - r * 0.15, y - r * 0.15, r * 0.78);
  g.fillStyle(0xffffff, 0.9).fillCircle(x - r * 0.35, y - r * 0.35, r * 0.3);
}

const ICONS_1: Partial<Record<StickerArt, (g: G) => void>> = {
  stone: (g) => {
    const stone: Outline = (k) => ellipsePts(0, 8, 46 + k, 32 + k, 0);
    g.fillStyle(COLOUR.ink, 0.3).fillEllipse(-4, 30, 92, 26);
    glossy(g, stone, shade(COLOUR.sunnyGold, 0.7), STICKER_CREAM, 30);
    shineSpot(g, 0, 8, 46);
    const tick = (w: number, c: number): void => {
      g.lineStyle(w, c, 1).beginPath().moveTo(-24, 4).lineTo(-6, 22).lineTo(28, -22).strokePath();
    };
    tick(21, COLOUR.ink);
    tick(12, shade(COLOUR.mintGreen, 0.8));
    g.lineStyle(5, 0xffffff, 0.7).beginPath().moveTo(-22, 2).lineTo(-7, 16).strokePath();
    sparkle(g, 38, -26, 8);
  },
  star: (g) => {
    glossy(g, starOutline(48, 0.5, 5, 0, 4), COLOUR.heatOrange, STICKER_CREAM, 22);
    shineSpot(g, 0, 4, 40);
    // A beaming face: happy closed eyes and a wide open smile.
    g.lineStyle(5, COLOUR.ink, 1);
    for (const s of [-1, 1])
      g.beginPath()
        .arc(s * 10, 6, 5, Math.PI, 0, false)
        .strokePath();
    g.fillStyle(COLOUR.ink, 1).slice(0, 13, 10, 0, Math.PI, false).fillPath();
    g.fillStyle(COLOUR.grannyPink, 1).fillCircle(0, 18, 4);
    sparkle(g, -40, -32, 10);
    sparkle(g, 42, -28, 8);
    sparkle(g, 40, 36, 6);
  },
  splash: (g) => {
    for (const [x, y, r] of [
      [-38, 26, 9],
      [-32, -8, 7],
      [37, 22, 9],
      [32, -12, 6],
      [-14, 42, 6],
      [17, 42, 6],
    ] as const)
      bead(g, x, y, r);
    glossy(g, dropOutline(32, 0, 12), shade(COLOUR.waterBlue, 0.6), 0xdff3fc, 22);
    g.fillStyle(0xffffff, 0.95).fillEllipse(-11, 8, 9, 18);
    g.fillStyle(0xffffff, 0.95).fillCircle(-6, -8, 3.5);
    sparkle(g, 28, -34, 9);
  },
  chain: (g) => {
    const n = 10;
    const R = 41;
    for (let i = 0; i < n; i += 2) {
      const a = (i / n) * Math.PI * 2;
      chunkyLink(g, Math.cos(a) * R, Math.sin(a) * R, a, 8, 12);
    }
    for (let i = 1; i < n; i += 2) {
      const a = (i / n) * Math.PI * 2;
      const x = Math.cos(a) * R;
      const y = Math.sin(a) * R;
      const dx = Math.cos(a + Math.PI / 2) * 8;
      const dy = Math.sin(a + Math.PI / 2) * 8;
      g.lineStyle(13, COLOUR.ink, 1).lineBetween(x - dx, y - dy, x + dx, y + dy);
      g.lineStyle(7, COLOUR.sunnyGold, 1).lineBetween(x - dx, y - dy, x + dx, y + dy);
    }
    glossy(
      g,
      (k) => ellipsePts(0, 0, 28 + k, 28 + k, 0),
      shade(COLOUR.waterBlue, 0.6),
      0xdff3fc,
      20,
    );
    shineSpot(g, 0, 0, 30);
  },
  broken: (g) => {
    glossy(g, starOutline(34, 0.48, 8, 0, 6), COLOUR.heatOrange, STICKER_CREAM, 16);
    g.fillStyle(0xffffff, 1).fillPoints(starPoints(12, 0.45, 8, 0, 6), true);
    chunkyLink(g, -33, 14, 0.9, 10, 17);
    chunkyLink(g, 33, 14, -0.9, 10, 17);
    coin(g, -18, -34, 10);
    coin(g, 15, -40, 11);
    coin(g, 40, -14, 8);
    sparkle(g, -42, -10, 7);
  },
  heart: (g) => {
    const wing = (side: number): void => {
      for (const [dx, dy, w, h] of [
        [42, -14, 36, 22],
        [46, -1, 32, 18],
        [42, 12, 26, 14],
      ] as const) {
        g.fillStyle(COLOUR.ink, 1).fillEllipse(side * dx, dy, w + 8, h + 8);
        g.fillStyle(0xffffff, 1).fillEllipse(side * dx, dy, w, h);
        g.fillStyle(0xdff3fc, 1).fillEllipse(side * dx, dy + h * 0.2, w * 0.8, h * 0.4);
      }
    };
    wing(-1);
    wing(1);
    glossy(g, heartOutline(34, 0, 2), shade(COLOUR.grannyPink, 0.75), 0xffe08a, 24);
    shineSpot(g, 0, 2, 34);
    sparkle(g, 30, -30, 7);
  },
};

/** Each kind's picture (a typographic sticker has none). */
export const STICKER_ICONS: Record<StickerArt, (g: G) => void> = {
  word: () => undefined,
  ...STICKER_ICONS_2,
  ...ICONS_1,
} as Record<StickerArt, (g: G) => void>;
