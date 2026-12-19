/**
 * Numbers for the musicians thrown across the Concert's wall (owner, 2026-12-18: "Fruit Ninja"): the
 * bonus WAVE (a burst of the band's own musicians lobbed up in rhythm, with a sour dud or two among
 * them to leave alone), and the single WHIZZER and FALLER. Rules in flyerRules.ts.
 */

import { EARLY_FIRST_WAVE_MS } from '../early/early.data';

export type FlyerKind = 'lob' | 'whizzer' | 'faller' | 'dud';

/** Pixels a second squared a lobbed musician falls back with, and a faller's. */
export const LOB_GRAVITY = 520;
export const FALLER_GRAVITY = 380;
/** Seconds a lob takes to climb to its peak (a gentler climb in the Garden's first wave), and the hang is the stretch round the peak. */
export const LOB_UP_S = 0.9;
export const GARDEN_LOB_UP_S = 1.1;
/** Pixels sideways a lob may drift, a second, at most. */
export const LOB_DRIFT_PX_S = 90;
/** A whizzer's streak takes this long, seconds (shortest and longest), and the gentle wave in its path, px. */
export const WHIZZ_S = { min: 1.2, max: 1.8 } as const;
export const WHIZZ_WOBBLE_PX = 16;

/** How big each is drawn (radius, px) and how far from its centre it can be hit (a finger gets the larger). */
export const FLYER_DRAW_PX: Record<FlyerKind, number> = {
  lob: 34,
  whizzer: 38,
  faller: 34,
  dud: 36,
};
export const FLYER_HIT_PX: Record<FlyerKind, number> = {
  lob: 46,
  whizzer: 62,
  faller: 50,
  dud: 32,
};
export const FINGER_HIT_SCALE = 1.25;
/** A press this much farther than the hit radius still counts, and the aim looks this far ahead of a mover, seconds. */
export const PRESS_PAD_PX = 14;
export const AIM_LOOKAHEAD_S = 0.2;

/** The wave: the lead-in before the first launch, ms, and the least time between two launches, ms (apexes land on beats). */
export const WAVE_LEAD_IN_MS = 2000;
export const WAVE_MIN_SPACING_MS = 600;
/** Musicians in a wave: three in the Garden, one more every four places, six at most; and the duds. */
export const WAVE_BASE_NOTES = 3;
export const WAVE_MAX_NOTES = 6;
export const WAVE_PLACES_PER_NOTE = 4;
export const DUD_FROM_PLACE = 2;
export const SECOND_DUD_FROM_PLACE = 8;
/** Where a lob's peak may be, as shares of the wall's height (top to bottom) and across (left to right). */
export const PEAK_Y_SHARE = { min: 0.15, max: 0.6 } as const;
export const PEAK_X_SHARE = { min: 0.12, max: 0.88 } as const;

/** A hit within this long of the last keeps the combo going; the combo's top. */
export const COMBO_WINDOW_MS = 1200;
export const COMBO_CAP = 5;

/** Pay, as shares of the place's third-star figure (a treat pays 0.08): a note times the combo; the end bonuses; the dud's cost; a single's pay. */
export const NOTE_PAY_SHARE = 0.005;
export const CLEARED_BONUS_SHARE = 0.015;
export const CLEAN_BONUS_SHARE = 0.01;
export const PERFECT_WAVE_BONUS_SHARE = 0.03;
export const DUD_COST_SHARE = 0.004;
export const WHIZZER_PAY_SHARE = 0.025;
export const FALLER_PAY_SHARE = 0.015;
/** A hit on a musician fills its own seat's instrument by this much. */
export const FLYER_FILL = 40;

/** When things are sent, ms of the place's play: the first wave (the Garden's is the first minute's script: see early/early.data.ts), the gaps between, the singles. */
export const FIRST_WAVE_MS = { garden: EARLY_FIRST_WAVE_MS, other: 90_000 } as const;
export const WAVE_GAP_MS = { min: 60_000, max: 90_000 } as const;
export const FIRST_SINGLE_MS = 40_000;
export const SINGLE_GAP_MS = { min: 45_000, max: 75_000 } as const;
/** Singles start at this place (the second). */
export const SINGLES_FROM_PLACE = 1;

/** Caps. */
export const MAX_FLYERS_ALIVE = 6;
export const MAX_FLYERS_LOW_POWER = 4;
export const TRAIL_DOTS = 5;
export const TRAIL_DOTS_LOW_POWER = 0;
