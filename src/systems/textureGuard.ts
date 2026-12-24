/**
 * No "Texture key already in use" from a picture loaded twice. Poki's mobile playtest of 24a logged it
 * three times (visitor pictures) when a turned phone restarted the Carnival: a scene's loader is reset at
 * shutdown, but the fetches it already had on the way still finish and add their pictures, so the restarted
 * scene, which queued the same pictures again (they were not in yet), then adds each a second time. A
 * loaded picture whose key is already a texture is now simply dropped; every other add is untouched.
 */

import Phaser from 'phaser';

interface AddsToTextures {
  key: string;
  cache: { exists(key: string): boolean };
  addToCache(): void;
}

let installed = false;

/** Makes the loader's image files skip a picture already in the texture cache. Safe to call twice. */
export function installTextureGuard(): void {
  if (installed) return;
  installed = true;
  const proto = Phaser.Loader.FileTypes.ImageFile.prototype as unknown as AddsToTextures;
  const add = proto.addToCache;
  proto.addToCache = function (this: AddsToTextures): void {
    if (this.cache?.exists?.(this.key)) return;
    add.call(this);
  };
}
