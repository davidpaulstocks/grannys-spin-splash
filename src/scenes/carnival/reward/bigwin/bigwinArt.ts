/** The Big Win's baked shapes, drawn once a session: the bolt of light, the villain's cracks, the NEW flag, and its depths. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { bakeFreedArt } from '../../freed/freedArt';
import { bakePayoutArt } from '../../payout/payoutArt';
import { bakeLauncherRays } from '../../prize/prizeArt';
import { bakeWinArt } from '../../win/winArt';

export const BIG_WIN_ART = {
  bolt: 'bigwin-bolt',
  cracks: 'bigwin-cracks',
  flag: 'bigwin-flag',
} as const;

/** Half sizes of the baked pictures, logical px. */
export const BOLT_HALF = { w: 100, h: 16 } as const;
export const CRACKS_R = 100;
export const FLAG_HALF = { w: 52, h: 22 } as const;

/** Over the world and the pip, under nothing but the flash; the wheel (33) swings up beneath the tail. */
export const BIG_WIN_DEPTH = {
  bars: 34,
  bolt: 35,
  burst: 36,
  pip: 37,
  friend: 38,
  blaster: 72,
  button: 73,
  gold: 74,
  words: 75,
  coins: 76,
  flash: 96,
} as const;

const PALE = 0xfff6d2;

/** Jagged light from the middle outward: the villain cracking. */
function cracks(g: Phaser.GameObjects.Graphics): void {
  const arms = 7;
  for (const [w, c] of [
    [13, COLOUR.sunnyGold],
    [5, PALE],
  ] as const) {
    g.lineStyle(w, c, 1);
    for (let i = 0; i < arms; i++) {
      const a = (i / arms) * Math.PI * 2 + (i % 2) * 0.25;
      const far = CRACKS_R * (i % 2 ? 0.72 : 0.94);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a + 0.28) * far * 0.45, Math.sin(a + 0.28) * far * 0.45);
      g.lineTo(Math.cos(a - 0.12) * far * 0.7, Math.sin(a - 0.12) * far * 0.7);
      g.lineTo(Math.cos(a) * far, Math.sin(a) * far);
      g.strokePath();
    }
  }
}

/** Bakes every picture the Big Win draws (idempotent). */
export function bakeBigWinArt(scene: Phaser.Scene): void {
  bakeWinArt(scene);
  bakeFreedArt(scene);
  bakePayoutArt(scene);
  bakeLauncherRays(scene);
  bakeGraphicsRect(scene, BIG_WIN_ART.bolt, BOLT_HALF.w, BOLT_HALF.h, (g) => {
    const { w, h } = BOLT_HALF;
    g.fillStyle(COLOUR.sunnyGold, 0.45).fillEllipse(0, 0, w * 2, h * 2);
    g.fillStyle(COLOUR.sunnyGold, 0.9).fillEllipse(0, 0, w * 1.9, h * 1.1);
    g.fillStyle(PALE, 1).fillEllipse(0, 0, w * 1.75, h * 0.5);
  });
  bakeGraphics(scene, BIG_WIN_ART.cracks, CRACKS_R + 4, cracks);
  bakeGraphicsRect(scene, BIG_WIN_ART.flag, FLAG_HALF.w + 4, FLAG_HALF.h + 4, (g) => {
    const { w, h } = FLAG_HALF;
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-w - 3, -h - 3, w * 2 + 6, h * 2 + 6, h + 3);
    g.fillStyle(COLOUR.grannyPink, 1).fillRoundedRect(-w, -h, w * 2, h * 2, h);
  });
}
