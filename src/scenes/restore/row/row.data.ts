/** Every number of row/ (overnight lane B): the collected band at the stage's front edge and the "next" bubble. */

/** The figures: height, slot spacing and the gap kept from the rig, px. Upright figures are never under 48. */
export const FIGURE = {
  heightSideways: 64,
  heightUpright: 56,
  spacingSideways: 56,
  spacingUpright: 50,
  /** Clear space between the rig's resting edge and the first figure, px. */
  rigGap: 12,
  /** The last figure stops this far short of the view's right edge, px. */
  edgeGap: 12,
  /** The most shown: six on a roomy screen, four on a phone (`LOW_POWER`). */
  cap: 6,
  capLowPower: 4,
} as const;

/** Where the ground line is: this far above the view's bottom edge (the cage's own, sideways and upright), px. */
export const GROUND_GAP = { sideways: 24, upright: 52 } as const;

/** The rig at rest: its picture's widest (the starter pistol's) as a share of its height, and its height as a share of the view's. */
/** Upright, the cuffs run wider than the picture's own width (seen on screen), so its half width is taken this much wider. */
export const RIG_REST = {
  aspect: 665 / 760,
  heightShare: 0.42,
  heightShareUpright: 0.32,
  widenUpright: 1.2,
} as const;

/** The "next" bubble: the next place's sad, caged bandleader. Diameter, px, and its margin from the view's right edge. */
export const BUBBLE = {
  diameter: 92,
  faceHeight: 66,
  edgeGap: 28,
  /** Between the row's last slot (or, upright, the row itself) and the bubble, px. */
  gap: 14,
  /** The thought dots toward Granny: radius, px. */
  dotBig: 7,
  dotSmall: 4,
  /** A slow float, px and ms. */
  floatPx: 3,
  floatMs: 1700,
  /** A sad shiver every so often is the guide's job, not ours. */
  alpha: 0.96,
} as const;

/** Motion of the figures. */
export const MOTION = {
  /** A bob's share of a full bandleader's (they are small). */
  bobShare: 0.7,
  /** The beat phase offset per figure so the row ripples. */
  stagger: 0.09,
  hopPx: 16,
  hopMs: 150,
  hopStaggerMs: 45,
  /** The dance after the leader is back: bigger bobs for this long, ms. */
  danceMs: 1800,
  danceGain: 2.6,
  /** The ride: the figures hurry to the bus, shrinking, over this long, ms, each a little after its neighbour. */
  rideMs: 700,
  rideStaggerMs: 90,
  rideScale: 0.35,
  /** The bubble's pop into the bus window, ms. */
  bubbleRideMs: 500,
} as const;

/** The fallback beat when the music is not running, ms. */
export const BEAT_FALLBACK_MS = 520;

/** The bob's height at the top of a beat, px. */
export const BOB_PX = 7;

/** The baked bubble's texture key. */
export const BUBBLE_KEY = 'restore_row_bubble';

/** Roughly where the parked bus's door and its captive's window are: from the view's right edge, and above the ground, px. */
export const RIDE = { doorFromEdge: 80, windowFromEdge: 190, windowLift: 105 } as const;

/** Fetching pictures: how many times to ask, and the gap between asks, ms. */
export const FETCH = { tries: 6, gapMs: 600 } as const;
