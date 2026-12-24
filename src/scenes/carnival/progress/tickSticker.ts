/**
 * The tick, as a sticker (the owner, 2026-12-24: "there is a tick which we need to replace with one of
 * the new stickers"). Every tick drawn in play and in the Line-Up asks here for its picture: the
 * painted tick sticker once it is loaded (the sticker set `public/sprites/ui/stickers2/`, converted by
 * the stickers helper, under `TICK_STICKER_KEY`), else the tick that was drawn there before, at the
 * same size on screen. Kept apart from `progress/stickers/` so the two branches merge cleanly: when
 * the sticker set lands, only `TICK_STICKER_KEY` may need to match its key.
 */

import type Phaser from 'phaser';

/** The painted tick sticker's texture key (stickers2's tick). */
export const TICK_STICKER_KEY = 'sticker2-tick';
/** Its file (the stickers load it in play; the Line-Up asks for it too, so its ticks wear it from a cold start). */
export const TICK_STICKER_PATH = 'sprites/ui/stickers2/tick.webp';

/** The tick's picture and scale for one drawn as `fallbackKey` at `fallbackScale`: the sticker at the same size once it is in. */
export function tickPicture(
  scene: Phaser.Scene,
  fallbackKey: string,
  fallbackScale: number,
): { key: string; scale: number } {
  const tx = scene.textures;
  if (!tx.exists(TICK_STICKER_KEY) || !tx.exists(fallbackKey))
    return { key: fallbackKey, scale: fallbackScale };
  const was = tx.getFrame(fallbackKey);
  const now = tx.getFrame(TICK_STICKER_KEY);
  const size = (f: Phaser.Textures.Frame | null): number =>
    f ? Math.max(f.realWidth, f.realHeight) : 0;
  const s = size(now);
  return s > 0
    ? { key: TICK_STICKER_KEY, scale: (fallbackScale * size(was)) / s }
    : { key: fallbackKey, scale: fallbackScale };
}

/** Puts the tick picture on image `img` (drawn as `fallbackKey` at `fallbackScale`); returns the scale used. */
export function wearTick(
  img: Phaser.GameObjects.Image,
  fallbackKey: string,
  fallbackScale: number,
): number {
  const t = tickPicture(img.scene, fallbackKey, fallbackScale);
  if (img.texture.key !== t.key) img.setTexture(t.key);
  img.setScale(t.scale);
  return t.scale;
}
