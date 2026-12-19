/**
 * The Garden's first-sixty-seconds script as pure rules (unit-tested): which pop-up is due, how far
 * the aim leads a mover, how many musicians an early wave throws, what early events pay and the cap
 * on all of it, and how quickly the Garden's seats move.
 */

import {
  BIG_PACE,
  EARLY_END_MS,
  EARLY_PAY_BUDGET_SHARE,
  EARLY_PAY_FULL_BY_MS,
  EARLY_PAY_FULL_FROM_MS,
  EARLY_PAY_SCALE,
  EARLY_POPUPS,
  EARLY_WAVE_NOTES,
  EARLY_WAVES_UNTIL_MS,
  GARDEN_PACE_BASE,
  GARDEN_PACE_CAP,
  GARDEN_PACE_PER_SEAT,
  LEAD_ASSIST_FADE_MS,
  LEAD_ASSIST_GAIN,
  LEAD_ASSIST_UNTIL_MS,
  POPUP_LATE_DROP_MS,
  type PopupSpec,
} from './early.data';

/** The Garden is place 0. */
const GARDEN = 0;

/** True while the opening script's pop-ups run: the Garden, in its first `EARLY_END_MS` of play. */
export function popupsActive(placeIndex: number, playMs: number): boolean {
  return placeIndex === GARDEN && playMs < EARLY_END_MS;
}

/** True while the Garden's small early waves run (until three minutes of play). */
export function earlyWaves(placeIndex: number, playMs: number): boolean {
  return placeIndex === GARDEN && playMs < EARLY_WAVES_UNTIL_MS;
}

/**
 * The pop-up that is due: number `done` of the script (how many have been sent or dropped so far),
 * once its time has come. A pop-up that waited too long for the stage is skipped (`dropped`).
 */
export function duePopup(
  placeIndex: number,
  playMs: number,
  done: number,
): { readonly spec: PopupSpec | null; readonly dropped: boolean } {
  const spec = EARLY_POPUPS[done];
  if (placeIndex !== GARDEN || !spec || playMs < spec.atMs) return { spec: null, dropped: false };
  if (playMs - spec.atMs > POPUP_LATE_DROP_MS) return { spec: null, dropped: true };
  return { spec, dropped: false };
}

/** How many times as far as usual the aim leads a mover: strong for a first player's first minute, easing to 1. */
export function leadGainAt(placeIndex: number, playMs: number): number {
  if (placeIndex !== GARDEN || playMs >= LEAD_ASSIST_UNTIL_MS + LEAD_ASSIST_FADE_MS) return 1;
  if (playMs <= LEAD_ASSIST_UNTIL_MS) return LEAD_ASSIST_GAIN;
  const k = (playMs - LEAD_ASSIST_UNTIL_MS) / LEAD_ASSIST_FADE_MS;
  return LEAD_ASSIST_GAIN + (1 - LEAD_ASSIST_GAIN) * k;
}

/** How many musicians the `waveNo`th wave (from 0) throws in the Garden, or `usual` once the early ones are past. */
export function earlyWaveNotes(placeIndex: number, waveNo: number, usual: number): number {
  if (placeIndex !== GARDEN) return usual;
  return EARLY_WAVE_NOTES[waveNo] ?? usual;
}

/** What early events pay against the usual (a tenth until the Garden's cost is long paid, then easing to the usual). */
export function earlyPayScale(placeIndex: number, playMs: number): number {
  if (placeIndex !== GARDEN || playMs >= EARLY_PAY_FULL_BY_MS) return 1;
  if (playMs <= EARLY_PAY_FULL_FROM_MS) return EARLY_PAY_SCALE;
  const k = (playMs - EARLY_PAY_FULL_FROM_MS) / (EARLY_PAY_FULL_BY_MS - EARLY_PAY_FULL_FROM_MS);
  return EARLY_PAY_SCALE + (1 - EARLY_PAY_SCALE) * k;
}

/** The most coins early events may pay in all: a share of what the place's seats cost. */
export function earlyPayBudget(seatPrices: readonly number[]): number {
  return Math.floor(seatPrices.reduce((a, b) => a + b, 0) * EARLY_PAY_BUDGET_SHARE);
}

/** The pay left after clipping `pay` to what is left of `budget` once `spent` is gone (never below 0). */
export function clipToBudget(pay: number, spent: number, budget: number): number {
  return Math.max(0, Math.min(pay, budget - spent));
}

/** How quickly a Garden seat moves with `seated` musicians on stage (a share of the base pace): slow with one, quicker with each more. */
export function gardenPace(seated: number, size: number): number {
  if (size > 1) return BIG_PACE;
  return Math.min(
    GARDEN_PACE_CAP,
    GARDEN_PACE_BASE + GARDEN_PACE_PER_SEAT * Math.max(0, seated - 1),
  );
}
