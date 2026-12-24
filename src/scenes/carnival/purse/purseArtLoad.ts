/**
 * The painted purse art (docs/PURSE_ART.md; files and sizes in `purseArt.data.ts`): fetched on demand,
 * a little after a world starts, never at start-up (the budget does not count it on that promise:
 * `tools/budget-check.ts`). Until each picture is in, the drawn stand-ins (`goldArt.ts`,
 * `unlock/spend/presentArt.ts`) are shown. Plus the pure rules of which chest state shows.
 */

import type Phaser from 'phaser';

import { PURSE_ART, type PurseArtFile } from './purseArt.data';

/** The chest's five states, emptiest first. */
export const CHEST_STATES: readonly PurseArtFile[] = [
  PURSE_ART.chest1,
  PURSE_ART.chest2,
  PURSE_ART.chest3,
  PURSE_ART.chest4,
  PURSE_ART.chest5,
];

/** The share of the bar where each state after the first begins: shut, ajar, open, overflowing, overflowing with bars and a bag. */
export const CHEST_FROM: readonly number[] = [0.2, 0.45, 0.7, 0.9];

/** Which chest state (0 to 4) shows at `share` of the bar; READY is always the fullest. */
export function chestState(share: number, ready = false): number {
  if (ready) return CHEST_STATES.length - 1;
  let i = 0;
  while (i < CHEST_FROM.length && share >= (CHEST_FROM[i] ?? 1)) i++;
  return i;
}

/** How long after a world starts the purse art is fetched, ms (out of the way of the world's own pictures). */
export const PURSE_ART_DELAY_MS = 1200;

/** Fetches every purse picture not yet in, on the scene's loader (never in `preload`, never at start-up). */
export function fetchPurseArt(scene: Phaser.Scene): void {
  let queued = false;
  for (const f of Object.values(PURSE_ART)) {
    if (scene.textures.exists(f.key)) continue;
    scene.load.image(f.key, f.path);
    queued = true;
  }
  if (queued && !scene.load.isLoading()) scene.load.start();
}

/** Whether every one of `files` is in. */
export function artReady(scene: Phaser.Scene, ...files: readonly PurseArtFile[]): boolean {
  return files.every((f) => scene.textures.exists(f.key));
}
