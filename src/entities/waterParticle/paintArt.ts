/**
 * The painted pictures of the water paints (Flow, 2026-12-19; owner: "Rainbow water icon and
 * visuals look cheap"): one droplet icon and one splash sticker per paint, fetched when the
 * Concert first needs them (never at start-up). The code-drawn droplet and the plain ring-and-drops
 * splash stay as the fallback until a picture is in.
 */

import type Phaser from 'phaser';

import { loadPictures } from '../../utils/onDemandArt';
import { PAINTS } from './paints.data';

/**
 * Set false to go back to the code-drawn droplet and splash everywhere (the owner has not seen the
 * painted ones; they were judged on screen by Claude only).
 */
export const PAINTED_PAINTS = true;

const FOLDER = 'sprites/paints';

/** The splash sticker each paint wears: its own where one was painted, the pale generic one otherwise. */
const SPLASH_BY_PAINT: Readonly<Record<string, string>> = {
  own: 'splash_own',
  rainbow: 'splash_rainbow',
  gold: 'splash_gold',
};
const GENERIC_SPLASH = 'splash_plain';

/** The texture key of paint `id`'s droplet picture. */
export function paintPictureKey(id: string): string {
  return `paint-pic-${id}`;
}

/** The file (under the site root) of paint `id`'s droplet picture. */
export function paintPicturePath(id: string): string {
  return `${FOLDER}/${id}.webp`;
}

/** The picture name (a file under the paints folder) of the splash sticker for paint `id`. */
export function splashName(id: string): string {
  return SPLASH_BY_PAINT[id] ?? GENERIC_SPLASH;
}

/** The texture key of the splash sticker for paint `id`. */
export function splashPictureKey(id: string): string {
  return `paint-${splashName(id)}`;
}

/** Every picture the paints use (droplets and the splashes), as key and path, without repeats. */
export function allPaintPictures(): { key: string; path: string }[] {
  const out = new Map<string, string>();
  for (const p of PAINTS) {
    out.set(paintPictureKey(p.id), paintPicturePath(p.id));
    out.set(splashPictureKey(p.id), `${FOLDER}/${splashName(p.id)}.webp`);
  }
  return [...out].map(([key, path]) => ({ key, path }));
}

/** Fetches the paint pictures that are not loaded yet (all twelve are small); calls `then` once they are in. */
export function loadPaintArt(scene: Phaser.Scene, then: () => void): void {
  if (!PAINTED_PAINTS) return;
  loadPictures(scene, allPaintPictures(), then);
}
