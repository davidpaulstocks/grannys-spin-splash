/** Which covers have somebody behind them, and whether a spot on the lawn is under such leaves (pure over what is told it; the cue and the shake read it). */

import { MID } from '../../../r3d/project';
import { coverBoard } from '../../../r3d/diorama/cover/CoverState';
import { stoodBefore } from '../onebomb/veil';
import { featureOn } from '../../../systems/featureSwitch';
import { COVER_FEEDBACK_ON, COVER_PARAM } from './peek.data';

export const coverFeedbackOn = (): boolean => featureOn(COVER_PARAM, COVER_FEEDBACK_ON);

/** The ids of the covers with a creature behind them now (told each frame by the peek director). */
const hiding = new Set<string>();

export function setHiding(ids: Iterable<string>): void {
  hiding.clear();
  for (const id of ids) hiding.add(id);
}
export const isHiding = (id: string): boolean => hiding.has(id);

/** Whether a landing at (x, y) is on leaves with a creature behind them: its bomb would be blocked. */
export function blockedAt(x: number, y: number): boolean {
  if (hiding.size === 0 || !coverFeedbackOn()) return false;
  return coverBoard.covers.some((c) => hiding.has(c.id) && stoodBefore(c, x, y, MID));
}
