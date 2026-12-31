/**
 * The Big Win as pure rules (no Phaser, unit-tested in `tests/unit/bigwin.test.ts`): when each prize
 * lands after the killing blow, what a hurried win does to the time, where the blaster is at a time, and
 * the figure the gold number shows (the cage and the friend: `blastRules.ts`). In between, the blaster is bought: the pile stamps, the BUY button's fuse
 * burns, the money drains into it and it lands in her hands (the owner, 2026-12-31). Times are ms on the sequence's
 * wall clock (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, section 4).
 */

import { WON_FREEZE_MS } from '../../bossDefeatRules';
import { PART_ORDER, type PayoutPart } from '../../payout/payout.data';
import type { PayoutPlan } from '../../payout/payoutRules';
import { PRESS, WAIT } from '../reward.data';
import { timesFor } from '../rewardRules';

/** The beats every win shares, ms from the killing blow. */
export const BIG_WIN = {
  /** The hit-stop: he freezes and cracks with light, then bursts, and the cage leaves its corner in the same frame. */
  burstMs: WON_FREEZE_MS,
  /** The cage, big in the middle of the stage, explodes. */
  blastMs: 510,
  /** The friend has leapt out of it and landed front and centre; it has the stage to itself until the blaster rises. */
  friendOutMs: 830,
  blasterFromMs: 1430,
  /** The BUY button pops up: from here a press is it (`PRESS.winGuardMs`). */
  buttonMs: 1550,
  /** The gold number: in, its base counted, then a part every `partGapMs`. */
  goldFromMs: 1430,
  goldInMs: 120,
  partsFromMs: 1600,
  partGapMs: 40,
  /** Every coin of the win is in the pile: it stamps, and the BUY button's fuse is lit. */
  stampMs: 1760,
  /** The blaster has risen to where it hangs, its price under it. */
  hangMs: 1630,
  /** The friend's flight to the band's pip, and when it is in (the first win: `firstExtraMs` later). */
  friendFlyMs: 330,
  pipMs: 1760,
  /** The first win: the friend holds the middle of the stage with its name for this much longer. */
  firstExtraMs: 400,
  /** Everything of the win's own is gone over the last stretch of its tail. */
  fadeMs: 240,
} as const;

/** The spending, ms: how long the button waits to be pressed before it presses itself, then how long the money drains, when in that the blaster leaves for her hands, and how long it flies. */
export const SPEND = {
  later: { fuseMs: WAIT.buyMs.later, drainMs: 360, flyFromMs: 200, flyMs: 260 },
  first: { fuseMs: WAIT.buyMs.first, drainMs: 560, flyFromMs: 420, flyMs: 300 },
} as const;
/** A bank short of the price: how long the goal is held up with its bar, and its flight into the gold saved for it. */
const SAVE = { holdMs: 750, flyMs: 300 } as const;

/** The base counts up in this many steps (a coin note each). */
export const BASE_STEPS = 6;

/** What the win does with the blaster: it is bought, saved for, or there is none left. */
export type Deal = 'buy' | 'save' | 'none';

export interface WinMarks {
  readonly pipMs: number;
  readonly stampMs: number;
  /** The button is pressed (by the player or its fuse) and the money starts to drain; the counter has the rest of the bank at `drainedMs`. */
  readonly spendMs: number;
  readonly drainedMs: number;
  /** The blaster leaves for her hands (saved for: for the gold), and is there. */
  readonly flyMs: number;
  readonly landMs: number;
  /** The wheel may start to swing up: the scene's round ends here. */
  readonly doneMs: number;
  /** The tail is over. */
  readonly endMs: number;
}

