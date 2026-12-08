/**
 * What a spinner is made of, as water would hear it: the material an
 * instrument's family (or the instrument itself, where it is plainly
 * something else) gives to the sound of a splash landing on it.
 */

import { familyOf, type InstrumentFamily } from '../orchestra/families';
import type { InstrumentId } from '../orchestra/score.types';

export type Material = 'brass' | 'skin' | 'wood' | 'string' | 'metal' | 'glass' | 'key';

export const MATERIALS: readonly Material[] = [
  'brass',
  'skin',
  'wood',
  'string',
  'metal',
  'glass',
  'key',
];

/** The material of each section of the band. */
const MATERIAL_BY_FAMILY: Readonly<Record<InstrumentFamily, Material>> = {
  strings: 'string',
  bass: 'wood',
  woodwind: 'wood',
  brass: 'brass',
  plucked: 'string',
  keys: 'key',
  percussion: 'skin',
};

/** Instruments whose material is not their section's: bells, cymbals, blocks. */
const MATERIAL_BY_INSTRUMENT: Readonly<Partial<Record<InstrumentId, Material>>> = {
  glock: 'glass',
  vibes: 'glass',
  bell_tree: 'glass',
  syn_bell_fm: 'glass',
  syn_musicbox: 'glass',
  triangle: 'metal',
  tambourine: 'metal',
  sleighbells: 'metal',
  cowbell: 'metal',
  anvil: 'metal',
  cymbal_crash: 'metal',
  cymbal_swell: 'metal',
  crash: 'metal',
  ride: 'metal',
  ride_bell: 'metal',
  hat_closed: 'metal',
  hat_open: 'metal',
  hat_chick: 'metal',
  syn_hat: 'metal',
  syn_hat_open: 'metal',
  syn_cowbell: 'metal',
  syn_zap: 'metal',
  claves: 'wood',
  sidestick: 'wood',
  rimshot: 'wood',
  shaker: 'wood',
  marimba: 'wood',
  xylo: 'wood',
  syn_clap: 'wood',
  clap: 'wood',
  syn_chip_noise: 'wood',
  syn_pad: 'string',
  syn_steelpan: 'metal',
  syn_kalimba: 'wood',
  syn_glass: 'glass',
  syn_whip: 'wood',
  syn_tick: 'wood',
  syn_rattle: 'wood',
};

function isFamily(subject: string): subject is InstrumentFamily {
  return subject in MATERIAL_BY_FAMILY;
}

/** The material of an instrument section ("brass") or of one instrument ("glock"). */
export function materialOf(subject: InstrumentFamily | InstrumentId): Material {
  if (isFamily(subject)) return MATERIAL_BY_FAMILY[subject];
  return MATERIAL_BY_INSTRUMENT[subject] ?? MATERIAL_BY_FAMILY[familyOf(subject)];
}
