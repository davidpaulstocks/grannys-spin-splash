/** What a body's colour is multiplied by: its sticker's tint as light, and the shade of a crowd (pure). */

import type { Rgb } from './cast.data';
import { CROWD } from './creatures.data';

/** `tint` taken only in part. */
export const dyed = (tint: Rgb, share = 1): Rgb =>
  share === 1
    ? tint
    : [1 + (tint[0] - 1) * share, 1 + (tint[1] - 1) * share, 1 + (tint[2] - 1) * share];

/** A sticker's tint (0xRRGGBB as seen) as the light it lets through. */
export const lightOf = (hex: number): Rgb => {
  const [r, g, b] = [hex >> 16, hex >> 8, hex].map((v) => ((v & 255) / 255) ** 2.2);
  return [r ?? 1, g ?? 1, b ?? 1];
};

export const shaded = (c: Rgb, crowd: number): Rgb => {
  const [r, g, b] = CROWD.shade.map((s) => 1 + (s - 1) * crowd);
  return [c[0] * (r ?? 1), c[1] * (g ?? 1), c[2] * (b ?? 1)];
};