export function winMarks(first: boolean, deal: Deal = 'buy'): WinMarks {
  const pipMs = BIG_WIN.pipMs + (first ? BIG_WIN.firstExtraMs : 0);
  const { stampMs } = BIG_WIN;
  const t = timesFor(first);
  const tail = t.winMs - t.wheelFromMs;
  if (deal !== 'buy') {
    const flyMs = stampMs + SAVE.holdMs;
    const landMs = deal === 'save' ? flyMs + SAVE.flyMs : stampMs;
    const doneMs = Math.max(pipMs, landMs) + 100;
    const spendMs = Infinity;
    return {
      pipMs,
      stampMs,
      spendMs,
      drainedMs: spendMs,
      flyMs,
      landMs,
      doneMs,
      endMs: doneMs + tail,
    };
  }
  const s = SPEND[first ? 'first' : 'later'];
  const spendMs = stampMs + s.fuseMs;
  const flyMs = spendMs + s.flyFromMs;
  return {
    pipMs,
    stampMs,
    spendMs,
    drainedMs: spendMs + s.drainMs,
    flyMs,
    landMs: flyMs + s.flyMs,
    doneMs: t.wheelFromMs,
    endMs: t.winMs,
  };
}

/** A press jumps the win to `to` at `at` on the clock, and it runs on from there. */
export interface Hurry {
  readonly at: number;
  readonly to: number;
}

/** The time the win is drawn at: the clock's own, until a press moves it on. Never back. */
export function drawnMs(clockMs: number, h: Hurry | null): number {
  return h ? Math.max(clockMs, h.to + Math.max(0, clockMs - h.at)) : clockMs;
}

/**
 * Where a press at `t` takes the win. While the gold counts or the button waits, it is the button: the pile
 * is whole and the money drains at once, so the spending is always seen. A press during that lands the
 * blaster. Null once everything is down.
 */
export function pressTo(t: number, m: WinMarks, deal: Deal): number | null {
  if (deal === 'buy' && t < m.spendMs) return m.spendMs;
  return t < m.landMs ? m.landMs : null;
}

/** Whether a press at `t` is the player's choice: not the fight's last throws, and not one of a drumming of fingers (`sinceMs`: since the press before it) while the button has only just come or the money is going in. */
export function pressCounts(t: number, sinceMs: number, m: WinMarks): boolean {
  if (t < PRESS.winGuardMs) return false;
  return sinceMs >= PRESS.drumMs || (t >= PRESS.drumUntilMs && t < m.spendMs);
}

/** When the counter, climbing from `start`, first covers `price` (the blaster lights up): never before it hangs there, nor after the stamp. */
export function litAt(start: number, price: number, plan: PayoutPlan, extra: number): number {
  for (let t = BIG_WIN.hangMs; t < BIG_WIN.stampMs; t += 10)
    if (start + goldShown(t, plan, extra) >= price) return t;
  return BIG_WIN.stampMs;
}

/** The bank the big number shows at `t`: up to `end` with the win's gold, then down by what was spent. */
export function bankShown(
  t: number,
  m: WinMarks,
  pay: { readonly start: number; readonly end: number; readonly left: number },
  counted: number,
): number {
  if (t < m.stampMs) return Math.min(Math.max(pay.start, pay.end), pay.start + counted);
  const k = m.spendMs === Infinity ? 0 : through(t, m.spendMs, m.drainedMs - m.spendMs);
  return k >= 1 ? pay.left : Math.round(pay.end - (pay.end - pay.left) * k);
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

/** The blaster at `t`: thrown up where he burst, one turn on its way to `hang`, held there for sale, then down into `hands`. `h` is its width there. */
export function blasterPose(t: number, m: WinMarks, from: Spot, hang: Spot, hands: Spot): Pose {
  const on = t >= BIG_WIN.blasterFromMs && t < m.landMs;
  const spin = through(t, BIG_WIN.blasterFromMs, BIG_WIN.hangMs - BIG_WIN.blasterFromMs);
  const rise = easeOut(spin);
  const fly = through(t, m.flyMs, m.landMs - m.flyMs);
  const k = fly * fly;
  return {
    x: mix(mix(from.x, hang.x, rise), hands.x, k),
    y: mix(mix(from.y, hang.y, rise), hands.y, k),
    h: mix(mix(from.h * 0.5, hang.h, rise), hands.h, k),
    rot: easeOut(spin) * Math.PI * 2,
    on,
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
