/** The seam thief's switch: on in the carnival link, `?arm=seam:off` turns him off (test-link builds only). */

import type { ExperimentDef } from '../../../systems/experiments.data';
import { laneOn } from '../idle/lane4Arms';

export const SEAM_ARM: ExperimentDef = { name: 'seam', arms: ['off', 'on'] };

export function seamOn(): boolean {
  return laneOn(SEAM_ARM);
}
