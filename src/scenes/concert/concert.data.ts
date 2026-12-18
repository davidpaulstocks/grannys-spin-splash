/** Every number of the Never-Ending Concert's rules (reports/Breakthrough strategy.md, section 7.2). */

/** Padlocks on a bandleader's cage. */
export const PADLOCKS = 3;
/** The first two padlocks break when the whole band at this share of the place's seats is at full speed; the third at all of them. */
export const PADLOCK_SHARES: readonly [number, number] = [0.5, 0.75];

/** Seats for the first four places of the journey (Garden, Kitchen, Workshop, Toy Shop). */
export const SEATS_FIRST_PLACES: readonly number[] = [8, 9, 10, 11];
/** From the fifth place on, one more seat every this many places. */
export const SEATS_STEP_EVERY = 2;

/** The BLASTER button appears once this share of the next blaster's price is held. */
export const BLASTER_SHOW_SHARE = 0.5;
/** Bandleaders to free before the HELPER button appears. */
export const HELPER_SHOW_AFTER_FREED = 1;
/** The highest HELPER level that can be bought. */
export const HELPER_LEVEL_MAX = 10;

/** A place opens with this many musicians already playing. */
export const OPENING_SEATS = 1;

/** An older save's bank is cut once to this many times the price of the first Concert purchase it could now make (the next Concert price). */
export const CONCERT_BANK_CAP_RUNGS = 1.5;
