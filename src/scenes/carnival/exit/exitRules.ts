/** When a pointer's leaving is an exit intent (pure, unit-tested): through the top or the left, once, after a while. */

import { EXIT_MIN_RUN_MS } from './exit.data';

export type ExitSide = 'top' | 'left' | 'right' | 'bottom';

export interface Frame {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** Which edge of `f` the point (x, y) is nearest. */
export function exitSide(x: number, y: number, f: Frame): ExitSide {
  const d: [ExitSide, number][] = [
    ['top', Math.abs(y - f.top)],
    ['left', Math.abs(x - f.left)],
    ['right', Math.abs(f.right - x)],
    ['bottom', Math.abs(f.bottom - y)],
  ];
  d.sort((a, b) => a[1] - b[1]);
  return (d[0] as [ExitSide, number])[0];
}

/** True when a pointer that left by `side` after `runMs` of live play should bring the next good thing forward. */
export function shouldBringForward(side: ExitSide, runMs: number, alreadyUsed: boolean): boolean {
  return !alreadyUsed && runMs >= EXIT_MIN_RUN_MS && (side === 'top' || side === 'left');
}

/** True if a shot came within `windowMs` after the beat. */
export function completedWithin(startMs: number, shotMs: number | null, windowMs: number): boolean {
  return shotMs !== null && shotMs >= startMs && shotMs - startMs <= windowMs;
}

/** A thing that can arrive early when the pointer leaves (a fuse, a bottle, the pigeon). The first that accepts is used. */
export interface ExitBeat {
  readonly name: string;
  /** Brings the thing forward; false if it has nothing pending. */
  bringForward(side: ExitSide, at: { x: number; y: number }): boolean;
}
