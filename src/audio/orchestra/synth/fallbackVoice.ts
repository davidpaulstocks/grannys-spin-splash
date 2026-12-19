/**
 * The synthesised voice that stands in for a recorded instrument whose recordings are not decoded yet
 * (a phone in its first minute, a band's sprite still arriving). Without it every such note was the
 * same soft triangle pluck, so every musician sounded alike until the sprite landed (2026-12-19, the
 * owner: "as you hit them you hear the unique sound of each instrument"). Unpitched recordings map to
 * unpitched synths and pitched ones to pitched synths, so a note's `midi` is never wasted or lost.
 */

import type { InstrumentId, SynthInstrumentId } from '../score.types';
import { isSynthInstrument } from './registry';

/** Recorded ids that are named for the sound itself, with the synth that sounds closest. */
const EXACT: Readonly<Partial<Record<InstrumentId, SynthInstrumentId>>> = {
  bass_drum: 'syn_kick_808',
  kick: 'syn_kick_909',
  kick_soft: 'syn_kick_808',
  snare: 'syn_snare',
  snare_kit: 'syn_snare',
  snare_roll: 'syn_snare',
  brush_snare: 'syn_snare',
  rimshot: 'syn_cowbell',
  sidestick: 'syn_tick',
  clap: 'syn_clap',
  hat_closed: 'syn_hat',
  hat_chick: 'syn_hat',
  hat_open: 'syn_hat_open',
  ride: 'syn_hat_open',
  ride_bell: 'syn_cowbell',
  crash: 'syn_hat_open',
  cymbal_crash: 'syn_hat_open',
  cymbal_swell: 'syn_wind',
  timpani: 'syn_tom',
  timpani_roll: 'syn_tom',
  tom_hi: 'syn_tom',
  tom_lo: 'syn_tom',
  conga: 'syn_tom',
  cowbell: 'syn_cowbell',
  anvil: 'syn_cowbell',
  triangle: 'syn_tick',
  claves: 'syn_tick',
  tambourine: 'syn_rattle',
  shaker: 'syn_rattle',
  sleighbells: 'syn_rattle',
  brush_swirl: 'syn_wind',
  bell_tree: 'syn_rattle',
  glock: 'syn_bell_fm',
  vibes: 'syn_glass',
  marimba: 'syn_kalimba',
  xylo: 'syn_kalimba',
  harp: 'syn_pluck',
  jazz_guitar: 'syn_banjo',
  piano: 'syn_keys_fm',
  epiano: 'syn_keys_fm',
  clav: 'syn_keys_fm',
  organ: 'syn_organ',
  jazz_bass: 'syn_bass_sub',
  bass_pizz: 'syn_bass_sub',
  ebass: 'syn_bass_saw',
  ebass_stac: 'syn_bass_saw',
  cello_pizz: 'syn_pluck',
  violin_pizz: 'syn_pluck',
  violin_spic: 'syn_lead_saw',
  flute_stac: 'syn_whistle',
  flute_sus: 'syn_whistle',
  clarinet_stac: 'syn_lead_square',
  clarinet_sus: 'syn_lead_square',
  oboe_sus: 'syn_harmonica',
  bassoon_stac: 'syn_bass_fm',
  tenor_sus: 'syn_harmonica',
  tenor_stac: 'syn_harmonica',
  cello_sus: 'syn_strings',
  viola_sus: 'syn_strings',
  violin_sus: 'syn_strings',
  horn_sus: 'syn_brass',
  trumpet_stac: 'syn_brass',
  trumpet_mute: 'syn_brass',
  trombone_stac: 'syn_brass',
  trombone_sus: 'syn_brass',
  tuba_stac: 'syn_brass',
};

/** The synth that stands in for `instrument` until its recordings are ready, or null for an id with no stand-in. */
export function fallbackVoice(instrument: InstrumentId): SynthInstrumentId | null {
  if (isSynthInstrument(instrument)) return instrument;
  return EXACT[instrument] ?? null;
}
