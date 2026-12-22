/** The props' pictures, drawn in code once and baked (no painting): hoop stand and net, the duck, the see-saw's plank, pivot and chick. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { DUCK, HOOP, SEESAW } from './fixture.data';

export const PROP_ART = {
  hoopStand: 'carn_hoop_stand',
  hoopNet: 'carn_hoop_net',
  duck: 'carn_duck',
  plank: 'carn_plank',
  pivot: 'carn_pivot',
  chick: 'carn_chick',
} as const;

/** Half the duck texture's side: the duck is drawn at the giant's size and shown smaller. */
export const DUCK_TEX_HALF = (DUCK.smallPx * DUCK.giantMul) / 2 + 8;
export const CHICK_R = 24;

/** Rim centre height above the stand's centre (the stand is HOOP.hh * 2 tall, centre at its middle). */
export const RIM_UP_FROM_CENTRE = HOOP.rimHeight - HOOP.hh;

/** Bakes every prop picture (idempotent). */
export function bakePropArt(scene: Phaser.Scene): void {
  const ink = COLOUR.ink;
  const rimW = HOOP.rimHalfW;
  const rimY = -RIM_UP_FROM_CENTRE;
  const px = rimW + 24;
  bakeGraphics(scene, PROP_ART.hoopStand, HOOP.hh, (g) => {
    // Pole and foot on the right, a backboard against it, and the rim's back half on an arm.
    g.fillStyle(ink, 1).fillRoundedRect(px - 34, HOOP.hh - 14, 68, 14, 5);
    g.fillRoundedRect(px - 8, rimY - 56, 16, HOOP.hh - rimY + 42, 4);
    g.fillStyle(0xb8bccc, 1).fillRoundedRect(px - 4, rimY - 52, 8, HOOP.hh - rimY + 34, 3);
    g.fillStyle(ink, 1).fillRoundedRect(px - 20, rimY - 62, 14, 84, 6);
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(px - 17, rimY - 58, 8, 76, 4);
    g.fillStyle(ink, 1).fillRect(rimW - 2, rimY - 5, px - 18 - rimW + 2, 10);
    g.lineStyle(7, ink, 1)
      .beginPath()
      .arc(0, rimY, rimW, Math.PI, 2 * Math.PI, false)
      .strokePath();
    g.lineStyle(4, COLOUR.heatOrange, 1)
      .beginPath()
      .arc(0, rimY, rimW, Math.PI, 2 * Math.PI, false)
      .strokePath();
  });
  bakeGraphics(scene, PROP_ART.hoopNet, HOOP.hh, (g) => {
    // The net hangs below the rim; the front half of the rim draws over a passing ball.
    g.lineStyle(2, COLOUR.cloud, 0.9);
    for (let i = -3; i <= 3; i++) {
      g.lineBetween((i / 3) * rimW, rimY, (i / 3) * rimW * 0.55, rimY + 52);
    }
    for (let r = 1; r <= 3; r++) {
      const f = 1 - r * 0.15;
      g.lineBetween(-rimW * f, rimY + r * 16, rimW * f, rimY + r * 16);
    }
    g.lineStyle(7, ink, 1).beginPath().arc(0, rimY, rimW, 0, Math.PI, false).strokePath();
    g.lineStyle(4, COLOUR.heatOrange, 1)
      .beginPath()
      .arc(0, rimY, rimW, 0, Math.PI, false)
      .strokePath();
  });
  bakeGraphics(scene, PROP_ART.duck, DUCK_TEX_HALF, (g) => {
    const w = (DUCK.smallPx * DUCK.giantMul) / 2;
    const yellow = COLOUR.sunnyGold;
    g.fillStyle(ink, 1).fillEllipse(0, w * 0.28, w * 1.62, w * 1.2);
    g.fillCircle(w * 0.42, -w * 0.38, w * 0.6);
    g.fillStyle(yellow, 1).fillEllipse(0, w * 0.28, w * 1.5, w * 1.08);
    g.fillStyle(shade(yellow, 0.82), 1).fillEllipse(-w * 0.12, w * 0.4, w * 0.86, w * 0.5);
    g.fillStyle(yellow, 1).fillCircle(w * 0.42, -w * 0.38, w * 0.52);
    g.fillStyle(ink, 1).fillEllipse(w * 0.86, -w * 0.3, w * 0.5, w * 0.24);
    g.fillStyle(COLOUR.heatOrange, 1).fillEllipse(w * 0.86, -w * 0.32, w * 0.42, w * 0.17);
    g.fillStyle(ink, 1).fillCircle(w * 0.5, -w * 0.5, w * 0.075);
    g.fillStyle(0xffffff, 0.8).fillCircle(w * 0.2, -w * 0.62, w * 0.1);
  });
  bakeGraphics(scene, PROP_ART.plank, SEESAW.halfLen + 6, (g) => {
    g.fillStyle(ink, 1).fillRoundedRect(-SEESAW.halfLen - 4, -12, 2 * SEESAW.halfLen + 8, 24, 8);
    g.fillStyle(0xd69a5a, 1).fillRoundedRect(-SEESAW.halfLen, -8, 2 * SEESAW.halfLen, 16, 6);
    g.fillStyle(COLOUR.grannyPink, 1).fillCircle(-SEESAW.halfLen + 14, 0, 7);
    g.fillStyle(COLOUR.waterBlue, 1).fillCircle(SEESAW.halfLen - 14, 0, 7);
  });
  bakeGraphics(scene, PROP_ART.pivot, 40, (g) => {
    g.fillStyle(ink, 1).fillTriangle(0, -34, -36, 36, 36, 36);
    g.fillStyle(COLOUR.mintGreen, 1).fillTriangle(0, -26, -27, 30, 27, 30);
  });
  bakeGraphics(scene, PROP_ART.chick, CHICK_R + 8, (g) => {
    const r = CHICK_R;
    g.fillStyle(ink, 1).fillCircle(0, 0, r + 3);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, r);
    g.fillStyle(ink, 1).fillTriangle(r * 0.3, -2, r * 1.15, 2, r * 0.3, 8);
    g.fillStyle(COLOUR.heatOrange, 1).fillTriangle(r * 0.35, 0, r * 1.0, 3, r * 0.35, 6);
    g.fillStyle(ink, 1).fillCircle(r * 0.18, -r * 0.3, 3.5);
    g.fillStyle(0xffffff, 0.8).fillCircle(-r * 0.4, -r * 0.45, 4);
    g.fillStyle(shade(COLOUR.sunnyGold, 0.8), 1).fillEllipse(-r * 0.3, r * 0.2, r * 0.7, r * 0.45);
  });
}
