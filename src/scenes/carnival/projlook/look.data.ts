/** Every number and table of the thrown bomb's look: how big it is drawn, how each shape flies, which skin a rarity wears. */

import type { LauncherId } from '../launchers/launcher.types';
import type { CoreId, FlightTraits, ShapeId, Skin } from './look.types';

/**
 * How big a bomb is drawn. Its hit size (`Bolt.size`) multiplies a power tier, a launcher and the pull
 * and reaches 5: drawn in step, a lobbed bomb was a 240 px disc, a third of an upright screen. The
 * drawn radius now grows with the root of the size and stops at a cap; the hit size is untouched.
 */
export const DRAW = {
  /** Radius of a size-1 bomb where it lands, px. */
  baseR: 23,
  /** The drawn radius grows with size to this power (1 would be in step). */
  power: 0.55,
  minR: 12,
  /** The biggest a bomb is ever drawn where it lands, px (a 14% share of an upright screen's width across). */
  maxR: 44,
  /** At the pouch it is nearer the eye: this much bigger, easing to 1 by this power of the flight left. */
  near: 1.4,
  nearEase: 2.2,
} as const;

/** The baked textures: three sizes, so the outline and the highlights stay a designed weight at any scale. */
export const TEX = {
  /** Body radius each size is baked at, px, and the drawn radius under which it is used (the last has no limit). */
  sizes: [
    { r: 20, under: 18, outline: 0.13 },
    { r: 36, under: 32, outline: 0.095 },
    { r: 56, under: Infinity, outline: 0.075 },
  ],
} as const;

/** The shadow each bomb casts on the world: it lies down-right of it (the light is upper-left) and closes in as the bomb comes down. */
export const SHADOW = {
  /** Its offset from the bomb's line, as a share of the height it flies at (lob plus what is left of the throw). */
  dx: 0.42,
  dy: 0.78,
  /** How high a bomb starts, in its own radii, falling to `restRadii` where it lands. */
  startRadii: 2.3,
  restRadii: 0.32,
  /** Darkness and size (in radii) high up and at rest. */
  alphaHigh: 0.16,
  alphaRest: 0.42,
  sizeHigh: 1.5,
  sizeRest: 0.95,
  /** It is squashed to this share of its width. */
  flat: 0.62,
} as const;

/** The wake's fade-in after launch, ms, and how fast it is laid along the flight, px per second of `wakeS`. */
export const WAKE = {
  fadeInMs: 70,
  /** The picture's length and half height, px (paintTrail.ts draws into this box). */
  lenPx: 180,
  halfPx: 30,
  minLenPx: 24,
  alpha: 0.9,
  /** The spiral flips this many times a second, so it reads as turning. */
  spinHz: 11,
} as const;

const PLAIN: FlightTraits = {
  arcShare: 0.045,
  arcMaxPx: 30,
  hopShare: 0.16,
  hopMaxPx: 56,
  launchStretch: 1.28,
  cruiseStretch: 1.08,
  wobble: 0.1,
  wobbleRate: 0.034,
  wobbleFadeMs: 260,
  rock: 0.05,
  rockRate: 0.012,
  wake: 'ribbon',
  wakeS: 0.07,
  wakeWidth: 0.9,
  dropGapPx: 70,
  shadow: 1,
};

/** How each shape flies. */
export const FLIGHT: Readonly<Record<ShapeId, FlightTraits>> = {
  balloon: PLAIN,
  // Slow and heavy: a tall lob, a deep slow wobble, a fat short wake, a thick shadow.
  heavy: {
    ...PLAIN,
    arcShare: 0.09,
    arcMaxPx: 64,
    launchStretch: 1.2,
    cruiseStretch: 1.02,
    wobble: 0.16,
    wobbleRate: 0.021,
    wobbleFadeMs: 520,
    rock: 0.08,
    rockRate: 0.008,
    wakeS: 0.085,
    wakeWidth: 1.15,
    dropGapPx: 54,
    shadow: 1.45,
  },
  slim: { ...PLAIN, arcShare: 0.04, arcMaxPx: 26, cruiseStretch: 1.1, wakeWidth: 0.8 },
  // Round and springy: it barely stretches in flight, and hops high off a bounce.
  ball: {
    ...PLAIN,
    arcShare: 0.05,
    arcMaxPx: 34,
    hopShare: 0.24,
    hopMaxPx: 76,
    launchStretch: 1.18,
    cruiseStretch: 1.0,
    wobble: 0.12,
    wobbleRate: 0.04,
    rock: 0.22,
    rockRate: 0.016,
    wake: 'beads',
    wakeS: 0.06,
  },
  // Fast and flat: no lob, no wobble, a long spiral behind it.
  dart: {
    ...PLAIN,
    arcShare: 0,
    arcMaxPx: 0,
    launchStretch: 1.12,
    cruiseStretch: 1.04,
    wobble: 0.03,
    rock: 0,
    wake: 'spiral',
    wakeS: 0.075,
    wakeWidth: 1.25,
    dropGapPx: 0,
    shadow: 0.8,
  },
  // Gloopy: a middling lob, a big lazy wobble, drips all the way.
  sack: {
    ...PLAIN,
    arcShare: 0.065,
    arcMaxPx: 44,
    launchStretch: 1.22,
    cruiseStretch: 1.05,
    wobble: 0.18,
    wobbleRate: 0.026,
    wobbleFadeMs: 480,
    rock: 0.1,
    rockRate: 0.01,
    wakeS: 0.06,
    wakeWidth: 1.05,
    dropGapPx: 44,
    shadow: 1.15,
  },
  // Small and quick: a low lob and a thin streak.
  pearl: {
    ...PLAIN,
    arcShare: 0.03,
    arcMaxPx: 18,
    launchStretch: 1.2,
    cruiseStretch: 1.12,
    wobble: 0.05,
    rock: 0.02,
    wakeS: 0.055,
    wakeWidth: 0.7,
    dropGapPx: 0,
    shadow: 0.85,
  },
  // Wide: a tall lob and its ring rocking round it.
  ringed: {
    ...PLAIN,
    arcShare: 0.075,
    arcMaxPx: 52,
    launchStretch: 1.16,
    cruiseStretch: 1.03,
    wobble: 0.12,
    wobbleRate: 0.024,
    wobbleFadeMs: 420,
    rock: 0.16,
    rockRate: 0.011,
    wakeS: 0.07,
    wakeWidth: 1,
    dropGapPx: 60,
    shadow: 1.25,
  },
};

