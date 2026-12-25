/**
 * PICK (docs/UPLIFT_2026-12-25.md, bet 3): from the second launcher hand-over of a session on, two
 * painted launchers are offered and the player takes one. Every number and the kill switch live here.
 */

/** Kill switch: false gives the automatic hand-over of 24 December exactly (`offerPick` calls through). */
export const PICK_ON = true;

export const PICK = {
  /** The world runs at this speed while the cards are up (not stopped: the water and the band go on). */
  slowScale: 0.2,
  /** With no press the left card is taken after this long, ms. */
  autoMs: 3500,
  /** A press this soon after the cards rise is a throw in flight, not a choice, ms. */
  ignoreMs: 250,
  /** The cards rise this long, ms; they leave this long. */
  riseMs: 220,
  leaveMs: 160,
  /** The picture of a card is fitted in a box this wide (px), at least upright and sideways; never wider than the half. */
  boxUpright: 280,
  boxSideways: 240,
  /** The first hand-over of a session is never a pick: this many go through before the first offer. */
  freeHandovers: 1,
  /** The cue over the cards, and the thin timer bar under them (logical px). */
  cueText: 'TAP ONE',
  timerW: 360,
  timerH: 10,
  timerGap: 24,
  /** Drawn over the wall, under nothing. */
  depth: 9000,
} as const;
