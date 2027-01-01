/** The lessons' clock, places and forgiving aim (pure, unit-tested). */

import { expressNow } from '../gardenlen/express';
import { FIRSTMIN } from '../firstmin/firstmin.data';
import { bushCentral, firstminOn } from '../firstmin/firstminRules';
import { FIRST30, FIRST30_PLACE, LESSONS, type Lesson } from './first30.data';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** Whether they play: only a first-ever player's first Garden, once a page session. */
export const first30Eligible = (
  place: string,
  first: boolean,
  used: boolean,
  on: boolean,
): boolean => on && place === FIRST30_PLACE && first && !used;

export interface LessonClock {
  /** Which lesson (3: all done). */
  step: number;
  /** Its creature is out. */
  out: boolean;
  /** Ms of the wait or of the creature's time out. */
  ms: number;
  tries: number;
}
export const newClock = (): LessonClock => ({ step: 0, out: false, ms: 0, tries: 0 });

export type LessonEvent = 'come' | 'taught' | 'letGo' | null;

/** One frame. `held`: something else has the stage (the villain, the cage), so the wait stands still. */
export function stepLesson(
  c: LessonClock,
  dtMs: number,
  now: { readonly held: boolean; readonly hit: boolean; readonly gone: boolean },
): LessonEvent {
  const l = LESSONS[c.step];
  if (!l) return null;
  const next = (): void => {
    c.step++;
    c.out = false;
    c.ms = c.tries = 0;
  };
  if (c.out) {
    c.ms += dtMs;
    if (now.hit) {
      next();
      return 'taught';
    }
    if (now.gone) {
      if (++c.tries >= FIRST30.tries) next();
      c.out = false;
      c.ms = 0;
      return null;
    }
    if (c.ms < l.timeoutMs) return null;
    next();
    return 'letGo';
  }
  if (now.held) return null;
  c.ms += dtMs;
  if (c.ms < l.afterMs) return null;
  c.out = true;
  c.ms = 0;
  return 'come';
}

export const lessonsOver = (c: LessonClock): boolean => c.step >= LESSONS.length;

/** The wave stands back while the first creature is alone. */
export const holdsWave = (c: LessonClock, sinceStartMs: number): boolean =>
  !expressNow(FIRST30_PLACE) &&
  c.step === 0 && sinceStartMs < (firstminOn() ? FIRSTMIN.holdWavesMs : FIRST30.holdWavesMs);

const ease = (k: number): number => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;

export interface Ground {
  /** Where creatures may stand. */
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly muzzle: Pt;
  /** The back line's height on the screen. */
  readonly backY: number;
  /** The bush's leaves, when there is a bush. */
  readonly bush: { readonly x: number; readonly y: number; readonly ry: number } | null;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Where lesson `l`'s creature of `size` stands `ms` after coming. */
export function lessonSpot(l: Lesson, ms: number, size: number, g: Ground): Pt {
  const k = l.riseMs > 0 ? ease(ms / l.riseMs) : 1;
  const half = size / 2;
  const mid = (g.left + g.right) / 2;
  const x = (v: number): number => clamp(v, g.left + half, g.right - half);
  const y = (v: number): number => clamp(v, g.top + half, g.bottom - half);
  const down = (1 - k) * size * FIRST30.peekFrom;
  if (l.id === 'peek') {
    if (g.bush)
      return { x: x(g.bush.x), y: y(g.bush.y - g.bush.ry - size * FIRST30.peekOut) + down };
    return { x: x(g.muzzle.x), y: y(g.muzzle.y - FIRST30.aboveMuzzlePx) + down * 0.4 };
  }
  if (l.id === 'far')
    return { x: x(mid + FIRST30.farX * (mid - g.left)), y: y(g.backY) + down * 0.5 };
  const span = FIRST30.leadTurn * (mid - g.left);
  // It paces from side to side at one speed: a triangle wave, starting at the left and going right.
  const way = ((ms / 1000) * FIRST30.leadSpeed) / (2 * span);
  const at = way % 2;
  return {
    x: x(mid - span + 2 * span * (at < 1 ? at : 2 - at)),
    y: y(g.bottom + (g.backY - g.bottom) * FIRST30.leadDepth),
  };
}

/** Which way the crosser is going at `ms`: 1 right, -1 left. */
export function leadWay(ms: number, g: Pick<Ground, 'left' | 'right'>): 1 | -1 {
  const span = (FIRST30.leadTurn * (g.right - g.left)) / 2;
  return (((ms / 1000) * FIRST30.leadSpeed) / (2 * span)) % 2 < 1 ? 1 : -1;
}

/** Whether a throw from `m` toward `aim` was meant for a creature at `at`: turned toward it, and not far too short. */
export function meantFor(l: Lesson, m: Pt, aim: Pt, at: Pt): boolean {
  const far = Math.hypot(at.x - m.x, at.y - m.y);
  const thrown = Math.hypot(aim.x - m.x, aim.y - m.y);
  if (far < 1 || thrown < 1) return false;
  const turn = Math.atan2(at.y - m.y, at.x - m.x) - Math.atan2(aim.y - m.y, aim.x - m.x);
  const off = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
  return off <= l.cone && thrown >= far * l.reach;
}

/** Whether the peek rises out of the bush at `x` (with the first minute on, only a bush near the middle: a finger reaches it). */
export const peeksFromBush = (x: number, left: number, right: number): boolean =>
  !firstminOn() || bushCentral(x, left, right);
