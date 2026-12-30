/** Whether a creature's flat pictures are taken from its 3D model. */

import { featureOn } from '../../../systems/featureSwitch';
import { PORTRAITS_ON, PORTRAITS_PARAM } from './portraits.data';

export const portraitsOn = (): boolean => featureOn(PORTRAITS_PARAM, PORTRAITS_ON);
