/** Whether bosses read the clear way (the kill switch, read once). */

import { featureOn } from '../../../systems/featureSwitch';
import { BOSSCLEAR_ON, BOSSCLEAR_PARAM } from './bossClear.data';

let on: boolean | null = null;

/** Set by tests (null: the link decides again). */
export function forceBossClear(v: boolean | null): void {
  on = v;
}
export const bossClearOn = (): boolean => (on ??= featureOn(BOSSCLEAR_PARAM, BOSSCLEAR_ON));
