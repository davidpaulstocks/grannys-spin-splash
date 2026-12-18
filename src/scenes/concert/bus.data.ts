/** Every number of the tour bus overlay (TourBus, busRules, busArt, BusPrize). Times are ms, sizes logical px. */

export const TOUR_BUS_SCENE = 'TourBus';

/** True once public/sprites/bus/bus_body.webp and bus_wheel.webp exist (cut by tools/cut-bus.py); until then they are never fetched (the drawn bus shows). */
export const BUS_ART_READY = true;

/** A commercial break is asked for before a ride from this ride of a session on (the first is never interrupted). */
export const BUS_BREAK_FROM_RIDE = 2;

/** The overlay fades in over the place being left and out over the next. */
export const BUS_FADE_IN_MS = 150;
export const BUS_FADE_OUT_MS = 220;
/** A ride with no prize: the bus drives from one place's node to the next. */
export const BUS_DRIVE_MS = 1500;
/** A ride with a prize: to the chest, the chest bursting open, then on to the next place. */
export const BUS_TO_CHEST_MS = 650;
export const BUS_CHEST_MS = 1100;
export const BUS_FROM_CHEST_MS = 850;
/** Past the last place the bus drives off the right edge by this much. */
export const BUS_EXIT_PX = 240;
/** If the next place is not ready when the bus arrives, the loading screen shows; after this long the ride ends anyway. */
export const BUS_WAIT_MAX_MS = 9000;

/** The strip of places: node radius and spacing, sideways and upright, and how many nodes at most and at least. */
export const STRIP = {
  radius: 54,
  radiusUpright: 44,
  spacing: 180,
  spacingUpright: 150,
  margin: 110,
  maxNodes: 7,
  minNodes: 3,
  /** The road runs this far below the middle of the screen. */
  roadBelowCentre: 60,
  /** Dots of the road: their radius and the gap between their centres. */
  dotRadius: 5,
  dotGap: 22,
  /** A place still to come is shown this faint. */
  futureAlpha: 0.55,
  ringStroke: 6,
} as const;

/** The bus (the drawn stand-in's size; a painted one is fitted to the same width). */
export const BUS = {
  width: 200,
  height: 108,
  /** Its wheels sink this far into the top of the node it stands over. */
  overNode: 10,
  grannyHeight: 96,
  helperHeight: 64,
  helpersMax: 3,
  /** Riders stand this far below the roof line; Granny at the front, the helpers behind her, this far apart. */
  roofInset: 14,
  grannyX: 50,
  helperX: -22,
  helperGap: 40,
  bobPx: 4,
  bobMs: 160,
} as const;

/** The chest on the path and the "N more" pill. */
export const CHEST = {
  height: 74,
  /** A chest stands below the road, its top this far under the dotted line, so the bus never hides it. */
  drop: 14,
  punch: 1.5,
  punchMs: 260,
  coins: 26,
  coinSpeed: 520,
  ringReach: 240,
} as const;

export const TO_GO_PILL = {
  width: 190,
  height: 84,
  /** Below the top of the screen (clear of a phone's notch). */
  fromTop: 96,
  chestHeight: 54,
  /** The chest pops in this much bigger. */
  pop: 1.25,
} as const;

/** The overlay's depths inside its own scene. */
export const BUS_DEPTH = {
  back: 0,
  road: 2,
  node: 4,
  badge: 5,
  chest: 6,
  bus: 8,
  pill: 9,
  fx: 10,
} as const;

/** The overlay's soft sky and grass (muted, so the bus and the places are the picture). */
export const BUS_SKY = 0xdcecf2;
export const BUS_GRASS = 0xd3e6cd;

/**
 * The painted bus (public/sprites/bus/, tools/cut-bus.py). Anchors are in the body picture's own pixels
 * (a copy of bus.anchor.json, which the picture's size and these numbers must agree with).
 */
export const PAINTED_BUS_ANCHORS = {
  width: 1000,
  height: 746,
  wheels: [
    { x: 258, y: 630, r: 76 },
    { x: 760, y: 630, r: 76 },
  ],
  /** The top deck's rail: helpers stand behind the picture with their feet this far below it, so the deck hides their legs. */
  deckRimY: 207,
  deckSpan: { x0: 350, x1: 830 },
} as const;

/** The painted bus's size on the overlay (its picture is 1,000 px wide; this is its width on screen), and its riders. */
export const PAINTED_BUS = {
  width: 300,
  widthUpright: 250,
  /** The wheel picture has this much margin round the tyre (cut with 4% each side). */
  wheelMargin: 1.08,
  /** A rider is this fraction of the body's height; its feet sit this fraction of its own height below the rim. */
  riderHeight: 0.5,
  riderFeetBelowRim: 0.25,
  /** The newest freed bandleaders stand on the deck: how many at most (Granny stands at the front besides). */
  helpersMax: 4,
  /** Riders bob on the beat by this much, each out of step with the last. */
  riderBobPx: 4,
  riderBobMs: 280,
  riderBobGapMs: 70,
} as const;