/** The silhouette each launcher family throws. */
export const SHAPE_BY_LAUNCHER: Readonly<Record<LauncherId, ShapeId>> = {
  bomb: 'balloon',
  lobber: 'heavy',
  triple: 'slim',
  bouncer: 'ball',
  piercer: 'dart',
  puddle: 'sack',
  rapid: 'pearl',
  wide: 'ringed',
  // The `pay` arm's payloads (phase 1).
  volley: 'balloon',
  cluster: 'ringed',
  roller: 'ball',
  mega: 'heavy',
  // Phase 2: darts, a balloon that burrows, a gloopy sack, a slim spinner.
  seeker: 'dart',
  geyser: 'balloon',
  sticky: 'sack',
  boomerang: 'slim',
  // The last launcher's own: round macarons.
  macaron: 'balloon',
  // Phase 3: a cloud in a sack, a bead of a pinball, a ringed wave, a ball on a rope, an icy balloon, a heavy whirl.
  rain: 'sack',
  pinball: 'pearl',
  wave: 'ringed',
  bola: 'ball',
  freeze: 'balloon',
  vortex: 'heavy',
};

const skin = (id: Skin['id'], glass: Skin['glass'], layers: string): Skin => ({
  id,
  glass,
  flecks: layers.includes('f'),
  sparkles: layers.includes('s'),
  core: layers.includes('c'),
  gilt: layers.includes('g'),
});

/**
 * The skin of each rarity, lowest first (gun.types.ts `RARITY_ORDER`): six looks (clear, gold-flecked,
 * sparkling, cored, aurora, macaron), and three richer mixes of them for the long ladder between.
 */
export const SKIN_BY_RARITY_RANK: readonly Skin[] = [
  skin('clear', 'clear', ''), // common
  skin('flecked', 'clear', 'f'), // rare
  skin('sparkle', 'clear', 's'), // epic
  skin('core', 'clear', 'c'), // legendary
  skin('aurora', 'aurora', 's'), // mythic
  skin('gilded', 'clear', 'cfg'), // fabled
  skin('galaxy', 'aurora', 'sfg'), // cosmic
  skin('titan', 'aurora', 'csg'), // titan
  skin('macaron', 'macaron', 'sg'), // ultimate
];

/** The core a blaster's theme asks for, by the thing it used to fire (launchers/ammo.data.ts); the rest get a swirl of water. */
export const CORE_BY_THING: Readonly<Record<string, CoreId>> = {
  flame: 'flame',
  rocket: 'flame',
  rock: 'flame',
  pumpkin: 'flame',
  snowflake: 'ice',
  cube: 'ice',
  gem: 'ice',
  cloud: 'ice',
  bolt: 'bolt',
  torpedo: 'bolt',
  saucer: 'bolt',
  star: 'star',
  crown: 'star',
  heart: 'star',
  flower: 'star',
  lance: 'star',
};

/**
 * A painted projectile leaves the pouch or cup at the size it sat there and goes to its flight size
 * in its first `ms` (a lobbed balloon used to jump from cup-sized to its huge self at the release, a
 * rapid launcher's drop to shrink to 0.62 of its pouch's), starting between `min` and `max` of it; the
 * pouch's look counts only if drawn within `freshMs` of the release (a throw with no pull starts at its flight size).
 */
export const LAUNCH_GROW = { ms: 120, min: 0.15, max: 2, freshMs: 120 } as const;
