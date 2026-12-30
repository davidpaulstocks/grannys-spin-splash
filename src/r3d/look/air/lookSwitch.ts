/** The kill switch of the per-place grade, light and glow (docs/V1_LOOK_2026-12-30.md): false, or `?v1look=0` in a test-link build, and every place looks as it did. */

import { featureOn } from '../../../systems/featureSwitch';

export const V1_LOOK_ON = true;
export const V1_LOOK_PARAM = 'v1look';

export const v1LookOn = (): boolean => featureOn(V1_LOOK_PARAM, V1_LOOK_ON);
