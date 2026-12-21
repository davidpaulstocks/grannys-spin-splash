/**
 * Soft fades along the map's long sides, so that when the view zooms out past them the painting
 * melts into the page instead of ending in a hard edge (the map's own ends already do: `mapEdges`).
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import type { MapModel } from '../../map/mapModel';
import { EDGE_ALONG_KEY, EDGE_DOWN_KEY } from '../../map/placeArtGradients';
import { SIDE_FADE_PX } from './mapMoment.data';

/** Lays a Cloud fade along each long side of the map (top and bottom of the wide map, left and right of the tall one). */
export function addSideFades(
  scene: Phaser.Scene,
  model: MapModel,
  addToMap: (object: Phaser.GameObjects.GameObject) => void,
): void {
  const strip = (
    key: string,
    x: number,
    y: number,
    w: number,
    h: number,
    ox: number,
    oy: number,
    flip: boolean,
  ): void => {
    if (!scene.textures.exists(key)) return;
    const image = scene.add
      .image(x, y, key)
      .setOrigin(ox, oy)
      .setDisplaySize(w, h)
      .setTint(COLOUR.cloud);
    if (model.wide) image.setFlipY(flip);
    else image.setFlipX(flip);
    addToMap(image);
    image.parentContainer?.moveTo(image, 1); // above the painting, under the road and the places
  };
  if (model.wide) {
    strip(EDGE_DOWN_KEY, 0, 0, model.length, SIDE_FADE_PX, 0, 0, false);
    strip(EDGE_DOWN_KEY, 0, model.thickness, model.length, SIDE_FADE_PX, 0, 1, true);
  } else {
    strip(EDGE_ALONG_KEY, 0, 0, SIDE_FADE_PX, model.length, 0, 0, false);
    strip(EDGE_ALONG_KEY, model.thickness, 0, SIDE_FADE_PX, model.length, 1, 0, true);
  }
}
