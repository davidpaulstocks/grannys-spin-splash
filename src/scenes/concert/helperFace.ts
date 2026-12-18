/**
 * The helper button's picture: the newest freed bandleader's face (a note before any is free). The
 * face is queued with the scene's own pictures so it is in before the first frame: fetched late it
 * made the button's icon swap from a note to a frog a moment after the scene opened (and, after a
 * reload, show either, depending on what had loaded).
 */

import type Phaser from 'phaser';

import { BANDLEADERS } from '../../entities/bandleader/bandleader.data';
import { queueGunArt } from '../../entities/gun/gunArtLoader';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import type { SaveData } from '../../types/save';
import { queuePicture } from '../../utils/onDemandArt';
import { nextBlasterOf } from './buyOffers';
import { freedCount, isComplete } from './concertState';

/** The place whose bandleader's face the helper button shows, or null before any place is free. */
export function helperFacePlace(save: SaveData): string | null {
  if (freedCount(save) < 1) return null;
  const newest = [...MAP_PLACES].reverse().find((p) => isComplete(save, p.id));
  return newest?.id ?? null;
}

/** The face's texture key, or null. */
export function helperFaceKey(save: SaveData): string | null {
  const place = helperFacePlace(save);
  return BANDLEADERS.find((l) => l.worldId === place)?.spriteKey ?? null;
}

/** Queues the face's picture and the next blaster's (the buy buttons' pictures) from `preload`. */
export function queueHelperFace(scene: Phaser.Scene, save: SaveData): void {
  const place = helperFacePlace(save);
  const def = BANDLEADERS.find((l) => l.worldId === place);
  if (def) queuePicture(scene, def.spriteKey, def.path);
  const next = nextBlasterOf(save);
  if (next) queueGunArt(scene, [next.gunId]);
}
