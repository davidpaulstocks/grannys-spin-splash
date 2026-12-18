/** The weather fronts' pictures, each drawn once into a texture (nothing is traced live). */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { RAINBOW_BANDS } from './weatherFront.data';

export const STREAK_KEY = 'weather-streak';
export const SKY_KEY = 'weather-sky';
export const WASH_KEY = 'weather-wash';
export const RAINBOW_KEY = 'weather-rainbow';
export const HEAT_KEY = 'weather-heat';

const STREAK_HALF_W = 4;
const STREAK_HALF_H = 24;
const SKY_HALF_W = 8;
const SKY_HALF_H = 32;
const SKY_STRIPS = 16;
const RAINBOW_HALF_W = 200;
const RAINBOW_HALF_H = 110;
const RAINBOW_BAND_PX = 11;
const HEAT_HALF_W = 80;
const HEAT_HALF_H = 45;
const HEAT_LAYERS = 10;
const HEAT_STEP = 4;
const WASH_HALF = 8;

/** Bakes every front picture the scene does not already hold. */
export function bakeWeatherArt(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, STREAK_KEY, STREAK_HALF_W, STREAK_HALF_H, (g) => {
    g.lineStyle(2, 0xffffff, 0.85);
    g.lineBetween(-2, -STREAK_HALF_H + 3, 2, STREAK_HALF_H - 3);
  });
  // A wash that is strongest at the top and clear at the bottom, to be tinted and stretched over the sky.
  bakeGraphicsRect(scene, SKY_KEY, SKY_HALF_W, SKY_HALF_H, (g) => {
    const strip = (SKY_HALF_H * 2) / SKY_STRIPS;
    for (let i = 0; i < SKY_STRIPS; i++) {
      g.fillStyle(0xffffff, (1 - i / SKY_STRIPS) ** 1.5);
      g.fillRect(-SKY_HALF_W, -SKY_HALF_H + i * strip, SKY_HALF_W * 2, strip + 1);
    }
  });
  bakeGraphicsRect(scene, WASH_KEY, WASH_HALF, WASH_HALF, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillRect(-WASH_HALF, -WASH_HALF, WASH_HALF * 2, WASH_HALF * 2);
  });
  // A half ring of bands, drawn at half size and stretched.
  bakeGraphicsRect(scene, RAINBOW_KEY, RAINBOW_HALF_W, RAINBOW_HALF_H, (g) => {
    RAINBOW_BANDS.forEach((colour, i) => {
      const radius = RAINBOW_HALF_W - RAINBOW_BAND_PX / 2 - i * RAINBOW_BAND_PX;
      g.lineStyle(RAINBOW_BAND_PX + 1, colour, 1);
      g.beginPath();
      g.arc(0, RAINBOW_HALF_H, radius, Math.PI, 2 * Math.PI, false);
      g.strokePath();
    });
  });
  // A soft frame of orange, strongest at the edge, to be stretched over the whole view.
  bakeGraphicsRect(scene, HEAT_KEY, HEAT_HALF_W, HEAT_HALF_H, (g) => {
    for (let i = 0; i < HEAT_LAYERS; i++) {
      g.lineStyle(HEAT_STEP, 0xffffff, 0.55 * (1 - i / HEAT_LAYERS));
      const inset = 2 + i * HEAT_STEP;
      g.strokeRect(
        -HEAT_HALF_W + inset,
        -HEAT_HALF_H + inset,
        (HEAT_HALF_W - inset) * 2,
        (HEAT_HALF_H - inset) * 2,
      );
    }
  });
}

/** Takes the fronts' textures off the scene. */
export function removeWeatherArt(scene: Phaser.Scene): void {
  for (const key of [STREAK_KEY, SKY_KEY, WASH_KEY, RAINBOW_KEY, HEAT_KEY])
    if (scene.textures.exists(key)) scene.textures.remove(key);
}
