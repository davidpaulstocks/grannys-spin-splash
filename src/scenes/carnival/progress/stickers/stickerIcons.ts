/**
 * The pictures on the stickers, one considered icon per kind, drawn around (0, 0) inside a face about
 * 100 px across: thick ink outlines, warm fills, a highlight on each. A gold stepping stone with a mint
 * tick (a wave cleared), a beaming star with sparkles (a clean wave), a big water drop throwing a crown
 * of splashes (a run of splashes), a ring of chunky gold links round a splash (a chain; its length is
 * shown in the middle), a gold link bursting apart with coins flying (the hoard's link snapped) and a
 * winged heart. docs/CARNIVAL_LEGIBILITY_2026-12-24.md.
 */

import type Phaser from 'phaser';

import { COLOUR, shade } from '../../../../utils/colour';
import { heartPoints, HEART_RED } from '../../jeopardy/heartArt';
import type { StickerSpec } from './stickers.data';

type G = Phaser.GameObjects.Graphics;
interface Pt {
  x: number;
  y: number;
}

const CREAM = 0xfff4d6;

export function starPts(r: number, inner: number, n: number, cx = 0, cy = 0): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const rr = i % 2 === 0 ? r : r * inner;
    pts.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
  }
  return pts;
}

/** A four-pointed twinkle. */
function twinkle(g: G, x: number, y: number, r: number): void {
  g.fillStyle(COLOUR.ink, 1).fillPoints(starPts(r + 3, 0.38, 4, x, y), true);
  g.fillStyle(0xffffff, 1).fillPoints(starPts(r, 0.3, 4, x, y), true);
}

function ellipsePts(cx: number, cy: number, rx: number, ry: number, rot: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const px = Math.cos(a) * rx;
    const py = Math.sin(a) * ry;
    pts.push({
      x: cx + px * Math.cos(rot) - py * Math.sin(rot),
      y: cy + px * Math.sin(rot) + py * Math.cos(rot),
    });
  }
  return pts;
}

/** A chunky gold chain link, its long axis at `rot`, `rx` by `ry` px. */
export function chunkyLink(g: G, x: number, y: number, rot: number, rx = 11, ry = 18): void {
  const ring = ellipsePts(x, y, rx, ry, rot);
  g.lineStyle(15, COLOUR.ink, 1).strokePoints(ring, true);
  g.lineStyle(9, COLOUR.sunnyGold, 1).strokePoints(ring, true);
  g.lineStyle(3, CREAM, 0.9).strokePoints(ring.slice(15, 22), false);
}

function coin(g: G, x: number, y: number, r: number): void {
  g.fillStyle(COLOUR.ink, 1).fillCircle(x, y, r + 3);
  g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(x, y, r);
  g.fillStyle(shade(COLOUR.sunnyGold, 0.8), 1).fillCircle(x + 1, y + 1, r * 0.6);
  g.fillStyle(CREAM, 0.9).fillCircle(x - r * 0.35, y - r * 0.35, r * 0.25);
}

function dropPts(cx: number, cy: number, r: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    // A circle pulled up to a point at the top.
    const pull = Math.max(0, -Math.sin(a)) ** 3;
    pts.push({
      x: cx + Math.cos(a) * r * (1 - pull * 0.85),
      y: cy + Math.sin(a) * r - pull * r * 0.95,
    });
  }
  return pts;
}

