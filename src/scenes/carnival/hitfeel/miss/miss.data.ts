/** A miss you can learn from (docs/COMBAT_FEEL_2026-12-30.md, U11): the numbers of the last throw's trail and of a near miss. Times are real ms. */

/** The kill switch; `?missfeel=0` in a test link does the same for one page load. */
export const MISSFEEL_ON = true;
export const MISSFEEL_PARAM = 'missfeel';

/** The way the last throw went, left standing after a miss as a faint line of dots. */
export const LAST_SHOT = {
  dots: 9,
  /** It stands this long, and is gone by this long. */
  stayMs: 1500,
  goneMs: 1680,
  /** Half a dot's width at the launcher and at the landing, px. */
  nearPx: 6,
  farPx: 3.5,
  /** Fainter than the aim's own dots, so the two are never confused. */
  alpha: 0.5,
  depth: 44.5,
  /** No dots over the launcher or the landing's splash: the shares of the way they stand between. */
  from: 0.14,
  to: 0.95,
} as const;

/** The one coin a near miss pays, the drops off the creature's edge and how loud the air is that goes by (a hit's own sounds are 0.4 and up). */
export const NEAR = {
  coins: 1,
  drops: 3,
  dropsLow: 2,
  dropScale: 0.4,
  whiff: 1,
  clearWhiff: 0.6,
} as const;
