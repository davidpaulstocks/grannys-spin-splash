/**
 * The Blender-made pictures of the stand-ins: fetched behind the play or when first wanted, never at
 * start-up. A paint-over goes INTO the baked canvas it replaces, so every picture already on screen
 * changes with it and nothing is measured again.
 */

import type Phaser from 'phaser';

import { textureIsLive } from '../../../utils/bake';
import { queuePicture } from '../../../utils/onDemandArt';
import {
  FAIR_CLOUDS,
  PAINTED_STANDINS_ON,
  PAINT_OVERS,
  RAIN_CLOUDS,
  type PaintOver,
} from './standins.data';

const DONE = 'standIn';

function paintOver(scene: Phaser.Scene, p: PaintOver): void {
  if (!textureIsLive(scene, p.key) || !textureIsLive(scene, p.over)) return;
  const tex = scene.textures.get(p.over) as Phaser.Textures.CanvasTexture;
  const {
    width: w,
    height: h,
    customData,
  } = tex as unknown as {
    width: number;
    height: number;
    customData: Record<string, unknown>;
  };
  if (customData[DONE] || typeof tex.getContext !== 'function') return;
  const pic = scene.textures.get(p.key).getSourceImage() as HTMLImageElement;
  const k = Math.min(w / pic.width, h / pic.height) * p.share;
  const c = tex.getContext();
  c.clearRect(0, 0, w, h);
  c.imageSmoothingQuality = 'high';
  c.drawImage(
    pic,
    (w - pic.width * k) / 2,
    (h - pic.height * k) / 2,
    pic.width * k,
    pic.height * k,
  );
  customData[DONE] = true;
  tex.refresh();
}

/** Paints every fetched picture over its baked shape (each once; call again whenever either may be new). */
export function paintStandIns(scene: Phaser.Scene): void {
  if (PAINTED_STANDINS_ON) for (const p of PAINT_OVERS) paintOver(scene, p);
}

/** Queues the paint-overs on the scene's loader; each is painted as it arrives. */
export function queueStandIns(scene: Phaser.Scene): void {
  if (!PAINTED_STANDINS_ON) return;
  for (const p of PAINT_OVERS) {
    if (scene.textures.exists(p.key)) continue;
    scene.load.once(`filecomplete-image-${p.key}`, () => paintOver(scene, p));
    queuePicture(scene, p.key, p.path);
  }
  paintStandIns(scene);
}

const asked = new WeakSet<Phaser.Scene>();

/** Fetches the clouds, once a scene: call when a launcher that throws rain is first aimed or lands. */
export function wantClouds(scene: Phaser.Scene): void {
  if (!PAINTED_STANDINS_ON || asked.has(scene)) return;
  asked.add(scene);
  for (const p of [...RAIN_CLOUDS, ...FAIR_CLOUDS]) queuePicture(scene, p.key, p.path);
  if (scene.load.list.size > 0 && !scene.load.isLoading()) scene.load.start();
}

/** The `i`th picture of a set of clouds, or null until it has arrived. */
export function cloudKey(
  scene: Phaser.Scene,
  set: readonly { readonly key: string }[],
  i: number,
): string | null {
  const key = set[i % set.length]?.key;
  return key && textureIsLive(scene, key) ? key : null;
}
