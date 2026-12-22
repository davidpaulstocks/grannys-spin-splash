import { DYING_MS } from '../carnival.data';

/** The reaction scale the tempo lock hands the targets' flights and deaths (1 while the lock is off). */

let _scale = 1;

export function reactionScale(): number {
  return _scale;
}

export function setReactionScale(v: number): void {
  _scale = v;
}

/** How far through its death a target is (0 to 1), the tempo lock stretching or shrinking the time it takes. */
export function dyingShare(stateMs: number): number {
  return Math.min(1, stateMs / (DYING_MS * _scale));
}
