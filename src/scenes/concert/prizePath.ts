/**
 * The prize path (pure, unit-tested): the tour shown as steps, one for each padlock broken (plus
 * a free first step), with a Gold Record on every fifth. No screen here; a scene reads these rules.
 */

import { GUN_LADDER } from '../../entities/gun/gun.data';
import type { SaveData } from '../../types/save';
import { PADLOCKS } from './concert.data';
import { incomePerSecond } from './concertEconomy';
import { currentPlaceId, freedCount, padlocksBroken, placeState } from './concertState';
import {
  PATH_HEAD_START,
  PATH_STEPS_AHEAD,
  PATH_STEPS_BEHIND,
  PRIZE_BLASTER_RUNGS,
  PRIZE_BONUS_S,
  PRIZE_CHEST_S,
  PRIZE_EVERY,
  PRIZE_TABLE,
  type PrizeContents,
} from './prizePath.data';

export type PathNodeKind = 'small' | 'prize';
export type PathNodeState = 'done' | 'current' | 'future';

export interface PathNode {
  readonly step: number;
  readonly kind: PathNodeKind;
  readonly state: PathNodeState;
}

/** True when `step` (1 is the free first step) carries a Gold Record. */
export function isPrizeStep(step: number): boolean {
  return step >= 1 && step % PRIZE_EVERY === 0;
}

/** Steps reached: padlocks broken across the tour plus the free head start. */
export function stepsReached(save: SaveData): number {
  return padlocksBroken(save) + PATH_HEAD_START;
}

/** The step being worked on: the one after those reached. */
export function currentStep(save: SaveData): number {
  return stepsReached(save) + 1;
}

/** The prize steps that fall inside town number `place` (1 is the first) as its padlocks break. */
export function prizeStepsOfPlace(place: number): number[] {
  const steps: number[] = [];
  for (
    let s = (place - 1) * PADLOCKS + PATH_HEAD_START + 1;
    s <= place * PADLOCKS + PATH_HEAD_START;
    s++
  ) {
    if (isPrizeStep(s)) steps.push(s);
  }
  return steps;
}

/** What the record at a prize step holds, or null when the step is not a prize. */
export function prizeAt(step: number): PrizeContents | null {
  if (!isPrizeStep(step)) return null;
  const nth = step / PRIZE_EVERY - 1;
  const listed = PRIZE_TABLE[nth];
  if (listed) return listed;
  return { kind: (nth - PRIZE_TABLE.length) % 2 === 0 ? 'blaster' : 'coins' };
}

/** True when the prize at `step` has been claimed. */
export function isClaimed(save: SaveData, step: number): boolean {
  return (save.prizesClaimed ?? []).includes(step);
}

/** Prize steps reached and not yet claimed, lowest first. */
export function claimablePrizes(save: SaveData): number[] {
  const reached = stepsReached(save);
  const steps: number[] = [];
  for (let s = PRIZE_EVERY; s <= reached; s += PRIZE_EVERY) {
    if (!isClaimed(save, s)) steps.push(s);
  }
  return steps;
}

/** The next prize step still to be earned or claimed (the lowest unclaimed one). */
export function nextPrizeStep(save: SaveData): number {
  const reached = stepsReached(save);
  let s = PRIZE_EVERY;
  while (s <= reached && isClaimed(save, s)) s += PRIZE_EVERY;
  return s;
}

/** Padlocks still to break before the next prize ("1 more!"); 0 when one is waiting to be claimed. */
export function stepsToNextPrize(save: SaveData): number {
  return Math.max(0, nextPrizeStep(save) - stepsReached(save));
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

/** The ladder rung of the strongest blaster owned (0 when only the starter is). */
function topRung(save: SaveData): number {
  let top = 0;
  GUN_LADDER.forEach((g, i) => {
    if (save.unlockedGuns.includes(g.id)) top = i;
  });
  return top;
}

/** Coins a second the band earns now for a middling player: the unit prize bonuses are measured in. */
export function prizeIncome(save: SaveData): number {
  const id = currentPlaceId(save);
  const seats = id === null ? 1 : placeState(save, id).seats;
  const rung = Math.max(
    0,
    GUN_LADDER.findIndex((g) => g.id === save.selectedGunId),
  );
  return incomePerSecond(seats, rung, freedCount(save), save.concertHelperLevel ?? 0, 1);
}

/** Coins prize `step` pays: the bonus seconds times `rarity`, plus a chest's seconds for the coin kinds. */
export function prizeCoins(save: SaveData, step: number, rarity = 1): number {
  const prize = prizeAt(step);
  if (!prize) return 0;
  const chest = prize.kind === 'coins' || prize.kind === 'golden' ? PRIZE_CHEST_S : 0;
  return Math.round(prizeIncome(save) * (PRIZE_BONUS_S * rarity + chest));
}

/** The save with the lowest claimable prize applied (its kind and its coins) and marked claimed; unchanged when none is waiting. */
export function claimPrize(save: SaveData, rarity = 1): SaveData {
  const step = claimablePrizes(save)[0];
  const prize = step === undefined ? null : prizeAt(step);
  if (step === undefined || prize === null) return save;
  let next: SaveData = {
    ...save,
    vault: save.vault + prizeCoins(save, step, rarity),
    prizesClaimed: [...(save.prizesClaimed ?? []), step],
  };
  if (prize.kind === 'blaster') {
    const top = topRung(save);
    const given = GUN_LADDER.slice(top + 1, top + 1 + PRIZE_BLASTER_RUNGS).map((g) => g.id);
    const last = given[given.length - 1];
    next = {
      ...next,
      unlockedGuns: [
        ...next.unlockedGuns,
        ...given.filter((id) => !next.unlockedGuns.includes(id)),
      ],
      selectedGunId: last ?? next.selectedGunId,
    };
  } else if (prize.kind === 'paint' && prize.paintId) {
    const owned = next.ownedPaints ?? [];
    next = {
      ...next,
      ownedPaints: owned.includes(prize.paintId) ? owned : [...owned, prize.paintId],
      paint: prize.paintId,
    };
  } else if (prize.kind === 'granny' && prize.grannyId) {
    const owned = next.unlockedGrannies;
    next = {
      ...next,
      unlockedGrannies: owned.includes(prize.grannyId) ? owned : [...owned, prize.grannyId],
    };
  }
  return next;
}
