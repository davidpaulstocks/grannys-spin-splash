/** How far a mouse's launcher is lifted so it stands whole in a wide view (read by `rig/rigSpec.ts`). */

import { view } from '../../../utils/view';
import { frameLift, mouseFixing } from './mousefixRules';

/** Set when the Garden's mouse fix is wired in (so a launcher outside that scene, and the rig's own unit tests, stand as they always did). */
export const rigFrame = { armed: false };

/** The lift (px) for a mouse in a view `viewHeight` tall, 0 for a finger, the switch off, an upright view or a scene without the fix. */
export function mouseRigLift(portrait: boolean, viewHeight: number): number {
  return rigFrame.armed && mouseFixing() ? frameLift(view.width, viewHeight, portrait) : 0;
}
