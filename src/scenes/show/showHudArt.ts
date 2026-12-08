/**
 * The Show HUD's baked pictures (the coin plate, the coin, the empty and gold stars, the water
 * bar's track and its blue and orange fills, and a drop), made once per scene run by `ShowHud`
 * and removed with it.
 */

import type Phaser from 'phaser';

import { drawCoinIcon, drawStarIcon } from '../../ui/icons';
import { bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR, shade } from '../../utils/colour';
import { pillRadius } from '../../utils/math';
import { COIN_PLATE, PIP_RADIUS, type ShowLayout } from './showLayout';

const OUTLINE_PX = 4;
const PLATE_ALPHA = 0.95;
export const COIN_RADIUS = 20;
const COIN_RIM_SHADE = 0.72;
const PIP_OUTLINE_PX = 4;
/** The stars are a little bigger than the pips they replace, and empty ones are Cloud. */
const STAR_SCALE = 1.1;
const STAR_EMPTY = 0xf5f2e8;
export const BAR_INSET = 5;
const BAR_GLOSS_ALPHA = 0.3;
const DROP_SIZE = 13;

export const HUD_KEY = {
  plate: 'show-hud-plate',
  coin: 'show-hud-coin',
  starOff: 'show-hud-star-off',
  starGold: 'show-hud-star-gold',
  track: 'show-hud-track',
  fill: 'show-hud-fill',
  fillLow: 'show-hud-fill-low',
  drop: 'show-hud-drop',
} as const;

/** The pip and bar pictures are baked once per scene run and removed with the HUD. */
export function bakeHudArt(scene: Phaser.Scene, layout: ShowLayout): void {
  const { width: plateW, height: plateH } = COIN_PLATE;
  bakeGraphicsRect(scene, HUD_KEY.plate, plateW / 2 + OUTLINE_PX, plateH / 2 + OUTLINE_PX, (g) => {
    g.fillStyle(COLOUR.cloud, PLATE_ALPHA);
    g.fillRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, pillRadius(plateW, plateH));
    g.lineStyle(OUTLINE_PX, COLOUR.ink, 1);
    g.strokeRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, pillRadius(plateW, plateH));
  });
  bakeGraphics(scene, HUD_KEY.coin, COIN_RADIUS + OUTLINE_PX, (g) => {
    drawCoinIcon(g, COIN_RADIUS + 2, COLOUR.ink, COLOUR.ink);
    drawCoinIcon(g, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, COIN_RIM_SHADE));
  });
  // The three act stars: an empty outlined one, and a solid gold one that is cropped from the bottom as the act fills.
  const half = PIP_RADIUS * STAR_SCALE + PIP_OUTLINE_PX * 2;
  bakeGraphics(scene, HUD_KEY.starOff, half, (g) => {
    drawStarIcon(g, PIP_RADIUS * STAR_SCALE + PIP_OUTLINE_PX, COLOUR.ink);
    drawStarIcon(g, PIP_RADIUS * STAR_SCALE - PIP_OUTLINE_PX / 2, STAR_EMPTY);
  });
  bakeGraphics(scene, HUD_KEY.starGold, half, (g) => {
    drawStarIcon(g, PIP_RADIUS * STAR_SCALE + PIP_OUTLINE_PX, COLOUR.ink);
    drawStarIcon(g, PIP_RADIUS * STAR_SCALE - PIP_OUTLINE_PX / 2, COLOUR.sunnyGold);
  });

  const { width: barW, height: barH } = layout.bar;
  const radius = pillRadius(barW, barH);
  bakeGraphicsRect(scene, HUD_KEY.track, barW / 2 + OUTLINE_PX, barH / 2 + OUTLINE_PX, (g) => {
    g.fillStyle(COLOUR.cloud, PLATE_ALPHA);
    g.fillRoundedRect(-barW / 2, -barH / 2, barW, barH, radius);
    g.lineStyle(OUTLINE_PX, COLOUR.ink, 1);
    g.strokeRoundedRect(-barW / 2, -barH / 2, barW, barH, radius);
  });
  const fillW = barW - BAR_INSET * 2;
  const fillH = barH - BAR_INSET * 2;
  const fill = (face: number): ((g: Phaser.GameObjects.Graphics) => void) => {
    return (g) => {
      g.fillStyle(face, 1);
      g.fillRoundedRect(-fillW / 2, -fillH / 2, fillW, fillH, pillRadius(fillW, fillH));
      g.fillStyle(0xffffff, BAR_GLOSS_ALPHA);
      g.fillRoundedRect(-fillW / 2 + 8, -fillH / 2 + 4, fillW - 16, fillH * 0.32, fillH * 0.16);
    };
  };
  bakeGraphicsRect(scene, HUD_KEY.fill, fillW / 2, fillH / 2, fill(COLOUR.waterBlue));
  bakeGraphicsRect(scene, HUD_KEY.fillLow, fillW / 2, fillH / 2, fill(COLOUR.heatOrange));
  bakeGraphics(scene, HUD_KEY.drop, DROP_SIZE * 1.6, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillTriangle(
      0,
      -DROP_SIZE * 1.4,
      -DROP_SIZE * 0.95,
      DROP_SIZE * 0.1,
      DROP_SIZE * 0.95,
      DROP_SIZE * 0.1,
    );
    g.fillCircle(0, DROP_SIZE * 0.35, DROP_SIZE * 1.05);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillTriangle(
      0,
      -DROP_SIZE * 1.05,
      -DROP_SIZE * 0.7,
      DROP_SIZE * 0.1,
      DROP_SIZE * 0.7,
      DROP_SIZE * 0.1,
    );
    g.fillCircle(0, DROP_SIZE * 0.35, DROP_SIZE * 0.78);
  });
}
