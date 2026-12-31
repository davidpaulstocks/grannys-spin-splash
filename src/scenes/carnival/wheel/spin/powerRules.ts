/**
 * The power spin as pure rules (unit-tested, `tests/unit/powerSpin.test.ts`): the gauge's segments for a
 * charge, what they pay, how the wheel turns for them, and where the gauge stands. The same pull always
 * pays the same, there is no chance in it, and nothing here is given the winner.
 */

import { isMax, litSegments } from '../../powermeter/gaugeRules';
import { GAUGE } from '../../powermeter/gauge.data';
import { CHARGE } from '../../reward/reward.data';
import { spinLook, type SpinLook } from '../../reward/rewardRules';
import type { Screen } from '../upliftRules';
import { PEG_COINS, POWER_SPIN, PULL, SPIN, WHEEL_GAUGE } from './spin.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
/** How far a charge is past a tap's, 0 to 1. */
const pastTap = (charge: number): number => clamp01((charge - CHARGE.tap) / (1 - CHARGE.tap));

/** The gauge says MAX. */
export const maxPull = (charge: number): boolean => isMax(charge, false);

/** How many coins a pull let go at `charge` throws. */
export function coinsFor(charge: number, lite = false): number {
  const by = lite ? POWER_SPIN.liteCoinsBySegment : POWER_SPIN.coinsBySegment;
  return by[litSegments(charge)] ?? 0;
}

/** The gold a pull pays when the next blaster costs `price`: the same on the lite wheel. */
export function bonusFor(charge: number, price: number): number {
  const full = POWER_SPIN.coinsBySegment[GAUGE.segments] ?? 1;
  return Math.floor((Math.max(0, price) * POWER_SPIN.share * coinsFor(charge)) / full);
}

/** The turns a charge gives: three up to a tap's, five at a full pull. */
export const turnsFor = (charge: number): number =>
  POWER_SPIN.tapTurns + (POWER_SPIN.maxTurns - POWER_SPIN.tapTurns) * pastTap(charge);

/** The wheel's pull on itself when nobody presses: a tap's, but all the way on a player's first win. */
export const selfPull = (first: boolean): { readonly charge: number; readonly ms: number } =>
  first
    ? { charge: POWER_SPIN.firstSelfCharge, ms: POWER_SPIN.firstSelfMs }
    : { charge: CHARGE.tap, ms: PULL.selfMs };

/** What `charge` makes of the spin (`self`: the wheel let itself go). */
export function powerLook(
  charge: number,
  first: boolean,
  reduced: boolean,
  self: boolean,
): SpinLook {
  const look = spinLook(charge, first, reduced);
  return {
    ...look,
    turns: reduced ? look.turns : turnsFor(charge),
    spinMs: first && self ? Math.min(look.spinMs, POWER_SPIN.firstSelfSpinMs) : look.spinMs,
  };
}

/** How loud the pegs tick (1: as after a tap). */
export const loudnessFor = (charge: number): number =>
  1 + (POWER_SPIN.loudest - 1) * pastTap(charge);

/** When each of `count` coins leaves the pegs, ms into a spin of `ms`: one a peg from the first, through the fast part; several a peg on a wheel with too few. */
export function coinTimes(pegs: readonly number[], ms: number, count: number): number[] {
  const fast = pegs.filter((t) => t <= ms * SPIN.fast);
  const from = fast.length > 0 ? fast : [0];
  return Array.from({ length: count }, (_, i) => {
    const k = from.length >= count ? i : Math.floor((i * from.length) / count);
    return from[k] ?? 0;
  });
}

/** The coins still to leave when the wheel is hurried at `atMs`: all of them now, one close behind the other. */
export function hurriedTimes(times: readonly number[], atMs: number): number[] {
  let late = 0;
  return times.map((t) => (t <= atMs ? t : Math.min(t, atMs + PEG_COINS.hurryGapMs * late++)));
}

/** The purse's figure with `landed` of `count` coins in: `from` before the first, `to` after the last. */
export const purseShown = (from: number, to: number, landed: number, count: number): number =>
  landed >= count ? to : from + Math.floor(((to - from) * landed) / Math.max(1, count));

export interface GaugeSpot {
  /** The bar's middle, and the size it is drawn at. */
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

/** The bar and its bolt together, end to end. */
export const GAUGE_SPAN = GAUGE.lengthPx + GAUGE.boltPx * 2 + 12;

/** Where the gauge stands: beside the knob on `side`, clear of its dots, its band and the screen's edge, drawn smaller where the screen is narrow. */
export function gaugeSpot(
  s: Screen,
  knob: { readonly x: number; readonly y: number },
  side: -1 | 1,
): GaugeSpot {
  const at = s.bottom - s.top > s.right - s.left ? WHEEL_GAUGE.tall : WHEEL_GAUGE.wide;
  const edge = side > 0 ? s.right - knob.x : knob.x - s.left;
  const scale = Math.min(1, (edge - WHEEL_GAUGE.edgePx - at.clearPx) / GAUGE_SPAN);
  const middle = knob.x + side * (at.clearPx + (GAUGE_SPAN * scale) / 2);
  // The bolt is always at the right end: the bar's own middle is left of the pair's.
  return { x: middle - (GAUGE.boltPx + 6) * scale, y: knob.y + at.downPx, scale };
}

/** Which side the gauge stands for a press `px` right of the knob: the right, unless the hand is there. */
export const gaugeSide = (px: number): -1 | 1 => (px > WHEEL_GAUGE.handPx ? -1 : 1);
