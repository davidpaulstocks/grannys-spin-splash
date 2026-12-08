/**
 * The pictures the map draws once and reuses (nothing here is a live Graphics object): the small
 * pill of three stars under an open place, the padlock badge on a locked one, the gold and Cloud
 * rings that mark the next and the selected place, the stars on the name plate, a road dot, the
 * pointer, the fade under the controls, the plate under the name, and the gradient strips that
 * melt the map's ends into the page. The painted landmarks themselves are the map's own: a place
 * is only markers over them. `removePlaceArt` takes every texture off.
 */

import Phaser from 'phaser';

import { drawStarIcon } from '../../ui/icons';
import { bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { LOCK_SIZE, PILL_HEIGHT, PILL_WIDTH, RING_SIZE } from './mapMarks';

/** The look of a place: not yet open, open and waiting for stars, or restored. */
export type PlaceLook = 'locked' | 'open' | 'done';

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
export const PLATE_KEY = 'map-plate';
const PLATE_RADIUS = 28;
const PLATE_OUTLINE_PX = 4;
const PLATE_ALPHA = 0.92;
export const FADE_KEY = 'map-fade';
const FADE_PIXELS = 256;
const FADE_ALPHA = 0.94;
/** The gradient strips at the map's ends: white, opaque at one edge and clear at the other, tinted when used. */
export const EDGE_ALONG_KEY = 'map-edge-x';
export const EDGE_DOWN_KEY = 'map-edge-y';
const EDGE_PIXELS = 128;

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
    drawStarIcon(g, radius + outline, COLOUR.ink);
    drawStarIcon(g, radius, i < lit ? COLOUR.sunnyGold : STAR_UNLIT);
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
  gradientTexture(scene, FADE_KEY, 2, FADE_PIXELS, false, 'rgba(245, 242, 232, 0)', FADE_ALPHA);
  // White strips, tinted to Cloud or the sky where they are used: opaque at their start, clear at their end.
  gradientTexture(scene, EDGE_ALONG_KEY, EDGE_PIXELS, 2, true, 'rgba(255, 255, 255, 1)', 0);
  gradientTexture(scene, EDGE_DOWN_KEY, 2, EDGE_PIXELS, false, 'rgba(255, 255, 255, 1)', 0);
}

/**
 * A canvas texture holding a linear gradient: from `from` to white-or-Cloud at `endAlpha` the other
 * way. For the fade (clear to Cloud) `from` is the clear end; for the edge strips (opaque white
 * to clear) `endAlpha` is 0 and `along` says which way the gradient runs.
 */
function gradientTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  along: boolean,
  from: string,
  endAlpha: number,
): void {
  if (scene.textures.exists(key) || typeof document === 'undefined') return;
  const texture = scene.textures.createCanvas(key, width, height);
  const ctx = texture?.getContext();
  if (!texture || !ctx) return;
  const gradient = ctx.createLinearGradient(0, 0, along ? width : 0, along ? 0 : height);
  gradient.addColorStop(0, from);
  gradient.addColorStop(1, from.replace(/[\d.]+\)$/, `${endAlpha})`));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  texture.refresh();
}

/** Bakes the plate the selected place's name and stars stand on: a Cloud rounded box with an Ink outline. */
export function ensurePlateTexture(scene: Phaser.Scene, width: number, height: number): void {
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
    RING_GOLD_KEY,
    RING_CLOUD_KEY,
    DOT_KEY,
    POINTER_KEY,
    FADE_KEY,
    PLATE_KEY,
    EDGE_ALONG_KEY,
    EDGE_DOWN_KEY,
  ];
  for (let n = 0; n <= MAP_STARS; n++)
    keys.push(`${STAR_KEY_PREFIX}${n}`, `${PILL_KEY_PREFIX}${n}`);
  for (const key of keys) if (scene.textures.exists(key)) scene.textures.remove(key);
}
