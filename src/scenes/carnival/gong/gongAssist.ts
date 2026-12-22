/** Lets the Gong be pulled onto by the blaster's aim assist, so a shot at it is not stolen by a target nearby. */

import type { AssistTarget } from '../powerRules';
import { GONG_HIT_ID } from './Gong';

let _spot: AssistTarget | null = null;

/** The Gong's place for the assist, or null when there is no Gong. */
export function setGongAssist(t: AssistTarget | null): void {
  _spot = t;
}

/** The assist entries the Gong adds (none or one). */
export function gongAssistTargets(): { t: AssistTarget; id: number }[] {
  return _spot ? [{ t: _spot, id: GONG_HIT_ID }] : [];
}
