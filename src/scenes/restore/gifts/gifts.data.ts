/** Every number of gifts/ (lane 9): the blaster's stand, the wrapped box, the card and the swaps. */

/** The blaster's stand beside the cage: its picture's box, the plinth under it and how faint the pencil sketch is. */
export const STAND = {
  pictureWidth: 150,
  pictureHeight: 92,
  /** The plinth's half width and its height, px. */
  plinthHalfWidth: 74,
  plinthHeight: 16,
  /** The sketch of the next blaster: a flat pencil grey at this see-through. */
  sketchTint: 0x8c8c98,
  sketchAlpha: 0.62,
  /** The picture floats this far above the plinth, px. */
  lift: 10,
  /** A little bob so the stand reads as the thing to want, px and ms. */
  bobPx: 4,
  bobMs: 1400,
  /** The next sketch fades in over this long, ms. */
  swapMs: 420,
} as const;

/** The wrapped box. */
export const BOX = {
  /** Its height on screen, px. */
  height: 104,
  /** It lands this far right of the stand's middle, px, and falls from this high, px. */
  offsetX: 92,
  /** Sideways it stands this far above the ground line, so it clears the end of the water bar, px. */
  sidewaysLiftPx: 14,
  dropFrom: 260,
  dropMs: 460,
  /** Water within this multiple of its half height counts (the box is a button). */
  reachScale: 1.35,
  /** The glow behind it: radius, alpha range and breath, px / ms. */
  glowR: 92,
  glowAlpha: [0.28, 0.6],
  glowMs: 900,
  /** It swells a little as the water fills it: extra scale at the point of opening. */
  swellMax: 0.14,
  /** The lid's fling and the burst, ms. */
  openMs: 360,
  /** The baked stand-in's colours' width, px. */
  fallbackWidth: 124,
} as const;

/** The new blaster's card: the picture, a NEW flag and the name. No rarity word, no POWER. */
export const CARD = {
  pictureWidth: 330,
  pictureHeight: 190,
  flag: { width: 110, height: 44, y: -128, radius: 14 },
  nameY: 134,
  nameMaxWidth: 520,
  /** Where it stands: this share down the screen. */
  yShare: 0.4,
  fromScale: 0.2,
  inMs: 320,
  outMs: 300,
  /** The camera's flash and shake at its arrival (calm/ caps them). */
  flashAlpha: 0.3,
  shakePx: 2.5,
  /** A faint backdrop so the picture reads over any scene, alpha. */
  scrimAlpha: 0.28,
} as const;

/** What the stand's colour pop does when the box opens: scale and ms. */
export const STAND_POP = { scale: 1.3, ms: 220 } as const;

/** Upright: the stand sits this far above the cage's top, and the box this far above the stand's picture, px. */
export const UPRIGHT = { roofGap: 8, boxGap: 6 } as const;
