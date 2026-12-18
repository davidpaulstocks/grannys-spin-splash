import { BLASTER_PAUSE_S } from './concertEconomy.data';

/** The pause after a blaster is bought, and the cap on the saved bank when the Concert loads. */

/** After a blaster is bought the next crate is not a target for this long, ms (one source of truth: the economy model's `BLASTER_PAUSE_S`). */
export const BLASTER_PAUSE_MS = BLASTER_PAUSE_S * 1000;
/** The saved bank is cut, once per page load, to at most this many times the next blaster's price. */
export const BANK_CAP_PRICES = 2;
