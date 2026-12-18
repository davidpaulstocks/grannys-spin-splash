/**
 * The tour bus's rules (pure, unit-tested): which ride asks for a commercial break, the strip of
 * place nodes the bus drives along (one node a place, a chest where a prize step falls), where the bus
 * starts and stops, and the prizes a ride collects.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import type { SaveData } from '../../types/save';
import { BUS_BREAK_FROM_RIDE, BUS_EXIT_PX, STRIP } from './bus.data';
import { freedCount } from './concertState';
import {
  claimablePrizes,
  claimPrize,
  isClaimed,
  prizeStepsOfPlace,
  stepsToNextPrize,
  type PathNodeState,
} from './prizePath';

/** True when ride number `ride` of a session (1 is the first) asks for a commercial break first. */
export function busBreakDue(ride: number): boolean {
  return ride >= BUS_BREAK_FROM_RIDE;
}

/** One node of the strip: a place, where it stands, and the chest that follows it (if its step is a big prize). */
export interface StripNode {
  readonly step: number;
  readonly placeId: string;
  readonly state: PathNodeState;
  readonly x: number;
  /** Where the chest after this place stands, or null when its step is no prize. */
  readonly chestX: number | null;
  /** The chest has been opened. */
  readonly chestOpen: boolean;
}

/** The strip and the bus's ride along it. */
export interface BusStrip {
  readonly nodes: readonly StripNode[];
  readonly radius: number;
  /** Where the bus starts (the place just left) and ends (the next place, or off the edge after the last). */
  readonly fromX: number;
  readonly toX: number;
  /** Where the bus stops for a prize on the way, or null. */
  readonly prizeX: number | null;
  /** Places still to free before the next big prize, once this ride's prize (if any) is taken. */
  readonly toGo: number;
}

/** How many nodes fit a screen `viewWidth` wide. */
export function stripCount(viewWidth: number, spacing: number): number {
  const fit = Math.floor((viewWidth - STRIP.margin * 2) / spacing) + 1;
  return Math.min(STRIP.maxNodes, Math.max(STRIP.minNodes, fit));
}

/** The strip for `save` (the place just left already complete) on a screen from `viewLeft`, `viewWidth` wide. */
export function busStrip(
  save: SaveData,
  viewLeft: number,
  viewWidth: number,
  portrait: boolean,
): BusStrip {
  const spacing = portrait ? STRIP.spacingUpright : STRIP.spacing;
  const radius = portrait ? STRIP.radiusUpright : STRIP.radius;
  const freedPlaces = freedCount(save);
  const freed = Math.max(1, freedPlaces);
  const steps = Array.from({ length: MAP_PLACES.length - freed + 1 }, (_, i) => freed + i).slice(
    0,
    stripCount(viewWidth, spacing),
  );
  const span = (Math.max(steps.length, STRIP.minNodes) - 1) * spacing;
  const x0 = viewLeft + (viewWidth - span) / 2;
  const nodes = steps.map((place, i): StripNode => {
    const x = x0 + i * spacing;
    const prizeSteps = prizeStepsOfPlace(place);
    return {
      step: place,
      placeId: MAP_PLACES[place - 1]?.id ?? '',
      state: place <= freedPlaces ? 'done' : place === freedPlaces + 1 ? 'current' : 'future',
      x,
      chestX: prizeSteps.length > 0 ? x + spacing / 2 : null,
      chestOpen: prizeSteps.length > 0 && prizeSteps.every((st) => isClaimed(save, st)),
    };
  });
  const first = nodes[0];
  const fromX = first?.x ?? x0;
  const waiting = claimablePrizes(save).length > 0;
  return {
    nodes,
    radius,
    fromX,
    toX: nodes[1]?.x ?? viewLeft + viewWidth + BUS_EXIT_PX,
    prizeX: waiting ? (first?.chestX ?? fromX + spacing / 2) : null,
    toGo: stepsToNextPrize(collectPrizes(save).save),
  };
}

/** What a ride's chest holds: every prize waiting, paid together. */
export interface PrizeHaul {
  /** The save with every waiting prize claimed. */
  readonly save: SaveData;
  readonly coins: number;
  /** Blasters the prizes gave that were not owned before, in order. */
  readonly blasterIds: readonly string[];
  /** The steps claimed. */
  readonly steps: readonly number[];
}

/** Claims every prize waiting in `save` (normally one; an older save may have several). */
export function collectPrizes(save: SaveData): PrizeHaul {
  let next = save;
  let coins = 0;
  const blasterIds: string[] = [];
  const steps = claimablePrizes(save);
  for (const _step of steps) {
    const claimed = claimPrize(next);
    coins += claimed.vault - next.vault;
    for (const id of claimed.unlockedGuns) {
      if (!next.unlockedGuns.includes(id)) blasterIds.push(id);
    }
    next = claimed;
  }
  return { save: next, coins, blasterIds, steps };
}
