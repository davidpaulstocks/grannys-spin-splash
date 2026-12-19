/** Every number of the tour bus overlay (TourBus, busRules, busArt, BusPrize). Times are ms, sizes logical px. */

export const TOUR_BUS_SCENE = 'TourBus';

/** A commercial break is asked for before a ride from this ride of a session on (the first is never interrupted). */
export const BUS_BREAK_FROM_RIDE = 2;

/** The chest bursts open this long after it has swelled, ms (the bus then drives on; a blaster's slam plays over the next place). */
export const BUS_CHEST_MS = 450;
/** If the next place is not ready when the bus arrives, the loading screen shows; after this long the ride ends anyway. */
export const BUS_WAIT_MAX_MS = 9000;

/** The chest on the road: how it punches open and bursts, and the "N more" pill. */
export const CHEST = {
  /** The drawn stand-in chest's height (the painted one is fitted to `BUS_MAP.chestHeight`). */
  height: 74,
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

/** The overlay's depths inside its own scene (the map itself is one container at depth 0; the bus and the chest are inside it). */
export const BUS_DEPTH = {
  pill: 30,
  fx: 40,
} as const;
