/**
 * The ends of the map melt into the page. A gradient strip lies over each end (opaque at the edge,
 * clear inward) so no hard edge shows where the map begins or ends. The ends are Cloud, the page's
 * colour, except the tall map's top, which is night sky: there the strip takes the sky's own colour,
 * sampled from the first slice's top rows, and a block of that colour is laid above it.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import type { MapModel } from './mapModel';
import { EDGE_ALONG_KEY, EDGE_DOWN_KEY } from './placeArtGradients';

/** Each end of the map melts into the page over this many logical px. */
const EDGE_LENGTH = 140;
/** The sky above the tall map's top edge is laid out this far past it. */
const SKY_EXTENT = 600;
/** How many pixel rows at a slice's top are averaged to find the sky's own colour. */
const SKY_SAMPLE_ROWS = 6;

type Origin = readonly [number, number];

/** Lays the end strips (and, for the tall map, the sky above its top) into the map's container. */
export function addEdges(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  model: MapModel,
  firstSliceKey: string | undefined,
): void {
  const strip = (
    key: string,
    at: readonly [number, number],
    size: readonly [number, number],
    tint: number,
    origin: Origin,
    flip: boolean,
  ): void => {
    const image = scene.add
      .image(at[0], at[1], key)
      .setOrigin(origin[0], origin[1])
      .setDisplaySize(size[0], size[1])
      .setTint(tint);
    if (model.wide) image.setFlipX(flip);
    else image.setFlipY(flip);
    container.add(image);
  };
  if (model.wide) {
    const size = [EDGE_LENGTH, model.thickness] as const;
    strip(EDGE_ALONG_KEY, [0, 0], size, COLOUR.cloud, [0, 0], false);
    strip(EDGE_ALONG_KEY, [model.length, 0], size, COLOUR.cloud, [1, 0], true);
    return;
  }
  const sky = firstSliceKey ? sampleTopRow(scene, firstSliceKey) : COLOUR.cloud;
  container.add(
    scene.add.rectangle(0, -SKY_EXTENT, model.thickness, SKY_EXTENT, sky).setOrigin(0, 0),
  );
  const size = [model.thickness, EDGE_LENGTH] as const;
  strip(EDGE_DOWN_KEY, [0, 0], size, sky, [0, 0], false);
  strip(EDGE_DOWN_KEY, [0, model.length], size, COLOUR.cloud, [0, 1], true);
}

/** The average colour of the top rows of a loaded picture, as 0xRRGGBB (Cloud where it cannot be read). */
function sampleTopRow(scene: Phaser.Scene, key: string): number {
  if (typeof document === 'undefined' || !scene.textures.exists(key)) return COLOUR.cloud;
  const source = scene.textures.get(key).getSourceImage() as CanvasImageSource & {
    width: number;
    height: number;
  };
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || !source.width) return COLOUR.cloud;
  ctx.drawImage(source, 0, 0, source.width, SKY_SAMPLE_ROWS, 0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
  return (r << 16) | (g << 8) | b;
}
