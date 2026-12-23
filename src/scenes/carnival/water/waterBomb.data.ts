/** Every number of the water bomb's burst: the splat, the stain, the puddle, the caps (the bomb in flight: projlook/look.data.ts). */

export const SPLAT = {
  /** Splat decal: pops in, holds, fades, all in seconds. */
  lifeS: 1.3,
  holdShare: 0.31,
  popS: 0.09,
  baseScale: 0.55,
  /** Extra size per link of the chain, capped. */
  perChain: 0.012,
  maxChain: 16,
  alpha: 0.7,
  /** The live stains together may cover at most this much (sum of scale squared, about 4% of an upright screen). */
  areaBudget: 3,
  /** A stain is never squeezed under this scale. */
  minScale: 0.3,
  /** A stain drips while younger than this share of its life, one drop per gap. */
  dripShare: 0.65,
  dripGapS: 0.17,
  variants: 3,
} as const;

export const CROWN = {
  lifeS: 0.26,
  startScale: 0.35,
  endScale: 1.5,
  baseScale: 0.6,
} as const;

export const PUDDLE = {
  lifeS: 0.6,
  startScale: 0.4,
  endScale: 1.2,
  missScale: 0.7,
} as const;

export const DROPS = {
  /** Flying droplets from a burst: count = base + chain share, capped. */
  base: 7,
  perChain: 0.5,
  max: 11,
  speedMin: 180,
  speedMax: 520,
  gravity: 1000,
  lifeMin: 0.4,
  lifeMax: 0.8,
  /** Share of a burst's drops thrown back against the way the bomb came. */
  backShare: 0.65,
  backSpread: 1.1,
} as const;

export const CAPS = {
  drops: 70,
  dropsLow: 44,
  trail: 40,
  trailLow: 16,
  splats: 9,
  crowns: 6,
  puddles: 5,
} as const;

export const POUCH = {
  /** The balloon in the sling's pouch: size by power and its wobble. */
  baseScale: 0.9,
  powerScale: 0.5,
  wobbleRate: 0.018,
  wobble: 0.1,
  wobblePower: 0.1,
  dripGapMs: 140,
} as const;
