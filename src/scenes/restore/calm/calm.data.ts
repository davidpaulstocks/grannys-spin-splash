/** calm/'s own numbers (lane 13). The budget's caps (`MAX_ATTENTION_FX`, shake, flash, hit-stop, on-beat) are in `restore.data.ts`. */

/** The most sparkles a second the wet shine may throw. */
export const MAX_SPARKLES_PER_S = 3;
/** The window the sparkle limiter counts over, ms. */
export const SPARKLE_WINDOW_MS = 1000;

/** The wet shine at the leading edge of landing water: the least gap between two, ms. */
export const SHINE_GAP_MS = 110;
/** Shines in the pool. */
export const SHINE_POOL = 6;
/** A shine grows from this share of its full size to the whole of it, over this long, ms. */
export const SHINE_FROM_SCALE = 0.55;
export const SHINE_MS = 280;
/** Its brightest alpha, and the ring's baked radius, px. */
export const SHINE_ALPHA = 0.5;
export const SHINE_HALF_PX = 48;
/** A shine's size against the brush's radius. */
export const SHINE_BRUSH_SCALE = 1.25;
/** Sparkles in the pool, how long one lives (ms), how far it drifts up (px) and its size (px). */
export const SPARKLE_POOL = 3;
export const SPARKLE_MS = 420;
export const SPARKLE_RISE_PX = 14;
export const SPARKLE_HALF_PX = 8;
export const SPARKLE_ALPHA = 0.9;

/** The return's pop: a ring that opens from the musician and clears, ms, in the musician's radii. */
export const POP_RING_MS = 520;
export const POP_RING_FROM = 0.9;
export const POP_RING_TO = 2.4;
export const POP_RING_ALPHA = 0.75;
export const POP_RING_HALF_PX = 64;
/** The ring and glow sit just under the cast (depth). */
export const POP_DEPTH_OFFSET = 0.5;

/** The steady glow behind a returned musician: size in radii, alpha, baked radius, and how long it takes to settle in, ms. */
export const GLOW_RADII = 2.1;
export const GLOW_ALPHA = 0.34;
export const GLOW_HALF_PX = 64;
export const GLOW_IN_MS = 600;

/** The flash: the baked square's side (px), how long a flash lasts (ms) and the depth it covers at. */
export const FLASH_HALF_PX = 2;
export const FLASH_MS = 220;
export const FLASH_DEPTH = 65;
/** A shake lasts this long, ms. */
export const SHAKE_MS = 160;

/** Texture keys. */
export const CALM_KEYS = {
  shine: 'calm_shine',
  sparkle: 'calm_sparkle',
  popRing: 'calm_pop_ring',
  glow: 'calm_glow',
  flash: 'calm_flash',
} as const;

/** The chorus's beat halos: the colour of the glow at the screen's edge. */
export const CHORUS_GLOW_COLOUR = 0xffc93c;
