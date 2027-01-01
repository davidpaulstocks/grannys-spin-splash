/**
 * DESKTOP: POINT, CLICK, HIT (docs/LAST_CHANCE_PLAN_2027-01-01.md, section 3). A mouse's click locks to the
 * creature under or near the cursor and the bomb meets it a third of a second later; the held button keeps
 * throwing. A mouse only: a finger is never changed. Lengths are logical px.
 */

import type { Shot } from '../skill/shotRules';

/** The kill switch: false (or `?deskclick=0` in a test build) and the mouse throws as before. */
export const DESKCLICK_ON = true;
export const DESKCLICK_PARAM = 'deskclick';

export const DESKCLICK = {
  /** How far past a creature's seen body a click still takes it, and how much further the one already bracketed keeps it. */
  catchPx: 60,
  keepPx: 20,
  /** Between two near the cursor the bracketed one wins by this much (no flicker, and never the wrong one under the cursor). */
  stickPx: 3,
  /** How a cursor inside a body scores, at most (at its middle). */
  insidePx: 40,
  /** A prize (a treat, a heart) wins over a creature this much nearer; the villain's gold thing always does. */
  prizePx: 12,
  /** A fixture (a prop, the Gong) is only taken with the cursor on it, give or take this. */
  fixedPx: 8,
  /** From the throw to the creature's middle, s: no longer than this (a launcher that throws quicker keeps its own time). */
  flightS: 0.36,
  /** A held button throws this often, ms. */
  holdMs: 350,
  /** The pouch's refill for a mouse, as a share of the launcher's own (450 ms for most), and the least with a villain out, ms. */
  reloadShare: 0.4,
  bossReloadMs: 350,
  /** Bombs in the air at once. */
  airCap: 3,
} as const;

/** What a click throws: a full throw (a quick lob was a third of one on a villain, and bounced off his guard as a "tink"). Just short of a PERFECT, which stays the drag-back's. */
export const CLICK: Shot = { kind: 'pull', power: 0.8, click: true };
