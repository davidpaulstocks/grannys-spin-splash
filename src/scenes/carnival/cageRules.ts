/** The cage's rules (pure, unit-tested): which padlock is earned, when it pops by itself, and the final cage as a target (its fill, leak and the aim's pull). */

import { CAGE } from './carnival.data';
import { LOCK_ROUND_SCALE } from './arc.data';
import { lockMarks } from './gardenlen/lockMarks';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/**
 * The lock to light (0 or 1) at this progress, or -1: the next uncracked lock whose milestone has been
 * reached. Locks go in order; the last lock (2) is never lit by progress, only by the boss's defeat.
 */
export function litLock(progress: number, round: number, cracked: number): number {
  if (cracked >= CAGE.milestoneLocks) return -1;
  const scale = 1 + LOCK_ROUND_SCALE * round;
  const need = (lockMarks().thresholds[cracked] ?? Infinity) * scale;
  return progress >= need ? cracked : -1;
}

/**
 * How far an earned padlock is on its way to popping by itself (0 to 1), `litMs` after its wave's
 * clear: at 1 it breaks. The corner cage is never shot (the owner, 2026-12-23).
 */
export function autoBreakShare(litMs: number): number {
  return clamp01(litMs / CAGE.autoBreakMs);
}

/** Fill added by one bolt that lands on the final cage (one hit frees it). */
export function hitFill(tap: boolean): number {
  return tap ? CAGE.finalTapFill : CAGE.finalHitFill;
}

/** The final cage's fill after `dtS` more seconds, `idleMs` after the last hit: it holds a moment, then leaks. */
export function decayFill(fill: number, idleMs: number, dtS: number): number {
  return idleMs <= CAGE.finalIdleMs ? fill : clamp01(fill - CAGE.finalDecayPerS * dtS);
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

/** The aim, pulled all the way onto the final cage when it is within `radius` of the target's edge (else untouched). */
export function cageAssist(
  aim: { x: number; y: number },
  target: { x: number; y: number; r: number },
  radius: number,
): { x: number; y: number } {
  const gap = Math.hypot(aim.x - target.x, aim.y - target.y) - target.r;
  return gap <= radius ? { x: target.x, y: target.y } : aim;
}

/** Where the cage stands: nothing lit, a padlock about to pop by itself, the last lock waiting to be sprayed, or its climax (bursting, or done). */
export type CageMoment = 'idle' | 'lit' | 'final' | 'climax';

/** The moment for the lit lock (-1 for none) and the finale's state. */
export function cageMoment(lit: number, finaleOn: boolean, sprayable: boolean): CageMoment {
  if (finaleOn) return sprayable ? 'final' : 'climax';
  return lit >= 0 ? 'lit' : 'idle';
}

/**
 * Whether the pointing hand may show: only while the final cage waits for its one hit and the player
 * has not been taught. A padlock that pops by itself is never pointed at (nothing to press), and once
 * the last lock has burst the hand never stands over the win moment's card (QA, 2026-12-23).
 */
export function cageHandWanted(moment: CageMoment, taught: boolean): boolean {
  return !taught && moment === 'final';
}
