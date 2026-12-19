/** Pure rules of the rubber-band stick and the aim's return: the spring-back curve, the knob's travel, and the eased return to the rest point (cancelled by a new touch). */

import { forcedArms } from '../../../systems/experiments';
import { RETURN_EXPERIMENT } from '../../../systems/experiments.data';
import {
  RETURN_DEFAULT,
  RETURN_MODES,
  RETURN_MS,
  RETURN_SHARE,
  SPRING_BACK,
  STICK_LOOK,
  type ReturnMode,
} from './thumb.data';
import type { Pt } from './touchRules';

/**
 * How much of the lift-time displacement is left `ms` after the thumb let go: 1 at once, passing 0
 * (and overshooting a little the other way) as an under-damped spring, and exactly 0 from SPRING_BACK.ms on.
 */
export function springBack(ms: number): number {
  if (ms <= 0) return 1;
  if (ms >= SPRING_BACK.ms) return 0;
  const { zeta, omega } = SPRING_BACK;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  const t = ms / 1000;
  return (
    Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t))
  );
}

/** Where the knob sits for a thumb `offset` px from where it went down: it follows with a gain and tightens toward STICK_LOOK.travel (never past it). */
export function knobOffset(offset: Pt): Pt {
  const len = Math.hypot(offset.x, offset.y);
  if (len === 0) return { x: 0, y: 0 };
  const shown = STICK_LOOK.travel * Math.tanh((len * STICK_LOOK.gain) / STICK_LOOK.travel);
  return { x: (offset.x / len) * shown, y: (offset.y / len) * shown };
}

/** The mode a page link asks for (`?arm=return:full`); unknown or absent gives the default. */
export function returnModeFor(search: string): ReturnMode {
  const asked = forcedArms(search, [RETURN_EXPERIMENT]).return;
  return RETURN_MODES.find((m) => m === asked) ?? RETURN_DEFAULT;
}

/** The point an aim at `from` is heading for after a lift in `mode`: `from` itself for none. */
export function returnTarget(mode: ReturnMode, from: Pt, rest: Pt): Pt {
  const k = RETURN_SHARE[mode];
  return { x: from.x + (rest.x - from.x) * k, y: from.y + (rest.y - from.y) * k };
}

/** Smooth start and end (ease in-out) for the aim's return. */
function smooth(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

/** The aim's return after a lift: eased over RETURN_MS from a start time, and cancelled the instant a new touch lands. */
export class AimReturn {
  private _run: { from: Pt; to: Pt; at: number } | null = null;

  /** True while a return is under way (or waiting to start). */
  get active(): boolean {
    return this._run !== null;
  }

  /** Begins a return from `from` toward the mode's target at time `startAt` (ms); a mode of none, or nowhere to go, begins nothing. */
  start(mode: ReturnMode, from: Pt, rest: Pt, startAt: number): void {
    const to = returnTarget(mode, from, rest);
    this._run = Math.hypot(to.x - from.x, to.y - from.y) < 1 ? null : { from, to, at: startAt };
  }

  /** A new touch landed: the return stops where it is (the caller keeps the last sampled point). */
  cancel(): void {
    this._run = null;
  }

  /** The aim's place at `now`, or null when no return is running; finishes (and clears) at the end. */
  sample(now: number): Pt | null {
    const run = this._run;
    if (!run) return null;
    const k = smooth((now - run.at) / RETURN_MS);
    if (now - run.at >= RETURN_MS) this._run = null;
    return {
      x: run.from.x + (run.to.x - run.from.x) * k,
      y: run.from.y + (run.to.y - run.from.y) * k,
    };
  }
}
