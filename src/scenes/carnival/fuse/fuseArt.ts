/** The fuses' baked shapes (made once, shown as images): the red button under glass and its cracks, the corked bottle, a pip, a prohibition sign, a bubble, a plain square. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';

export const FUSE_ART = {
  button: 'bt1_fuse_button',
  open: 'bt1_fuse_open',
  crack: (n: number): string => `bt1_fuse_crack_${n}`,
  bottle: 'bt1_fuse_bottle',
  pip: 'bt1_fuse_pip',
  sign: 'bt1_fuse_sign',
  bubble: 'bt1_bubble',
  px: 'bt1_px',
} as const;

/** Half the baked box of the fuse pictures, logical px. */
export const FUSE_HALF = 80;
export const MAX_CRACK_PICTURES = 4;
const RED = 0xe8433b;

function plinth(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-62, 22, 124, 40, 12);
  g.fillStyle(shade(COLOUR.ink, 1.5), 1).fillRoundedRect(-56, 26, 112, 10, 5);
  g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 48, 8);
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 48, 4);
}

function button(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(shade(RED, 0.7), 1).fillEllipse(0, 22, 84, 22);
  g.fillStyle(RED, 1).fillRoundedRect(-38, -14, 76, 40, 18);
  g.fillStyle(0xff8f86, 1).fillEllipse(-8, -6, 44, 12);
  g.lineStyle(4, COLOUR.ink, 1).strokeRoundedRect(-38, -14, 76, 40, 18);
}

function dome(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0xdff3ff, 0.4).fillEllipse(0, -6, 118, 124);
  g.lineStyle(4, COLOUR.ink, 0.9).strokeEllipse(0, -6, 118, 124);
  g.fillStyle(0xffffff, 0.6).fillEllipse(-24, -28, 20, 46);
}

/** Bakes every fuse shape (idempotent). */
export function bakeFuseArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, FUSE_ART.button, FUSE_HALF, (g) => {
    plinth(g);
    button(g);
    dome(g);
  });
  bakeGraphics(scene, FUSE_ART.open, FUSE_HALF, (g) => {
    plinth(g);
    button(g);
  });
  for (let n = 1; n <= MAX_CRACK_PICTURES; n++) {
    bakeGraphics(scene, FUSE_ART.crack(n), FUSE_HALF, (g) => {
      g.lineStyle(3, COLOUR.ink, 0.85);
      const arms = [
        [-4, -52, -22, -30, -8, -14],
        [10, -56, 26, -34, 14, -18],
        [-40, -10, -22, -2, -30, 14],
        [44, -4, 28, 6, 36, 20],
      ];
      for (const a of arms.slice(0, n)) {
        g.beginPath().moveTo(a[0] ?? 0, a[1] ?? 0);
        g.lineTo(a[2] ?? 0, a[3] ?? 0)
          .lineTo(a[4] ?? 0, a[5] ?? 0)
          .strokePath();
      }
    });
  }
  bakeGraphics(scene, FUSE_ART.bottle, FUSE_HALF, (g) => {
    g.fillStyle(0x6bbf6a, 1).fillRoundedRect(-30, -30, 60, 84, 22);
    g.fillRoundedRect(-14, -58, 28, 36, 8);
    g.fillStyle(0xb98a52, 1).fillRoundedRect(-17, -72, 34, 18, 6);
    g.fillStyle(0xffffff, 0.45).fillRoundedRect(-22, -14, 8, 50, 4);
    g.lineStyle(4, COLOUR.ink, 1).strokeRoundedRect(-30, -30, 60, 84, 22);
    g.strokeRoundedRect(-17, -72, 34, 18, 6);
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(-24, 4, 48, 26, 8);
    g.fillStyle(RED, 1).fillCircle(0, 17, 7);
  });
  bakeGraphics(scene, FUSE_ART.pip, 6, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, 4.5);
    g.lineStyle(1.5, COLOUR.ink, 0.8).strokeCircle(0, 0, 4.5);
  });
  bakeGraphics(scene, FUSE_ART.sign, 26, (g) => {
    g.lineStyle(7, RED, 1).strokeCircle(0, 0, 19);
    g.beginPath().moveTo(-13, 13).lineTo(13, -13).strokePath();
  });
  bakeGraphics(scene, FUSE_ART.bubble, 16, (g) => {
    g.lineStyle(3, 0xffffff, 0.9).strokeCircle(0, 0, 12);
    g.fillStyle(0xffffff, 0.25).fillCircle(0, 0, 12);
    g.fillStyle(0xffffff, 0.8).fillCircle(-4, -4, 3);
  });
  bakeGraphics(scene, FUSE_ART.px, 4, (g) => {
    g.fillStyle(0xffffff, 1).fillRect(-4, -4, 8, 8);
  });
}
