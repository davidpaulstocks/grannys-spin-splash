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
export const PLAYER_SKILL = { slow: 0.5, middling: 1, fast: 1.6, newcomer: 0.35 } as const;
/**
 * The seats between a place's second padlock and its third cost this much less (the third padlock's
 * gap, which only 1 of 10 real phones crossed, Poki mobile playtest 2026-12-19), in the first
 * `GAP_DISCOUNT_PLACES` places.
 */
export const THIRD_PADLOCK_GAP_DISCOUNT = 0.35;
export const GAP_DISCOUNT_PLACES = 2;

/** Most musicians a place seats, however far down the journey. */
export const MAX_SEATS = 18;
/** How many places the journey has. */
export const PLACE_COUNT = 25;

/** Blaster ladder rungs a player is expected to climb in each place once the pace has settled (rung 0 is the starter). */
export const RUNGS_PER_PLACE = 1;
/**
 * The rung a middling player holds as each early place opens (place 1 first). The first places are
 * played fast (owner, 2026-12-19: "advance through a few worlds in the first minutes"), so blasters,
 * which are rare, fall behind the place number: seats are priced for the blaster actually held.
 * Past the table the rung follows the place minus `LATE_RUNG_DEFICIT`.
 */
export const PRICED_RUNG_BY_PLACE: readonly number[] = [0, 0, 1, 2, 2, 3, 4, 5, 6, 8, 10, 12, 15];
export const LATE_RUNG_DEFICIT = 3;

/** Blaster waits stop growing with the place after this, so a late place is never a wall (seat waits stop with `PLACE_PACE`'s last value). */
export const BLASTER_GROWTH_PLACE_CAP = 12;
/** Only the first places expect the blasters bought along the way to speed their seats (later ones are bought last). */
export const SEAT_RUNG_PROGRESS_PLACES = 1;
/** Past those places, the share of that speed-up seats are priced for. */
export const SEAT_RUNG_PROGRESS_LATER = 1;
/** Seconds of the nominal band's income a seat costs, by the seat's number (seat 2 first), before the place's pace. */
export const SEAT_WAIT_S: readonly number[] = [9, 9, 10.5, 11.5, 12, 12, 12];
/**
 * The first place's own waits (seat 2 first): the first seat in under 4 s, then shorter and
 * shorter ones because the band's income grows with every musician, so the whole opening band
 * plays in about ten seconds and the first padlock breaks within about eight.
 */
export const FIRST_PLACE_SEAT_WAIT_S: readonly number[] = [3.8, 2.4, 2.1, 2];
/**
 * Each place's pace: a share of the table's waits, by place (place 1 uses `FIRST_PLACE_SEAT_WAIT_S`).
 * Rises smoothly so the second and third places take about 20 s each, the next four about 30 s,
 * then 45 s, 60 s, 80 s ... up to a few minutes from about the twelfth place, where it stays.
 */
export const PLACE_PACE: readonly number[] = [
  1.0, 1.6, 0.81, 1.62, 0.74, 1.08, 0.9, 0.7, 1.32, 1.33, 1.76, 2.11, 2.0,
];
/** Each seat past the table costs this many seconds more than the one before. */
export const SEAT_WAIT_EXTRA_STEP_S = 0.2;

/** Seconds of the nominal band's income a blaster costs (from the rung after the table below). */
export const BLASTER_WAIT_S = 38;
/**
 * The first blasters' waits (rung 1 first), in the same unit: a small first win, then a long wait
 * for the second so a blaster is an event, never a stream.
 */
export const BLASTER_WAIT_TABLE_S: readonly number[] = [170, 130];
/** A blaster is priced against this share of the full band (about the first padlock's size). */
export const BLASTER_REF_SHARE = 0.5;
/** Each place makes a blaster this much dearer (a share of the Garden's), so about `RUNGS_PER_PLACE` are bought per place. */
export const BLASTER_PLACE_STEP = 0.15;
/** A blaster appears on the buy bar once this share of its price is held. */
export const BLASTER_DISCLOSE_SHARE = 0.5;

