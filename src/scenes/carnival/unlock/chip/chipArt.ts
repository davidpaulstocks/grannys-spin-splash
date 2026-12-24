/**
 * The upgrade chip's pictures, baked once in code (no download): the plate (Ink with a Mint Green rim,
 * baked in width steps), the Cloud disc of the old size, the ring of the new size (white, tinted to the
 * tier), the Mint Green up-arrow and the lightning bolt the menus use for POWER, each in an Ink outline.
 */

import type Phaser from 'phaser';

import { drawBoltIcon } from '../../../../ui/icons';
import { bakeGraphics, bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { CHIP } from './chip.data';

export const CHIP_ART = {
  disc: 'chip-disc',
  ring: 'chip-ring',
  arrow: 'chip-arrow',
  bolt: 'chip-bolt',
} as const;

/** The ring's baked radius (it is scaled from `CHIP.ringFromPx` to `ringToPx`). */
export const RING_ART_R = CHIP.ringToPx;
const OUT = 3;

/** Bakes the disc, the ring, the arrow and the bolt (idempotent). */
export function bakeChipArt(scene: Phaser.Scene): void {
  const pad = CHIP.ringStrokePx + OUT;
  bakeGraphics(scene, CHIP_ART.disc, CHIP.ringFromPx + OUT, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, CHIP.ringFromPx + OUT - 1);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, CHIP.ringFromPx - 1);
  });
  bakeGraphics(scene, CHIP_ART.ring, RING_ART_R + pad, (g) => {
    g.lineStyle(CHIP.ringStrokePx + 2 * OUT, COLOUR.ink, 1).strokeCircle(0, 0, RING_ART_R);
    g.lineStyle(CHIP.ringStrokePx, 0xffffff, 1).strokeCircle(0, 0, RING_ART_R);
  });
  const a = CHIP.arrowPx / 2;
  const arrow = (gr: Phaser.GameObjects.Graphics, grow: number, colour: number): void => {
    gr.fillStyle(colour, 1);
    gr.fillTriangle(0, -a - grow, -a * 0.9 - grow, grow * 0.3, a * 0.9 + grow, grow * 0.3);
    gr.fillRect(-a * 0.36 - grow, -grow * 0.3, a * 0.72 + 2 * grow, a + grow * 1.3);
  };
  bakeGraphics(scene, CHIP_ART.arrow, a + OUT + 2, (g) => {
    arrow(g, OUT, COLOUR.ink);
    arrow(g, 0, COLOUR.mintGreen);
  });
  // As the menus draw it (`ui/gunRarity.ts`): an Ink bolt a little bigger, the gold one a little smaller.
  bakeGraphics(scene, CHIP_ART.bolt, CHIP.boltPx / 2 + CHIP.boltOutlinePx, (g) => {
    drawBoltIcon(g, CHIP.boltPx + CHIP.boltOutlinePx, COLOUR.ink);
    drawBoltIcon(g, CHIP.boltPx - 2, COLOUR.sunnyGold);
  });
}

/** The plate's key for a plate at least `w` wide (baked on first use, in width steps), and its width. */
export function chipPlate(scene: Phaser.Scene, w: number): { key: string; w: number } {
  const h = CHIP.plateH;
  const step = Math.max(h, Math.ceil(w / CHIP.stepPx) * CHIP.stepPx);
  const key = `chip-plate-${step}`;
  bakeGraphicsRect(scene, key, step / 2 + 2, h / 2 + 2, (g) => {
    g.fillStyle(COLOUR.ink, CHIP.plateAlpha).fillRoundedRect(-step / 2, -h / 2, step, h, h / 2);
    g.lineStyle(CHIP.rimPx, COLOUR.mintGreen, 1).strokeRoundedRect(
      -step / 2 + CHIP.rimPx / 2,
      -h / 2 + CHIP.rimPx / 2,
      step - CHIP.rimPx,
      h - CHIP.rimPx,
      h / 2 - CHIP.rimPx / 2,
    );
  });
  return { key, w: step };
}
