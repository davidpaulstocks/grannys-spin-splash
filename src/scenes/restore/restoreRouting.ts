/** Where a launch goes when the Colour-In Tour is on (pure, unit-tested). */

import { DEFAULT_WORLD_ID } from '../../entities/world/world.data';
import type { SaveData } from '../../types/save';
import { currentRestorePlace } from './restoreState';

export const RESTORE_SCENE = 'RestoreScene';

/** What `RestoreScene` is started with. */
export interface RestoreSceneData {
  readonly worldId: string;
  readonly grannyId?: string;
  readonly gunId?: string;
  /** True when the bus brought the player here: play carries on (Poki is not told a second start). */
  readonly carried?: boolean;
}

/**
 * The place a launch opens: the one a test link names (`?restoreplace=`), else the Garden on a
 * first-ever launch, else the tour's current place.
 */
export function restorePlaceFor(save: SaveData, linked: string | null = null): string {
  if (linked !== null) return linked;
  return save.hasPlayed ? currentRestorePlace(save) : DEFAULT_WORLD_ID;
}

/** The data a launch starts `RestoreScene` with. */
export function restoreLaunchData(save: SaveData, linked: string | null = null): RestoreSceneData {
  return {
    worldId: restorePlaceFor(save, linked),
    grannyId: save.selectedGrannyId,
    gunId: save.selectedGunId,
  };
}
