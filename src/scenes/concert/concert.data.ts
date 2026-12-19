/** Every number of the Never-Ending Concert's rules (reports/Breakthrough strategy.md, section 7.2). */

/** Padlocks on a bandleader's cage. */
export const PADLOCKS = 3;
/** The first two padlocks break when the whole band at this share of the place's seats is at full speed; the third at all of them. */
export const PADLOCK_SHARES: readonly [number, number] = [0.5, 0.75];

/** The Garden, the first place: its first two padlocks come at these shares of its seats (2 and 3 of 5), a newcomer's reachable early goal. */
export const FIRST_PLACE_PADLOCK_SHARES: readonly [number, number] = [0.39, 0.55];
/** A padlock is due when all but this many of the seated musicians play at full speed, until the player has earned one themselves. */
export const FORGIVEN_MUSICIANS = 1;
/** A first launch's promise flash breaks the first padlock as a gift: forgiveness lasts while the tour holds no more than this many broken padlocks, so it covers the first one the player earns. */
export const FORGIVEN_WHILE_BROKEN_AT_MOST = 1;

/**
 * Seats for the first twelve places of the journey. The opening places are small so a newcomer
 * frees several in the first minutes (owner, 2026-12-19); the band then grows to the usual size.
 */
export const SEATS_FIRST_PLACES: readonly number[] = [5, 5, 6, 7, 8, 8, 9, 10, 11, 12, 13, 14];
/** From the thirteenth place on, one more seat every this many places. */
export const SEATS_STEP_EVERY = 2;

/** The blaster crate appears once this share of the next blaster's price is held. */
export const BLASTER_SHOW_SHARE = 0.85;
/** Once shown, the crate stays while this share of its price is still held. */
export const BLASTER_KEEP_SHARE = 0.6;
/** The coin counter glows gold once, for a second, when the bank first reaches this share of the next blaster's price (owner, 2026-12-19: nothing persistent). */
export const CRATE_ANTICIPATION_SHARE = 0.8;
export const COUNTER_GLOW_MS = 1000;
/** The highest helper level: each freed place steps it up by one, up to this. */
export const HELPER_LEVEL_MAX = 10;

/** A place opens with this many musicians already playing. */
export const OPENING_SEATS = 1;
/** Places 2 to 5 (indices 1 to 4) open with a band already warmed up: this many musicians, playing quietly and in colour. */
export const WARM_OPENING_SEATS = 3;
export const WARM_OPENING_FIRST_PLACE = 1;
export const WARM_OPENING_LAST_PLACE = 4;
/** The warm band's playing speed (full is 100). */
export const WARM_OPENING_SPEED = 50;

/** An older save's bank is cut once to this many times the price of the first Concert purchase it could now make (the next Concert price). */
export const CONCERT_BANK_CAP_RUNGS = 1.5;
