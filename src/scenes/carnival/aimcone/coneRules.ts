/** The aim cone as pure rules (no Phaser, unit-tested): the switch, and the widest turn and curve for a view. */

import { featureOn } from '../../../systems/featureSwitch';
import { AIMCONE, AIMCONE_ON, AIMCONE_PARAM } from './aimcone.data';

export const aimConeOn = (): boolean => featureOn(AIMCONE_PARAM, AIMCONE_ON);

/** The cone for an upright or a sideways view, or null with the switch off (the old turn then applies). */
export function coneFor(portrait: boolean): { max: number; curve: number } | null {
  if (!aimConeOn()) return null;
  return { max: AIMCONE.maxRad[portrait ? 'upright' : 'sideways'], curve: AIMCONE.curve };
}
