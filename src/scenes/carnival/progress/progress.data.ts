/**
 * Every number of the Carnival's road (docs/CARNIVAL_WIN_MOMENT.md, "The road"): the small journey
 * rail in the HUD strip while a world is played. Wordless: faces, stones, a bus. (The end of a place
 * and the welcome back show the map card alone: their beats are `win/win.data.ts`.)
 */

/** A band is five singers: every fifth place on the journey is a milestone (a gold record), the last one has a crown. */
export const BAND_OF = 5;

/** Steps of a world on the rail: five waves, then the villain (the badge itself). */
export const ROAD_STEPS = 6;

/** The rail in play. Sizes are logical px; `portrait` is an upright phone. */
export const RAIL = {
  /** The rail's middle sits this far under the view's top (level with the coins and hearts). */
  y: { landscape: 34, portrait: 38 },
  /** Room kept for the coin counter on the left and the hearts on the right. */
  coinZone: 238,
  heartZone: 236,
  /** The widest the rail is drawn (sideways there is far more room than it needs). */
  maxWidth: 600,
  /** Badge diameters: the world being played, and the others. */
  current: { landscape: 52, portrait: 50 },
  other: { landscape: 40, portrait: 38 },
  /** A stone on the road (a wave), and the gaps. */
  stone: 9,
  stonePitch: { landscape: 22, portrait: 16 },
  gap: 8,
  aheadGap: { landscape: 22, portrait: 12 },
  /** Badges after the world being played, at most (fewer when they do not fit). */
  maxAhead: { landscape: 3, portrait: 2 },
  /** The bus, long side, px. */
  busPx: 34,
  /** The bus hops between stones over this long, ms. */
  hopMs: 420,
  /** It fades in over this long once the villain's warning is over, and out over this long when it steps aside, ms. */
  fadeInMs: 420,
  hideMs: 200,
  /** Depth: over the world, under the HUD's coins (70) and hearts (71). */
  depth: 68,
  /** A badge's face fills this share of its diameter. */
  faceShare: 0.84,
  /** A badge not yet reached is a shadow this strong; one further on, fainter. */
  nextAlpha: 0.9,
  laterAlpha: 0.55,
} as const;

/** Looks. */
export const ROAD_LOOK = {
  paper: 0xf5f2e8,
  /** A road not yet driven: a pencil line. */
  pencil: 0xb9b3a4,
  rim: 3,
  ringW: 4,
} as const;
