/** Every number of the water-bomb look: the bomb in flight, the splat, the stain, the puddle, the caps. */

export const BOMB = {
  /** Drawn size of a bomb against the old droplet bolt. */
  scale: 0.92,
  /** Length along the flight, as a share of its width, at rest and its wobble. */
  stretch: 1.3,
  stretchWobble: 0.2,
  /** Width wobbles against the length so the volume stays about the same. */
  thickWobble: 0.12,
  /** Wobble speed, radians per ms. */
  wobbleRate: 0.05,
  /** A trail drop is left every this many px of flight (twice on a slow phone). */
  trailGapPx: 46,
  trailGapLowPx: 90,
  trailLife: 0.32,
  trailJitterPx: 7,
} as const;

export const SPLAT = {
  /** Splat decal: pops in, holds, fades, all in seconds. */
  lifeS: 1.9,
  holdShare: 0.5,
  popS: 0.09,
  baseScale: 0.9,
  /** Extra size per link of the chain, capped. */
  perChain: 0.035,
  maxChain: 24,
  alpha: 0.78,
  /** A stain drips while younger than this share of its life, one drop per gap. */
  dripShare: 0.65,
  dripGapS: 0.17,
  variants: 3,
} as const;

export const CROWN = {
  lifeS: 0.3,
  startScale: 0.35,
  endScale: 1.5,
  baseScale: 1,
} as const;

export const PUDDLE = {
  lifeS: 0.75,
  startScale: 0.4,
  endScale: 1.5,
  missScale: 0.9,
} as const;

export const DROPS = {
  /** Flying droplets from a burst: count = base + chain share, capped. */
  base: 7,
  perChain: 0.5,
  max: 16,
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
  drops: 90,
  dropsLow: 44,
  trail: 40,
  trailLow: 16,
  splats: 14,
  crowns: 8,
  puddles: 8,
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
