/** Every instrument id the game can play, by sprite or synth (re-exported from score.types.ts). */

/**
 * Every instrument the game can play. The orchestra's live in the core
 * sprite (tools/bands/orchestra.manifest.json), which every venue may use;
 * each other band adds its own (tools/bands/<band>.manifest.json).
 */
export type InstrumentId =
  | OrchestraInstrumentId
  | KitchenInstrumentId
  | KitInstrumentId
  | SynthInstrumentId;

/**
 * The synthesised instruments (`orchestra/synth/`): built in Web Audio, so they cost no
 * download. Every id starts `syn_`, which is how the composite player sends it to the synth.
 */
export type SynthInstrumentId =
  | 'syn_bass_saw'
  | 'syn_bass_sub'
  | 'syn_lead_square'
  | 'syn_lead_saw'
  | 'syn_pluck'
  | 'syn_pad'
  | 'syn_keys_fm'
  | 'syn_bell_fm'
  | 'syn_musicbox'
  | 'syn_calliope'
  | 'syn_accordion'
  | 'syn_theremin'
  | 'syn_whistle'
  | 'syn_vox_ooh'
  | 'syn_vox_aah'
  | 'syn_robot'
  | 'syn_shout_hey'
  | 'syn_shout_ho'
  | 'syn_chip_square'
  | 'syn_chip_tri'
  | 'syn_chip_noise'
  | 'syn_kick_808'
  | 'syn_kick_909'
  | 'syn_snare'
  | 'syn_clap'
  | 'syn_hat'
  | 'syn_hat_open'
  | 'syn_tom'
  | 'syn_cowbell'
  | 'syn_zap'
  | 'syn_riser'
  | 'syn_steelpan'
  | 'syn_kalimba'
  | 'syn_banjo'
  | 'syn_harmonica'
  | 'syn_strings'
  | 'syn_brass'
  | 'syn_organ'
  | 'syn_glass'
  | 'syn_bass_fm'
  | 'syn_wind'
  | 'syn_whip'
  | 'syn_tick'
  | 'syn_rattle'
  | 'syn_crowd';

/** The rhythm section shared by the rock and disco bands — tools/bands/kit.manifest.json. */
export type KitInstrumentId =
  | 'kick'
  | 'snare_kit'
  | 'rimshot'
  | 'hat_closed'
  | 'hat_open'
  | 'crash'
  | 'tom_hi'
  | 'tom_lo'
  | 'conga'
  | 'ebass'
  | 'ebass_stac'
  | 'epiano'
  | 'clav';

/** The Kitchen's jazz combo — tools/bands/kitchen.manifest.json. */
export type KitchenInstrumentId =
  | 'jazz_bass'
  | 'piano'
  | 'vibes'
  | 'tenor_sus'
  | 'tenor_stac'
  | 'trumpet_mute'
  | 'trombone_sus'
  | 'jazz_guitar'
  | 'ride'
  | 'ride_bell'
  | 'brush_snare'
  | 'brush_swirl'
  | 'hat_chick'
  | 'kick_soft'
  | 'sidestick'
  | 'clap';

export type OrchestraInstrumentId =
  | 'bass_pizz'
  | 'cello_pizz'
  | 'violin_pizz'
  | 'violin_spic'
  | 'harp'
  | 'flute_stac'
  | 'clarinet_stac'
  | 'bassoon_stac'
  | 'trumpet_stac'
  | 'trombone_stac'
  | 'tuba_stac'
  | 'glock'
  | 'marimba'
  | 'xylo'
  | 'timpani'
  | 'cello_sus'
  | 'viola_sus'
  | 'violin_sus'
  | 'flute_sus'
  | 'clarinet_sus'
  | 'oboe_sus'
  | 'horn_sus'
  | 'organ'
  | 'bass_drum'
  | 'snare'
  | 'snare_roll'
  | 'timpani_roll'
  | 'cymbal_crash'
  | 'cymbal_swell'
  | 'triangle'
  | 'tambourine'
  | 'shaker'
  | 'claves'
  | 'cowbell'
  | 'anvil'
  | 'bell_tree'
  | 'sleighbells';
