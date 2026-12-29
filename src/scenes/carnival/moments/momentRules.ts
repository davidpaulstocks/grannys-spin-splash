/** The Garden's moments as pure rules (no Phaser, unit-tested): which callout, when a rainbow is earned, the rainbow's sweep, the runner's hop, a letter's bounce. */

import { ONE_CALLOUTS, ONE_RAINBOW } from '../onebomb/onebomb.data';
import { markAt, oneOr } from '../onebomb/onebombRules';
import {
  CALLOUT,
  CALLOUTS,
  GARDEN_MOMENTS_ON,
  MOMENT_PLACES,
  RAINBOW_SPLASH,
  type Callout,
} from './moments.data';

/** Whether the moments play in `placeId`; `forced` is the test link's 0 or 1 (null: none). */
export function momentsFor(
  placeId: string,
  forced: string | null,
  on = GARDEN_MOMENTS_ON,
): boolean {
  if (forced === '0') return false;
  if (forced === '1') return true;
  return on && MOMENT_PLACES.includes(placeId);
}

const clamp01 = (k: number): number => Math.min(1, Math.max(0, k));

/** The chain that shouts callout `i`. */
const calloutAt = (i: number): number => markAt(ONE_CALLOUTS, i, CALLOUTS[i]?.at ?? Infinity);

/**
 * Which callout a chain earns. Each is shouted once as the chain climbs past it; a chain that falls to
 * under half of a mark arms it again.
 */
export class CalloutLadder {
  private _next = 0;

  /** The chain is now `chain` long: the callout just reached (the biggest, if several were passed at once), or null. */
  reach(chain: number): Callout | null {
    while (this._next > 0 && chain < calloutAt(this._next - 1) / 2) this._next--;
    let got: Callout | null = null;
    while (this._next < CALLOUTS.length && chain >= calloutAt(this._next)) {
      got = CALLOUTS[this._next] ?? null;
      this._next++;
    }
    return got;
  }
}

/** When a chain earns a RAINBOW SPLASH: the first asks less than the rest, each needs links won since the last, and time between. */
export class RainbowMeter {
  /** How many this scene has had. */
  count = 0;
  private _since = Infinity;
  private _from = 0;

  /** `dt` ms of play passed with the chain `chain` long. */
  step(dt: number, chain: number): void {
    this._since += dt;
    // A chain that broke starts the count again from where it is.
    this._from = Math.min(this._from, chain);
  }

  /** Links the next one asks for. */
  get asks(): number {
    return this.count === 0
      ? oneOr<number>(RAINBOW_SPLASH.firstAt, ONE_RAINBOW.first)
      : oneOr<number>(RAINBOW_SPLASH.laterAt, ONE_RAINBOW.later);
  }

  due(chain: number): boolean {
    return this._since >= RAINBOW_SPLASH.gapMs && chain - this._from >= this.asks;
  }

  fired(chain: number): void {
    this.count++;
    this._since = 0;
    this._from = chain;
  }
}

/** The sweep: how far the rainbow's head is along its arc (0 left foot, 1 right foot) `ms` in; quick off the ground, easing over the top. */
export function sweepK(ms: number): number {
  const k = clamp01(ms / RAINBOW_SPLASH.sweepMs);
  return k * k * (3 - 2 * k) * 0.55 + k * 0.45;
}

/** When the head passes a thing at `x` (ms into the sweep), for an arc centred at `cx` reaching `rx` each way. */
export function passMs(x: number, cx: number, rx: number): number {
  const u = Math.max(-1, Math.min(1, (x - cx) / Math.max(1, rx)));
  // The head's angle: PI at the left foot, 0 at the right.
  const want = 1 - Math.acos(u) / Math.PI;
  let lo = 0;
  let hi: number = RAINBOW_SPLASH.sweepMs;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (sweepK(mid) < want) lo = mid;
    else hi = mid;
  }
  return hi;
}

/** A letter's scale `ms` after its turn: nothing, a springy overshoot, then 1. */
export function letterPop(ms: number): number {
  if (ms <= 0) return 0;
  const k = clamp01(ms / CALLOUT.letterMs);
  const s = 2.2;
  const u = k - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
}

/** The runner's hop at `s` seconds: height 0 to 1, and its squash (1 plain, under 1 flattened) as it lands. */
export function hopAt(s: number, perS: number): { lift: number; squash: number } {
  const p = (s * perS) % 1;
  const lift = 4 * p * (1 - p);
  const near = Math.max(0, 1 - lift * 5);
  return { lift, squash: 1 - 0.22 * near };
}

/** The gold a jackpot of `clean` pops of a creature worth `gold` pays, tidied to end in 0 (at least 100). */
export function chestGold(gold: number, clean: number): number {
  return Math.max(100, Math.round((Math.max(1, gold) * clean) / 10) * 10);
}

/** A number counting up: fast, then settling on `to`. */
export function countTo(to: number, k: number): number {
  const c = clamp01(k);
  return Math.round(to * (1 - (1 - c) ** 3));
}
