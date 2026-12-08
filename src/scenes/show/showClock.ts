/**
 * The show clock (pure, so it is unit-tested): one clock for the whole show, and the water bar along
 * the bottom is that clock: full at GO, draining steadily and never rising (bar one Encore) through
 * all three acts, and it holds still between acts. Win the third star with water left and each whole
 * second left pays coins as the water pours out; run out first and the show ends the way a dry-out
 * does. A player's first show and a player who keeps failing get longer clocks; the Grand Finale, a
 * celebration, has no clock at all.
 */

import { floorFor } from './showRules';

/**
 * The show's time, seconds, at the plain pace of the star's fill (a place whose `fill` is 1). It is
 * divided by the square root of the place's fill (`journeyRamp`): the early places fill fast and get
 * a shorter clock, the last place fills slowly and gets a longer one. A driven player wins all
 * three acts in about 45 s; real newcomers are far slower, so this is generous, to be retuned from
 * recordings.
 */
export const SHOW_TIME_S = 110;
/** A show's time is rounded to the nearest multiple of this many seconds. */
const SHOW_TIME_ROUND_S = 5;
/** In a player's first-ever show the clock is this many times as long. */
export const FIRST_SHOW_TIME_SCALE = 1.5;
/** After two dry-outs or time-outs running in a place (the eased drain) the clock is this many times as long. */
export const EASED_TIME_SCALE = 1.25;
/** An Encore after the clock ran out gives the show at least this many seconds. */
export const ENCORE_TIME_S = 20;
/** Each whole second left when the show is won pays this many pay ticks of the last act's full band at full speed and the blaster's boost (not the groove: a journey of x5 grooves would pass the bank's cap). */
export const TIME_BONUS_TICKS_PER_S = 0.6;
/** The last seconds: the bar turns Heat Orange, pulses once a second and ticks. */
export const URGENT_SECONDS = 10;
/** How much longer the clock is: the first show's, else the eased drain's, else 1. */
export function timeScaleFor(firstShow: boolean, eased: boolean): number {
  if (firstShow) return FIRST_SHOW_TIME_SCALE;
  return eased ? EASED_TIME_SCALE : 1;
}

/** The plain time of a show in seconds for a place whose star fills `fill` times the plain rate, to the nearest 5 s. */
export function showSeconds(fill: number): number {
  const rate = Number.isFinite(fill) && fill > 0 ? fill : 1;
  return Math.round(SHOW_TIME_S / Math.sqrt(rate) / SHOW_TIME_ROUND_S) * SHOW_TIME_ROUND_S;
}

/** The show's whole clock in milliseconds: its plain time at `scale` (the first-show and eased scales). */
export function showLimitMs(fill: number, scale: number): number {
  return Math.round(showSeconds(fill) * scale * 1000);
}

/** The whole seconds the dial shows for `leftMs` (rounded up, so it reads 1 until the very end, then 0). */
export function secondsShown(leftMs: number): number {
  return Math.max(0, Math.ceil(leftMs / 1000));
}

/** True while the dial is in its last seconds (and the clock has not run out). */
export function isUrgent(leftMs: number): boolean {
  return leftMs > 0 && secondsShown(leftMs) <= URGENT_SECONDS;
}

/** The time the clock stops at and waits: the first show's floor share of the whole show's time in acts 1 and 2, else 0. */
export function clockFloorMs(firstShow: boolean, act: number, limitMs: number): number {
  return Math.round(floorFor(firstShow, act) * limitMs);
}

/** What the clock does after `deltaMs` of play with `leftMs` left: the new time left, never below `floorMs` (or below 0), and it only runs down. */
export function stepClock(leftMs: number, deltaMs: number, floorMs = 0): number {
  if (leftMs <= floorMs) return Math.max(0, leftMs);
  return Math.max(floorMs, leftMs - deltaMs);
}

/** The bar's share of water: time left over the limit, 0 to 1 (full where there is no clock). */
export function waterShare(leftMs: number, limitMs: number): number {
  if (!Number.isFinite(leftMs) || !Number.isFinite(limitMs) || limitMs <= 0) return 1;
  return Math.min(1, Math.max(0, leftMs / limitMs));
}

/**
 * Where in its second the last-seconds pulse is: 0 as a new second begins, up to 1 as it ends, or
 * -1 when the clock is not in its last URGENT_SECONDS (it is in step with the orchestra's tick).
 */
export function urgencyPhase(leftMs: number): number {
  if (!isUrgent(leftMs)) return -1;
  return 1 - (leftMs % 1000 || 1000) / 1000;
}

/** True when the clock has run out. */
export function timedOut(leftMs: number): boolean {
  return leftMs <= 0;
}

/** The coins a won show pays for the whole seconds left: `count` musicians' full pay, times the blaster's boost. */
export function timeBonus(
  leftMs: number,
  count: number,
  fullPay: number,
  coinBoost: number,
): number {
  const whole = Math.floor(Math.max(0, leftMs) / 1000);
  return Math.round(whole * TIME_BONUS_TICKS_PER_S * count * fullPay * coinBoost);
}

/** True when the bar has stopped at the floor and waits there (the first show's gentleness). */
export function waitingAtFloor(leftMs: number, floorMs: number): boolean {
  return floorMs > 0 && leftMs <= floorMs;
}

/** The time left after an Encore: at least ENCORE_TIME_S, more if the act already had more. */
export function encoreTimeMs(leftMs: number): number {
  return Math.max(Math.max(0, leftMs), ENCORE_TIME_S * 1000);
}
