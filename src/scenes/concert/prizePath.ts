/**
 * The prize path (pure, unit-tested): the tour shown as steps, one for each bandleader freed, with
 * a big prize on every fifth. No screen here; a scene reads these rules.
 */

import type { SaveData } from '../../types/save';
import { freedCount } from './concertState';
import {
  PATH_STEPS_AHEAD,
  PATH_STEPS_BEHIND,
  PRIZE_EVERY,
  PRIZES,
  type PrizeContents,
} from './prizePath.data';

export type PathNodeKind = 'small' | 'prize';
export type PathNodeState = 'done' | 'current' | 'future';

export interface PathNode {
  readonly step: number;
  readonly kind: PathNodeKind;
  readonly state: PathNodeState;
}

/** True when `step` (1 is the first bandleader freed) carries a big prize. */
export function isPrizeStep(step: number): boolean {
  return step >= 1 && step % PRIZE_EVERY === 0;
}

/** The step being worked on: the one after the bandleaders already freed. */
export function currentStep(save: SaveData): number {
  return freedCount(save) + 1;
}

/** What the chest at a prize step holds, or null when the step is not a prize. */
export function prizeAt(step: number): PrizeContents | null {
  if (!isPrizeStep(step)) return null;
  const nth = Math.floor(step / PRIZE_EVERY) - 1;
  return PRIZES[Math.min(nth, PRIZES.length - 1)];
}

/** True when the prize at `step` has been claimed. */
export function isClaimed(save: SaveData, step: number): boolean {
  return (save.prizesClaimed ?? []).includes(step);
}

/** Prize steps reached (that many bandleaders freed) and not yet claimed, lowest first. */
export function claimablePrizes(save: SaveData): number[] {
  const freed = freedCount(save);
  const steps: number[] = [];
  for (let s = PRIZE_EVERY; s <= freed; s += PRIZE_EVERY) {
    if (!isClaimed(save, s)) steps.push(s);
  }
  return steps;
}

/** The next prize step still to be earned or claimed (the lowest unclaimed one). */
export function nextPrizeStep(save: SaveData): number {
  const freed = freedCount(save);
  let s = PRIZE_EVERY;
  while (s <= freed && isClaimed(save, s)) s += PRIZE_EVERY;
  return s;
}

/** Bandleaders still to free before the next prize ("3 more!"); 0 when one is waiting to be claimed. */
export function stepsToNextPrize(save: SaveData): number {
  return Math.max(0, nextPrizeStep(save) - freedCount(save));
}

/** The nodes to draw: a window of steps around the current one. */
export function pathNodes(save: SaveData): PathNode[] {
  const current = currentStep(save);
  const first = Math.max(1, current - PATH_STEPS_BEHIND);
  const nodes: PathNode[] = [];
  for (let step = first; step <= current + PATH_STEPS_AHEAD; step += 1) {
    nodes.push({
      step,
      kind: isPrizeStep(step) ? 'prize' : 'small',
      state: step < current ? 'done' : step === current ? 'current' : 'future',
    });
  }
  return nodes;
}

/** The save with the lowest claimable prize paid (coins banked, its blaster owned) and marked claimed; unchanged when none is waiting. */
export function claimPrize(save: SaveData): SaveData {
  const step = claimablePrizes(save)[0];
  const prize = step === undefined ? null : prizeAt(step);
  if (step === undefined || prize === null) return save;
  const owned = save.unlockedGuns;
  return {
    ...save,
    vault: save.vault + prize.coins,
    unlockedGuns:
      prize.blasterId !== null && !owned.includes(prize.blasterId)
        ? [...owned, prize.blasterId]
        : owned,
    prizesClaimed: [...(save.prizesClaimed ?? []), step],
  };
}