/** Helpers: levels (one a freed place), and the throw interval's ends (ms). */
export const HELPER_MAX_LEVEL = 10;
export const HELPER_SLOWEST_MS = 1200;
export const HELPER_FASTEST_MS = 400;
/** Each freed bandleader (up to `HELPER_FREED_CAP`) adds this share of income at the slowest throw. */
export const HELPER_INCOME_SHARE = 0.03;
export const HELPER_FREED_CAP = 6;

/** Restored places keep paying: this share of their full band's income, each. */
export const PASSIVE_SHARE = 0.02;

/** A padlock's bonus is this many seconds of the full band's income (padlocks 1, 2, 3). */
export const PADLOCK_BONUS_S: readonly number[] = [6, 9, 16];
/** Padlock milestones as a share of the band (padlock 3 is the whole band). */
export const PADLOCK_SHARES: readonly number[] = [0.5, 0.75, 1];

/** Model-player timings, seconds. */
export const PADLOCK_ACHIEVE_S = 4;
/**
 * The slow newcomer (a real first-timer on a phone: hits land at 35% of the model's rate, one chain
 * link where the model has eight, every wave missed) needs this long to hold the whole band at
 * full speed once it is seated, per padlock, before the mercy rules (mercy/mercyRules.ts) widen it.
 */
export const NEWCOMER_PADLOCK_ACHIEVE_S: readonly number[] = [8, 15, 75];
/** With mercy a waiting padlock forgives its first extra musician after the first wait; the newcomer then needs about this long more. */
export const NEWCOMER_CATCH_S = 35;
/** The Garden's third padlock forgives two musicians at once and breaks after 3 s of play (mercy/): the slow newcomer needs about this long to get 3 of 5 playing and hold them. */
export const NEWCOMER_FIRST_THIRD_S = 18;
/** The third padlock's climax (comet, cage, leap), during which nothing is bought, then the bus. */
export const CLIMAX_S = 3.2;
export const BUS_S = 3.4;
export const REACTION_S = { slow: 1, middling: 1, fast: 1, newcomer: 3 } as const;
/** The simulation's step, seconds. */
export const SIM_STEP_S = 0.25;

/** The largest number the game shows. */
export const MAX_NUMBER = 10_000_000;
/** Prices are rounded to this many significant figures. */
export const PRICE_DIGITS = 2;

/** Share of the band a model player has at full speed when a front is on (rainbow turns those Rainbow). */
export const FRONT_FULL_SHARE = { slow: 0.4, middling: 0.65, fast: 0.85, newcomer: 0.25 } as const;
/** Share of the band that newly reaches full speed during a rain front (each may then turn Wet). */
export const RAIN_REACH_SHARE = { slow: 0.25, middling: 0.35, fast: 0.5, newcomer: 0.12 } as const;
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

/** The first this-many seconds of play are what the income ledger totals (the owner's first ten minutes). */
export const INCOME_WINDOW_S = 600;

/**
 * The most the stacked income multipliers (musician variants, a golden hour or a guest's solo,
 * helpers) may lift a band over its nominal income. Without it a gold-and-rainbow band in a golden
 * hour with six helpers paid 15 times as much; groove, blaster and Splash Frenzy are not in it.
 */
export const STACK_CAP = 6;
/** A model player holds off buying a seat when the shown blaster is this many seconds of income away (they save for it). */
export const SAVING_WINDOW_S = 12;
/** No blaster arrives sooner than this after the one before (a prize blaster is held until it has passed); the model's stand-in for the game's pause. */
export const BLASTER_PAUSE_S = 60;
/**
 * The most the groove (live range x1 to x5) multiplies the Concert's pay. The model assumes a
 * middling groove of `MIDDLING_GROOVE` (1.5); a driven player held x5 and earned about 4 times the
 * model's income. Capped here so skill still pays (twice the model) without emptying the ladder.
 */
export const CONCERT_GROOVE_CAP = 3;
