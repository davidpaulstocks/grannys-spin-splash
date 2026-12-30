/**
 * The pictures the map draws once and reuses (nothing here is a live Graphics object): the small
 * pill of three stars and the tick badge on a restored place, the padlock badge on one for later, the gold and Cloud
 * rings that mark the next and the selected place, the stars on the name plate, a road dot, the
 * pointer, the fade under the controls, the plate under the name, and the gradient strips that
 * melt the map's ends into the page. The painted landmarks themselves are the map's own: a place
 * is only markers over them. `removePlaceArt` takes every texture off.
 */

import Phaser from 'phaser';

import { drawStarIcon } from '../../ui/icons';
import { bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { bakePlateAs } from '../../ui/glass/glassPaint';
import { glassOn } from '../../ui/glass/glassOn';
import { COLOUR } from '../../utils/colour';
import { ensureGradients, GRADIENT_KEYS } from './placeArtGradients';
import { LOCK_SIZE, PILL_HEIGHT, PILL_WIDTH, RING_SIZE } from './mapMarks';

const RING_STROKE_PX = 8;
const RING_EDGE_PX = 3;
export const RING_GOLD_KEY = 'map-ring-gold';
export const RING_CLOUD_KEY = 'map-ring-cloud';

const PILL_STAR_RADIUS = 10;
const PILL_STAR_GAP = 30;
const PILL_OUTLINE_PX = 3;
const PILL_KEY_PREFIX = 'map-pill-';
export const MAP_STARS = 3;
const STAR_UNLIT = 0xd8d4c6;
/** A star not yet earned is a small pale one, so "come back for more" reads without shouting. */
const UNLIT_SHRINK = 0.62;

/** The tick badge on a restored place. */
export const TICK_KEY = 'map-tick';
const TICK_RADIUS = 24;
const TICK_RING_PX = 4;
const TICK_GREEN = 0x4fbf86;

/** The padlock badge on a locked place. */
export const LOCK_KEY = 'map-lock';
const LOCK_RING_PX = 4;

/** The bare three stars on the name plate. */
const STAR_KEY_PREFIX = 'map-stars-';
const STAR_RADIUS = 13;
const STAR_OUTLINE_PX = 3;
const STAR_GAP = 34;
export const STAR_ROW_HALF_WIDTH = STAR_GAP + STAR_RADIUS + STAR_OUTLINE_PX + 2;
export const STAR_ROW_HALF_HEIGHT = STAR_RADIUS + STAR_OUTLINE_PX + 2;

export const DOT_KEY = 'map-road-dot';
const DOT_RADIUS = 9;
const DOT_OUTLINE_PX = 3;
export const POINTER_KEY = 'map-pointer';
const POINTER_HALF_WIDTH = 24;
const POINTER_HEIGHT = 44;
/** Under Granny's feet: a soft round shadow, a puff of dust and a coin to find. */
export const SHADOW_KEY = 'map-shadow';
export const SHADOW_WIDTH = 64;
export const SHADOW_HEIGHT = 22;
const SHADOW_ALPHA = 0.28;
export const DUST_KEY = 'map-dust';
export const DUST_RADIUS = 14;
const DUST_ALPHA = 0.85;
export const COIN_KEY = 'map-coin';
export const COIN_RADIUS = 17;
const COIN_OUTLINE_PX = 3;
export const PLATE_KEY = 'map-plate';
const PLATE_RADIUS = 28;
const PLATE_OUTLINE_PX = 4;
const PLATE_ALPHA = 0.92;
/** Draws a row of three stars (`lit` gold) at spacing `gap` and radius `radius`, centred on (0, 0). */
function drawStarRow(
  g: Phaser.GameObjects.Graphics,
  lit: number,
  radius: number,
  gap: number,
  outline: number,
): void {
  for (let i = 0; i < MAP_STARS; i++) {
    const x = (i - 1) * gap;
    g.translateCanvas(x, 0);
    if (i < lit) {
      drawStarIcon(g, radius + outline, COLOUR.ink);
      drawStarIcon(g, radius, COLOUR.sunnyGold);
    } else drawStarIcon(g, radius * UNLIT_SHRINK, STAR_UNLIT);
    g.translateCanvas(-x, 0);
  }
}

const clampStars = (stars: number): number => Math.min(MAP_STARS, Math.max(0, Math.floor(stars)));

/** The bare three stars, `lit` of them gold (for the name plate). */
export function ensureStarsTexture(scene: Phaser.Scene, lit: number): string {
  const count = clampStars(lit);
  const key = `${STAR_KEY_PREFIX}${count}`;
  bakeGraphicsRect(scene, key, STAR_ROW_HALF_WIDTH, STAR_ROW_HALF_HEIGHT, (g) =>
    drawStarRow(g, count, STAR_RADIUS, STAR_GAP, STAR_OUTLINE_PX),
  );
  return key;
}

/** The pill under an open place: a Cloud pill with an Ink outline holding three stars, `lit` of them gold. */
export function ensurePillTexture(scene: Phaser.Scene, lit: number): string {
  const count = clampStars(lit);
  const key = `${PILL_KEY_PREFIX}${count}`;
  bakeGraphicsRect(
    scene,
    key,
    PILL_WIDTH / 2 + PILL_OUTLINE_PX,
    PILL_HEIGHT / 2 + PILL_OUTLINE_PX,
    (g) => {
      g.fillStyle(COLOUR.cloud, 1);
      g.fillRoundedRect(
        -PILL_WIDTH / 2,
        -PILL_HEIGHT / 2,
        PILL_WIDTH,
        PILL_HEIGHT,
        PILL_HEIGHT / 2,
      );
      g.lineStyle(PILL_OUTLINE_PX, COLOUR.ink, 1);
      g.strokeRoundedRect(
        -PILL_WIDTH / 2,
        -PILL_HEIGHT / 2,
        PILL_WIDTH,
        PILL_HEIGHT,
        PILL_HEIGHT / 2,
      );
      drawStarRow(g, count, PILL_STAR_RADIUS, PILL_STAR_GAP, 2);
    },
  );
  return key;
}

/** Bakes the padlock badge, the two rings, the road dot, the pointer, the fade and the edge strips. */
export function ensureMapProps(scene: Phaser.Scene): void {
  ensureGradients(scene);
  bakeGraphics(scene, LOCK_KEY, LOCK_SIZE / 2 + LOCK_RING_PX, (g) => {
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(0, 0, LOCK_SIZE / 2);
    g.lineStyle(LOCK_RING_PX, COLOUR.ink, 1);
    g.strokeCircle(0, 0, LOCK_SIZE / 2);
    g.lineStyle(5, COLOUR.ink, 1);
    g.beginPath();
    g.arc(0, -5, 8, Math.PI, 0, false);
    g.strokePath();
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-12, -5, 24, 18, 4);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(0, 4, 2.5);
  });
  bakeGraphics(scene, TICK_KEY, TICK_RADIUS + TICK_RING_PX, (g) => {
    g.fillStyle(TICK_GREEN, 1);
    g.fillCircle(0, 0, TICK_RADIUS);
    g.lineStyle(TICK_RING_PX, COLOUR.ink, 1);
    g.strokeCircle(0, 0, TICK_RADIUS);
    g.lineStyle(7, COLOUR.cloud, 1);
    g.beginPath();
    g.moveTo(-9, 1);
    g.lineTo(-2, 8);
    g.lineTo(10, -7);
    g.strokePath();
  });
  for (const [key, colour] of [
    [RING_GOLD_KEY, COLOUR.sunnyGold],
    [RING_CLOUD_KEY, COLOUR.cloud],
  ] as const) {
    bakeGraphics(scene, key, RING_SIZE / 2 + RING_EDGE_PX, (g) => {
      const radius = RING_SIZE / 2 - RING_STROKE_PX / 2;
      g.lineStyle(RING_STROKE_PX + RING_EDGE_PX * 2, COLOUR.ink, 1);
      g.strokeCircle(0, 0, radius);
      g.lineStyle(RING_STROKE_PX, colour, 1);
      g.strokeCircle(0, 0, radius);
    });
  }
  bakeGraphics(scene, DOT_KEY, DOT_RADIUS + DOT_OUTLINE_PX, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, DOT_RADIUS + DOT_OUTLINE_PX);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(0, 0, DOT_RADIUS);
  });
  bakeGraphicsRect(scene, SHADOW_KEY, SHADOW_WIDTH / 2, SHADOW_HEIGHT / 2, (g) => {
    g.fillStyle(COLOUR.ink, SHADOW_ALPHA);
    g.fillEllipse(0, 0, SHADOW_WIDTH, SHADOW_HEIGHT);
  });
  bakeGraphics(scene, DUST_KEY, DUST_RADIUS, (g) => {
    g.fillStyle(COLOUR.cloud, DUST_ALPHA);
    g.fillCircle(-5, 2, DUST_RADIUS * 0.6);
    g.fillCircle(6, 3, DUST_RADIUS * 0.55);
    g.fillCircle(0, -3, DUST_RADIUS * 0.7);
  });
  bakeGraphics(scene, COIN_KEY, COIN_RADIUS + COIN_OUTLINE_PX, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, COIN_RADIUS + COIN_OUTLINE_PX);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(0, 0, COIN_RADIUS);
    g.lineStyle(2, COLOUR.heatOrange, 1);
    g.strokeCircle(0, 0, COIN_RADIUS * 0.6);
  });
  bakeGraphics(scene, POINTER_KEY, POINTER_HEIGHT, (g) => {
    const points = [
      new Phaser.Math.Vector2(-POINTER_HALF_WIDTH, -POINTER_HEIGHT / 2),
      new Phaser.Math.Vector2(POINTER_HALF_WIDTH, -POINTER_HEIGHT / 2),
      new Phaser.Math.Vector2(0, POINTER_HEIGHT / 2),
    ];
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.lineStyle(DOT_OUTLINE_PX + 1, COLOUR.ink, 1);
    g.fillPoints(points, true);
    g.strokePoints(points, true);
  });
}

