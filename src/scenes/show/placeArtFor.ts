/**
 * `placeArt.ts` for the screen and the save as they are now: what to fetch before leaving for a
 * place's show, and for the map after a show of `placeId` (the panels around that place, where
 * Granny stands, and around the place she walks to next).
 */

import type Phaser from 'phaser';

import { prefetchPictures, type ArtPicture } from '../../utils/artGate';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import { view } from '../../utils/view';
import { isFreed, isRestored, nextPlace } from '../../systems/Journey';
import { saveManager } from '../../systems/SaveManager';
import { rigArtFor } from './rig/BarrelRig';
import { rigKindFor } from './rig/rigRules';
import { mapPanelPictures, nextPlaceAfter, placePictures } from './placeArt';

/** The pictures of `worldId`'s show for the screen as it is held now. */
export function showArtFor(worldId: string): readonly ArtPicture[] {
  const save = saveManager.load();
  const pictures = placePictures(worldId, {
    portrait: view.portrait,
    restored: isRestored(save, worldId),
    freed: isFreed(save, worldId),
  });
  // The blaster's rear view is fetched by the show's own preload: it was still missing at the seam after a purchase.
  const gun = GUN_DEFS.find((g) => g.id === save.selectedGunId);
  if (!gun) return pictures;
  const rig = rigArtFor(gun.id, rigKindFor(gun.rarity));
  return pictures.some((p) => p.key === rig.key) ? pictures : [...pictures, rig];
}

/** The map panels the map will need after a show of `placeId`: around it and around where Granny goes next. */
export function mapArtAfter(placeId: string): readonly ArtPicture[] {
  const size = { width: view.width, height: view.height };
  const wide = !view.portrait;
  const next = nextPlace(saveManager.load()) ?? nextPlaceAfter(placeId);
  return [...mapPanelPictures(placeId, wide, size), ...mapPanelPictures(next, wide, size)];
}

/** What to fetch before the show of `currentWorld` leaves for `key`: the next show's pictures, or the map's panels. */
export function leaveArt(
  key: string,
  targetWorld: string,
  currentWorld: string,
): readonly ArtPicture[] {
  if (key === 'ShowScene') return showArtFor(targetWorld);
  return key === 'MapScene' ? mapArtAfter(currentWorld) : [];
}

/** The next place's pictures start to be fetched this long after GO, ms, so the show's own start is not slowed. */
export const PREFETCH_AHEAD_MS = 3000;

/** While a show plays: the next place's show pictures and the map panels around it and this place are fetched in the background. */
export function prefetchAhead(scene: Phaser.Scene, worldId: string, finale: boolean): void {
  if (finale) return;
  prefetchPictures(scene, [...showArtFor(nextPlaceAfter(worldId)), ...mapArtAfter(worldId)]);
}
