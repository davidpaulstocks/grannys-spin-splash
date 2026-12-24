/**
 * The stickers' pictures, baked once (no download): a round die-cut sticker of Cloud paper with an Ink
 * rim and a soft shadow, and on it a gold stone with a tick, a grinning star, a thumbs-up glove, two
 * linked chain links, a snapped link, and a heart with little wings. Shown at any size by scaling.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../../utils/bake';
import { COLOUR, shade } from '../../../../utils/colour';
import { heartPoints, HEART_RED } from '../../jeopardy/heartArt';
import type { StickerSpec } from './stickers.data';

/** The sticker's radius as baked, logical px (its texture reaches a little further for the shadow). */
export const STICKER_R = 60;
const HALF = STICKER_R + 8;

export const stickerKey = (art: StickerSpec['art']): string => `sticker-${art}`;

function plate(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(COLOUR.ink, 0.25).fillCircle(3, 5, STICKER_R);
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, STICKER_R);
  g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, STICKER_R - 5);
  g.fillStyle(0xffffff, 0.5).fillEllipse(-18, -26, 44, 20);
}

function star(g: Phaser.GameObjects.Graphics, r: number, colour: number): void {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.5;
    pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr + 3 });
  }
  g.fillStyle(colour, 1).fillPoints(pts, true);
}

function link(g: Phaser.GameObjects.Graphics, x: number, y: number, rot: number): void {
  const draw = (w: number, colour: number): void => {
    g.lineStyle(w, colour, 1);
    g.beginPath();
    const rx = 15;
    const ry = 24;
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const px = Math.cos(a) * rx;
      const py = Math.sin(a) * ry;
      const qx = x + px * Math.cos(rot) - py * Math.sin(rot);
      const qy = y + px * Math.sin(rot) + py * Math.cos(rot);
      if (i === 0) g.moveTo(qx, qy);
      else g.lineTo(qx, qy);
    }
    g.strokePath();
  };
  draw(16, COLOUR.ink);
  draw(9, COLOUR.sunnyGold);
}

const DRAW: Record<StickerSpec['art'], (g: Phaser.GameObjects.Graphics) => void> = {
  stone: (g) => {
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 6, 92, 64);
    g.fillStyle(COLOUR.sunnyGold, 1).fillEllipse(0, 4, 84, 56);
    g.fillStyle(shade(COLOUR.sunnyGold, 0.8), 1).fillEllipse(6, 12, 70, 34);
    g.fillStyle(COLOUR.sunnyGold, 1).fillEllipse(-2, 2, 70, 40);
    g.lineStyle(13, COLOUR.ink, 1)
      .beginPath()
      .moveTo(-20, 2)
      .lineTo(-6, 16)
      .lineTo(22, -14)
      .strokePath();
    g.lineStyle(7, COLOUR.mintGreen, 1)
      .beginPath()
      .moveTo(-20, 2)
      .lineTo(-6, 16)
      .lineTo(22, -14)
      .strokePath();
  },
  star: (g) => {
    star(g, 48, COLOUR.ink);
    star(g, 41, COLOUR.sunnyGold);
    g.fillStyle(COLOUR.ink, 1).fillCircle(-10, -2, 4.5).fillCircle(10, -2, 4.5);
    g.lineStyle(4, COLOUR.ink, 1)
      .beginPath()
      .arc(0, 6, 11, 0.2, Math.PI - 0.2, false)
      .strokePath();
  },
  glove: (g) => {
    const glove = 0xffd84a;
    const body = (grow: number, colour: number): void => {
      g.fillStyle(colour, 1);
      g.fillRoundedRect(-26 - grow, -6 - grow, 50 + grow * 2, 42 + grow * 2, 14);
      g.fillRoundedRect(-14 - grow, -40 - grow, 20 + grow * 2, 42 + grow * 2, 10);
      g.fillRoundedRect(22 - grow, 0 - grow, 14 + grow * 2, 30 + grow * 2, 6);
    };
    body(4, COLOUR.ink);
    body(0, glove);
    g.lineStyle(3, shade(glove, 0.7), 1);
    for (const y of [6, 16, 26]) g.beginPath().moveTo(-20, y).lineTo(18, y).strokePath();
  },
  chain: (g) => {
    link(g, -14, 2, -0.6);
    link(g, 14, -2, -0.6 + Math.PI / 2);
  },
  broken: (g) => {
    link(g, -20, 8, -0.4);
    link(g, 22, -8, 0.5);
    g.fillStyle(COLOUR.heatOrange, 1);
    star(g, 16, COLOUR.heatOrange);
    star(g, 9, 0xffffff);
  },
  heart: (g) => {
    const wing = (side: number): void => {
      g.fillStyle(COLOUR.ink, 1).fillEllipse(side * 34, -10, 34, 22);
      g.fillStyle(COLOUR.cloud, 1).fillEllipse(side * 34, -10, 28, 16);
      g.fillStyle(COLOUR.waterBlue, 0.35).fillEllipse(side * 36, -8, 18, 8);
    };
    wing(-1);
    wing(1);
    g.fillStyle(COLOUR.ink, 1).fillPoints(heartPoints(34), true);
    g.fillStyle(HEART_RED, 1).fillPoints(heartPoints(28), true);
    g.fillStyle(0xffffff, 0.6).fillEllipse(-10, -10, 12, 8);
  },
};

/** Bakes the sticker for `art` (idempotent) and returns its key. */
export function bakeSticker(scene: Phaser.Scene, art: StickerSpec['art']): string {
  const key = stickerKey(art);
  bakeGraphics(scene, key, HALF, (g) => {
    plate(g);
    DRAW[art](g);
  });
  return key;
}
