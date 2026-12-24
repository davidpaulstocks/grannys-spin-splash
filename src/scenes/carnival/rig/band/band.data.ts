/**
 * The band each launcher wears (owner, 2026-12-23: the coded elastic "looks a bit cheap... not nicely
 * bonded to the weapon... no texture and doesn't fit the design of the weapon"). Every launcher gets a
 * band from its tier and its catalogue colours (bandStyle.ts); a material with a theme (fire, ice,
 * slime, sparks) overrides the tier's kind; a few launchers are hand-set below.
 */

import type { GunRarity } from '../../../../entities/gun/gun.types';
import type { BandKind, BandOverride, BindKind } from './band.types';

/** The tier's band: plain rubber in the pocket, candy tubing, braid, rope, gold chain, then energy. */
export const TIER_KIND: Readonly<Record<GunRarity, BandKind>> = {
  common: 'rubber',
  rare: 'candy',
  epic: 'braid',
  legendary: 'rope',
  mythic: 'chain',
  fabled: 'energy',
  cosmic: 'energy',
  titan: 'energy',
  ultimate: 'braid',
};

/** The tier's ties: cord low down, metal clamps from the workshop, rings on energy. */
export const TIER_BIND: Readonly<Record<GunRarity, BindKind>> = {
  common: 'cord',
  rare: 'cord',
  epic: 'clamp',
  legendary: 'clamp',
  mythic: 'clamp',
  fabled: 'ring',
  cosmic: 'ring',
  titan: 'ring',
  ultimate: 'clamp',
};

/** Tiers whose band twinkles, and whose band carries a running highlight. */
export const SPARKLE_FROM_TIER = 3;
export const SHIMMER_FROM_TIER = 5;

/** A material with a theme of its own: its kind and colours win over the tier's. */
export const MATERIAL_THEME: Readonly<Record<string, BandOverride>> = {
  lava: { kind: 'energy', main: 0xff5a1f, accent: 0xffc93c, glow: 0xffe39a, shimmer: true },
  ice: {
    kind: 'ice',
    main: 0x8fd3f0,
    accent: 0xe6f7ff,
    glow: 0xffffff,
    shimmer: true,
    bindColour: 0xe2f2fa,
  },
  snow: {
    kind: 'ice',
    main: 0xa9def5,
    accent: 0xf2fbff,
    glow: 0xffffff,
    shimmer: true,
    bindColour: 0xe2f2fa,
  },
  slime: { kind: 'slime', shimmer: true },
  zap: { kind: 'energy', main: 0x46b8ff, accent: 0xfff27a, glow: 0xe8fbff, shimmer: true },
  honey: { kind: 'candy', main: 0xe39a17, accent: 0xffd35c, glow: 0xfff1b8, shimmer: true },
  candy: { kind: 'candy' },
  glitter: { sparkle: true },
  stardust: { sparkle: true },
};

/** Hand-set bands, where the derived one would not suit the painting. */
export const BAND_OVERRIDES: Readonly<Record<string, BandOverride>> = {
  // The first launcher: classic black rubber, natural twine.
  shark_soaker: { kind: 'rubber', main: 0x2c2d36, accent: 0x4db3e5 },
  slime_slinger: { main: 0x5fd068, accent: 0xb6f28a, bindColour: 0x3f8f45 },
  mega_cannon: { kind: 'rope', main: 0xe2a83a, accent: 0xff6ba8 },
  galaxy_blaster: { main: 0x8a6cff, accent: 0xff9ad5, glow: 0xe8e0ff, sparkle: true },
  omega_soaker: { kind: 'chain', main: 0xf0c040, accent: 0x2d4fb5, bind: 'clamp' },
  supernova: { main: 0xffc93c, accent: 0xff6ba8, glow: 0xfff6d0, sparkle: true },
  macaron_blaster: { main: 0x9fe3c4, accent: 0xd6b4ff, sparkle: true, shimmer: true },
  black_hole_blaster: { main: 0x6a4cff, accent: 0xff6ba8, glow: 0xd9d0ff },
};

/** Fixed colours a style may take. */
export const BAND_COLOUR = {
  redRubber: 0xc8391f,
  blackRubber: 0x2c2d36,
  twine: 0xd8bf86,
  silver: 0xc4cad4,
  gold: 0xf0c040,
  leather: 0x7a4a2c,
  darkLeather: 0x3a2a3c,
  cream: 0xf3e6c8,
} as const;

/**
 * The band's strip, in logical px: its length before any stretch, its width at the fork end, how much
 * narrower its far end is (a tapered band, as real sling bands are), and the room left round it for a glow.
 */
export const STRIP = { length: 460, width: 26, taper: 0.42, pad: 6 } as const;

/** How each kind stretches: its pattern lengthens by `elongate` at full strain and thins no further than `thinMin`. */
export const STRETCH: Readonly<Record<BandKind, { elongate: number; thinMin: number }>> = {
  rubber: { elongate: 0.45, thinMin: 0.5 },
  candy: { elongate: 0.45, thinMin: 0.5 },
  braid: { elongate: 0.25, thinMin: 0.62 },
  rope: { elongate: 0.15, thinMin: 0.7 },
  chain: { elongate: 0, thinMin: 0.88 },
  energy: { elongate: 0.6, thinMin: 0.45 },
  ice: { elongate: 0.4, thinMin: 0.5 },
  slime: { elongate: 0.7, thinMin: 0.4 },
};

/**
 * The band's life: it sags this far (px, and at most this share of its length) when slack and is straight once stretched this share beyond
 * its rest; after a release it shivers this far, with this period and time constant, for this long.
 */
export const BEND = {
  sagPx: 6,
  sagShare: 0.05,
  tautShare: 0.2,
  wobblePx: 9,
  wobblePeriodMs: 62,
  wobbleTauMs: 110,
  wobbleMs: 420,
  /** Under this bend (px) a band is laid as one straight piece. */
  straightPx: 0.6,
} as const;

/** The rubber band's shiver after a release (`BEND`'s numbers). */
export const ELASTIC_WOBBLE = {
  px: BEND.wobblePx,
  periodMs: BEND.wobblePeriodMs,
  tauMs: BEND.wobbleTauMs,
  ms: BEND.wobbleMs,
} as const;

/**
 * The band and its ties are drawn whole on a launcher whose forks are this far apart (px) and in
 * proportion on a smaller one (the desktop draws its launchers smaller), never under the share.
 */
export const TIE_FIT = { spreadPx: 260, minShare: 0.55 } as const;

/** A highlight runs from the fork to the pouch once every this many ms; a twinkle every this many. */
export const SHIMMER = { periodMs: 1300, sparkleMs: 1700 } as const;

/** The pouch: where on the cup picture the bands are tied (its rim's two tips), in the cup's own px. */
export const POUCH_TIE = { x: 4, y: 25 } as const;
/** The bands are sewn in at the eyelets, this share of the way out to the tips. */
export const EYELET_SHARE = 0.86;
