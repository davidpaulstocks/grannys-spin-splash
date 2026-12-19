/** First-purchase teaching: when it shows, how it moves and how it looks. */

/** A kind is on offer, affordable and quiet for this long before the hand comes, ms (a player who buys at once is never taught). */
export const TEACH_DELAY_MS = 1200;
/** The hand gives up this long after it came, ms (it comes again, while the kind is still unbought). */
export const TEACH_GIVE_UP_MS = 12000;
/** Only an early purchase is taught: fewer musicians than this, a blaster at most this rung, and the first helper level. */
export const TEACH_SEAT_BELOW = 4;
export const TEACH_BLASTER_MAX_RUNG = 3;

/** Above the buy bar (230) and its pour (231). */
export const TEACH_DEPTH = 240;

/** The hand's loop: slides in, presses, lifts, rests (ms) and the pulse ring it sets off. */
export const HAND_SLIDE_MS = 420;
export const HAND_PRESS_MS = 200;
export const HAND_LIFT_MS = 260;
export const HAND_REST_MS = 520;
export const HAND_START_OFFSET = { x: 70, y: 90 } as const;
export const HAND_SCALE = 1.1;
export const HAND_PRESS_SCALE = 0.88;
export const HAND_FADE_MS = 160;
export const HAND_PICTURE_HEIGHT = 124;

/** The pulse ring at the pressed point: radius, line, growth and fade. */
export const RING_RADIUS = 46;
export const RING_RADIUS_BLASTER = 78;
export const RING_PX = 6;
export const RING_GROW = 1.7;
export const RING_MS = 620;

/** The flight of sparkles from the button into the ghost's ring: how many, how long, the stagger, the star's size. */
export const FLIGHT_SPARKLES = 9;
export const FLIGHT_MS = 420;
export const FLIGHT_STAGGER_MS = 34;
export const SPARKLE_RADIUS = 14;
export const FLIGHT_PICTURE_BOX = 56;
export const FLIGHT_BURST_MS = 360;

/** The faint sparkle line between an affordable ghost and its button (finger mode): dots, loop time, dot size. */
export const LINE_DOTS = 7;
export const LINE_LOOP_MS = 1400;
export const LINE_DOT_RADIUS = 11;
export const LINE_ALPHA = 0.9;

/** The padlock-need chip: half size, where its number sits from the centre, how far above the arrow it floats, and its depth. */
export const NEED_CHIP = {
  halfW: 54,
  halfH: 24,
  textDx: 14,
  aboveArrowPx: 52,
  /** The arrow's own height plus its bounce, px, that the chip clears. */
  arrowRoom: 30,
  /** Under an instrument, px below its edge, when above would reach the top bar. */
  belowPx: 44,
  /** The top bar (coins, stars) the chip keeps out of, px below the view's top. */
  topBarPx: 130,
  depth: 242,
} as const;
