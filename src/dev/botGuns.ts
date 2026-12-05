/** Dev-only: fetches the gun pictures the balance bot is about to play with (botSim.ts). */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { fetchGunArt } from '../entities/gun/gunArtLoader';

const POLL_MS = 50;
const MAX_POLLS = 400;

/**
 * Fetches the pictures of guns that are not loaded yet (only the guns owned are, since 2026-12-04)
 * and waits for them, driving the frame loop itself unless `isStopped` says the game's own loop is
 * running. A gig started with a gun whose picture is missing would stop to load it and miss the
 * bot's start.
 */
export async function loadGunArt(
  game: Phaser.Game,
  ids: readonly string[],
  isStopped: () => boolean,
): Promise<void> {
  const scene = game.scene.getScenes(true)[0];
  if (!scene) return;
  const wanted = [...new Set(ids)];
  const missing = (): boolean => wanted.some((id) => !game.textures.exists(SPRITE_KEYS.gun(id)));
  if (!missing()) return;
  fetchGunArt(scene, wanted);
  for (let i = 0; i < MAX_POLLS && missing(); i++) {
    if (!isStopped()) game.loop.step(performance.now());
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
  if (missing()) throw new Error('gun pictures did not load');
}
