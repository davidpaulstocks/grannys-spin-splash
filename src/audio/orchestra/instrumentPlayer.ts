/**
 * What the conductor needs from whatever makes the sound: schedule one note
 * of one instrument. `SampleBank` plays recordings; a synthesiser bank can
 * sit beside it behind the same call (a wrapper that sends `syn_` ids to the
 * synth and everything else to the samples). The conductor never looks
 * inside.
 */

import type { InstrumentId } from './score.types';

export interface InstrumentNote {
  /** Linear gain for this note. */
  readonly gain: number;
  /** Bowed or blown notes: seconds until release. Omit to let the note ring out. */
  readonly holdSeconds?: number;
  /** Cents sharp of the written pitch (a doubling's second copy); ignored by unpitched instruments. */
  readonly detuneCents?: number;
}

export interface InstrumentPlayer {
  /**
   * Schedules one note on `dest` at audio time `when`. `midi` is the pitch
   * (C4 = 60) and is ignored by unpitched instruments.
   */
  play(
    ctx: BaseAudioContext,
    dest: AudioNode,
    instrument: InstrumentId,
    midi: number,
    when: number,
    options: InstrumentNote,
  ): void;
}
