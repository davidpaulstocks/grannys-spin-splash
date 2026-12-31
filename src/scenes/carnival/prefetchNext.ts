/** Between worlds there is never a blank screen: the next world's painting is fetched in the background while this one plays. */

import type Phaser from 'phaser';

import { addPictureDecoded } from '../../utils/decodeAhead';
import { view } from '../../utils/view';
import {
  backdropPicture,
  drawWorldBackground,
  loadedBackgroundKey,
  preloadWorldBackground,
  preloadWorldThumb,
} from '../../entities/world/worldBackgrounds';
import { fetchCovers } from '../../worldflash/curtainDoor';
import { coldOpenOn } from './coldopen/coldOpenArm';
import { queueColdOpenArt } from './coldopen/coldOpenLoad';
import { fetchStage } from './warm/backstageGate';
import { loadPack } from './worlds/worldPacks';

export { whenBackstage } from './warm/backstageGate';

/** How long into a world the next one's backdrop starts to be fetched (the world's own pictures go first), ms. */
export const PREFETCH_DELAY_MS = 2500;

/** Asks for the next world's code: its gang's pack, and its stage where the 3D plays. Nothing for what is here; what failed is tried again. */
export function fetchNextCode(nextId: string): void {
  void loadPack(nextId);
  fetchStage(nextId);
  void fetchCovers();
}

/** Queues the next world's small picture now and, a little later, fetches its backdrop and its code (its gang's pack, and its stage where the 3D plays; a no-op with no next world). */
export function prefetchNextWorld(scene: Phaser.Scene, nextId: string): void {
  if (!nextId) return;
  preloadWorldThumb(scene, nextId);
  scene.time.delayedCall(PREFETCH_DELAY_MS, () => {
    if (!scene.sys.isActive()) return;
    fetchNextCode(nextId);
    // Decoded off the game's thread (the loader's way stalls a frame of the wave being played).
    const asset = backdropPicture(nextId, view.portrait);
    if (asset)
      addPictureDecoded(scene, asset.key, asset.path, () => {
        preloadWorldBackground(scene, nextId);
        if (scene.load.list.size > 0 && !scene.load.isLoading()) scene.load.start();
      });
  });
}

/** What a world's first load asks for besides its own pictures: the cold open's art, and the next world's picture ahead of time. */
export function queueWorldExtras(scene: Phaser.Scene, nextId: string): void {
  if (coldOpenOn()) queueColdOpenArt(scene);
  prefetchNextWorld(scene, nextId);
}

/**
 * Called before the art gate: when this world's painting is already in (fetched while the last world played),
 * it is drawn at once and the painted loading screen is not shown, so the change of world is never a blank
 * page. Returns true when that was done (the gate then waits quietly).
 */
export function earlyBackdrop(scene: Phaser.Scene, placeId: string): boolean {
  if (!loadedBackgroundKey(scene, placeId)) return false;
  drawWorldBackground(scene, placeId);
  return true;
}
