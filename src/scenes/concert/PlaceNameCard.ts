/**
 * The short name card a new place opens with: its small picture, a NEW flag and its name for about
 * a second, with no tap needed (the stepping into a place after the Garden, which used to start
 * with nothing to say where the player was).
 */

import type Phaser from 'phaser';

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { preloadWorldThumb } from '../../entities/world/worldBackgrounds';
import { showNews } from '../game/NewsCard';
import { PLACE_CARD_HOLD_MS, PLACE_CARD_ROW } from './placeCard.data';
import { placeCardDue } from './placeCardRules';
import { takeSkipPlaceCard } from './playCarry';

/** Shows the card for `placeId` when it is due (not the Garden, not a first launch, not a place already freed). */
export function showPlaceName(scene: Phaser.Scene, placeId: string, complete: boolean): void {
  // The ride that brought the player here already named the place on arrival.
  if (takeSkipPlaceCard()) return;
  const index = MAP_PLACES.findIndex((p) => p.id === placeId);
  if (!placeCardDue(index, complete)) return;
  preloadWorldThumb(scene, placeId);
  const show = (): void => {
    if (scene.sys.isActive())
      showNews(scene, { world: placeId }, PLACE_CARD_ROW, PLACE_CARD_HOLD_MS);
  };
  if (scene.load.list.size === 0) {
    show();
    return;
  }
  // The small picture is a few KB: the card waits for it, but never past its own short grace.
  scene.load.once('complete', show);
  scene.load.start();
}
