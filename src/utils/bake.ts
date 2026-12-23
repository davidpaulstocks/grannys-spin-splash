/**
 * Baking: a shape drawn in code is traced again on every frame it is on
 * screen (Phaser re-builds a Graphics object's geometry each time), and on
 * 2026-12-07 that tracing was measured at about 85% of a busy gig's frame
 * time. A baked shape is drawn once into a texture and shown as a picture,
 * which costs one quad a frame however intricate it is.
 *
 * The texture is made at the canvas's own pixel density (`RENDER_SCALE`), so
 * a baked shape is as sharp as a drawn one; pictures made from it are scaled
 * back by `BAKED_SCALE` so they measure the same in logical px.
 */

import type Phaser from 'phaser';

import { RENDER_SCALE } from '../config';

/** The scale a picture of a baked texture is shown at: one logical px per logical px drawn. */
export const BAKED_SCALE = 1 / RENDER_SCALE;

/**
 * True when texture `key` exists and its frame is still alive. A removed texture's frame is
 * destroyed (its `data` is null), and drawing it throws `null is not an object (evaluating
 * 'this.data.drawImage')` on WebKit, so every draw of a shared baked texture asks first.
 */
export function textureIsLive(scene: Phaser.Scene, key: string): boolean {
  if (!scene.textures.exists(key)) return false;
  const frame = scene.textures.getFrame(key) as unknown as { data: unknown } | undefined;
  return !!frame && frame.data !== null && frame.data !== undefined;
}

/**
 * Bakes what `draw` draws around (0, 0) into texture `key`, a square reaching
 * `halfSize` logical px each way from the centre. Does nothing if the texture
 * already exists, so callers can ask for it every time.
 */
export function bakeGraphics(
  scene: Phaser.Scene,
  key: string,
  halfSize: number,
  draw: (g: Phaser.GameObjects.Graphics) => void,
): void {
  bakeGraphicsRect(scene, key, halfSize, halfSize, draw);
}

/**
 * As `bakeGraphics` for a shape wider than it is tall (a bar, a plate): the texture reaches
 * `halfWidth` and `halfHeight` logical px each way from the centre, so a long thin shape does not
 * cost a square of its length.
 */
export function bakeGraphicsRect(
  scene: Phaser.Scene,
  key: string,
  halfWidth: number,
  halfHeight: number,
  draw: (g: Phaser.GameObjects.Graphics) => void,
): void {
  bakeGraphicsAt(scene, key, halfWidth, halfHeight, RENDER_SCALE, draw);
}

/**
 * As `bakeGraphicsRect` at `density` texture pixels per logical px (a picture of it is shown at
 * `1 / density`). Thin lines that move by fractions of a pixel stay sharper baked above the
 * canvas's density and shown smaller, as long as they are never shrunk more than about 2:1.
 */
export function bakeGraphicsAt(
  scene: Phaser.Scene,
  key: string,
  halfWidth: number,
  halfHeight: number,
  density: number,
  draw: (g: Phaser.GameObjects.Graphics) => void,
): void {
  if (textureIsLive(scene, key)) return;
  // A texture whose frame was destroyed by another scene's clean-up is rebuilt, not trusted.
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const width = Math.ceil(halfWidth * 2 * density);
  const height = Math.ceil(halfHeight * 2 * density);
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  // The texture's corner is the drawing's (0, 0): move the centre to the middle and draw at the asked density.
  g.translateCanvas(width / 2, height / 2);
  g.scaleCanvas(density, density);
  draw(g);
  g.generateTexture(key, width, height);
  g.destroy();
}

/** A picture of baked texture `key`, centred on (0, 0) and measuring what was drawn. */
export function addBaked(scene: Phaser.Scene, key: string): Phaser.GameObjects.Image {
  // A dead texture would throw inside Phaser; drop it so the picture shows Phaser's missing-texture box instead.
  if (!textureIsLive(scene, key) && scene.textures.exists(key)) scene.textures.remove(key);
  return scene.add.image(0, 0, key).setScale(BAKED_SCALE);
}
