/**
 * MINIONS' LOOK (docs/MINIONS_LOOK_2026-12-30.md). The owner, on his phone: the baddies are "teeny tiny things" and the gang's stuck-on
 * Ink V brow and red neckerchief triangle on PAINTED creatures are "crap angry eyebrows". Painted art never gets face parts drawn over
 * it: no brow, no neckerchief (and no replacement eyes). Minions are drawn bigger in every place and pop in. Every number is here.
 */

/** The kill switch: false (or `?minions=0` where test links work) is the old brow, neckerchief and sizes. */
export const MINIONS_ON = true;
export const MINIONS_PARAM = 'minions';

/** A minion's picture is at least `boost` times its table size and this big (logical px), never over `cap` (bigger ones stay as they were). */
export const MINION_SIZE = {
  boost: { landscape: 1.25, portrait: 1.5 },
  floor: { landscape: 108, portrait: 124 },
  cap: { landscape: 190, portrait: 160 },
} as const;

/** The entrance pop: a minion grows from this share to full with an overshoot over this long. */
export const POP = { fromShare: 0.35, seconds: 0.28, overshoot: 1.9 } as const;
