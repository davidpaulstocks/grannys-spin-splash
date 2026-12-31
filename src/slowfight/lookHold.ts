/** Once a world is decided for the 3D it is shown so without a break, and a device whose worlds are painted keeps the painted launcher too. */

import { lookLockOn, lookPhase } from '../looklock/lookLock';
import { tierNow } from '../r3d/quality/tierNow';
import { featureOn } from '../systems/featureSwitch';
import { lookFallen } from './fallen';
import { LOOKHOLD_ON, MODEL_WAIT_MS } from './slowfight.data';

let on: boolean | null = null;
/** Asked in every frame, so the link's words are read once. */
export const lookHoldOn = (): boolean =>
  (on ??= featureOn('lookhold', LOOKHOLD_ON) && lookLockOn());

/** The world is locked to the stage: the phone gate must not shut it again as the loading screen fades (the 3D, the painting, the 3D). */
export const holdsLook = (): boolean => lookHoldOn() && lookPhase() === 'stage';

/** This world is the painted one throughout: no 3D launcher comes over a painted world a second in. `stage`: it was to have a stage. */
export const allPainted = (stage: boolean): boolean =>
  lookFallen() || (lookHoldOn() && !stage && tierNow() === 'flat');

/** The blaster's model, or the time it is given. */
export const modelOrWait = (worn: Promise<unknown>): Promise<unknown> =>
  lookHoldOn()
    ? Promise.race([worn, new Promise((r) => window.setTimeout(r, MODEL_WAIT_MS))])
    : Promise.resolve();
