/** Every number of the tour bus's ride over the painted adventure map (bus/, TourBus). Times are ms, sizes logical px of the map. */

import { HANDOVER_TAP_FROM_MS } from './handover.data';

/**
 * The ride's phases, by length, with and without a chest on the way, for a player's first ride of a
 * session and for later ones (owner, 2026-12-18: the first ride "was too fast. I barely saw what
 * happened"). `linger` is the beat on the place just freed (in colour, its creature waving), `drive`
 * the bus along the painted road, `arrive` the slow reveal of the next place's name and landmark.
 * Trimmed 2026-12-19 for the faster opening (a later plain ride is about 3.3 s, never under 3 s, so the bus stays readable).
 * `linger` is replaced at run time by the place-complete beat's length (`complete/completeRules.lingerMs`: 1.2 s for the first three places, 1.1 s after, a little longer at a milestone).
 * No ride is longer than its `RIDE_MAX_MS` (a prize's blaster reveal plays over the next place, not in the ride).
 */
export const RIDE_PHASES = {
  plain: {
    fadeIn: 200,
    linger: 700,
    toChest: 0,
    chest: 0,
    drive: 1300,
    arrive: 600,
    fadeOut: 200,
  },
  chest: {
    fadeIn: 200,
    linger: 600,
    toChest: 500,
    chest: 950,
    drive: 700,
    arrive: 600,
    fadeOut: 200,
  },
  firstPlain: {
    fadeIn: 200,
    linger: 1200,
    toChest: 0,
    chest: 0,
    drive: 1400,
    arrive: 700,
    fadeOut: 200,
  },
  firstChest: {
    fadeIn: 200,
    linger: 1000,
    toChest: 600,
    chest: 950,
    drive: 600,
    arrive: 700,
    fadeOut: 200,
  },
} as const;

/** No ride may be longer than this (not counting a blaster reveal): the first of a session, and later ones. */
export const RIDE_MAX_MS = 4300;
export const FIRST_RIDE_MAX_MS = 5400;
/** A tap may speed the rest of a ride up from this long after it began: the rewards were granted as it opened, so a tap only skips animation. */
export const SKIP_FROM_MS = HANDOVER_TAP_FROM_MS;
export const FIRST_SKIP_FROM_MS = HANDOVER_TAP_FROM_MS;
/** A tap makes everything in the overlay run this many times faster. */
export const SKIP_SPEED = 8;

/** The bus on the map: its width (the painted picture is fitted to this) and how it stands beside a landmark. */
export const BUS_MAP = {
  widthSideways: 84,
  widthUpright: 72,
  /** The bus parks this far from a landmark's middle, toward the other end of the road. */
  parkAlong: 55,
  /** Past the last place the bus drives this far on along the journey's axis. */
  exitPx: 460,
  /** The chest stands this share of the way along the road; the bus stops this far short of it. */
  chestAt: 0.72,
  stopGap: 120,
  chestHeight: 88,
  /** Where in the window the camera keeps the bus. */
  focus: 0.5,
  /** The camera may go this share of a window past either end of the map. */
  overscroll: 0.25,
  /** The road is read from this many samples. */
  samples: 48,
  /** Arrow points either side of a progress used to read the road's direction. */
  headingSpan: 0.03,
} as const;

/** True once public/sprites/bus/bus_top.webp (the bus seen from above, nose up, about 160 px) exists; until then it is never fetched and a baked stand-in is drawn. */
export const BUS_TOP_READY = true;
export const BUS_TOP_ART = { key: 'bus_top', path: 'sprites/bus/bus_top.webp' } as const;

/** Exhaust puffs behind the bus: how often, how many at once, how long they last, how far they rise and grow. */
export const PUFFS = {
  everyMs: 90,
  lowPowerEveryMs: 200,
  max: 10,
  lifeMs: 520,
  rise: 26,
  radius: 12,
  growTo: 2.2,
  alpha: 0.7,
} as const;

/** The freed bandleader at the place just left: its height, pop-up and wave, and the hop on to the bus. */
export const LEADER = {
  height: 150,
  popMs: 420,
  waveDeg: 9,
  waveMs: 240,
  hopMs: 360,
  /** It stands this far from the landmark's middle, on the side the bus is not. */
  beside: 110,
} as const;

/** The place-name flag that rises over the next place as the bus arrives. */
export const FLAG = {
  height: 54,
  pad: 28,
  rise: 150,
  popMs: 650,
  /** The colour grows over the next place for this long, ms (a slow reveal). */
  growMs: 600,
  ringReach: 190,
  coins: 14,
  coinSpeed: 380,
} as const;

/** The "from the first padlock" pill: the colour grow at the place just left at the start. */
export const FROM_GROW_MS = 800;

/** Depths inside the overlay scene. */
export const MAP_DEPTH = { sky: -20, map: 0, pill: 30, loading: 2000 } as const;
