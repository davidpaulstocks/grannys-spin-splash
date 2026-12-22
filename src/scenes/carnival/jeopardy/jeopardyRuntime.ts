/** The one live Jeopardy (null when the arm is off) and what survives a world change: hearts carry from world to world. */

import type { Hittable } from '../controls/fire.types';
import type { Jeopardy } from './Jeopardy';
import { HEALTH } from './jeopardy.data';

let active: Jeopardy | null = null;

/** The running jeopardy, or null when the arm is off or no carnival scene is up. */
export function activeJeopardy(): Jeopardy | null {
  return active;
}

export function setActiveJeopardy(j: Jeopardy | null): void {
  active = j;
}

/** What the blaster may hit: the scene's things plus the heart balloon and the spilt coins (the base list itself when there are none). */
export function withJeopardy(base: Hittable[]): Hittable[] {
  const extra = active?.hittables();
  return extra && extra.length > 0 ? [...base, ...extra] : base;
}

/** What one world hands the next. */
export interface JeopardyCarry {
  hearts: number;
  max: number;
  shield: boolean;
  /** The funnel's once-a-session marks. */
  gentleReported: boolean;
  /** Live play so far this session, ms (the rewarded revive waits for a first minute). */
  liveMs: number;
  /** The world these counts belong to. */
  placeId: string;
  koInWorld: number;
  adUsed: boolean;
  hitTimes: number[];
  gentle: boolean;
}

let carry: JeopardyCarry | null = null;
export const takeCarry = (): JeopardyCarry | null => carry;
export const storeCarry = (c: JeopardyCarry | null): void => {
  carry = c;
};

/** The counts a new scene starts with: what the last world handed on (the per-world counts only within the same world). */
export function carryFor(old: JeopardyCarry | null, placeId: string): JeopardyCarry {
  const same = old?.placeId === placeId;
  return {
    hearts: old?.hearts ?? HEALTH.hearts,
    max: old?.max ?? HEALTH.hearts,
    shield: old?.shield ?? false,
    gentleReported: old?.gentleReported ?? false,
    liveMs: old?.liveMs ?? 0,
    placeId,
    koInWorld: same ? (old?.koInWorld ?? 0) : 0,
    adUsed: same ? (old?.adUsed ?? false) : false,
    hitTimes: same ? (old?.hitTimes ?? []) : [],
    gentle: old?.gentle ?? false,
  };
}
