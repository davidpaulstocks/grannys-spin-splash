/** The new props' switch: on in the carnival link, `?arm=props:off` turns hoop, duck and see-saw off (test-link builds only). */

import type { ExperimentDef } from '../../../systems/experiments.data';
import { laneOn } from '../idle/lane4Arms';

export const PROPS_ARM: ExperimentDef = { name: 'props', arms: ['off', 'on'] };

export function propsOn(): boolean {
  return laneOn(PROPS_ARM);
}