/** Bakes the plate the selected place's name and stars stand on: a Cloud rounded box with an Ink outline. */
export function ensurePlateTexture(scene: Phaser.Scene, width: number, height: number): void {
  if (glassOn()) bakePlateAs(scene, PLATE_KEY, 'light', width, height, PLATE_RADIUS);
  bakeGraphicsRect(
    scene,
    PLATE_KEY,
    width / 2 + PLATE_OUTLINE_PX,
    height / 2 + PLATE_OUTLINE_PX,
    (g) => {
      g.fillStyle(COLOUR.cloud, PLATE_ALPHA);
      g.fillRoundedRect(-width / 2, -height / 2, width, height, PLATE_RADIUS);
      g.lineStyle(PLATE_OUTLINE_PX, COLOUR.ink, 1);
      g.strokeRoundedRect(-width / 2, -height / 2, width, height, PLATE_RADIUS);
    },
  );
}

/** Takes every texture this file made off the scene. */
export function removePlaceArt(scene: Phaser.Scene): void {
  const keys: string[] = [
    LOCK_KEY,
    TICK_KEY,
    RING_GOLD_KEY,
    RING_CLOUD_KEY,
    DOT_KEY,
    POINTER_KEY,
    PLATE_KEY,
    SHADOW_KEY,
    DUST_KEY,
    COIN_KEY,
  ];
  keys.push(...GRADIENT_KEYS);
  for (let n = 0; n <= MAP_STARS; n++)
    keys.push(`${STAR_KEY_PREFIX}${n}`, `${PILL_KEY_PREFIX}${n}`);
  for (const key of keys) if (scene.textures.exists(key)) scene.textures.remove(key);
}
