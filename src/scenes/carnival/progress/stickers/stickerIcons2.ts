/**
 * The celebratory toasts' pictures, in the bold style (`stickerIcons.ts` has the classic ones): a gold
 * medal on a ribbon, a trophy, a flag, a crown, a pile of coins, and a cartoon open mouth shouting
 * "whoa" (stylised lips only: no face, no skin). Drawn round (0, 0) inside a face about 104 px across.
 */

import type Phaser from 'phaser';

import { COLOUR, shade } from '../../../../utils/colour';
import { starPoints, type Outline, type Pt } from '../../../../ui/sticker/stickerShapes';
import {
  shineSpot,
  sparkle,
  STICKER_BERRY,
  STICKER_CREAM,
  STICKER_HOT,
} from '../../../../ui/sticker/stickerStyle';
import { coin, ellipsePts, glossy, starOutline } from './iconKit';
import type { StickerArt } from './stickers.data';

type G = Phaser.GameObjects.Graphics;

const GOLD_DARK = shade(COLOUR.sunnyGold, 0.66);

/** A polygon grown roughly evenly about its own middle (fine for the round, chunky shapes here). */
const grown =
  (pts: readonly Pt[]): Outline =>
  (k) => {
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    return pts.map((p) => {
      const d = Math.max(1, Math.hypot(p.x - cx, p.y - cy));
      return { x: p.x + ((p.x - cx) / d) * k, y: p.y + ((p.y - cy) / d) * k };
    });
  };

function ribbonTail(g: G, x: number, rot: number, colour: number): void {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const p = (px: number, py: number): Pt => ({ x: x + px * c - py * s, y: -40 + px * s + py * c });
  const tail = [p(-12, 0), p(12, 0), p(12, 50), p(0, 42), p(-12, 50)];
  g.fillStyle(COLOUR.ink, 1).fillPoints(grown(tail)(4), true);
  g.fillStyle(colour, 1).fillPoints(tail, true);
  g.fillStyle(0xffffff, 0.3).fillPoints([p(-12, 0), p(-4, 0), p(-4, 44), p(-12, 50)], true);
}

