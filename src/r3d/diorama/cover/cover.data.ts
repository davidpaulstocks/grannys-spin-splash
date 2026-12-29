/** The Garden's cover wears away under water: every number of it. */

/** Bombs that have come down in the leaves before each next stage (the last one: worn down). */
export const COVER_WEAR = {
  soaks: [1, 3, 5],
  /** Its size at each stage, whole first: across and up, shares. */
  bush: [
    [1, 1],
    [0.9, 0.8],
    [0.76, 0.6],
    [0.58, 0.4],
  ],
  tree: [
    [1, 1],
    [0.95, 0.94],
    [0.87, 0.87],
    [0.76, 0.79],
  ],
  /** Shrinking, and growing back between waves, ms (time constants). */
  wearTauMs: 130,
  growTauMs: 420,
  /** At this stage it is too thin to hide anyone. */
  bareAt: 3,
} as const;
