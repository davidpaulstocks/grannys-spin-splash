/**
 * The count-up's pictures, baked once (no words): the plate under the big number, a row's plate, and a
 * row's icon for each part: a heart (the jeopardy's own), a bullseye, two chain links and a stopwatch.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { HEART_ART, bakeHeartArt } from '../jeopardy/heartArt';
import { chunkyLink } from '../progress/stickers/iconKit';
import type { PayoutPart } from './payout.data';

export const PAYOUT_ART = {
  plate: 'payout_plate',
  row: 'payout_row',
  bullseye: 'payout_bullseye',
  chain: 'payout_chain',
  clock: 'payout_clock',
} as const;

/** Half sizes of the baked pictures, logical px. */
export const PLATE_HALF = { w: 200, h: 52 } as const;
export const ROW_HALF = { w: 84, h: 26 } as const;
const ICON_HALF = 34;

type G = Phaser.GameObjects.Graphics;

function plate(g: G, hw: number, hh: number): void {
  const r = hh;
  g.fillStyle(COLOUR.ink, 0.72).fillRoundedRect(-hw + 4, -hh + 4, hw * 2 - 8, hh * 2 - 8, r - 4);
  g.lineStyle(4, COLOUR.sunnyGold, 0.95).strokeRoundedRect(
    -hw + 4,
    -hh + 4,
    hw * 2 - 8,
    hh * 2 - 8,
    r - 4,
  );
}

function bullseye(g: G): void {
  const rings: readonly [number, number][] = [
    [27, COLOUR.ink],
    [24, 0xe0344f],
    [17, COLOUR.cloud],
    [10, 0xe0344f],
    [5, COLOUR.sunnyGold],
  ];
  for (const [r, c] of rings) g.fillStyle(c, 1).fillCircle(0, 0, r);
  g.fillStyle(COLOUR.cloud, 0.85).fillEllipse(-9, -12, 10, 5);
}

function chain(g: G): void {
  chunkyLink(g, -9, 3, 0.7, 9, 15);
  chunkyLink(g, 9, -3, 0.7, 9, 15);
}

function clock(g: G): void {
  g.fillStyle(COLOUR.ink, 1).fillRect(-6, -31, 12, 9);
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 3, 26);
  g.fillStyle(shade(COLOUR.waterBlue, 0.8), 1).fillCircle(0, 3, 22);
  g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 3, 17);
  g.lineStyle(4, COLOUR.ink, 1);
  g.beginPath();
  g.moveTo(0, 3);
  g.lineTo(0, -9);
  g.moveTo(0, 3);
  g.lineTo(9, 8);
  g.strokePath();
  g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 3, 3);
}

/** Bakes every picture (idempotent). */
export function bakePayoutArt(scene: Phaser.Scene): void {
  bakeHeartArt(scene);
  bakeGraphicsRect(scene, PAYOUT_ART.plate, PLATE_HALF.w, PLATE_HALF.h, (g) =>
    plate(g, PLATE_HALF.w, PLATE_HALF.h),
  );
  bakeGraphicsRect(scene, PAYOUT_ART.row, ROW_HALF.w, ROW_HALF.h, (g) =>
    plate(g, ROW_HALF.w, ROW_HALF.h),
  );
  bakeGraphics(scene, PAYOUT_ART.bullseye, ICON_HALF, bullseye);
  bakeGraphics(scene, PAYOUT_ART.chain, ICON_HALF, chain);
  bakeGraphics(scene, PAYOUT_ART.clock, ICON_HALF, clock);
}

/** A part's icon texture key. */
export function partIcon(part: PayoutPart): string {
  if (part === 'hearts') return HEART_ART.full;
  if (part === 'bullseye') return PAYOUT_ART.bullseye;
  return part === 'chain' ? PAYOUT_ART.chain : PAYOUT_ART.clock;
}