export const STICKER_ICONS_2: Partial<Record<StickerArt, (g: G) => void>> = {
  medal: (g) => {
    ribbonTail(g, -12, 0.35, STICKER_HOT);
    ribbonTail(g, 12, -0.35, COLOUR.waterBlue);
    glossy(g, (k) => ellipsePts(0, 12, 32 + k, 32 + k, 0), GOLD_DARK, STICKER_CREAM, 22);
    g.lineStyle(3, GOLD_DARK, 1).strokeCircle(0, 12, 24);
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPoints(19, 0.48, 5, 0, 13), true);
    g.fillStyle(STICKER_CREAM, 1).fillPoints(starPoints(14, 0.48, 5, 0, 13), true);
    shineSpot(g, 0, 12, 32);
    sparkle(g, 38, -8, 8);
    sparkle(g, -38, 30, 6);
  },
  trophy: (g) => {
    // Handles first, so the cup sits over them.
    for (const s of [-1, 1]) {
      g.lineStyle(15, COLOUR.ink, 1)
        .beginPath()
        .arc(s * 26, -14, 15, -Math.PI / 2, Math.PI / 2, s < 0)
        .strokePath();
      g.lineStyle(8, COLOUR.sunnyGold, 1)
        .beginPath()
        .arc(s * 26, -14, 15, -Math.PI / 2, Math.PI / 2, s < 0)
        .strokePath();
    }
    const cup: Pt[] = [];
    cup.push({ x: -30, y: -36 }, { x: 30, y: -36 });
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI;
      cup.push({ x: Math.cos(a) * 30, y: -10 + Math.sin(a) * 24 });
    }
    glossy(g, grown(cup), GOLD_DARK, STICKER_CREAM, 22);
    const stem: Pt[] = [
      { x: -7, y: 12 },
      { x: 7, y: 12 },
      { x: 11, y: 28 },
      { x: -11, y: 28 },
    ];
    g.fillStyle(COLOUR.ink, 1).fillPoints(grown(stem)(4), true);
    g.fillStyle(GOLD_DARK, 1).fillPoints(stem, true);
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-28, 25, 56, 20, 6);
    g.fillStyle(STICKER_BERRY, 1).fillRoundedRect(-24, 28, 48, 14, 4);
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-10, 32, 20, 6, 2);
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPoints(12, 0.48, 5, 0, -12), true);
    g.fillStyle(STICKER_HOT, 1).fillPoints(starPoints(8.5, 0.48, 5, 0, -12), true);
    shineSpot(g, -4, -8, 30);
    sparkle(g, -40, -34, 9);
    sparkle(g, 42, 26, 7);
  },
  flag: (g) => {
    g.lineStyle(10, COLOUR.ink, 1).lineBetween(-30, -38, -30, 46);
    g.lineStyle(5, shade(COLOUR.sunnyGold, 0.8), 1).lineBetween(-30, -36, -30, 44);
    const flag: Pt[] = [];
    for (let i = 0; i <= 10; i++) flag.push({ x: -28 + i * 6.2, y: -36 + Math.sin(i * 0.6) * 6 });
    for (let i = 10; i >= 0; i--) flag.push({ x: -28 + i * 6.2, y: 6 + Math.sin(i * 0.6) * 6 });
    glossy(g, grown(flag), STICKER_HOT, 0xffd2e6, 18);
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPoints(13, 0.48, 5, 4, -12), true);
    g.fillStyle(STICKER_CREAM, 1).fillPoints(starPoints(9, 0.48, 5, 4, -12), true);
    g.fillStyle(COLOUR.ink, 1).fillCircle(-30, -40, 8);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(-30, -40, 5);
    sparkle(g, 40, 28, 9);
    sparkle(g, 36, -42, 6);
  },
  crown: (g) => {
    const crown: Pt[] = [
      { x: -40, y: 22 },
      { x: -44, y: -22 },
      { x: -20, y: 0 },
      { x: 0, y: -32 },
      { x: 20, y: 0 },
      { x: 44, y: -22 },
      { x: 40, y: 22 },
    ];
    glossy(g, grown(crown), GOLD_DARK, STICKER_CREAM, 20);
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-42, 16, 84, 18, 6);
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-38, 19, 76, 12, 4);
    for (const [x, y, c] of [
      [-44, -24, STICKER_HOT],
      [0, -34, COLOUR.waterBlue],
      [44, -24, STICKER_HOT],
      [0, 25, COLOUR.mintGreen],
    ] as const) {
      g.fillStyle(COLOUR.ink, 1).fillCircle(x, y, 8);
      g.fillStyle(c, 1).fillCircle(x, y, 5);
      g.fillStyle(0xffffff, 0.9).fillCircle(x - 2, y - 2, 1.8);
    }
    shineSpot(g, -6, 0, 30);
    sparkle(g, -34, -42, 8);
    sparkle(g, 36, 42, 6);
  },
  coins: (g) => {
    for (let i = 0; i < 4; i++) {
      const y = 30 - i * 11;
      g.fillStyle(COLOUR.ink, 1).fillEllipse(-14, y, 52, 22);
      g.fillStyle(GOLD_DARK, 1).fillEllipse(-14, y, 45, 16);
      g.fillStyle(COLOUR.sunnyGold, 1).fillEllipse(-14, y - 2, 45, 12);
    }
    g.fillStyle(STICKER_CREAM, 0.9).fillEllipse(-22, -5, 14, 4);
    coin(g, 22, 22, 14);
    coin(g, 26, -14, 11);
    coin(g, -2, -32, 9);
    sparkle(g, -40, -22, 8);
    sparkle(g, 44, 4, 6);
  },
  shout: (g) => {
    // A big cartoon mouth wide open: glossy lips round a dark inside, teeth and a tongue.
    const lips: Outline = (k) => {
      const o: Pt[] = [];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        const dent = Math.sin(a) < 0 ? 1 - 0.18 * Math.exp(-((Math.cos(a) * 3) ** 2)) : 1;
        o.push({ x: Math.cos(a) * (44 + k), y: Math.sin(a) * (34 + k) * dent + 4 });
      }
      return o;
    };
    glossy(g, lips, shade(STICKER_HOT, 0.75), 0xffc2dc, 22);
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 6, 60, 40);
    g.fillStyle(shade(STICKER_BERRY, 0.7), 1).fillEllipse(0, 6, 54, 34);
    g.fillStyle(STICKER_CREAM, 1).fillRoundedRect(-20, -11, 40, 9, 4);
    g.fillStyle(COLOUR.grannyPink, 1).fillEllipse(4, 16, 32, 14);
    g.fillStyle(0xffffff, 0.35).fillEllipse(0, 13, 14, 4);
    shineSpot(g, 0, 4, 40);
    g.fillStyle(COLOUR.ink, 1).fillPoints(starOutline(9, 0.4, 4, 44, -34)(3), true);
    sparkle(g, 44, -34, 9);
    sparkle(g, -44, -30, 7);
    sparkle(g, -40, 38, 6);
  },
};
