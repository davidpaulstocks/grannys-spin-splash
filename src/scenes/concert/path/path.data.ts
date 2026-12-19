/** The path strip's look (the HUD's padlock pips and chest) and the road ahead. Times are ms, sizes logical px. */

/** The strip's pips: the widest pitch, the narrowest, and a pip's share of its pitch. */
export const STRIP = {
  pitch: 46,
  minPitch: 20,
  pipShare: 0.56,
  /** The chest's size at the strip's end, and the gap before it. */
  chestSize: 52,
  gap: 6,
  /** The mini bus's size and how high it hops. */
  busWidth: 36,
  busHeight: 20,
  busHop: 14,
  busHopMs: 320,
  /** A pip popping: its swell and the time it takes. */
  popScale: 1.7,
  popMs: 280,
  /** The "1 more" arrow's bounce, px. */
  arrowBounce: 5,
  /** The spark that flies from a broken padlock to its pip, ms. */
  sparkMs: 360,
  /** Upright, the strip's width and how far under the HUD band it stands, px. */
  uprightWidth: 300,
  uprightDrop: 8,
  depth: 226,
} as const;
