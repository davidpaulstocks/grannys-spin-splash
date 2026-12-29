/** Whether the Toy Shop's own stage plays (kept apart from the drawing code, so asking costs nothing). */

import { featureOn } from '../../../systems/featureSwitch';
import { TOYSTAGE_ON, TOYSTAGE_PARAM } from './toyshop.data';

export const toyStageOn = (): boolean => featureOn(TOYSTAGE_PARAM, TOYSTAGE_ON);
