/** The buy button's small baked pieces: the coin, a one-pixel square the bars are stretched from and the note a picture-less button shows. */

import type Phaser from 'phaser';

import { bakeCoinOr } from '../../ui/coinArt';
import { drawCoinIcon, drawNoteIcon } from '../../ui/icons';
import { bakeGraphics } from '../../utils/bake';
import { COLOUR, shade } from '../../utils/colour';
import { COIN_RADIUS } from './buyBar.data';

export const PIXEL_KEY = 'buybar-pixel';
export const COIN_KEY = 'buybar-coin';
export const NOTE_KEY = 'buybar-note';
const NOTE_SIZE = 44;
const PIXEL_HALF = 2;
const LIP_SHADE = 0.72;

/** Bakes the coin, the pixel the bars are made of and the note a picture-less button shows. */
export function ensureBits(scene: Phaser.Scene): void {
  // The small painted coin when it is loaded, else the drawn one.
  bakeCoinOr(scene, COIN_KEY, 'coin_mini', COIN_RADIUS + 2, (g) => {
    drawCoinIcon(g, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, LIP_SHADE));
  });
  bakeGraphics(scene, PIXEL_KEY, PIXEL_HALF, (g) => {
    g.fillStyle(0xffffff, 1).fillRect(-PIXEL_HALF, -PIXEL_HALF, PIXEL_HALF * 2, PIXEL_HALF * 2);
  });
  bakeGraphics(scene, NOTE_KEY, NOTE_SIZE, (g) => drawNoteIcon(g, NOTE_SIZE, COLOUR.ink));
}
