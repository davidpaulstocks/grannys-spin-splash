/**
 * Builds the rescued row for a show (the freed leaders from the save, in journey order) and queues
 * their pictures. The Grand Finale has all twenty-five on its wall already and gets no row.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { isFreed } from '../../../systems/Journey';
import { saveManager } from '../../../systems/SaveManager';
import { queuePicture } from '../../../utils/onDemandArt';
import { view } from '../../../utils/view';
import { leaderSpot, wallBottomFor } from '../leaderRules';
import { rescuedOrder, rowCap, type RowFrame } from './rescuedRules';
import { ShowRescuedRow } from './ShowRescuedRow';

const JOURNEY = MAP_PLACES.map((p) => p.id);

/** The freed leaders of other places, newest first, from the player's save. */
export function freedOthers(worldId: string): readonly string[] {
  const save = saveManager.load();
  return rescuedOrder(JOURNEY, worldId, (id) => isFreed(save, id));
}

/** Queues the pictures of the leaders the row may show (call from `preload`; fewer on a phone). */
export function queueRescuedPictures(scene: Phaser.Scene, worldId: string): void {
  const cap = rowCap({ grannyX: 0, viewRight: 0, portrait: view.portrait, lowPower: LOW_POWER });
  for (const id of freedOthers(worldId).slice(0, cap)) {
    const def = bandleaderFor(id);
    if (def) queuePicture(scene, def.spriteKey, def.path);
  }
}

/** The row for the show of `worldId`, Granny standing at `grannyX`; null in the Grand Finale. */
export function buildRescuedRow(
  scene: Phaser.Scene,
  worldId: string,
  grannyX: number,
  celebration: boolean,
): ShowRescuedRow | null {
  if (celebration) return null;
  const frame: RowFrame = {
    grannyX,
    viewRight: view.right,
    portrait: view.portrait,
    lowPower: LOW_POWER,
  };
  return new ShowRescuedRow(
    scene,
    frame,
    leaderSpot(wallBottomFor(worldId)).footY,
    freedOthers(worldId),
  );
}
