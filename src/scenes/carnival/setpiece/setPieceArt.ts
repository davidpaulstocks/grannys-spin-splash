/** Pictures the set pieces and big moments draw in code and bake once: the warning chevrons, the golden balloon and the pinata. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { paintStandIns } from '../standins/standInPictures';
import { BALLOON_KEY, PARADE, PINATA, PINATA_KEY } from '../bigmoment/bigMoment.data';

export const SWOOSH_KEY = 'sp-swoosh';
export const SWOOSH_HALF = 70;

/** Three gold chevrons pointing right, fading toward the tail: the warning of where something is about to come from. */
function drawSwoosh(g: Phaser.GameObjects.Graphics): void {
  for (let i = 0; i < 3; i++) {
    const x = -44 + i * 36;
    const a = 0.45 + 0.27 * i;
    for (const [w, c] of [
      [18, COLOUR.ink],
      [10, COLOUR.sunnyGold],
    ] as const) {
      g.lineStyle(w, c, a);
      g.beginPath();
      g.moveTo(x - 14, -34);
      g.lineTo(x + 14, 0);
      g.lineTo(x - 14, 34);
      g.strokePath();
    }
  }
}

function drawBalloon(g: Phaser.GameObjects.Graphics): void {
  const r = PARADE.sizePx * 0.4;
  const y0 = -r * 0.1;
  g.lineStyle(3, COLOUR.ink, 1);
  g.beginPath();
  g.moveTo(0, y0 + r * 0.95);
  g.lineTo(6, y0 + r * 1.15);
  g.lineTo(-4, y0 + r * 1.35);
  g.strokePath();
  g.fillStyle(COLOUR.ink, 1);
  g.fillEllipse(0, y0, r * 2.1, r * 2.4);
  g.fillStyle(COLOUR.sunnyGold, 1);
  g.fillEllipse(0, y0, r * 1.9, r * 2.2);
  g.fillStyle(COLOUR.heatOrange, 0.55);
  g.fillEllipse(r * 0.25, y0 + r * 0.3, r * 1.3, r * 1.6);
  g.fillStyle(COLOUR.cloud, 0.85);
  g.fillEllipse(-r * 0.4, y0 - r * 0.5, r * 0.5, r * 0.7);
  g.fillStyle(COLOUR.ink, 1);
  g.fillTriangle(-7, y0 + r * 1.2, 7, y0 + r * 1.2, 0, y0 + r * 0.95);
}

function drawPinata(g: Phaser.GameObjects.Graphics): void {
  const r = PINATA.sizePx * 0.36;
  const bands = [COLOUR.grannyPink, COLOUR.sunnyGold, COLOUR.waterBlue, COLOUR.mintGreen];
  // The paper fringe round the belly.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.fillStyle(bands[i % bands.length] ?? COLOUR.grannyPink, 1);
    g.fillTriangle(
      Math.cos(a - 0.2) * r,
      Math.sin(a - 0.2) * r,
      Math.cos(a + 0.2) * r,
      Math.sin(a + 0.2) * r,
      Math.cos(a) * r * 1.28,
      Math.sin(a) * r * 1.28,
    );
  }
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(0, 0, r * 1.04);
  bands.forEach((c, i) => {
    g.fillStyle(c, 1);
    g.fillCircle(0, 0, r * (1 - i * 0.2));
  });
  g.fillStyle(COLOUR.cloud, 1);
  g.fillCircle(-r * 0.3, -r * 0.2, r * 0.18);
  g.fillCircle(r * 0.3, -r * 0.2, r * 0.18);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(-r * 0.3, -r * 0.2, r * 0.08);
  g.fillCircle(r * 0.3, -r * 0.2, r * 0.08);
  g.fillEllipse(0, r * 0.28, r * 0.5, r * 0.22);
}

/** Bakes every picture the set pieces draw in code (a no-op once they exist). */
export function bakeSetPieceArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, SWOOSH_KEY, SWOOSH_HALF, drawSwoosh);
  bakeGraphics(scene, BALLOON_KEY, PARADE.sizePx * 0.6, drawBalloon);
  bakeGraphics(scene, PINATA_KEY, PINATA.sizePx * 0.55, drawPinata);
  paintStandIns(scene);
}
