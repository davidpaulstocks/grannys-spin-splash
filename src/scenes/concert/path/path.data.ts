/** The prize path's look: the strip in the HUD, the Gold Record reveal and the road ahead. Times are ms, sizes logical px. */

/** The strip's pips: the widest pitch, the narrowest, and a pip's share of its pitch. */
export const STRIP = {
  pitch: 46,
  minPitch: 20,
  pipShare: 0.56,
  /** The record's size at the strip's end, and the gap before it. */
  recordSize: 52,
  gap: 6,
  /** The mini bus's size and how high it hops. */
  busWidth: 36,
  busHeight: 20,
  busHop: 14,
  busHopMs: 320,
  /** A pip popping: its swell and the time it takes. */
  popScale: 1.7,
  popMs: 280,
  /** The silhouette on the record: its share of the record, bob, alpha. */
  iconShare: 0.52,
  iconBob: 2,
  iconAlpha: 0.8,
  /** The glow halo's pulse range (times its size) and period, ms. */
  glowFrom: 1,
  glowTo: 1.15,
  glowMs: 800,
  /** How often sparkles fly off a glowing record, ms. */
  sparkleMs: 500,
  /** The "1 more" arrow's bounce, px. */
  arrowBounce: 5,
  /** The spark that flies from a broken padlock to its pip, ms. */
  sparkMs: 360,
  /** Upright, the strip's width and how far under the HUD band it stands, px. */
  uprightWidth: 300,
  uprightDrop: 8,
  depth: 226,
} as const;

/** The Gold Record reveal. */
export const REVEAL = {
  /** The record grows to this size at the centre, and the time it takes to fly there. */
  size: 280,
  flyMs: 420,
  /** Shards thrown as it bursts free. */
  shards: 24,
  /** The flip, which narrows the record to nothing and widens it again as the prize, in total. */
  flipMs: 320,
  /** The prize card's width and height, and how long it holds before it goes by itself. */
  cardWidth: 300,
  cardHeight: 300,
  holdMs: 1100,
  /** The record spins this many degrees a second while it climbs. */
  spinDegPerS: 90,
  /** A climb's ring reach, px. */
  ringReach: 260,
  depth: 305,
  coinCount: 12,
} as const;

/** The road ahead on the bus ride: the mystery chest and the next place's captive. */
export const AHEAD = {
  /** The mystery chest's height on the map, how far along the road it stands (0 to 1) and its sparkle period, ms. */
  chestHeight: 60,
  chestAt: 0.8,
  sparkleMs: 420,
  /** The teaser: the next place's captive's height, how far from the landmark it stands, and the rattle's size and period. */
  captiveHeight: 110,
  captiveOffset: 70,
  rattlePx: 4,
  rattleMs: 90,
} as const;
