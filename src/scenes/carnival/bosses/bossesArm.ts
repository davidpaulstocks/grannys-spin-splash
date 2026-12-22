/** The place-bosses switch: on in the carnival link, `?arm=bosses:off` goes back to the three bosses taking turns (test-link builds only). */

import type { ExperimentDef } from '../../../systems/experiments.data';
import { laneOn } from '../idle/lane4Arms';

export const BOSSES_ARM: ExperimentDef = { name: 'bosses', arms: ['off', 'on'] };

/** True unless the address forces the arm off. */
export function bossesOnFor(search: string): boolean {
  return laneOn(BOSSES_ARM, search);
}

export function bossesOn(): boolean {
  return laneOn(BOSSES_ARM);
}
