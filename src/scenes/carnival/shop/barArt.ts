/**
 * The next launcher's bar, baked once in code (white where a rarity's colour tints it): the ring's disc
 * and rim, the bar's track, its gold fill (a row of little embossed coins), the slice of light at the
 * gold's edge, and a plain frame (tinted gold: no step marks, so it never looks like the level meter).
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { glassOn } from '../../../ui/glass/glassOn';
import { COLOUR } from '../../../utils/colour';
import { BAR } from './shop.data';

export const BAR_KEY = {
  disc: 'shop-disc',
  rim: 'shop-rim',
  track: 'shop-track',
  fill: 'shop-fill',
  frame: 'shop-frame',
  glint: 'shop-glint',
} as const;
/** The ring's baked radius, and the bar's baked half width and half height, px. */
export const RIM_R = 46;
export const TRACK_HALF_W = 80;
export const TRACK_HALF_H = 13;
/** The fill picture's gold starts this far in from its edges, px, and as a share of its width. */
const FILL_INSET_PX = 4;
/** The rim of each little coin embossed on the gold. */
const COIN_SHADE = 0xd99a1e;
export const FILL_INSET = FILL_INSET_PX / (TRACK_HALF_W * 2);

/** Bakes the bar's shapes once (white where a rarity's colour will tint them). */
export function bakeBarArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, BAR_KEY.disc, RIM_R, (g) => {
    // Glass has no thick ink edge: a soft dark one keeps the disc off a pale world.
    g.fillStyle(COLOUR.ink, glassOn() ? 0.3 : 1).fillCircle(0, 0, RIM_R - 1);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, RIM_R - 4 - BAR.rimPx);
  });
  bakeGraphics(scene, BAR_KEY.rim, RIM_R, (g) => {
    g.lineStyle(BAR.rimPx, 0xffffff, 1).strokeCircle(0, 0, RIM_R - 4 - BAR.rimPx / 2);
  });
  const w = TRACK_HALF_W * 2;
  const h = TRACK_HALF_H * 2;
  bakeGraphicsRect(scene, BAR_KEY.track, TRACK_HALF_W, TRACK_HALF_H, (g) => {
    g.fillStyle(COLOUR.ink, 0.62).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  });
  bakeGraphicsRect(scene, BAR_KEY.fill, TRACK_HALF_W, TRACK_HALF_H, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(
      -w / 2 + FILL_INSET_PX,
      -h / 2 + FILL_INSET_PX,
      w - 2 * FILL_INSET_PX,
      h - 2 * FILL_INSET_PX,
      h / 2 - FILL_INSET_PX,
    );
    // A row of little embossed coins along the gold, so it reads as money and not as a level's steps.
    const r = h / 2 - FILL_INSET_PX - 3;
    for (let x = -w / 2 + FILL_INSET_PX + r + 4; x < w / 2 - FILL_INSET_PX - r; x += r * 2 + 5) {
      g.fillStyle(COIN_SHADE, 1).fillCircle(x, 0, r);
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(x - 0.8, -0.8, r - 2.2);
      g.fillStyle(0xffffff, 0.55).fillCircle(x - r * 0.35, -r * 0.35, r * 0.28);
    }
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(-w / 2 + 8, -h / 2 + 5, w - 16, 3, 2);
  });
  bakeGraphicsRect(scene, BAR_KEY.glint, 8, TRACK_HALF_H, (g) => {
    g.fillStyle(0xffffff, 0.55).fillRoundedRect(-8, -h / 2 + 2, 16, h - 4, 6);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-3, -h / 2 + 3, 6, h - 6, 3);
  });
  bakeGraphicsRect(scene, BAR_KEY.frame, TRACK_HALF_W, TRACK_HALF_H, (g) => {
    g.lineStyle(BAR.framePx, 0xffffff, 1).strokeRoundedRect(
      -w / 2 + BAR.framePx / 2,
      -h / 2 + BAR.framePx / 2,
      w - BAR.framePx,
      h - BAR.framePx,
      h / 2 - BAR.framePx / 2,
    );
  });
}
