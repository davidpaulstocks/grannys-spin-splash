/** The layer's kill switch. */

import { featureOn } from '../../../systems/featureSwitch';
import { HEARTLOSS_ON, HEARTLOSS_PARAM } from './hitLayer.data';

export const heartLossOn = (): boolean => featureOn(HEARTLOSS_PARAM, HEARTLOSS_ON);
