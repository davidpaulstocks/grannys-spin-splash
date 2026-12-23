/** The seam thief's switch: on in the carnival link, `?arm=seam:off` turns him off (test-link builds only). */

import { winOn } from '../../../systems/btFactors';
import { forcedArms } from '../../../systems/experiments';
import type { ExperimentDef } from '../../../systems/experiments.data';
import { pageSearch } from '../../../systems/testSave';
import { laneOn } from '../idle/lane4Arms';

export const SEAM_ARM: ExperimentDef = { name: 'seam', arms: ['off', 'on'] };

/** With the end-of-place moment on, the next villain is the open question at the seam and the thief sits out, unless he is asked for by name. */
export function seamOn(): boolean {
  if (winOn()) return forcedArms(pageSearch(), [SEAM_ARM])[SEAM_ARM.name] === 'on';
  return laneOn(SEAM_ARM);
}
