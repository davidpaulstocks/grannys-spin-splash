/** What the map moment needs for one ride: its model, route, riders and pictures, and fetching them ahead of the bus. */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import type { MapModel } from '../../map/mapModel';
import { CAGE_PICTURES } from '../../show/cageArt';
import { prefetchPictures } from '../../../utils/artGate';
import { view } from '../../../utils/view';
import type { SaveData } from '../../../types/save';
import { BUS_TOP_ART, BUS_TOP_READY } from '../../concert/bus/busMap.data';
import { buildBusRoute, busMapModel, type BusRoute } from '../../concert/bus/busMapRoute';
import { nextRestorePlace } from '../restoreState';
import { dueInputFor, mapMomentDue, ridersFor } from './mapMomentRules';

/** A picture to fetch. */
export interface MomentPicture {
  readonly key: string;
  readonly path: string;
}

/** Every picture the moment needs: all the map's panels, the riders, the next place's sad bandleader and the cage. */
export function momentPictures(
  model: MapModel,
  riders: readonly string[],
  toId: string,
  busPicture: MomentPicture,
): readonly MomentPicture[] {
  const list: MomentPicture[] = model.slices.map((slice) => ({
    key: SPRITE_KEYS.mapSlice(model.wide, slice.index),
    path: SPRITE_KEYS.mapSlicePath(model.wide, slice.index),
  }));
  list.push(busPicture, ...CAGE_PICTURES);
  for (const id of riders) {
    const leader = bandleaderFor(id);
    if (leader) list.push({ key: leader.spriteKey, path: leader.path });
  }
  const captive = bandleaderFor(toId);
  if (captive) list.push({ key: captive.sadKey, path: captive.sadPath });
  return list;
}

/** The ride, and what it needs to be fetched. */
export interface MomentPlan {
  readonly route: BusRoute;
  readonly riders: readonly string[];
  readonly pictures: readonly MomentPicture[];
}

/** The plan for the bus leaving `fromId` for `toId` on the screen as it is now; null when `fromId` is not on the map. */
export function momentPlan(save: SaveData, fromId: string, toId: string): MomentPlan | null {
  const model = busMapModel({ width: view.width, height: view.height }, view.portrait);
  const windowLength = model.wide ? view.width : view.height;
  const route = buildBusRoute(model, fromId, toId, false, windowLength);
  if (!route) return null;
  const riders = ridersFor(save, fromId);
  const bus: MomentPicture = BUS_TOP_READY ? BUS_TOP_ART : { key: '', path: '' };
  const pictures = momentPictures(model, riders, toId, bus).filter((p) => p.key !== '');
  return { route, riders, pictures };
}

/** Fetches the moment's pictures in the background, once a place's bandleader is back and the moment is going to be due at the bus. */
export function prefetchMapMoment(scene: Phaser.Scene, save: SaveData, fromId: string): void {
  const toId = nextRestorePlace(fromId);
  if (!mapMomentDue(dueInputFor(save, fromId, toId)) || toId === null) return;
  const plan = momentPlan(save, fromId, toId);
  if (plan) prefetchPictures(scene, plan.pictures);
}
