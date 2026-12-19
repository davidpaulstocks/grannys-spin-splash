/**
 * The first sixty seconds of a first Concert (owner, 2026-12-19: "it needs to be fun from the
 * beginning... a few things spinning that you hit with ease feels pointless"): every number of the
 * Garden's opening script. Rules are in earlyScript.ts and popupRules.ts.
 */

/** The script runs in the Garden's first this many ms of play, then hands over to the normal plan. */
export const EARLY_END_MS = 90_000;
/** The first thrown wave of the Garden, and the rhythm of small waves after it until `EARLY_WAVES_UNTIL_MS`. */
export const EARLY_FIRST_WAVE_MS = 28_000;
export const EARLY_WAVE_GAP_MS = { min: 35_000, max: 45_000 } as const;
export const EARLY_WAVES_UNTIL_MS = 180_000;
/** How many musicians each of the early waves throws (then the place's own number). */
export const EARLY_WAVE_NOTES: readonly number[] = [3, 4, 5, 5];
/** Early waves are spaced at least this far apart (ms), so no two must be hit within a second. */
export const EARLY_WAVE_SPACING_MS = 1000;
/** A hit on the first early waves may be this much easier to land (the early waves' hit radius scale). */
export const EARLY_WAVE_HIT_SCALE = 1.3;

/** The aim leads a mover this many times as far as usual, then eases back to 1. */
export const LEAD_ASSIST_GAIN = 1.4;
export const LEAD_ASSIST_UNTIL_MS = 60_000;
/** Seconds the lead assist takes to ease away after `LEAD_ASSIST_UNTIL_MS`. */
export const LEAD_ASSIST_FADE_MS = 30_000;

/** What an early pop-up is. */
export type PopupKind = 'lob' | 'sideLob' | 'whizzer' | 'faller' | 'pair';

/** One pop-up of the script: when it is sent, what it is, and how kind it is. */
export interface PopupSpec {
  readonly atMs: number;
  readonly kind: PopupKind;
  /** Hit radius as a share of the usual (bigger is easier). */
  readonly hitScale: number;
  /** Seconds a lob takes to climb to its peak (longer means a longer, slower hang). */
  readonly upS: number;
  /** Seconds a whizzer takes to cross the wall, or a share of the usual gravity for a faller. */
  readonly pace: number;
}

/** The pop-ups, in time order: easy first (slow, big, long hang), then a little more speed, height and variety each time. */
export const EARLY_POPUPS: readonly PopupSpec[] = [
  { atMs: 6_000, kind: 'lob', hitScale: 1.6, upS: 1.5, pace: 1 },
  { atMs: 18_000, kind: 'sideLob', hitScale: 1.5, upS: 1.4, pace: 1 },
  { atMs: 46_000, kind: 'whizzer', hitScale: 1.4, upS: 1.2, pace: 3.2 },
  { atMs: 58_000, kind: 'faller', hitScale: 1.4, upS: 1.2, pace: 0.55 },
  { atMs: 86_000, kind: 'pair', hitScale: 1.3, upS: 1.2, pace: 1 },
];

/** The ghost arc shows this long before a pop-up is thrown (ms). */
export const POPUP_PREVIEW_MS = 900;
/** A pop-up never starts while another thing owns the stage; it waits, and is dropped if it is this late (ms). */
export const POPUP_LATE_DROP_MS = 25_000;
/** A pair's two lobs peak this many beats apart (never under `POPUP_PAIR_MIN_GAP_MS`). */
export const POPUP_PAIR_BEATS = 2;
export const POPUP_PAIR_MIN_GAP_MS = 1000;
/** Where a side lob starts: its peak is this share of the wall's width in from the side it comes from. */
export const SIDE_LOB_PEAK_X = 0.3;
export const SIDE_LOB_DRIFT_PX_S = 150;
/** A pop-up lob's peak height, as a share of the wall's height from the top (lower is higher up), and how it rises with each pop-up. */
export const POPUP_PEAK_Y = 0.32;
export const POPUP_PEAK_RISE_PER_STEP = 0.04;

/** Pop-up pay, a share of the place's third-star figure, and the peak-hang bonus. */
export const POPUP_PAY_SHARE = 0.05;
export const POPUP_PEAK_BONUS = 1.5;

/**
 * The economy guard: every early event pays this share of its usual, no early event pays past
 * this share of the Garden's whole price list, and the scale eases back to 1 between the two
 * times. Raised from a tenth and a tenth to 0.3 and a quarter (Poki desktop playtest, 2026-12-19:
 * real newcomers are several times slower than the simulation, so a hit on a popup paid too little
 * to see; the simulation does not count flyers, so its restore times are unchanged).
 */
export const EARLY_PAY_SCALE = 0.3;
export const EARLY_PAY_BUDGET_SHARE = 0.25;
export const EARLY_PAY_FULL_FROM_MS = 100_000;
export const EARLY_PAY_FULL_BY_MS = 150_000;

/** The Garden's moving seats: a gentle pace at one musician, a little quicker with every seat (never past the cap), and a big one is slow. */
export const GARDEN_PACE_BASE = 0.7;
export const GARDEN_PACE_PER_SEAT = 0.08;
export const GARDEN_PACE_CAP = 1.1;
export const BIG_PACE = 0.6;
