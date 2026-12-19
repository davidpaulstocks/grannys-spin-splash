/**
 * The arrival of a musician as a short skill moment (owner, 2026-12-19): when the price is met the
 * ghost seat unlocks and drifts about its place; a hit catches it. Slow and big at first.
 */

/** The ghost drifts this long (ms) before it settles; a plain hit still buys it after that. */
export const CATCH_WINDOW_MS = 8000;
/** It eases into its drift over this long, and eases home over this long, ms. */
export const CATCH_EASE_IN_MS = 600;
export const CATCH_EASE_OUT_MS = 1000;
/** How far it drifts each way, as shares of its ring's radius (sideways, up and down). */
export const CATCH_AX_SHARE = 0.9;
export const CATCH_AY_SHARE = 0.5;
/** Its speed, px a second: for the first two musicians bought, then more with each, to a cap (a finger gets a share of it). */
export const CATCH_SPEED_EASY = 32;
export const CATCH_SPEED_PER_SEAT = 8;
export const CATCH_SPEED_MAX = 70;
export const CATCH_FINGER_SPEED = 0.75;
export const CATCH_EASY_SEATS = 2;
/** How generous a hit is, as a share of the ring's radius: big at first, shrinking to the cap from the third musician, and a finger's extra. */
export const CATCH_RADIUS_EASY = 1.4;
export const CATCH_RADIUS_STEP = 0.1;
export const CATCH_RADIUS_MIN = 1.0;
export const CATCH_FINGER_RADIUS = 1.25;
/** The second path's rate against the first (not a whole ratio, so it never repeats), and its phase. */
export const CATCH_RATE_Y = 1.37;
export const CATCH_PHASE_Y = 1.1;
/** A hit this close to the centre (a share of the radius), or within this share of a beat, is a perfect catch. */
export const PERFECT_BULLSEYE_SHARE = 0.35;
export const PERFECT_BEAT_SHARE = 0.12;
/** A perfect catch gives back this share of the seat's price (small: the economy is tuned without it). */
export const PERFECT_REFUND_SHARE = 0.05;
/** How far ahead (seconds) the aim looks at the drifting ghost (times the lead assist). */
export const CATCH_LOOKAHEAD_S = 0.2;
/** The arc pulses (scale) when a coin lands in it: the size and the time, ms. */
export const ARC_PULSE_SCALE = 1.07;
export const ARC_PULSE_MS = 90;
