/** Fake bloom (docs/V1_LOOK_2026-12-30.md): soft additive lights where a thing should glow, drawn as pooled sprites (no pass, no filter). Every number is here. */

export const GLOW = {
  /** The baked light: its side (px) and how its edge falls off (higher is tighter). */
  texPx: 64,
  falloff: 2.2,
  key: 'v1_glow',
  /** Depth of the place's own lights (just over the backdrop and its grade) and the lights of coins (just under the coin they follow). */
  placeDepth: -97,
  coinDepth: -0.4,
  /** Coins: a gold light a little wider than the coin, at most this many at once (fewer on a slow device). */
  coin: { rgb: 0xffc54a, wide: 2.6, alpha: 0.6, cap: 16, capLow: 8, depthFrom: 31, depthTo: 33, keys: ['carn_pc', 'purse_'] },
  /** A place's lights on a slow device: only the first of them, and still. */
  placeLowMax: 1,
} as const;
