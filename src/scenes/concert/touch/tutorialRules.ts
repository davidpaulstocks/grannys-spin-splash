/** The one-thumb tutorial's pure rules: when it shows, its frame at a moment, and the arrows a drag lights. */

import {
  TUT_BEATS_FULL,
  TUT_BEATS_SHORT,
  TUT_DRAGS_TO_LEARN,
  TUT_FLASH_FULL_SPEED,
  TUT_FLASH_MIN_SPEED,
  TUT_IDLE_MS,
  TUT_LIFTED_MS,
  TUT_LOOP_GAP_MS,
  TUT_MAX_REPLAYS,
  TUT_NO_DRAG_MS,
  TUT_PRESS_DOWN_MS,
  TUT_REACH_TRAVEL_SHARE,
} from './tutorial.data';

/** Arrow order: up, left, down, right. */
export const ARROW_DIRS: readonly { readonly x: number; readonly y: number }[] = [
  { x: 0, y: -1 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 0 },
];

/** What decides whether the tutorial shows. */
export interface TutFacts {
  readonly now: number;
  readonly openedAt: number;
  /** A finger is on the gun now. */
  readonly touching: boolean;
  /** The last time a finger touched or a demo ended (null: never either). */
  readonly lastActivityAt: number | null;
  readonly dragsDone: number;
  readonly pressed: boolean;
  readonly replays: number;
}

/** True once the player has pressed and dragged twice: nothing more is shown. */
export function tutLearned(f: Pick<TutFacts, 'dragsDone' | 'pressed'>): boolean {
  return f.pressed && f.dragsDone >= TUT_DRAGS_TO_LEARN;
}

/** Which tutorial to start now: `full` for a player who has not touched yet, `short` for a replay, null for none. */
export function tutorialWants(f: TutFacts): 'full' | 'short' | null {
  if (tutLearned(f) || f.touching) return null;
  if (f.lastActivityAt === null) return 'full';
  if (f.replays >= TUT_MAX_REPLAYS) return null;
  const since = f.now - f.lastActivityAt;
  if (since >= TUT_IDLE_MS) return 'short';
  if (f.dragsDone === 0 && f.now - f.openedAt >= TUT_NO_DRAG_MS && since >= TUT_LIFTED_MS) {
    return 'short';
  }
  return null;
}

/** One frame of the demo. Offsets are unit-length at most: multiply by the travel. */
export interface TutFrame {
  readonly phase: 'rest' | 'press' | 'move' | 'reach' | 'lift';
  /** The arrow lit by the move beat (0 up, 1 left, 2 down, 3 right), or -1. */
  readonly lit: number;
  readonly offset: { readonly x: number; readonly y: number };
  /** 0..1 how far the crosshair has travelled from the middle of the wall onto the objective (only in the reach beat). */
  readonly reach: number;
  /** The crosshair is resting on the objective: the press ripple shows. */
  readonly ripple: boolean;
  /** 0 hand up, 1 pressed on the gun. */
  readonly handDown: number;
  readonly handAlpha: number;
  readonly jet: boolean;
  /** 0..1 how visible the arrows are (they fade in the lift beat). */
  readonly arrows: number;
  /** The demo has played to its end. */
  readonly done: boolean;
}

/** Length of one round, ms (without the loop gap). */
export function tutorialLength(short: boolean): number {
  const b = short ? TUT_BEATS_SHORT : TUT_BEATS_FULL;
  return b.rest + b.press + b.dir * 4 + b.reach + b.lift;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** The demo's frame `ms` into a round. A `short` round has quicker beats. */
export function tutorialFrame(ms: number, short: boolean): TutFrame {
  const b = short ? TUT_BEATS_SHORT : TUT_BEATS_FULL;
  const none = { x: 0, y: 0 };
  const base = {
    lit: -1,
    offset: none,
    handDown: 0,
    handAlpha: 1,
    jet: false,
    arrows: 1,
    reach: 0,
    ripple: false,
  };
  if (ms >= tutorialLength(short)) {
    return { ...base, phase: 'lift', handAlpha: 0, arrows: 0, done: true };
  }
  let t = ms;
  if (t < b.rest) return { ...base, phase: 'rest', handAlpha: clamp01(t / b.rest), done: false };
  t -= b.rest;
  if (t < b.press) {
    const down = (short ? TUT_PRESS_DOWN_MS * 0.6 : TUT_PRESS_DOWN_MS) | 0;
    return { ...base, phase: 'press', handDown: clamp01(t / down), jet: t >= down, done: false };
  }
  t -= b.press;
  if (t < b.dir * 4) {
    const i = Math.floor(t / b.dir);
    const p = (t - i * b.dir) / b.dir;
    const s = Math.sin(Math.PI * p);
    const d = ARROW_DIRS[i];
    return {
      ...base,
      phase: 'move',
      lit: i,
      offset: { x: d.x * s, y: d.y * s },
      handDown: 1,
      jet: true,
      done: false,
    };
  }
  t -= b.dir * 4;
  if (t < b.reach) {
    const travel = clamp01(t / (b.reach * TUT_REACH_TRAVEL_SHARE));
    const smooth = travel * travel * (3 - 2 * travel);
    return {
      ...base,
      phase: 'reach',
      handDown: 1,
      jet: true,
      reach: smooth,
      ripple: travel >= 1,
      done: false,
    };
  }
  t -= b.reach;
  const f = clamp01(t / b.lift);
  return {
    ...base,
    phase: 'lift',
    handDown: 1 - clamp01(t / (b.lift * 0.4)),
    handAlpha: 1 - f,
    reach: 1,
    arrows: 1 - f,
    done: false,
  };
}

/** The whole looping first tutorial: a round, a gap, a round... `ms` since it began. */
export function loopedFrame(ms: number, short: boolean): TutFrame {
  const length = tutorialLength(short);
  const t = ms % (length + TUT_LOOP_GAP_MS);
  if (t < length) return tutorialFrame(t, short);
  return { ...tutorialFrame(0, short), handAlpha: 0, arrows: 0 };
}

/** How lit each arrow (up, left, down, right) is for a drag velocity (px per ms): a component along an arrow's way, over the full speed, 0 to 1. */
export function arrowIntensities(vx: number, vy: number): [number, number, number, number] {
  if (Math.hypot(vx, vy) < TUT_FLASH_MIN_SPEED) return [0, 0, 0, 0];
  const out = ARROW_DIRS.map((d) => clamp01((vx * d.x + vy * d.y) / TUT_FLASH_FULL_SPEED));
  return [out[0], out[1], out[2], out[3]];
}

/** The base alpha of the arrows (no flash) by what the player has learned and how long the session has run. */
export function arrowBaseAlpha(
  learned: boolean,
  sinceOpenMs: number,
  firstMinuteMs: number,
  alphas: { readonly unlearned: number; readonly learned: number; readonly later: number },
): number {
  if (!learned) return alphas.unlearned;
  return sinceOpenMs < firstMinuteMs ? alphas.learned : alphas.later;
}
