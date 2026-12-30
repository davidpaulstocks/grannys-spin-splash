/** Whether phone1 is on: its data flag, and `?phone1=0` where test links work. */

import { featureOn } from '../systems/featureSwitch';
import { PHONE1_ON } from './phone1.data';

let on: boolean | null = null;

export const phone1On = (): boolean => (on ??= featureOn('phone1', PHONE1_ON));
