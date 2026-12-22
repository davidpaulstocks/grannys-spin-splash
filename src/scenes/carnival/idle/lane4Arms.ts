/**
 * The three Lane 4 switches, read from the page: `?arm=idle:off`, `?arm=tempo:off`, `?arm=exit:off`
 * (test links). With no link they are on, because the carnival prototype is a test-link build; with
 * `off` the scene runs exactly as before. Lane M's experiment list can take these names over.
 */

import { forcedArms } from '../../../systems/experiments';
import type { ExperimentDef } from '../../../systems/experiments.data';
import { pageSearch } from '../../../systems/testSave';

export const IDLE_ARM: ExperimentDef = { name: 'idle', arms: ['off', 'on'] };
export const TEMPO_ARM: ExperimentDef = { name: 'tempo', arms: ['off', 'on'] };
export const EXIT_ARM: ExperimentDef = { name: 'exit', arms: ['off', 'on'] };

/** True unless the link forces `def` off. */
export function laneOn(def: ExperimentDef, search: string = pageSearch()): boolean {
  return forcedArms(search, [def])[def.name] !== 'off';
}
