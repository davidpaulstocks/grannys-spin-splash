/**
 * Builds the map's pictures into one container: the painted panels (as many as are loaded; the
 * rest join later), the colour layer over them, the road and the trail, and a picture for every
 * place, each as the save (and any reveal still to play) says. With a reveal to play, the place
 * just restored is still waiting and the one it opens still for later.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import type { SaveData } from '../../types/save';
import type { MapSceneData } from '../../types/sceneData';
import { MapColour, type RestoredPlace } from './MapColour';
import type { MapModel } from './mapModel';
import { addEdges } from './mapEdges';
import { MapPlace } from './MapPlace';
import { MapRoad } from './MapRoad';
import { removePlaceArt } from './placeArt';
import { placeLookFor, starsShown } from './placeStates';
import { MapTrail } from './MapTrail';

export interface BuiltMap {
  readonly container: Phaser.GameObjects.Container;
  /** The painted panels and their dry layers, under everything else: panels fetched later are added here. */
  readonly art: Phaser.GameObjects.Container;
  /** The colour layer; panels join it as they load. */
  readonly colour: MapColour | null;
  readonly road: MapRoad;
  readonly trail: MapTrail;
  readonly places: ReadonlyMap<string, MapPlace>;
  /** Puts panel `index` on the map if its picture is loaded and it is not there yet; true if it was added. */
  addPanel(index: number): boolean;
}

/** Makes the map's pictures: the panels already loaded now, the rest as `addPanel` is called. */
export function buildMap(
  scene: Phaser.Scene,
  model: MapModel,
  save: SaveData,
  data: MapSceneData,
): BuiltMap {
  const over = { restoredId: data.restoredId, openedId: data.openedId };
  const restored: RestoredPlace[] = MAP_PLACES.map((p) => ({
    id: p.id,
    stars: starsShown(save, p.id, over),
  })).filter((p) => p.stars > 0);

  const container = scene.add.container(0, 0);
  const art = scene.add.container(0, 0);
  container.add(art);
  const keyOf = (index: number): string => SPRITE_KEYS.mapSlice(model.wide, index);
  const colour = new MapColour(scene, art, model);
  colour.setRestored(restored);
  const added = new Set<number>();
  const addPanel = (index: number): boolean => {
    const slice = model.slices[index];
    if (!slice || added.has(index) || !scene.textures.exists(keyOf(index))) return false;
    added.add(index);
    const image = scene.add
      .image(model.wide ? slice.offset : 0, model.wide ? 0 : slice.offset, keyOf(index))
      .setOrigin(0, 0)
      .setDisplaySize(slice.width, slice.height);
    art.add(image);
    colour.addPanel(slice, keyOf(index));
    return true;
  };
  for (const slice of model.slices) addPanel(slice.index);
  addEdges(scene, container, model, scene.textures.exists(keyOf(0)) ? keyOf(0) : undefined);
  const road = new MapRoad(scene, container);
  const trail = new MapTrail(scene, container, model);
  const places = new Map<string, MapPlace>();
  for (const point of model.places) {
    const id = point.id;
    places.set(
      id,
      new MapPlace(
        scene,
        container,
        id,
        point.x,
        point.y,
        placeLookFor(save, id, over),
        starsShown(save, id, over),
      ),
    );
  }
  return { container, art, colour, road, trail, places, addPanel };
}

/** Takes everything `buildMap` made off the scene: the pictures, the colour layer, the baked textures and the loaded slices. */
export function destroyMap(scene: Phaser.Scene, model: MapModel, built: BuiltMap): void {
  built.colour?.destroy();
  built.road.destroy();
  built.trail.destroy();
  for (const place of built.places.values()) place.destroy();
  built.container.destroy();
  removePlaceArt(scene);
  for (const slice of model.slices) {
    const key = SPRITE_KEYS.mapSlice(model.wide, slice.index);
    if (scene.textures.exists(key)) scene.textures.remove(key);
  }
}
