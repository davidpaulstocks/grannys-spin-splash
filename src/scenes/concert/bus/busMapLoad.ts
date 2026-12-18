/** Fetching the map panels a ride needs: ahead of time from the Concert, and again (for any that are missing) as the ride's own scene loads. */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { prefetchPictures } from '../../../utils/artGate';
import { view } from '../../../utils/view';
import { nextPlaceId } from '../concertRules';
import { buildBusRoute, busMapModel, routePanels, type BusRoute } from './busMapRoute';

/** The route of the ride that leaves `fromId` on the screen as it is now (null when `fromId` is not on the map). */
export function routeFor(fromId: string, withChest: boolean): BusRoute | null {
  const model = busMapModel({ width: view.width, height: view.height }, view.portrait);
  const windowLength = model.wide ? view.width : view.height;
  return buildBusRoute(model, fromId, nextPlaceId(fromId), withChest, windowLength);
}

/** The pictures of the map's panels a route shows. */
export function routePictures(route: BusRoute): { key: string; path: string }[] {
  const wide = route.model.wide;
  return routePanels(route).map((index) => ({
    key: SPRITE_KEYS.mapSlice(wide, index),
    path: SPRITE_KEYS.mapSlicePath(wide, index),
  }));
}

/** Fetches, in the background, the panels of the ride that leaves `fromId` (a couple of small WebP files), so the bus never waits for them. */
export function prefetchBusMap(scene: Phaser.Scene, fromId: string): void {
  const route = routeFor(fromId, false);
  if (route) prefetchPictures(scene, routePictures(route));
}