/** Each kind's picture. */
export const STICKER_ICONS: Record<StickerSpec['art'], (g: G) => void> = {
  stone: (g) => {
    g.fillStyle(COLOUR.ink, 0.25).fillEllipse(3, 18, 96, 34);
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 8, 98, 70);
    g.fillStyle(shade(COLOUR.sunnyGold, 0.78), 1).fillEllipse(0, 8, 88, 60);
    g.fillStyle(COLOUR.sunnyGold, 1).fillEllipse(-2, 2, 82, 48);
    g.fillStyle(CREAM, 0.8).fillEllipse(-20, -8, 30, 12);
    const tick = (w: number, c: number): void => {
      g.lineStyle(w, c, 1).beginPath().moveTo(-22, 2).lineTo(-6, 18).lineTo(26, -20).strokePath();
    };
    tick(17, COLOUR.ink);
    tick(9, COLOUR.mintGreen);
  },
  star: (g) => {
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPts(50, 0.5, 5, 0, 4), true);
    g.fillStyle(shade(COLOUR.sunnyGold, 0.82), 1).fillPoints(starPts(43, 0.5, 5, 0, 4), true);
    g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(starPts(40, 0.5, 5, -2, 1), true);
    g.fillStyle(CREAM, 0.85).fillEllipse(-12, -14, 14, 8);
    // A beaming face: happy closed eyes and a wide smile.
    g.lineStyle(4.5, COLOUR.ink, 1);
    for (const s of [-1, 1])
      g.beginPath()
        .arc(s * 10, 4, 5, Math.PI, 0, false)
        .strokePath();
    g.fillStyle(COLOUR.ink, 1).slice(0, 11, 10, 0, Math.PI, false).fillPath();
    g.fillStyle(COLOUR.grannyPink, 1).fillCircle(0, 16, 4);
    twinkle(g, -40, -30, 9);
    twinkle(g, 42, -26, 7);
    twinkle(g, 38, 34, 6);
  },
  splash: (g) => {
    // The crown of splashes thrown up behind the drop.
    for (const [x, y, r] of [
      [-38, 26, 9],
      [-30, -6, 7],
      [36, 22, 9],
      [32, -10, 6],
      [-12, 40, 6],
      [16, 40, 6],
    ] as const) {
      g.fillStyle(COLOUR.ink, 1).fillCircle(x, y, r + 3);
      g.fillStyle(COLOUR.waterBlue, 1).fillCircle(x, y, r);
      g.fillStyle(0xffffff, 0.8).fillCircle(x - r * 0.3, y - r * 0.3, r * 0.3);
    }
    g.fillStyle(COLOUR.ink, 1).fillPoints(dropPts(0, 10, 32), true);
    g.fillStyle(shade(COLOUR.waterBlue, 0.8), 1).fillPoints(dropPts(0, 10, 27), true);
    g.fillStyle(COLOUR.waterBlue, 1).fillPoints(dropPts(-2, 7, 24), true);
    g.fillStyle(0xffffff, 0.9).fillEllipse(-10, 6, 9, 16);
    g.fillStyle(0xffffff, 0.9).fillCircle(-6, -8, 3);
    twinkle(g, 26, -32, 8);
  },
  chain: (g) => {
    // A necklace of chunky gold links round a splash; the chain's length is laid over the middle.
    const n = 10;
    const R = 41;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = Math.cos(a) * R;
      const y = Math.sin(a) * R;
      // Flat links lie along the ring; the ones between are seen edge on, as short bars.
      if (i % 2 === 0) chunkyLink(g, x, y, a, 7, 11);
      else {
        g.lineStyle(12, COLOUR.ink, 1).lineBetween(
          x - Math.cos(a + Math.PI / 2) * 8,
          y - Math.sin(a + Math.PI / 2) * 8,
          x + Math.cos(a + Math.PI / 2) * 8,
          y + Math.sin(a + Math.PI / 2) * 8,
        );
        g.lineStyle(6, COLOUR.sunnyGold, 1).lineBetween(
          x - Math.cos(a + Math.PI / 2) * 7,
          y - Math.sin(a + Math.PI / 2) * 7,
          x + Math.cos(a + Math.PI / 2) * 7,
          y + Math.sin(a + Math.PI / 2) * 7,
        );
      }
    }
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 31);
    g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 0, 27);
    g.fillStyle(0xffffff, 0.35).fillEllipse(-8, -11, 26, 10);
  },
  broken: (g) => {
    // Two links pulled apart round a burst where the chain snapped, and gold flying out.
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPts(30, 0.45, 8, 0, 6), true);
    g.fillStyle(COLOUR.heatOrange, 1).fillPoints(starPts(25, 0.45, 8, 0, 6), true);
    g.fillStyle(0xffffff, 1).fillPoints(starPts(12, 0.45, 8, 0, 6), true);
    chunkyLink(g, -32, 14, 0.9, 10, 17);
    chunkyLink(g, 32, 14, -0.9, 10, 17);
    coin(g, -18, -32, 9);
    coin(g, 14, -38, 10);
    coin(g, 38, -14, 7);
  },
  heart: (g) => {
    const wing = (side: number): void => {
      for (const [dx, dy, w, h] of [
        [40, -14, 34, 20],
        [44, -2, 30, 16],
        [40, 10, 24, 12],
      ] as const) {
        g.fillStyle(COLOUR.ink, 1).fillEllipse(side * dx, dy, w + 7, h + 7);
        g.fillStyle(0xffffff, 1).fillEllipse(side * dx, dy, w, h);
      }
    };
    wing(-1);
    wing(1);
    g.fillStyle(COLOUR.ink, 1).fillPoints(heartPoints(38), true);
    g.fillStyle(shade(HEART_RED, 0.8), 1).fillPoints(heartPoints(32), true);
    g.fillStyle(HEART_RED, 1).fillPoints(heartPoints(29), true);
    g.fillStyle(0xffffff, 0.9).fillEllipse(-12, -10, 13, 8);
    g.fillStyle(0xffffff, 0.9).fillCircle(-4, -16, 2.5);
  },
};
