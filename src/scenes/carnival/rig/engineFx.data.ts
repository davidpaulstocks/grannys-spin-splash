/** The engines' release effects (rig/EngineFx.ts): their baked pictures, depth, colours and timings. */

export const FX_ART = {
  ring: 'eng_fx_ring',
  puff: 'eng_fx_puff',
  flash: 'eng_fx_flash',
  edge: 'eng_fx_edge',
} as const;

/** Above the rig (40 to 43) and its water burst (46), under the HUD. */
export const FX_DEPTH = 47.5;

/** Pictures in the pool: enough for a cannon's flash, ring and puffs at once, twice over. */
export const POOL_SIZE = 12;

export const FX_LOOK = {
  /** Puffs a release throws (one on a slow phone). */
  puffs: 3,
  /** A pump's mist, the dust at a machine's feet, a cannon's smoke. */
  mist: 0xe8f4ff,
  dust: 0xd9b98a,
  smoke: 0x8a8f9e,
  ringMs: 300,
  puffMs: 360,
  dustMs: 460,
  flashMs: 150,
  /** The flash is the launcher's colour lifted this share of the way to white (never all the way). */
  flashLift: 0.45,
  smokeMs: 560,
  /** The colossus's edge glow: its strength, its width (share of the view's width), how long it fades. */
  edgeAlpha: 0.6,
  edgeShare: 0.11,
  edgeMs: 620,
  /** The dust rises this far above the screen's bottom edge, px. */
  feetPx: 18,
} as const;
