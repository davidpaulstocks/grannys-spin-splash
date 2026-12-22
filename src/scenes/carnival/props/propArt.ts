/** The props' pictures, drawn in code once and baked (no painting): hoop stand and net, the duck, the see-saw's plank, pivot and chick. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { DUCK, HOOP, SEESAW } from './fixture.data';

export const PROP_ART = {
  hoopStand: 'carn_hoop_stand',
  hoopNet: 'carn_hoop_net',
  duck: 'carn_duck',
  plank: 'carn_plank',
  pivot: 'carn_pivot',
  chick: 'carn_chick',
  shelf: 'carn_shelf',
} as const;

/** Half the hoop textures' side, px. */
export const HOOP_TEX_HALF = 100;

/** Half the duck texture's side: the duck is drawn at the giant's size and shown smaller. */
export const DUCK_TEX_HALF = (DUCK.smallPx * DUCK.giantMul) / 2 + 8;
export const CHICK_R = 24;

/** The shelf's width, px. */
export const SHELF_W = 220;

/** Bakes every prop picture (idempotent). */
export function bakePropArt(scene: Phaser.Scene): void {
  const ink = COLOUR.ink;
  const rimW = HOOP.rimHalfW;
  const rimY = 0;
  // The backboard is on the left (the wall's side); a hoop on the right wall is shown flipped.
  const bx = -(rimW + 22);
  bakeGraphics(scene, PROP_ART.hoopStand, HOOP_TEX_HALF, (g) => {
    g.fillStyle(ink, 1).fillRoundedRect(bx - 8, -52, 16, 104, 6);
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(bx - 5, -48, 10, 96, 4);
    g.fillStyle(COLOUR.danger, 1).fillRect(bx - 5, -10, 10, 20);
    g.fillStyle(ink, 1).fillRect(bx + 6, -5, -bx - rimW - 6, 10);
    g.lineStyle(7, ink, 1)
      .beginPath()
      .arc(0, 0, rimW, Math.PI, 2 * Math.PI, false)
      .strokePath();
    g.lineStyle(4, COLOUR.heatOrange, 1)
      .beginPath()
      .arc(0, 0, rimW, Math.PI, 2 * Math.PI, false)
      .strokePath();
  });
  bakeGraphics(scene, PROP_ART.hoopNet, HOOP_TEX_HALF, (g) => {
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
  bakeGraphicsRect(scene, PROP_ART.shelf, SHELF_W / 2 + 4, 14, (g) => {
    g.fillStyle(ink, 1).fillRoundedRect(-SHELF_W / 2, -7, SHELF_W, 16, 5);
    g.fillStyle(0xd69a5a, 1).fillRoundedRect(-SHELF_W / 2 + 3, -5, SHELF_W - 6, 10, 4);
    g.fillStyle(ink, 1).fillTriangle(
      -SHELF_W / 2 + 14,
      8,
      -SHELF_W / 2 + 14,
      24,
      -SHELF_W / 2 + 40,
      8,
    );
    g.fillTriangle(SHELF_W / 2 - 14, 8, SHELF_W / 2 - 14, 24, SHELF_W / 2 - 40, 8);
  });
}
