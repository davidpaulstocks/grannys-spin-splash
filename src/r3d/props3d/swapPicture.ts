/**
 * Puts new pixels under a texture the game already wears, and the painting back again: everything that
 * wears the key changes at once and nobody has to be told. The canvas is the same size as the painting.
 */

import Phaser from 'phaser';

type Pixels = HTMLImageElement | HTMLCanvasElement;
const paintings = new Map<string, Pixels>();

function put(game: Phaser.Scene, key: string, pixels: Pixels): boolean {
  const r = game.game.renderer;
  const source = game.textures.exists(key) ? game.textures.get(key).source[0] : undefined;
  if (!source?.glTexture || !(r instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return false;
  // Phaser types this for a canvas; the upload takes either.
  r.updateCanvasTexture(pixels as HTMLCanvasElement, source.glTexture, source.flipY);
  source.image = pixels;
  return true;
}

/** The painting under `key`, as it was loaded; null while it is not. */
export function paintingOf(game: Phaser.Scene, key: string): Pixels | null {
  const held = paintings.get(key);
  if (held) return held;
  if (!game.textures.exists(key)) return null;
  return game.textures.get(key).getSourceImage() as Pixels;
}

/** Shows `made` wherever `key` is worn; false when the painting is not loaded yet, or is another size. */
export function swapIn(game: Phaser.Scene, key: string, made: HTMLCanvasElement): boolean {
  const own = paintingOf(game, key);
  if (!own || own.width !== made.width || own.height !== made.height) return false;
  if (!put(game, key, made)) return false;
  paintings.set(key, own);
  return true;
}

/** Every painting back in its place. */
export function swapBack(game: Phaser.Scene): void {
  for (const [key, own] of paintings) put(game, key, own);
  paintings.clear();
}
