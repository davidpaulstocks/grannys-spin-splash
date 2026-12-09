/**
 * The pictures a place needs before it can be shown or walked to (pure data, unit-tested): its
 * show's backdrop for the way the screen is held, the bandleader and cage, the Dry-lings, the
 * visitors of its cast, the watering can and (until the place has been restored) the chest; and
 * the map's painted panels around a place. The scene that is leaving fetches these before it goes
 * (`utils/artGate.ts`), and a show fetches the next place's in the background while it plays.
 */

import { SPRITE_KEYS } from '../../assets/keys';
import { bandleaderFor, leaderPictures } from '../../entities/bandleader/bandleader.data';
import { drylingPicture } from '../../entities/dryling/dryling.data';
import { smallDrylingFor } from '../../entities/dryling/drylingRules';
import { VISITOR_ART_READY } from '../../entities/visitor/visitorArt.data';
import { castFor } from '../../entities/visitor/visitorSchedule';
import { backdropPicture } from '../../entities/world/worldBackgrounds';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { initialPanels } from '../map/panelRules';
import { along, buildMapModel, type MapViewSize } from '../map/mapModel';
import type { ArtPicture } from '../../utils/artGate';

/** The painted cage layers and padlock (the same files as `cageArt.CAGE_PICTURES`) and the chest's two pictures (`ShowChest.CHEST_PICTURES`), named here so this file stays free of Phaser. */
const asPicture = (id: string): ArtPicture => ({
  key: SPRITE_KEYS.mapObject(id),
  path: SPRITE_KEYS.mapObjectPath(id),
});
const CAGE_PICTURES = ['cage_back', 'cage_front', 'padlock'].map(asPicture);
const CHEST_PICTURES = ['chest_closed', 'chest_open'].map(asPicture);

/** What a place's show needs, for a screen held `portrait` or not. */
export interface PlaceArtOptions {
  readonly portrait: boolean;
  /** The place has been restored before (no chest is opened). */
  readonly restored: boolean;
  /** Its bandleader is out of its cage (no cage is drawn). */
  readonly freed: boolean;
}

/** The pictures of a place's show: backdrop first, then everything else it fetches when it opens. Each key once. */
export function placePictures(worldId: string, o: PlaceArtOptions): readonly ArtPicture[] {
  const list: ArtPicture[] = [];
  const backdrop = backdropPicture(worldId, o.portrait);
  if (backdrop) list.push(backdrop);
  const leader = bandleaderFor(worldId);
  if (leader) list.push(...leaderPictures(leader, !o.freed));
  if (!o.freed) list.push(...CAGE_PICTURES);
  for (const d of [drylingPicture(smallDrylingFor(worldId)), drylingPicture('boss')]) {
    list.push({ key: d.key, path: d.path });
  }
  list.push({
    key: SPRITE_KEYS.mapObject('watering_can'),
    path: SPRITE_KEYS.mapObjectPath('watering_can'),
  });
  if (!o.restored) list.push(...CHEST_PICTURES);
  for (const id of castFor(worldId)) {
    if (VISITOR_ART_READY.includes(id)) {
      list.push({ key: SPRITE_KEYS.visitor(id), path: SPRITE_KEYS.visitorPath(id) });
    }
  }
  return [...new Map(list.map((p) => [p.key, p])).values()];
}

/** The map panels (as pictures) around where a place stands, for a screen of `size` (wide when held sideways). */
export function mapPanelPictures(
  placeId: string,
  wide: boolean,
  size: MapViewSize,
): readonly ArtPicture[] {
  const model = buildMapModel(wide, size);
  const point = model.places.find((p) => p.id === placeId);
  if (!point) return [];
  const window = wide ? size.width : size.height;
  return initialPanels(model, along(model, point), window).map((index) => ({
    key: SPRITE_KEYS.mapSlice(wide, index),
    path: SPRITE_KEYS.mapSlicePath(wide, index),
  }));
}

/** The place after `placeId` on the journey, or the same place at the end of it: where the next show may be. */
export function nextPlaceAfter(placeId: string): string {
  const at = MAP_PLACES.findIndex((p) => p.id === placeId);
  return MAP_PLACES[at + 1]?.id ?? placeId;
}
