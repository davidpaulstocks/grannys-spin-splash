/** Lets the blaster's aim assist pull onto the rail spinners (they are solid fixtures), as it does the Gong. */

import type { AssistTarget } from '../powerRules';

let _spots: { t: AssistTarget; id: number }[] = [];

/** Sets the spinners the assist may pull onto (empty for none). */
export function setRailAssist(spots: { t: AssistTarget; id: number }[]): void {
  _spots = spots;
}

/** The assist entries the rails add. */
export function railAssistTargets(): { t: AssistTarget; id: number }[] {
  return _spots;
}
