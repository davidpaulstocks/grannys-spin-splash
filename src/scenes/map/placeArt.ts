/**
 * The pictures the map draws once and reuses (nothing here is a live Graphics object): each place's
 * round thumbnail in its ring, in three looks (locked and grey, open, restored with a gold ring),
 * the three small stars under a place, a road dot and the pointer over the next place. Places are
 * canvas textures; the rest are baked from shapes. `removePlaceArt` takes every one of them off.
 */

import Phaser from 'phaser';

import { standInTileFill, worldThumbKey } from '../../entities/world/worldBackgrounds';
import { drawStarIcon } from '../../ui/icons';
import { bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { toSketch } from '../show/sketch';

/** A place's picture is this many logical px across, ring included; a locked one is smaller. */
export const PLACE_SIZE = 132;
export const PLACE_SIZE_LOCKED = 112;
/** The look of a place: not yet open, open and waiting for stars, or restored. */
export type PlaceLook = 'locked' | 'open' | 'done';

/** Canvas pixels per logical px of a place picture. */
const PIX = 2;
/** The ring: an Ink outline and a coloured band inside it, logical px. */
const OUTLINE_PX = 7;
const BAND_PX = 6;
const LOCKED_BAND = COLOUR_HEX.softSlate;
const OPEN_BAND = COLOUR_HEX.cloud;
const DONE_BAND = COLOUR_HEX.sunnyGold;

const STAR_KEY_PREFIX = 'map-stars-';
const STAR_RADIUS = 13;
const STAR_OUTLINE_PX = 3;
const STAR_GAP = 34;
const STAR_UNLIT = 0xd8d4c6;
export const STAR_ROW_HALF_WIDTH = STAR_GAP + STAR_RADIUS + STAR_OUTLINE_PX + 2;
export const STAR_ROW_HALF_HEIGHT = STAR_RADIUS + STAR_OUTLINE_PX + 2;
export const MAP_STARS = 3;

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

const placeKey = (id: string, look: PlaceLook): string => `map-place-${id}-${look}`;

/** The key of the texture holding `id`'s picture in this look; made now if it is not there yet. */
export function ensurePlaceTexture(scene: Phaser.Scene, id: string, look: PlaceLook): string {
  const key = placeKey(id, look);
  if (scene.textures.exists(key) || typeof document === 'undefined') return key;
  const logical = look === 'locked' ? PLACE_SIZE_LOCKED : PLACE_SIZE;
  const size = Math.ceil(logical * PIX);
  const texture = scene.textures.createCanvas(key, size, size);
  const ctx = texture?.getContext();
  if (!texture || !ctx) return key;
  const radius = size / 2;
  const thumb = worldThumbKey(scene, id);
  ctx.save();
  ctx.beginPath();
  ctx.arc(radius, radius, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  if (thumb) {
    const picture = pictureCanvas(scene, thumb, size, look === 'locked');
    if (picture) ctx.drawImage(picture, 0, 0);
  } else {
    ctx.fillStyle = `#${(standInTileFill(id) ?? COLOUR.softSlate).toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, size, size);
  }
  ctx.restore();
  drawRing(ctx, size, look);
  if (look === 'locked') drawPadlock(ctx, size);
  texture.refresh();
  return key;
}

/** The world's small picture cropped to a square (a cover fit), as a canvas; faded to a sketch when `faded`. */
function pictureCanvas(
  scene: Phaser.Scene,
  textureKey: string,
  size: number,
  faded: boolean,
): HTMLCanvasElement | null {
  const source = scene.textures.get(textureKey).getSourceImage() as CanvasImageSource & {
    width: number;
    height: number;
  };
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || !source.width || !source.height) return null;
  const cover = Math.max(size / source.width, size / source.height);
  const w = source.width * cover;
  const h = source.height * cover;
  ctx.drawImage(source, (size - w) / 2, (size - h) / 2, w, h);
  if (faded) {
    const pixels = ctx.getImageData(0, 0, size, size);
    toSketch(pixels.data);
    ctx.putImageData(pixels, 0, 0);
  }
  return canvas;
}

function drawRing(ctx: CanvasRenderingContext2D, size: number, look: PlaceLook): void {
  const centre = size / 2;
  const band = look === 'done' ? DONE_BAND : look === 'open' ? OPEN_BAND : LOCKED_BAND;
  ctx.lineWidth = OUTLINE_PX * PIX;
  ctx.strokeStyle = COLOUR_HEX.ink;
  ctx.beginPath();
  ctx.arc(centre, centre, centre - (OUTLINE_PX * PIX) / 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = BAND_PX * PIX;
  ctx.strokeStyle = band;
  ctx.beginPath();
  ctx.arc(centre, centre, centre - OUTLINE_PX * PIX - (BAND_PX * PIX) / 2, 0, Math.PI * 2);
  ctx.stroke();
}

/** A small padlock in the middle of a locked place. */
function drawPadlock(ctx: CanvasRenderingContext2D, size: number): void {
  const unit = size / PLACE_SIZE_LOCKED;
  const cx = size / 2;
  const cy = size / 2;
  const bodyW = 38 * unit;
  const bodyH = 30 * unit;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = COLOUR_HEX.ink;
  ctx.lineWidth = 7 * unit;
  ctx.beginPath();
  ctx.arc(cx, cy - bodyH * 0.15, bodyW * 0.3, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = COLOUR_HEX.cloud;
  ctx.lineWidth = 4 * unit;
  ctx.beginPath();
  ctx.rect(cx - bodyW / 2, cy - bodyH * 0.15, bodyW, bodyH);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLOUR_HEX.ink;
  ctx.beginPath();
  ctx.arc(cx, cy + bodyH * 0.25, 4 * unit, 0, Math.PI * 2);
  ctx.fill();
}

/** The texture of three small stars, `lit` of them gold. */
export function ensureStarsTexture(scene: Phaser.Scene, lit: number): string {
  const count = Math.min(MAP_STARS, Math.max(0, Math.floor(lit)));
  const key = `${STAR_KEY_PREFIX}${count}`;
  bakeGraphicsRect(scene, key, STAR_ROW_HALF_WIDTH, STAR_ROW_HALF_HEIGHT, (g) => {
    for (let i = 0; i < MAP_STARS; i++) {
      const x = (i - 1) * STAR_GAP;
      g.translateCanvas(x, 0);
      drawStarIcon(g, STAR_RADIUS + STAR_OUTLINE_PX, COLOUR.ink);
      drawStarIcon(g, STAR_RADIUS, i < count ? COLOUR.sunnyGold : STAR_UNLIT);
      g.translateCanvas(-x, 0);
    }
  });
  return key;
}

/** Bakes the road dot, the pointer over the next place and the fade under the controls. */
export function ensureMapProps(scene: Phaser.Scene): void {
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
  if (!scene.textures.exists(FADE_KEY) && typeof document !== 'undefined') {
    const texture = scene.textures.createCanvas(FADE_KEY, 2, FADE_PIXELS);
    const ctx = texture?.getContext();
    if (texture && ctx) {
      const gradient = ctx.createLinearGradient(0, 0, 0, FADE_PIXELS);
      gradient.addColorStop(0, 'rgba(245, 242, 232, 0)');
      gradient.addColorStop(1, `rgba(245, 242, 232, ${FADE_ALPHA})`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 2, FADE_PIXELS);
      texture.refresh();
    }
  }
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
export function removePlaceArt(scene: Phaser.Scene, ids: readonly string[]): void {
  const keys: string[] = [DOT_KEY, POINTER_KEY, FADE_KEY, PLATE_KEY];
  for (let n = 0; n <= MAP_STARS; n++) keys.push(`${STAR_KEY_PREFIX}${n}`);
  for (const id of ids) {
    for (const look of ['locked', 'open', 'done'] as const) keys.push(placeKey(id, look));
  }
  for (const key of keys) if (scene.textures.exists(key)) scene.textures.remove(key);
}
