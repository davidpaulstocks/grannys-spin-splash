/**
 * The purse's pictures, baked once in code (no new download; a painted bag can replace them later):
 * the money bag (a round sack, a drawstring neck, a gold coin emblem, an Ink outline, no currency
 * symbol), a gold bar and the price tag's plate (gold) and rim (white, tinted Ink or Mint Green).
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { TAG } from './purse.data';

export const PURSE_ART = {
  bag: 'purse-bag',
  bar: 'purse-bar',
} as const;

/** The bag's baked half size; it is drawn about 64 px tall inside it. */
export const BAG_HALF = 36;
/** The bag as drawn, top to bottom, logical px (scale to `PURSE.bagPx`). */
export const BAG_DRAWN_H = 64;
const SACK = 0xd8955a;
const OUT = 3;

/** The sack's shapes, drawn grown by `g` (the Ink outline is the same shapes grown by `OUT`). */
function sack(gr: Phaser.GameObjects.Graphics, colour: number, g: number): void {
  gr.fillStyle(colour, 1);
  gr.fillEllipse(0, 10, (25 + g) * 2, (21 + g) * 2);
  gr.fillRoundedRect(-10 - g, -16 - g, 20 + 2 * g, 14 + 2 * g, 5);
  gr.fillTriangle(-17 - g, -30 - g, 17 + g, -30 - g, 0, -12 + g);
  gr.fillCircle(-14, -28, 5 + g);
  gr.fillCircle(14, -28, 5 + g);
  gr.fillCircle(0, -29, 6 + g);
}

/** Bakes the bag, the gold bar and nothing else (idempotent). */
export function bakePurseArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, PURSE_ART.bag, BAG_HALF, (gr) => {
    sack(gr, COLOUR.ink, OUT);
    sack(gr, SACK, 0);
    // Shading: the right and the bottom darker, a highlight on the upper left.
    gr.fillStyle(shade(SACK, 0.8), 1).fillEllipse(6, 16, 34, 26);
    gr.fillStyle(SACK, 1).fillEllipse(-2, 9, 40, 30);
    gr.fillStyle(0xffffff, 0.35).fillEllipse(-12, 2, 10, 14);
    // The drawstring and its bow.
    gr.fillStyle(COLOUR.ink, 1).fillRoundedRect(-13, -15, 26, 7, 3);
    gr.fillStyle(COLOUR.grannyPink, 1).fillRoundedRect(-11, -14, 22, 4, 2);
    gr.fillStyle(COLOUR.ink, 1).fillCircle(9, -9, 4);
    gr.fillStyle(COLOUR.grannyPink, 1).fillCircle(9, -9, 2.5);
    // The coin emblem.
    gr.fillStyle(COLOUR.ink, 1).fillCircle(0, 12, 11);
    gr.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 12, 8.5);
    gr.fillStyle(shade(COLOUR.sunnyGold, 0.75), 1).fillCircle(0, 12, 5);
    gr.fillStyle(COLOUR.sunnyGold, 1).fillCircle(-1, 11, 4);
  });
  bakeGraphicsRect(scene, PURSE_ART.bar, 22, 13, (gr) => {
    gr.fillStyle(COLOUR.ink, 1);
    gr.fillPoints(
      [
        { x: -20, y: 11 },
        { x: 20, y: 11 },
        { x: 14, y: -11 },
        { x: -14, y: -11 },
      ],
      true,
    );
    gr.fillStyle(shade(COLOUR.sunnyGold, 0.8), 1);
    gr.fillPoints(
      [
        { x: -16, y: 8 },
        { x: 16, y: 8 },
        { x: 11, y: -8 },
        { x: -11, y: -8 },
      ],
      true,
    );
    gr.fillStyle(COLOUR.sunnyGold, 1).fillRect(-9, -6, 18, 7);
    gr.fillStyle(0xffffff, 0.55).fillRect(-8, -5, 7, 2);
  });
}

/** The tag's plate and rim keys for a plate `w` wide (baked on first use, in width steps). */
export function tagPlate(
  scene: Phaser.Scene,
  w: number,
): { plate: string; rim: string; w: number } {
  const step = Math.max(TAG.hPx * 2, Math.ceil(w / TAG.stepPx) * TAG.stepPx);
  const plate = `purse-tag-${step}`;
  const rim = `purse-tagrim-${step}`;
  const h = TAG.hPx;
  const r = h / 2 - 2;
  bakeGraphicsRect(scene, plate, step / 2 + 2, h / 2 + 2, (gr) => {
    gr.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-step / 2, -h / 2, step, h, r);
    gr.fillStyle(0xffffff, 0.3).fillRoundedRect(-step / 2 + 6, -h / 2 + 5, step - 12, 5, 2);
    // The hole the string goes through, at the left end.
    gr.fillStyle(COLOUR.ink, 1).fillCircle(-step / 2 + 9, 0, 4);
  });
  bakeGraphicsRect(scene, rim, step / 2 + 2, h / 2 + 2, (gr) => {
    gr.lineStyle(TAG.rimPx, 0xffffff, 1).strokeRoundedRect(
      -step / 2 + TAG.rimPx / 2,
      -h / 2 + TAG.rimPx / 2,
      step - TAG.rimPx,
      h - TAG.rimPx,
      r - TAG.rimPx / 2,
    );
  });
  return { plate, rim, w: step };
}
