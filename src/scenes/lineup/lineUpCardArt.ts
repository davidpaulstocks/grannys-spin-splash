/**
 * The Line-Up card's shapes, baked once (white where a rarity's colour tints them): the dark back,
 * the frame, the face, the padlock, the in-hand tick, and the gold bar's track and fill. A card is
 * drawn at `CARD_PX` and scaled to where it stands.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { drawLockIcon, drawTickIcon } from '../../ui/icons';

/** A card's side as baked, px. */
export const CARD_PX = 400;
export const CARD_KEY = {
  back: 'lu-back',
  frame: 'lu-frame',
  face: 'lu-face',
  lock: 'lu-lock',
  tick: 'lu-tick',
  track: 'lu-track',
  fill: 'lu-fill',
  spark: 'lu-spark',
} as const;
const R = 40;
const FRAME_PX = 18;
export const BAR = { w: 300, h: 36, y: 152 } as const;
/** The lock badge's radius and the tick badge's. */
export const BADGE_R = { lock: 64, tick: 46 } as const;

/** Bakes the card's shapes once. */
export function bakeCardArt(scene: Phaser.Scene): void {
  const h = CARD_PX / 2;
  bakeGraphics(scene, CARD_KEY.back, h + 8, (g) => {
    g.fillStyle(COLOUR.ink, 0.35).fillRoundedRect(-h + 4, -h + 10, CARD_PX, CARD_PX, R);
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-h, -h, CARD_PX, CARD_PX, R);
  });
  bakeGraphics(scene, CARD_KEY.frame, h, (g) => {
    const i = 6;
    g.fillStyle(0xffffff, 1).fillRoundedRect(
      -h + i,
      -h + i,
      CARD_PX - 2 * i,
      CARD_PX - 2 * i,
      R - i,
    );
  });
  bakeGraphics(scene, CARD_KEY.face, h, (g) => {
    const i = 6 + FRAME_PX;
    g.fillStyle(0xffffff, 1).fillRoundedRect(
      -h + i,
      -h + i,
      CARD_PX - 2 * i,
      CARD_PX - 2 * i,
      R - i,
    );
    g.fillStyle(0xffffff, 0.5).fillEllipse(0, -h * 0.55, CARD_PX * 0.7, CARD_PX * 0.22);
  });
  bakeGraphics(scene, CARD_KEY.lock, BADGE_R.lock + 4, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, BADGE_R.lock);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, BADGE_R.lock - 7);
    g.translateCanvas(0, 10);
    drawLockIcon(g, BADGE_R.lock * 0.85, COLOUR.ink);
  });
  bakeGraphics(scene, CARD_KEY.tick, BADGE_R.tick + 4, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, BADGE_R.tick);
    g.fillStyle(COLOUR.mintGreen, 1).fillCircle(0, 0, BADGE_R.tick - 7);
    drawTickIcon(g, BADGE_R.tick * 1.1, COLOUR.ink);
  });
  bakeGraphicsRect(scene, CARD_KEY.track, BAR.w / 2 + 2, BAR.h / 2 + 2, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-BAR.w / 2, -BAR.h / 2, BAR.w, BAR.h, BAR.h / 2);
  });
  bakeGraphicsRect(scene, CARD_KEY.fill, BAR.w / 2, BAR.h / 2, (g) => {
    const w = BAR.w - 10;
    const hh = BAR.h - 10;
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-w / 2, -hh / 2, w, hh, hh / 2);
    g.fillStyle(0xffffff, 0.4).fillRoundedRect(-w / 2 + 6, -hh / 2 + 3, w - 12, 5, 2);
  });
  bakeGraphics(scene, CARD_KEY.spark, 24, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillTriangle(0, -22, 5, 0, -5, 0).fillTriangle(0, 22, 5, 0, -5, 0);
    g.fillTriangle(-22, 0, 0, 5, 0, -5).fillTriangle(22, 0, 0, 5, 0, -5);
  });
}
