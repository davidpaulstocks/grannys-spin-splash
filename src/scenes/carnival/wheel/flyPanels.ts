/**
 * The painted map's panels for the aeroplane's flight: which are wanted for a hop from one place to
 * another, queued on a scene's loader (destination first, then the start, then those between), and which
 * are in. Panels are the map's own (`SPRITE_KEYS.mapSlice`), so a map already loaded is reused.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { flyScales, mapGeo, panelsFor, placePx, type MapGeo } from './flyRules';

/** Keys this module asked for, removed again when the flight is over (a panel is a few MB of graphics memory). */
const owned = new Set<string>();

/** The map to fly over on a screen of `w` by `h`: the tall one upright, the wide one sideways. */
export const geoFor = (w: number, h: number): MapGeo => mapGeo(w > h);

/** The panel indexes a hop from `fromId` to `toId` needs on a screen of `w` by `h`, or null when a place is not on the map. */
export function neededPanels(fromId: string, toId: string, w: number, h: number): readonly number[] | null {
  const g = geoFor(w, h);
  const a = placePx(g, fromId);
  const b = placePx(g, toId);
  if (!a || !b) return null;
  const reach = (g.wide ? w : h) / (2 * flyScales(g, w, h).high);
  return panelsFor(g, a, b, reach);
}

/** Queues the panels for the hop (those not in or queued); the caller starts the loader. Returns the indexes. */
export function queueFlightPanels(scene: Phaser.Scene, fromId: string, toId: string, w: number, h: number): readonly number[] {
  const need = neededPanels(fromId, toId, w, h);
  if (!need) return [];
  const wide = w > h;
  for (const i of need) {
    const key = SPRITE_KEYS.mapSlice(wide, i);
    if (scene.textures.exists(key)) continue;
    owned.add(key);
    scene.load.image(key, SPRITE_KEYS.mapSlicePath(wide, i));
  }
  return need;
}

/** True when panel `i` is loaded. */
export const panelIn = (scene: Phaser.Scene, wide: boolean, i: number): boolean =>
  scene.textures.exists(SPRITE_KEYS.mapSlice(wide, i));

/** Drops the panels this module fetched (the flight is over). */
export function dropFlightPanels(scene: Phaser.Scene): void {
  for (const key of owned) if (scene.textures.exists(key)) scene.textures.remove(key);
  owned.clear();
}
