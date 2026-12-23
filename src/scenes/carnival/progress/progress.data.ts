/**
 * Every number of the Carnival's road (docs/CARNIVAL_WIN_MOMENT.md, "The road"): the small journey
 * rail in the HUD strip while a world is played, the road ahead that the end of a place unrolls, and
 * the welcome back a returning player gets before the cold open. Wordless: faces, stones, a bus.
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
  /** It fades in over this long once the villain's warning is over, ms. */
  fadeInMs: 420,
  /** Depth: over the world, under the HUD's coins (70) and hearts (71). */
  depth: 68,
  /** A badge's face fills this share of its diameter. */
  faceShare: 0.84,
  /** A badge not yet reached is a shadow this strong; one further on, fainter. */
  nextAlpha: 0.9,
  laterAlpha: 0.55,
} as const;

/** The road ahead (at the end of a place and in the welcome back). */
export const AHEAD = {
  /** Its badges at most (sideways the place just won and the three after it; upright it and the two after). */
  badge: { landscape: 66, portrait: 72 },
  dot: 7,
  /** A stop outside the badges takes at most this much road, px. */
  minPitch: 5.5,
  /** The stretch between the place just won and the next, where the bus drives, px. */
  lane: 52,
  /** The strip's paper: one row sideways (under the map card), two rows upright (badges over the journey). */
  paperH: { landscape: 94, portrait: 170 },
  pad: 16,
  /** Places shown as badges: the one just won (or where Granny is) and these after it. */
  ahead: 3,
  /** The record that marks a milestone off the badges, and the crown at the end. */
  recordPx: 22,
  endPx: 34,
  /** The tag under the next badge with the launcher waiting there. */
  tagPx: 50,
  tagDrop: 54,
  depth: 39,
} as const;

/** The road ahead's beats inside the end-of-place moment, ms from its first frame (`win.data.ts` WIN). */
export const AHEAD_BEATS = {
  /** It pops in as the singer lands in the band (the stamp, 1,280 ms). */
  inAtMs: 1280,
  inMs: 300,
  /** The tag drops from the next badge. */
  tagAtMs: 1650,
  tagMs: 360,
  /** The bus drives with the card's bus (1,450 to 2,400 ms). */
  busAtMs: 1450,
  busMs: 950,
  /** The padlock on the next badge pops as the bus arrives, and its villain comes out of the shadow. */
  revealMs: 320,
  /** The shadows further on glint in turn while the road holds. */
  glintEveryMs: 260,
  /** Extra time before the card is flown into, so the road ahead can be read (the moment stays under 4.5 s). */
  holdMs: 600,
  /** It leaves over this long as the dive starts. */
  outMs: 260,
} as const;

/** The welcome back: the map card and the road, then a dive into the world, before the cold open. */
export const WELCOME = {
  totalMs: 1400,
  inMs: 320,
  /** The bus rolls onto the place Granny is at. */
  busAtMs: 260,
  busMs: 520,
  diveAtMs: 950,
  diveMs: 450,
  /** A press from this point skips to a dive this long. */
  skipGuardMs: 150,
  skipDiveMs: 300,
  /** The world behind is dimmed this much. */
  dimAlpha: 0.45,
  /** The card's width at most, and as a share of the view's width. */
  cardMaxW: 620,
  cardShare: 0.86,
  depth: 96,
} as const;

/** Looks. */
export const ROAD_LOOK = {
  paper: 0xf5f2e8,
  /** A road not yet driven: a pencil line. */
  pencil: 0xb9b3a4,
  rim: 3,
  ringW: 4,
} as const;
