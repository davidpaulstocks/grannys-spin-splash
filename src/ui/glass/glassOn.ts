/** Is the glass look on this session? Read once: it is asked for by every button and plate. */

import { featureOn } from '../../systems/featureSwitch';
import { GLASS_UI_ON, GLASS_UI_PARAM } from './glass.data';

let on: boolean | null = null;

export const glassOn = (): boolean => (on ??= featureOn(GLASS_UI_PARAM, GLASS_UI_ON));
