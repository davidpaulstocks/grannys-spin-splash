/** The one shadow there is: a soft wash on the ground, falling away from the key light, its edge as uneven as a brush leaves it. */

import {
  DataTexture,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';

import type { P2 } from '../project';
import { brushPixels } from './brush';
import { BRUSH, GROUND } from './paint.data';
import { paintUniforms } from './paintUniforms';

/** Where it lies for a launcher `tall` high gripped at `grip` (logical px), and how big: to the side away from the light, and up the ground. */
export function shadowSpot(
  grip: P2,
  tall: number,
  keyX: number = paintUniforms.uKey.value.x,
): { at: P2; width: number; height: number } {
  return {
    at: { x: grip.x - Math.sign(keyX) * GROUND.x * tall, y: grip.y - GROUND.y * tall },
    width: GROUND.width * tall,
    height: GROUND.height * tall,
  };
}

export function groundShadow(): Mesh {
  const n = BRUSH.size;
  const px = brushPixels();
  const out = new Uint8Array(n * n * 4).fill(255);
  for (let i = 0; i < n * n; i++) {
    const x = ((i % n) / (n - 1)) * 2 - 1;
    const y = (Math.floor(i / n) / (n - 1)) * 2 - 1;
    const far = Math.hypot(x, y) + 0.22 * ((px[i * 4] ?? 0) / 255 - 0.5);
    const k = Math.max(0, Math.min(1, (0.88 - far) / 0.6));
    out[i * 4 + 3] = 255 * k * k * (3 - 2 * k);
  }
  const map = new DataTexture(out, n, n);
  map.minFilter = map.magFilter = LinearFilter;
  map.needsUpdate = true;
  const s = paintUniforms.uShadow.value;
  const m = new MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  m.color.setRGB(s.r, s.g, s.b, SRGBColorSpace);
  m.opacity = GROUND.alpha;
  const mesh = new Mesh(new PlaneGeometry(1, 1), m);
  mesh.renderOrder = -1;
  return mesh;
}
