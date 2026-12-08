/**
 * What the listening page plays for a synthesised voice and for the water:
 * a short phrase per voice (pure data, unit-tested) so each can be judged by
 * ear in a few seconds.
 */

import type { SynthInstrumentId } from '../../audio/orchestra/score.types';

/** One note of an audition phrase. */
export interface PhraseNote {
  readonly instrument: SynthInstrumentId;
  /** MIDI pitch; 0 for an unpitched voice. */
  readonly midi: number;
  /** Seconds after the phrase starts. */
  readonly at: number;
  /** Seconds until release for a held note. */
  readonly hold?: number;
}

export interface Phrase {
  readonly notes: readonly PhraseNote[];
  /** Seconds until the next audition may begin. */
  readonly seconds: number;
}

const C_MAJOR_ARPEGGIO = [60, 64, 67, 72, 67, 64] as const;
const ARPEGGIO_STEP = 0.22;
const ARPEGGIO_HOLD = 0.2;
const HELD_NOTE_MIDI = 64;
const HELD_NOTE_AT = 1.6;
const HELD_NOTE_SECONDS = 1.2;
const BASS_DROP = 24;
const PATTERN_STEP = 0.25;
const HAT_STEP = 0.125;
const HAT_HITS = 8;
const TOM_PITCHES = [55, 50, 45] as const;
const SHOUT_STEP = 0.5;
const SHOUT_COUNT = 4;
const RISER_SECONDS = 1.5;
const TEXTURE_SECONDS = 2.2;
const ZAP_COUNT = 3;
const ZAP_STEP = 0.4;
const NOISE_HITS = 6;
const PHRASE_TAIL = 0.8;

/** A pattern of `count` unpitched hits `step` seconds apart. */
function hits(instrument: SynthInstrumentId, count: number, step: number): PhraseNote[] {
  return Array.from({ length: count }, (_, i) => ({ instrument, midi: 0, at: i * step }));
}

/** An arpeggio then a held note, for a pitched voice (an octave or two lower for a bass). */
function arpeggio(instrument: SynthInstrumentId, drop: number): Phrase {
  const notes: PhraseNote[] = C_MAJOR_ARPEGGIO.map((midi, i) => ({
    instrument,
    midi: midi - drop,
    at: i * ARPEGGIO_STEP,
    hold: ARPEGGIO_HOLD,
  }));
  notes.push({
    instrument,
    midi: HELD_NOTE_MIDI - drop,
    at: HELD_NOTE_AT,
    hold: HELD_NOTE_SECONDS,
  });
  return { notes, seconds: HELD_NOTE_AT + HELD_NOTE_SECONDS + PHRASE_TAIL };
}

/** A phrase made of unpitched or pitched `notes`. */
function pattern(notes: readonly PhraseNote[]): Phrase {
  const last = notes.reduce((max, n) => Math.max(max, n.at + (n.hold ?? 0)), 0);
  return { notes, seconds: last + PHRASE_TAIL };
}

/** The phrase that shows off one synthesised voice. */
export function synthPhrase(id: SynthInstrumentId): Phrase {
  switch (id) {
    case 'syn_bass_saw':
    case 'syn_bass_sub':
      return arpeggio(id, BASS_DROP);
    case 'syn_shout_hey':
    case 'syn_shout_ho':
      // The two crew shouts answer each other.
      return pattern(
        Array.from({ length: SHOUT_COUNT }, (_, i) => ({
          instrument: i % 2 === 0 ? 'syn_shout_hey' : 'syn_shout_ho',
          midi: 0,
          at: i * SHOUT_STEP,
        })),
      );
    case 'syn_hat':
    case 'syn_hat_open':
      return pattern(hits(id, HAT_HITS, HAT_STEP));
    case 'syn_tom':
      return pattern(
        TOM_PITCHES.map((midi, i) => ({ instrument: id, midi, at: i * PATTERN_STEP })),
      );
    case 'syn_kick_808':
    case 'syn_kick_909':
    case 'syn_snare':
    case 'syn_clap':
    case 'syn_cowbell':
      return pattern(hits(id, SHOUT_COUNT, PATTERN_STEP * 2));
    case 'syn_chip_noise':
      return pattern(hits(id, NOISE_HITS, PATTERN_STEP));
    case 'syn_zap':
      return pattern(hits(id, ZAP_COUNT, ZAP_STEP));
    case 'syn_riser':
      return pattern([{ instrument: id, midi: 0, at: 0, hold: RISER_SECONDS }]);
    case 'syn_wind':
    case 'syn_crowd':
      return pattern([{ instrument: id, midi: 0, at: 0, hold: TEXTURE_SECONDS }]);
    case 'syn_whip':
    case 'syn_tick':
    case 'syn_rattle':
      return pattern(hits(id, SHOUT_COUNT, PATTERN_STEP * 2));
    default:
      return arpeggio(id, 0);
  }
}

/** The strengths a material is struck at, rising. */
export const WATER_STRENGTHS = [0.25, 0.6, 1] as const;
/** Seconds between the strikes of one material, and after its last. */
export const WATER_STEP = 0.45;
export const WATER_GAP = 0.5;

/** A blaster voice's audition: two seconds of spray, then this many blasts, the first this long in and each this far apart, then a tail (all seconds). */
export const BLASTER_SPRAY_SECONDS = 2;
export const BLASTER_BLAST_COUNT = 3;
export const BLASTER_BLAST_AT = 2.4;
export const BLASTER_BLAST_STEP = 0.6;
export const BLASTER_TAIL = 0.6;
