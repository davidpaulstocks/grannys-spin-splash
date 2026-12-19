/**
 * The tour bus's rules (pure, unit-tested): which ride asks for a commercial break and whether the
 * place's treasure chest stands on the road. (The road itself is `bus/busMapRoute.ts`; what the
 * chest holds is `chest/placeChest.ts`.)
 */

import type { SaveData } from '../../types/save';
import { BUS_BREAK_FROM_RIDE } from './bus.data';
import { chestDue } from './chest/placeChest';

/** True when ride number `ride` of a session (1 is the first) asks for a commercial break first. */
export function busBreakDue(ride: number): boolean {
  return ride >= BUS_BREAK_FROM_RIDE;
}

/** What a ride shows apart from the road. */
export interface BusPlan {
  /** The place's treasure chest is waiting: the bus stops at it on the road. */
  readonly chest: boolean;
}

/** The plan for the ride after `save` (the place `fromId` just left, already complete). */
export function busPlan(save: SaveData, fromId: string): BusPlan {
  return { chest: chestDue(save, fromId) };
}
