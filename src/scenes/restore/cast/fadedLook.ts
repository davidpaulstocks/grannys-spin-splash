/**
 * The faded look of a musician (lane 3): a pale disc with a dashed outline and, on it, a pencil
 * sketch of the instrument's picture. Drawn over the spinner, which fades in under it as soak
 * rises. The disc is baked once and scaled; each instrument's sketch is made once through
 * `addSketchTexture` and shared by every seat that holds that instrument.
 */

import Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { MAP_LOOK } from '../../show/sketch';
import { addSketchTexture, type PictureSource } from '../../show/sketchTexture';
import { RESTORE_DEPTH } from '../restore.data';
import { FADED_DISC, FADED_DISC_KEY, SKETCH_KEY_PREFIX, SKETCH_SIDE_PX } from './cast.data';

/** Bakes the shared pale disc (a no-op after the first time). */
function bakeDisc(scene: Phaser.Scene): void {
  const r = FADED_DISC.refRadiusPx;
  bakeGraphics(scene, FADED_DISC_KEY, r + FADED_DISC.outlinePx, (g) => {
    g.fillStyle(COLOUR.cloud, FADED_DISC.discAlpha).fillCircle(0, 0, r);
    // A faint solid rim under the dashes, so the disc holds its edge on bright wood and sky.
    g.lineStyle(FADED_DISC.rimPx, COLOUR.ink, FADED_DISC.rimAlpha).strokeCircle(0, 0, r);
    g.lineStyle(FADED_DISC.outlinePx, COLOUR.ink, 1);
    const step = (Math.PI * 2) / FADED_DISC.dashes;
    for (let i = 0; i < FADED_DISC.dashes; i++) {
      g.beginPath();
      g.arc(0, 0, r, i * step, i * step + step / 2);
      g.strokePath();
    }
  });
}

/** The key of the sketch of picture `pictureKey`, made on first ask; null when the picture is not loaded or there is no canvas. */
export function sketchKeyFor(scene: Phaser.Scene, pictureKey: string | undefined): string | null {
  if (!pictureKey || !scene.textures.exists(pictureKey)) return null;
  const key = SKETCH_KEY_PREFIX + pictureKey;
  if (scene.textures.exists(key)) return key;
  const source = scene.textures.get(pictureKey).getSourceImage() as PictureSource;
  return addSketchTexture(scene, key, source, SKETCH_SIDE_PX, SKETCH_SIDE_PX, 'stretch', MAP_LOOK)
    ? key
    : null;
}

/** One musician's faded look: a container over the seat holding the disc and the instrument's sketch. */
export function createFadedLook(
  scene: Phaser.Scene,
  x: number,
  y: number,
  discRadius: number,
  pictureSize: number,
  pictureKey: string | undefined,
): Phaser.GameObjects.Container {
  bakeDisc(scene);
  const disc = addBaked(scene, FADED_DISC_KEY);
  disc.setScale(disc.scaleX * (discRadius / FADED_DISC.refRadiusPx));
  const parts: Phaser.GameObjects.GameObject[] = [disc];
  const sketch = sketchKeyFor(scene, pictureKey);
  if (sketch) parts.push(scene.add.image(0, 0, sketch).setDisplaySize(pictureSize, pictureSize));
  const look = scene.add.container(x, y, parts);
  look.setDepth(RESTORE_DEPTH.cast + 0.5);
  return look;
}
