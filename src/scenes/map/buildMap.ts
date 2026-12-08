/**
 * Builds the map's pictures into one container: the slices, the colour layer over them, the road
 * and Granny, and a picture for every place, each as the save (and any reveal still to play) says.
 * With a reveal to play, the place just restored is still waiting and the one it opens still locked.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { isPlaceOpen, placeStars } from '../../systems/Journey';
import type { SaveData } from '../../types/save';
import type { MapSceneData } from '../../types/sceneData';
import { MapColour, type RestoredPlace } from './MapColour';
import type { MapModel } from './mapModel';
import { addEdges } from './mapEdges';
import { MapMist } from './MapMist';
import { MapPlace } from './MapPlace';
import { MapRoad } from './MapRoad';
import { removePlaceArt, type PlaceLook } from './placeArt';

export interface BuiltMap {
  readonly container: Phaser.GameObjects.Container;
  /** Null when the slices are not loaded: the map then has no colour layer. */
  readonly colour: MapColour | null;
  readonly road: MapRoad;
  readonly mist: MapMist;
  readonly places: ReadonlyMap<string, MapPlace>;
}

/** Makes the map's pictures. */
export function buildMap(
  scene: Phaser.Scene,
  model: MapModel,
  save: SaveData,
  data: MapSceneData,
): BuiltMap {
  const { restoredId, openedId } = data;
  const starsShown = (id: string): number => (id === restoredId ? 0 : placeStars(save, id));
  const lookOf = (id: string): PlaceLook =>
    !isPlaceOpen(save, id) || id === openedId ? 'locked' : starsShown(id) > 0 ? 'done' : 'open';
  const restored: RestoredPlace[] = MAP_PLACES.map((p) => ({
    id: p.id,
    stars: starsShown(p.id),
  })).filter((p) => p.stars > 0);

  const container = scene.add.container(0, 0);
  const keys = model.slices.map((s) => SPRITE_KEYS.mapSlice(model.wide, s.index));
  let colour: MapColour | null = null;
  if (keys.every((key) => scene.textures.exists(key))) {
    for (const slice of model.slices) {
      const image = scene.add
        .image(
          model.wide ? slice.offset : 0,
          model.wide ? 0 : slice.offset,
          keys[slice.index] ?? '',
        )
        .setOrigin(0, 0)
        .setDisplaySize(slice.width, slice.height);
      container.add(image);
    }
    colour = new MapColour(scene, container, model, keys);
    colour.setRestored(restored);
  }
  addEdges(scene, container, model, keys[0]);
  const mist = new MapMist(scene, container, model);
  const road = new MapRoad(scene, container);
  const places = new Map<string, MapPlace>();
  for (const point of model.places) {
    const id = point.id;
    places.set(
      id,
      new MapPlace(scene, container, id, point.x, point.y, lookOf(id), starsShown(id)),
    );
  }
  return { container, colour, road, mist, places };
}

/** Takes everything `buildMap` made off the scene: the pictures, the colour layer, the baked textures and the loaded slices. */
export function destroyMap(scene: Phaser.Scene, model: MapModel, built: BuiltMap): void {
  built.colour?.destroy();
  built.road.destroy();
  built.mist.destroy();
  for (const place of built.places.values()) place.destroy();
  built.container.destroy();
  removePlaceArt(scene);
  for (const slice of model.slices) {
    const key = SPRITE_KEYS.mapSlice(model.wide, slice.index);
    if (scene.textures.exists(key)) scene.textures.remove(key);
  }
}
