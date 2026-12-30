/** The story's pure rules (unit-tested): the opening beats, padlock progress and the drain. */

import { ARC, DRENCH_PROGRESS, LOCK_ROUND_SCALE } from './arc.data';
import { lockMarks } from './gardenlen/lockMarks';

export type Beat = 'dance' | 'swoop' | 'drop' | 'locked';

/** Where the opening is `ms` after the round starts. */
export function beatAt(ms: number): Beat {
  if (ms < ARC.swoopAtMs) return 'dance';
  if (ms < ARC.dropAtMs) return 'swoop';
  return ms < ARC.dropAtMs + ARC.dropMs ? 'drop' : 'locked';
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** 0 to 1: the boss's swoop in. */
export function swoopK(ms: number): number {
  return clamp01((ms - ARC.swoopAtMs) / ARC.swoopMs);
}

/** 0 to 1: the cage's fall. */
export function dropK(ms: number): number {
  return clamp01((ms - ARC.dropAtMs) / ARC.dropMs);
}

/** 0 to 1: how drained the place is (starts when the cage lands). */
export function drainK(ms: number): number {
  return clamp01((ms - ARC.dropAtMs - ARC.dropMs) / ARC.drainMs);
}

/** Progress toward the padlocks: pops, drenched singers, and a mercy that grows once the run is long. A padlock's mark is not passed before its `earliestMs` (the quick Garden's story beats). */
export function lockProgress(pops: number, drenches: number, roundMs: number, round = 0): number {
  const m = lockMarks();
  const mercy = Math.max(0, (roundMs - m.mercyFromMs) / 1000) * m.mercyPerS;
  const scale = 1 + LOCK_ROUND_SCALE * round;
  let p = pops + drenches * DRENCH_PROGRESS + mercy;
  m.thresholds.forEach((t, i) => {
    if (roundMs < (m.earliestMs[i] ?? 0)) p = Math.min(p, t * scale - 0.001);
  });
  return p;
}

/** Padlocks broken (0 to 3) at `progress` in round `round` (0-based). */
export function locksBroken(progress: number, round: number): number {
  const scale = 1 + LOCK_ROUND_SCALE * round;
  return lockMarks().thresholds.filter((t) => progress >= t * scale).length;
}

/** 0 to 1: how far toward the next padlock. */
export function nextLockShare(progress: number, round: number): number {
  const scale = 1 + LOCK_ROUND_SCALE * round;
  const broken = locksBroken(progress, round);
  const marks = lockMarks().thresholds;
  const lo = broken === 0 ? 0 : (marks[broken - 1] ?? 0) * scale;
  const hi = (marks[broken] ?? lo + 1) * scale;
  return clamp01((progress - lo) / (hi - lo));
}
