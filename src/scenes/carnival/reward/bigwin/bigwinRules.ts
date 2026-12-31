/**
 * The Big Win as pure rules (no Phaser, unit-tested in `tests/unit/bigwin.test.ts`): when each prize
 * lands after the killing blow, what a hurried win does to the time, where the friend, the blaster and
 * the falling bars are at a time, and the figure the gold number shows. Times are ms on the sequence's
 * wall clock (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, section 4).
 */

import { WON_FREEZE_MS } from '../../bossDefeatRules';
import { PART_ORDER, type PayoutPart } from '../../payout/payout.data';
import type { PayoutPlan } from '../../payout/payoutRules';
import { timesFor } from '../rewardRules';

/** The beats every win shares, ms from the killing blow. */
export const BIG_WIN = {
  /** The hit-stop: he freezes and cracks with light, then bursts, and the cage collapses in the same frame. */
  burstMs: WON_FREEZE_MS,
  /** The bolt of light from him to the cage. */
  boltMs: 220,
  /** The friend has leapt to the middle of the stage. */
  friendOutMs: 430,
  /** The gold number: in, its base counted, then a part every `partGapMs`. */
  goldFromMs: 500,
  goldInMs: 120,
  partsFromMs: 900,
  partGapMs: 120,
  /** The blaster leaves the air for her hands, and is in them (each landing a slow phone's frame inside the plan's mark). */
  blasterFlyMs: 720,
  blasterMs: 1010,
  /** Its NEW flag and name stay up this long after it lands. */
  nameMs: 700,
  /** The friend's flight to the band's pip. */
  friendFlyMs: 330,
  /** The friend in the pip, and the gold stamped (the first win: `firstExtraMs` later). */
  pipMs: 1560,
  stampMs: 1910,
  /** The first win: the friend holds the middle of the stage with its name for this much longer. */
  firstExtraMs: 400,
  /** Everything of the win's own is gone over the last stretch of its tail. */
  fadeMs: 240,
} as const;

/** The base counts up in this many steps (a coin note each). */
export const BASE_STEPS = 6;

export interface WinMarks {
  readonly pipMs: number;
  readonly stampMs: number;
  /** The wheel may start to swing up: the scene's round ends here. */
  readonly doneMs: number;
  /** The tail is over. */
  readonly endMs: number;
}

export function winMarks(first: boolean): WinMarks {
  const late = first ? BIG_WIN.firstExtraMs : 0;
  const t = timesFor(first);
  return {
    pipMs: BIG_WIN.pipMs + late,
    stampMs: BIG_WIN.stampMs + late,
    doneMs: t.wheelFromMs,
    endMs: t.winMs,
  };
}

/**
 * The time the win is drawn at: the clock's own, until a press at `hurriedAt` lands every prize at once
 * (it jumps to the stamp and runs on from there). Never back.
 */
export function drawnMs(clockMs: number, hurriedAt: number | null, m: WinMarks): number {
  if (hurriedAt === null) return clockMs;
  return Math.max(clockMs, m.stampMs + Math.max(0, clockMs - hurriedAt));
}

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
/** How far `t` is through the stretch from `from` lasting `ms`. */
export const through = (t: number, from: number, ms: number): number => clamp01((t - from) / ms);
export const easeOut = (k: number): number => 1 - (1 - k) * (1 - k);
export const smooth = (k: number): number => k * k * (3 - 2 * k);
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** A pop past full size and back to exactly 1. */
export function popAt(k: number): number {
  const c = clamp01(k);
  return c < 0.6 ? (c / 0.6) * 1.18 : 1.18 - 0.18 * ((c - 0.6) / 0.4);
}

export interface Pose {
  readonly x: number;
  readonly y: number;
  readonly h: number;
  readonly rot: number;
  readonly on: boolean;
}

interface Spot {
  readonly x: number;
  readonly y: number;
  readonly h: number;
}

const LEAP_ARC_SHARE = 0.55;
const HOP_SHARE = 0.16;
const HOP_MS = 300;

