/** Every number of the chain's juice (`?arm=juice`; docs/CARNIVAL_JUICE_STRATEGY_2026-12-23.md). */

/** A plain build (the zip for Poki) plays the juice only when this is true: off until the owner has felt it. */
export const JUICE_IN_PLAIN_BUILD = false;

/** The link colours, from the second link: gold, orange, pink, blue, mint, and round again (the palette's five hero colours). */
export const LINK_COLOURS = [0xffc93c, 0xff8a3d, 0xff6ba8, 0x4db3e5, 0x7fd9a8] as const;
export const LINK_CSS = ['#FFC93C', '#FF8A3D', '#FF6BA8', '#4DB3E5', '#7FD9A8'] as const;

/** The counter over a link: it grows this much a link past the second, never past `growMax`; big from `bigFrom`. */
export const COUNTER = { growPerLink: 0.09, growMax: 1.5, bigFrom: 3 } as const;

/** The thread from a splash to each creature it soaked. */
export const THREAD = {
  /** Pooled pictures, sideways and on a phone. */
  cap: 8,
  capLow: 5,
  /** It draws on from the splash in this long, then fades out over the rest of its life, s. */
  drawS: 0.09,
  lifeS: 0.45,
  /** Its thickness, px (the baked picture's), and how far short of each end it stops, px. */
  thickPx: 14,
  insetPx: 10,
  alpha: 0.9,
} as const;

/** The rainbow wave at the end of a long chain. */
export const WAVE = {
  /** A chain this long ends with the wave; one at its cap adds a gold double ring. */
  from: 4,
  rings: [0xff6ba8, 0xffc93c, 0x4db3e5] as readonly number[],
  ringsLow: 2,
  gapS: 0.07,
  /** Ring scale (against the pooled ring), growing a little each ring. */
  scale: 1.5,
  scaleStep: 0.35,
  capScale: 2.4,
} as const;

/** The splats left on the wall where creatures burst. */
export const SPLATS = {
  cap: 10,
  capLow: 4,
  lifeS: 6,
  lifeLowS: 3.5,
  /** Held at full this share of its life, then it fades. */
  holdShare: 0.35,
  alpha: 0.65,
  /** The splat's width against the creature's size. */
  sizeShare: 1.05,
  minScale: 0.55,
  maxScale: 1.6,
  /** The blaster's water colour taken this far toward Cloud (a wet patch, not paint). */
  lighten: 0.3,
  /** Above the backdrop (-100), under every creature (10) and prop. */
  depth: -90,
} as const;

/** A bomb that lands just short of a creature. */
export const NEAR_MISS = {
  /** Within this many px of a creature's edge (and not on it). */
  px: 70,
  /** At most one every this long, ms. */
  gapMs: 800,
  drops: 4,
  dropsLow: 2,
  ringScale: 0.7,
  /** The creature it nearly had flinches this much (a lock-on is 0.4, a hit 1). */
  flinch: 0.6,
} as const;

/** The release sounds: a whoosh and a low thwump, scaled by the pull (0 to 1). */
export const RELEASE = {
  whooshGain: 0.22,
  whooshGainPerPower: 0.38,
  whooshRate: 0.85,
  whooshRatePerPower: 0.35,
  thwumpGain: 0.18,
  thwumpGainPerPower: 0.32,
  /** A pull weaker than this has no thwump (a light tap is light). */
  thwumpFrom: 0.25,
} as const;

/** The chain's chime: a bell over each link that climbs the chord sounding. */
export const CHIME = {
  /** The chime's tones run from the chord's first tone at or above this MIDI note, never above `top`. */
  floor: 84,
  top: 108,
  steps: 8,
  gain: 0.42,
  /** Each link a little louder, up to `gainMax`. */
  gainPerLink: 0.05,
  gainMax: 0.62,
  /** From this link, a sparkle an octave above at this share of the chime. */
  sparkleFrom: 5,
  sparkleShare: 0.4,
  /** The flourish at the end of a chain this long: three notes (four at the cap) this far apart, the last louder. */
  flourishFrom: 3,
  flourishGapS: 0.075,
  flourishGain: 0.4,
  flourishLastGain: 0.55,
  /** The near miss's whiff. */
  whiffGain: 0.22,
  whiffRate: 1.5,
} as const;

/** The juice player's own voice cap (its sounds never take a hit's place). */
export const JUICE_VOICES = { max: 4, maxLow: 2, minGapS: 0.025 } as const;
