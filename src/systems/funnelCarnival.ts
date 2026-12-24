/**
 * The carnival prototype's funnel events (Poki `measure`, short fixed names): carnival/run/start,
 * carnival/run/end. Waves and bosses are named per world by `funnelPlace.ts`; the generic
 * `carnival/wave/<n>` and `carnival/boss/<n>` names were given up (PFT plan section 5).
 */

import * as poki from '../poki';
import {
  bossFightEnded,
  firstPlaceBoss,
  firstPlaceWave,
  placeCompleted,
  placeLost,
  placeStarted,
} from './funnelPlace';
import { milestone } from './milestones';

/** Waves are named one by one up to this many, then they all count as the last. */
export const NAMED_WAVES = 10;
/** Bosses are named one by one up to this many. */
export const NAMED_BOSSES = 3;

/** The bucket of wave `n` (1-based). */
export function waveBucket(n: number): string {
  return String(Math.min(NAMED_WAVES, Math.max(1, Math.floor(n))));
}

/** The bucket of the nth boss met (1-based). */
export function bossBucket(n: number): string {
  return String(Math.min(NAMED_BOSSES, Math.max(1, Math.floor(n))));
}

/** A world is up and ready: the run's start, and the world's own `place/<bucket>/start` the first time. */
export function carnivalStarted(placeId: string): void {
  poki.measure('carnival', 'run', 'start');
  placeStarted(placeId);
}

export function carnivalWave(n: number): void {
  milestone({ kind: 'wave', n });
  firstPlaceWave(n);
}

export function carnivalBoss(n: number): void {
  milestone({ kind: 'boss', n });
  firstPlaceBoss(n);
}

/** A round ended in `placeId`: the villain beaten (`won`) or got away; reported as the run's end and the world's outcome. */
export function carnivalEnded(placeId: string, won: boolean): void {
  milestone({ kind: 'ended', won });
  poki.measure('carnival', 'run', 'end');
  bossFightEnded(placeId, won);
  if (won) placeCompleted(placeId);
  else placeLost(placeId);
}
