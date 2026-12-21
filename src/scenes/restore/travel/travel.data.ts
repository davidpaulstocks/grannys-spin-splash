/** Every number of travel/ (lane 10): the bus's picture, its size and places, the leader at its window, the wipe. */

/** The painted side-view bus: its file and the picture's own measures (px of the 1000 x 746 picture). */
export const BUS_BODY = {
  key: 'restore_bus_body',
  path: 'sprites/bus/bus_body.webp',
  width: 1000,
  height: 746,
  /** Where the wheels touch the ground in the picture (its feet). */
  groundY: 706,
} as const;

/** The bus's windows in the picture (left, top, width, height) and its door (left, top, width, height). */
export const BUS_WINDOWS = {
  /** The next place's caged, sad bandleader looks out of this one. */
  captive: { x: 290, y: 360, w: 133, h: 100 },
  /** The freed bandleader appears in this one once aboard. */
  rider: { x: 597, y: 360, w: 132, h: 100 },
  door: { x: 750, y: 355, w: 120, h: 190 },
} as const;

/** How tall a face stands in its window, as a share of the window's height (it may poke a little above). */
export const WINDOW_FACE_SHARE = 1.15;

/** The bus's size on screen (its height, px), the room it keeps and the steps it shrinks in to clear the seats. */
export const BUS_FIT = {
  heightSideways: 200,
  heightUpright: 168,
  minHeight: 110,
  step: 6,
  /** The gap kept from the screen's right edge, from the cage and from the lowest seat above, px. */
  edgeGap: 20,
  cageGap: 24,
  seatGap: 12,
  /** How far past the screen's edges the bus starts and ends its drive, px. */
  offscreen: 30,
} as const;

/** The hop of a driving bus (px, and how many hops a whole drive has) so it never looks like it slides. */
export const DRIVE_HOP = { px: 4, hops: 9 } as const;

/** The captive's rattle when water lands on the parked bus or the bus pulls in: degrees, times, one swing's ms. */
export const CAPTIVE_RATTLE = { degrees: 4, times: 3, ms: 90 } as const;

/** The door's glow once boarding: baked size (the door's, px), peak alpha and one pulse's ms. */
export const DOOR_GLOW = { alpha: 0.7, periodMs: 700, colour: 0xffc93c, grow: 14 } as const;

/** The freed rider popping into its window: ms. */
export const RIDER_POP_MS = 240;

/** A press this far outside the bus still counts as on it, px. */
export const BUS_HIT_PAD = 18;

/** The paper-coloured wipe's texture key and the drawn bus's, for when its picture is late. */
export const WIPE_KEY = 'restore_travel_wipe';
export const BUS_FALLBACK_KEY = 'restore_bus_fallback';

/** A full turn in radians (the door glow's pulse). */
export const TWO_PI = Math.PI * 2;