/** The friend at `t`: out of the cage in one leap, hopping in the middle, then into the pip. Spots are its middle. */
export function friendPose(t: number, first: boolean, cage: Spot, hero: Spot, pip: Spot): Pose {
  const m = winMarks(first);
  const out = through(t, BIG_WIN.burstMs, BIG_WIN.friendOutMs - BIG_WIN.burstMs);
  const flyFrom = m.pipMs - BIG_WIN.friendFlyMs;
  const on = t >= BIG_WIN.burstMs && t < m.pipMs;
  if (out < 1) {
    const k = easeOut(out);
    return {
      x: mix(cage.x, hero.x, k),
      y: mix(cage.y, hero.y, k) - Math.sin(out * Math.PI) * hero.h * LEAP_ARC_SHARE,
      h: mix(cage.h, hero.h, k),
      rot: Math.sin(out * Math.PI) * 0.35,
      on,
    };
  }
  if (t < flyFrom) {
    const hop = Math.abs(Math.sin(((t - BIG_WIN.friendOutMs) / HOP_MS) * Math.PI));
    const swell = popAt(through(t, BIG_WIN.friendOutMs, 260)) * 0.12 + 0.88;
    return {
      x: hero.x,
      y: hero.y - hop * hero.h * HOP_SHARE,
      h: hero.h * swell,
      rot: Math.sin((t / HOP_MS) * Math.PI) * 0.08,
      on,
    };
  }
  const k = smooth(through(t, flyFrom, BIG_WIN.friendFlyMs));
  return {
    x: mix(hero.x, pip.x, k),
    y: mix(hero.y, pip.y, k) - Math.sin(k * Math.PI) * hero.h * 0.3,
    h: mix(hero.h, pip.h, k),
    rot: k * Math.PI * 2,
    on,
  };
}

/** The blaster at `t`: thrown up where he burst, spinning at `hang`, then down into `hands`. `h` is its width there. */
export function blasterPose(t: number, from: Spot, hang: Spot, hands: Spot): Pose {
  const on = t >= BIG_WIN.burstMs && t < BIG_WIN.blasterMs;
  const rise = easeOut(through(t, BIG_WIN.burstMs, 340));
  const fly = through(t, BIG_WIN.blasterFlyMs, BIG_WIN.blasterMs - BIG_WIN.blasterFlyMs);
  // One full turn in the air, level again exactly as it leaves for her hands.
  const spin = through(t, BIG_WIN.burstMs, BIG_WIN.blasterFlyMs - BIG_WIN.burstMs);
  const k = fly * fly;
  return {
    x: mix(mix(from.x, hang.x, rise), hands.x, k),
    y: mix(mix(from.y, hang.y, rise), hands.y, k),
    h: mix(mix(from.h * 0.5, hang.h, rise), hands.h, k),
    rot: easeOut(spin) * Math.PI * 2,
    on,
  };
}

/** The cage swells to this many times itself as it bursts, so it is seen from a corner; it takes this long. */
export const CAGE_SWELL = { times: 2, ms: 110 } as const;

/** Bar `i` of `n` of the collapsing cage `ms` after the collapse: it swells, tips outward and drops. `h` is the cage's height. */
export function barPose(
  i: number,
  n: number,
  ms: number,
  h: number,
): { dx: number; dy: number; rot: number; alpha: number; scale: number } {
  const side = n <= 1 ? 0 : (i / (n - 1)) * 2 - 1;
  const lean = side === 0 ? 0.12 : side;
  const s = Math.max(0, ms - CAGE_SWELL.ms) / 1000;
  return {
    scale: mix(1, CAGE_SWELL.times, easeOut(through(ms, 0, CAGE_SWELL.ms))),
    dx: lean * h * 1.5 * s,
    dy: -h * 0.6 * s + h * 5.5 * s * s,
    rot: lean * 5 * s,
    alpha: 1 - clamp01((ms - 420) / 240),
  };
}

/** The parts of the pay that earned something, in the order they land, with when. */
export function partMarks(plan: PayoutPlan): { part: PayoutPart; atMs: number; gold: number }[] {
  return PART_ORDER.filter((p) => plan.parts[p] > 0).map((part, i) => ({
    part,
    atMs: BIG_WIN.partsFromMs + i * BIG_WIN.partGapMs,
    gold: plan.parts[part],
  }));
}

/** The number at `t`: the base (with `extra`, what used to be paid mid-world) counts up fast then slowing, then each part adds in. */
export function goldShown(t: number, plan: PayoutPlan, extra: number): number {
  const k = through(t, BIG_WIN.goldFromMs, BIG_WIN.partsFromMs - BIG_WIN.goldFromMs);
  const parts = partMarks(plan).reduce((s, p) => s + (t >= p.atMs ? p.gold : 0), 0);
  return Math.round((plan.base + extra) * easeOut(k)) + parts;
}

/** How many steps of the count have landed (each is a coin note). */
export function goldSteps(t: number, plan: PayoutPlan): number {
  const k = through(t, BIG_WIN.goldFromMs, BIG_WIN.partsFromMs - BIG_WIN.goldFromMs);
  return Math.floor(k * BASE_STEPS) + partMarks(plan).filter((p) => t >= p.atMs).length;
}

/** The blaster won: the villain's (`prize`) when it is not owned yet, else the next the shop would sell, or null. */
export function blasterWon(
  prize: string | null,
  owned: readonly string[],
  shopNext: string | null,
): string | null {
  return prize && !owned.includes(prize) ? prize : shopNext;
}
