/**
 * Where the ghost seat stands as the band grows. It used to sit in the layout's last place, which
 * is right beside the musician who has just taken the last-but-one, so a purchase seemed to leave
 * the same chair behind. Now each purchase picks the free place farthest from the newcomer and
 * away from where the last ghost stood (`pickGhostSlot`); this keeps that choice for the scene.
 */

import type { WallArea } from '../../entities/world/wallBuilder';
import { GHOST_MIN_MOVE_SHARE } from './buyBar.data';
import { view } from '../../utils/view';
import { ghostSpot, pickGhostSlot, slotsOf } from './ghostSeatRules';
import { clearanceOf, keepOutBoxes, KEEP_OUT_PX } from './keepOut';

interface Plan {
  readonly key: string;
  /** Musicians on stage when the ghost stands in this place. */
  readonly seated: number;
  readonly slot: number;
}

let plan: Plan | null = null;

/** The place (of `seated + 1`) the ghost stands in: the planned one, else the last. */
export function ghostSlotFor(key: string, seated: number): number {
  return plan && plan.key === key && plan.seated === seated ? plan.slot : seated;
}

/** A musician has just sat down (`seated` now on stage): chooses where the next ghost stands. */
export function planNextGhost(key: string, area: WallArea, seated: number): number {
  const slots = slotsOf(area, seated + 1);
  const before = plan && plan.key === key ? ghostSpot(area, plan.seated, plan.slot) : null;
  const cell = Math.min(area.width, area.height) / Math.max(1, Math.ceil(Math.sqrt(slots.length)));
  const boxes = keepOutBoxes(view);
  // The ring in place `g` (its real radius and in-view clamp) keeps 90 px from the pause button and the pill.
  const clearance = (g: number): number => {
    const spot = ghostSpot(area, seated, g);
    return clearanceOf(spot, spot.radius, boxes);
  };
  const slot = pickGhostSlot(slots, before, cell * GHOST_MIN_MOVE_SHARE, clearance, KEEP_OUT_PX);
  plan = { key, seated, slot };
  return slot;
}

/** Forgets the plan (tests, a new place). */
export function resetGhostPlan(): void {
  plan = null;
}
