/** Every number of twists/ (lane 12) that the contract's `restore.data.ts` does not already hold. */

/** The twist beat: it holds the stage this long, ms (nothing else new arrives meanwhile). */
export const TWIST_BEAT_MS = 700;

/** A place's creature: its size, where it waits (the right edge, on the cage's ground line) and how it hops to the front. */
export const CREATURE = {
  heightPx: 112,
  /** Faded, it waits this far above the ground line and this much smaller, as if further off. */
  backLift: 64,
  backScale: 0.8,
  /** Gap kept from the screen's edge, px, and the sideways step to a second creature (times its width). */
  edgePad: 130,
  stepScale: 1.15,
  /** A water landing within this share of its height of its middle colours it in. */
  hitScale: 0.62,
  /** The faded look: the picture dulled to a pencil grey. */
  sketchTint: 0x8f8da0,
  sketchAlpha: 0.8,
  /** The hop to the front edge: how long and how high, and then the bob. */
  hopMs: 560,
  hopLiftPx: 76,
  bobMs: 760,
  bobPx: 7,
  /** It fades in over this long when it arrives, ms. */
  arriveMs: 450,
  /** The colour that floods round it when it comes in: radius px and ms. */
  bloomRadius: 96,
  bloomMs: 600,
} as const;

/** The small Dry-ling that sits on a musician. */
export const DRYLING_SIT = {
  heightPx: 96,
  /** It sits above the musician's middle by this share of the musician's radius, and shifted sideways by this share. */
  liftShare: 0.5,
  shiftShare: 0.3,
  /** It drops in from this far above, px. */
  dropPx: 110,
} as const;

/** Sir Blowdry on the cage. */
export const BOSS = {
  heightPx: 136,
  /** His middle stands this share of his height above the cage's top edge. */
  perchShare: 0.28,
  /** Water within this many px of the cage's box counts as water on him once he is awake. */
  reachPad: 24,
  /** Dozing: a dimmed picture, tilted, breathing slowly. */
  dozeTint: 0xb9b3c9,
  dozeAlpha: 0.88,
  dozeTiltDeg: -9,
  breatheMs: 1800,
  breatheShare: 0.04,
  /** Waking: a jolt up and back, ms. */
  wakeMs: 260,
  wakeScale: 1.18,
} as const;

/** A shooed Dry-ling (or one sent away) gives its musician this much water back at once, so it springs to full. */
export const REFILL_SECONDS = 99;
