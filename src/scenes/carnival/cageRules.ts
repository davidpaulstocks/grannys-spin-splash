/** The cage as a target (pure, unit-tested): which lock is lit, how fast spraying fills it, how it leaks, and the aim's pull. */

import { CAGE } from './carnival.data';
import { LOCK_ROUND_SCALE, LOCK_THRESHOLDS } from './arc.data';

export type CageKind = 'lock' | 'final';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/**
 * The lock to light (0 or 1) at this progress, or -1: the next uncracked lock whose milestone has been
 * reached. Locks go in order; the last lock (2) is never lit by progress, only by the boss's defeat.
 */
export function litLock(progress: number, round: number, cracked: number): number {
  if (cracked >= CAGE.milestoneLocks) return -1;
  const scale = 1 + LOCK_ROUND_SCALE * round;
  const need = (LOCK_THRESHOLDS[cracked] ?? Infinity) * scale;
  return progress >= need ? cracked : -1;
}

/** Fill added by one bolt that lands on the cage; a bolt fired by a fresh press (a tap) counts more. */
export function hitFill(kind: CageKind, tap: boolean): number {
  if (kind === 'lock') return tap ? CAGE.lockTapFill : CAGE.lockHitFill;
  return tap ? CAGE.finalTapFill : CAGE.finalHitFill;
}

/** Fill after `dtS` more seconds, `idleMs` after the last hit: it holds a moment, then leaks. */
export function decayFill(fill: number, kind: CageKind, idleMs: number, dtS: number): number {
  const idle = kind === 'lock' ? CAGE.lockIdleMs : CAGE.finalIdleMs;
  const rate = kind === 'lock' ? CAGE.lockDecayPerS : CAGE.finalDecayPerS;
  return idleMs <= idle ? fill : clamp01(fill - rate * dtS);
}

/** Which crack stage (0 to `crackStages`) the final cage shows at this fill. */
export function crackStage(fill: number): number {
  return Math.min(CAGE.crackStages, Math.floor(clamp01(fill) * CAGE.crackStages));
}

/** Gap between heartbeats, ms: slow when empty, racing when nearly full. */
export function heartbeatGap(fill: number): number {
  return CAGE.heartSlowMs + (CAGE.heartFastMs - CAGE.heartSlowMs) * clamp01(fill);
}

/** Camera shake strength (0 to 1) of the final cage at this fill: nothing until it starts to crack, then climbing. */
export function climaxShake(fill: number): number {
  return clamp01((fill - 0.15) / 0.85);
}

/** The aim, pulled all the way onto a lit target when it is within `radius` of the target's edge (else untouched). */
export function cageAssist(
  aim: { x: number; y: number },
  target: { x: number; y: number; r: number },
  radius: number,
): { x: number; y: number } {
  const gap = Math.hypot(aim.x - target.x, aim.y - target.y) - target.r;
  return gap <= radius ? { x: target.x, y: target.y } : aim;
}

/** Where the cage stands: nothing lit, a padlock lit, the last lock waiting to be sprayed, or its climax (bursting, or done). */
export type CageMoment = 'idle' | 'lit' | 'final' | 'climax';

/** The moment for the lit lock (-1 for none) and the finale's state. */
export function cageMoment(lit: number, finaleOn: boolean, sprayable: boolean): CageMoment {
  if (finaleOn) return sprayable ? 'final' : 'climax';
  return lit >= 0 ? 'lit' : 'idle';
}

/**
 * Whether the pointing hand may show: only while there is a padlock to press and the player has not
 * yet hit one. Once the last lock has burst there is nothing to press, so the hand never stands over
 * the win moment's card (QA, 2026-12-23).
 */
export function cageHandWanted(moment: CageMoment, taught: boolean): boolean {
  return !taught && (moment === 'lit' || moment === 'final');
}
