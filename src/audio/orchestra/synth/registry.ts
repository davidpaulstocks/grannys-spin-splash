/** Every synthesised instrument id and the voice that plays it. */

import type { InstrumentId, SynthInstrumentId } from '../score.types';
import { accordion, calliope, theremin, whistle } from './blownVoices';
import { chipNoise, chipSquare, chipTri, riser, zap } from './chipFxVoices';
import { clap, cowbell, hatClosed, hatOpen, kick808, kick909, snare, tom } from './drumVoices';
import {
  bassSaw,
  bassSub,
  bellFm,
  keysFm,
  leadSaw,
  leadSquare,
  musicbox,
  pad,
  pluck,
} from './pitchedVoices';
import { banjo, bassFm, kalimba, steelpan } from './pluckedTwoVoices';
import { brass, glass, harmonica, organ, strings } from './sustainedVoices';
import { crowd, rattle, tick, whip, wind } from './textureVoices';
import type { VoiceDef } from './VoiceDef';
import { robot, shoutHey, shoutHo, voxAah, voxOoh } from './voxVoices';

/** The prefix that marks an instrument id as synthesised. */
export const SYNTH_PREFIX = 'syn_';

export const SYNTH_VOICES: Readonly<Record<SynthInstrumentId, VoiceDef>> = {
  syn_bass_saw: bassSaw,
  syn_bass_sub: bassSub,
  syn_lead_square: leadSquare,
  syn_lead_saw: leadSaw,
  syn_pluck: pluck,
  syn_pad: pad,
  syn_keys_fm: keysFm,
  syn_bell_fm: bellFm,
  syn_musicbox: musicbox,
  syn_calliope: calliope,
  syn_accordion: accordion,
  syn_theremin: theremin,
  syn_whistle: whistle,
  syn_vox_ooh: voxOoh,
  syn_vox_aah: voxAah,
  syn_robot: robot,
  syn_shout_hey: shoutHey,
  syn_shout_ho: shoutHo,
  syn_chip_square: chipSquare,
  syn_chip_tri: chipTri,
  syn_chip_noise: chipNoise,
  syn_kick_808: kick808,
  syn_kick_909: kick909,
  syn_snare: snare,
  syn_clap: clap,
  syn_hat: hatClosed,
  syn_hat_open: hatOpen,
  syn_tom: tom,
  syn_cowbell: cowbell,
  syn_zap: zap,
  syn_riser: riser,
  syn_steelpan: steelpan,
  syn_kalimba: kalimba,
  syn_banjo: banjo,
  syn_harmonica: harmonica,
  syn_strings: strings,
  syn_brass: brass,
  syn_organ: organ,
  syn_glass: glass,
  syn_bass_fm: bassFm,
  syn_wind: wind,
  syn_whip: whip,
  syn_tick: tick,
  syn_rattle: rattle,
  syn_crowd: crowd,
};

/** Every synthesised instrument id, in the order above. */
export const SYNTH_INSTRUMENT_IDS = Object.keys(SYNTH_VOICES) as SynthInstrumentId[];

/** True for an id the synth plays. */
export function isSynthInstrument(id: InstrumentId): id is SynthInstrumentId {
  return id.startsWith(SYNTH_PREFIX);
}

/** Synthesised voices played at midi 0: drums, noise, shouts and effects have no pitch of their own (the tom is struck at a fallback pitch). */
const UNPITCHED_SYNTHS: ReadonlySet<SynthInstrumentId> = new Set<SynthInstrumentId>([
  'syn_shout_hey',
  'syn_shout_ho',
  'syn_chip_noise',
  'syn_kick_808',
  'syn_kick_909',
  'syn_snare',
  'syn_clap',
  'syn_hat',
  'syn_hat_open',
  'syn_tom',
  'syn_cowbell',
  'syn_zap',
  'syn_riser',
  'syn_wind',
  'syn_whip',
  'syn_tick',
  'syn_rattle',
  'syn_crowd',
]);

/** True for a synthesised instrument that takes midi 0 because it has no pitch. */
export function isUnpitchedSynth(id: InstrumentId): boolean {
  return isSynthInstrument(id) && UNPITCHED_SYNTHS.has(id);
}
