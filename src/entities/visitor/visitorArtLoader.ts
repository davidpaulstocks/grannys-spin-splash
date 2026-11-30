/**
 * Loads the painted pictures of a venue's visitors when that venue is played
 * (2026-11-30), not every venue's at start-up: with twenty-five worlds the
 * casts would not fit in the first download. A visitor whose picture has not
 * arrived when it comes on is drawn with its stand-in (VisitorBody.ts); the
 * first visitor of a gig comes seconds after the gig opens, so in practice
 * the pictures are there.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { VISITOR_ART_READY } from './visitorArt.data';
import { castFor } from './visitorSchedule';

/** Queues the painted pictures of `venueId`'s cast that are not loaded yet; returns how many. For a scene's preload. */
export function queueVisitorArt(scene: Phaser.Scene, venueId: string): number {
  let queued = 0;
  for (const id of castFor(venueId)) {
    if (!VISITOR_ART_READY.includes(id) || scene.textures.exists(SPRITE_KEYS.visitor(id))) continue;
    scene.load.image(SPRITE_KEYS.visitor(id), SPRITE_KEYS.visitorPath(id));
    queued++;
  }
  return queued;
}

/** Fetches `venueId`'s visitor pictures in the background, from a scene that is already running. */
export function fetchVisitorArt(scene: Phaser.Scene, venueId: string): void {
  if (queueVisitorArt(scene, venueId) > 0) scene.load.start();
}
