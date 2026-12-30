/** Fetches one painted picture as a flat texture: no colour work, no flip, mipmapped (shared by every place's stage). */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, Texture } from 'three';

export async function picture(path: string): Promise<Texture> {
  const img = new Image();
  img.src = path;
  await img.decode();
  const t = new Texture(img);
  // Painted colours go straight through: no light is worked out on them.
  t.colorSpace = NoColorSpace;
  t.flipY = false;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}
