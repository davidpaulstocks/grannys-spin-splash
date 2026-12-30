/** When a picture is held back for its model (pure, unit-tested; docs/GARDEN_SCARECROW_2026-12-30.md). */

import { featureOn } from '../../systems/featureSwitch';
import { PENDING_GIVE_UP_MS } from './creatures.data';

export const bodyHoldOn = (): boolean => featureOn('bodyhold', true);

/** True while a picture whose model has not stood up yet should be held back (pure over its inputs, unit-tested). */
export function holdsBack(
  bodyKnown: boolean,
  waiting: boolean,
  sinceMs: number,
  on: boolean = bodyHoldOn(),
): boolean {
  return on && bodyKnown && waiting && sinceMs < PENDING_GIVE_UP_MS;
}
