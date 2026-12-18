/**
 * The Never-Ending Concert's economy numbers (reports/Breakthrough strategy.md section 7.2).
 * Every price is "seconds of the nominal player's income" so the pace holds as the band, the
 * blaster and the place grow; the simulation in `concertSim.ts` is the specification and these
 * constants were fitted to its targets.
 */

/** Share of the band a "middling" player keeps at full speed; the rest play slowly. */
export const MIDDLING_FULL_SHARE = 0.65;
/** The groove a middling player holds on average (the multiplier runs x1 to x5). */
export const MIDDLING_GROOVE = 1.5;
/** A pay tick is every 500 ms, so this many a second. */
export const TICKS_PER_SECOND = 2;
/** Income multipliers of the three model players. */
export const PLAYER_SKILL = { slow: 0.5, middling: 1, fast: 1.6 } as const;

/** Most musicians a place seats, however far down the journey. */
export const MAX_SEATS = 18;
/** The first four places' full bands; after them one more seat every `SEATS_EVERY_PLACES` places. */
export const OPENING_SEATS = [8, 9, 10, 11] as const;
export const SEATS_EVERY_PLACES = 2;
/** How many places the journey has. */
export const PLACE_COUNT = 25;

/** Blaster ladder rungs a player is expected to climb in each place (rung 0 is the starter). */
export const RUNGS_PER_PLACE = 3;

/** Seat and blaster waits stop growing with the place after these, so a late place is never a wall. */
export const SEAT_GROWTH_PLACE_CAP = 5;
export const BLASTER_GROWTH_PLACE_CAP = 12;
/** Only the first places expect the blasters bought along the way to speed their seats (later ones are bought last). */
export const SEAT_RUNG_PROGRESS_PLACES = 1;
/** Past those places, the share of that speed-up seats are priced for. */
export const SEAT_RUNG_PROGRESS_LATER = 1;
/** Seconds of the nominal band's income a seat costs, by the seat's number (seat 2 first). */
export const SEAT_WAIT_S: readonly number[] = [3.8, 8.8, 10, 10.5, 10.5, 10, 10];
/** Each seat past the table costs this many seconds more than the one before. */
export const SEAT_WAIT_EXTRA_STEP_S = 0.2;
/** Every place costs this much more (a share of the Garden's) in seconds, so later places run longer. */
export const SEAT_WAIT_PLACE_STEP = 0.4;

/** Seconds of the nominal band's income a blaster costs. */
export const BLASTER_WAIT_S = 14.4;
/** A blaster is priced against this share of the full band (about the first padlock's size). */
export const BLASTER_REF_SHARE = 0.5;
/** Each place makes a blaster this much dearer (a share of the Garden's), so about `RUNGS_PER_PLACE` are bought per place. */
export const BLASTER_PLACE_STEP = 0.4;
/** A blaster appears on the buy bar once this share of its price is held. */
export const BLASTER_DISCLOSE_SHARE = 0.5;

/** Helpers: levels, the throw interval's ends (ms), and what the first level costs. */
export const HELPER_MAX_LEVEL = 10;
export const HELPER_SLOWEST_MS = 1200;
export const HELPER_FASTEST_MS = 400;
export const HELPER_WAIT_S = 30;
export const HELPER_PRICE_GROWTH = 0.5;
/** Each freed bandleader (up to `HELPER_FREED_CAP`) adds this share of income at the slowest throw. */
export const HELPER_INCOME_SHARE = 0.03;
export const HELPER_FREED_CAP = 6;

/** Restored places keep paying: this share of their full band's income, each. */
export const PASSIVE_SHARE = 0.02;

/** A padlock's bonus is this many seconds of the full band's income (padlocks 1, 2, 3). */
export const PADLOCK_BONUS_S: readonly number[] = [2, 3, 5];
/** Padlock milestones as a share of the band (padlock 3 is the whole band). */
export const PADLOCK_SHARES: readonly number[] = [0.5, 0.75, 1];

/** Model-player timings, seconds. */
export const PADLOCK_ACHIEVE_S = 6;
/** The third padlock's climax (comet, cage, leap), during which nothing is bought, then the bus. */
export const CLIMAX_S = 11;
export const BUS_S = 1.6;
export const REACTION_S = { slow: 1, middling: 1, fast: 1 } as const;
/** The simulation's step, seconds. */
export const SIM_STEP_S = 0.25;

/** The largest number the game shows. */
export const MAX_NUMBER = 10_000_000;
/** Prices are rounded to this many significant figures. */
export const PRICE_DIGITS = 2;

/** Share of the band a model player has at full speed when a front is on (rainbow turns those Rainbow). */
export const FRONT_FULL_SHARE = { slow: 0.4, middling: 0.65, fast: 0.85 } as const;
/** Share of the band that newly reaches full speed during a rain front (each may then turn Wet). */
export const RAIN_REACH_SHARE = { slow: 0.25, middling: 0.35, fast: 0.5 } as const;
/** The seed of the simulation's random source, so every run plays the same fronts. */
export const SIM_SEED = 20261218;
/** How often the simulation samples the band's mean variant multiplier, in seconds. */
export const MULT_SAMPLE_S = 10;

/**
 * Prices are set against the nominal band's income times this: musician variants, fronts and
 * golden hours make a real band earn more than the nominal one, so every seat, blaster and helper
 * price waits this much longer (one constant, never a hand-picked price). Fitted to the simulation.
 */
export const VARIANT_PRICE_BASIS = 1.2;
/** The Garden is a player's first minutes, before any front: it is priced as it was; later places use the basis. */
export const VARIANT_PRICE_FROM_PLACE = 1;
