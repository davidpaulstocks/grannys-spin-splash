/** This session's `tapfirst` arm (dealt once, saved, finger players only) and what the touch fix asks of it. */

import { armOf, forcedArms } from '../../../systems/experiments';
import { TAPFIRST_EXPERIMENT } from '../../../systems/experiments.data';
import { featureOn } from '../../../systems/featureSwitch';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { fingerNow } from '../touchfix/touchState';
import { TAPFIRST, TAPFIRST_DEALT, TAPFIRST_ON, TAPFIRST_PARAM } from './tapfirst.data';
import { resolveArm, type ArmResult, type TapfirstArm } from './tapfirstRules';

let settled: ArmResult | null = null;

/** The arm, settled on first ask; a mouse is `off` and is never dealt or saved. */
export function tapfirstResult(): ArmResult {
  settled ??= resolveArm({
    killSwitch: featureOn(TAPFIRST_PARAM, TAPFIRST_ON),
    finger: fingerNow(),
    dealt: TAPFIRST_DEALT,
    forced: TEST_LINKS_ENABLED ? forcedArms(pageSearch(), [TAPFIRST_EXPERIMENT])[TAPFIRST_EXPERIMENT.name] : undefined,
    deal: () => armOf(TAPFIRST_EXPERIMENT),
  });
  return settled;
}

/** Just the arm. */
export const tapfirstArm = (): TapfirstArm => tapfirstResult().arm;

/** The deepest share of the lawn a finger's tap is thrown exactly to (the touch fix's own limit where the arm is off). */
export function tapDepthLimit(was: number): number {
  return tapfirstArm() === 'on' ? TAPFIRST.tapExactMaxDepth : was;
}

/** Forgets the session (tests); `arm` settles it. */
export function resetTapfirst(arm: TapfirstArm | null = null): void {
  settled = arm ? { arm, marked: true } : null;
}
