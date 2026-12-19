/**
 * Calmer stages for places 4 to 8 (Poki playtests, 2026-12-19: the Toy Shop looked chaotic, with
 * weather, helper drops and variant effects over small instruments, and the cue for the quiet
 * instrument a padlock needs was lost in it). Only cosmetic extras are thinned; pay and play are untouched.
 */

/** Place indexes covered: the 4th (index 3) up to but not including the 9th (index 8). */
export const CALM_FROM_PLACE = 3;
export const CALM_UNTIL_PLACE = 8;
/** The share of weather streaks kept. */
export const CALM_STREAK_SHARE = 0.5;
/** The most helper drops in the air at once (each helper throws one at a time). */
export const CALM_HELPER_CAP = 3;
