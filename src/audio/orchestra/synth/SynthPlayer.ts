/**
 * Plays the synthesised instruments and, as the composite player, sends every
 * other instrument to the recordings. A synth note builds a short-lived node
 * graph on whatever context it is given (live or offline), starts at `when`
 * and stops itself: no timers, nothing to clean up. A new voice over the cap
 * (`MAX_SYNTH_VOICES`) is refused, never an old one cut.
 */

import type { InstrumentNote, InstrumentPlayer } from '../instrumentPlayer';
import { sampleBank } from '../SampleBank';
import type { InstrumentId } from '../score.types';
import { fallbackVoice } from './fallbackVoice';
import { isSynthInstrument, isUnpitchedSynth, SYNTH_VOICES } from './registry';
import { CENTS_PER_SEMITONE } from './synthKit.data';
import { VoiceBudget } from './VoiceBudget';

export class SynthPlayer implements InstrumentPlayer {
  private readonly _budget: VoiceBudget;

  constructor(budget: VoiceBudget = new VoiceBudget()) {
    this._budget = budget;
  }

  /** Schedules one synthesised note; an id that is not a synth voice, or a voice over the cap, is ignored. */
  play(
    ctx: BaseAudioContext,
    dest: AudioNode,
    instrument: InstrumentId,
    midi: number,
    when: number,
    options: InstrumentNote,
  ): void {
    if (!isSynthInstrument(instrument)) return;
    const voice = SYNTH_VOICES[instrument];
    const end = voice.endOf(when, options.holdSeconds);
    if (!this._budget.tryAcquire(ctx.currentTime, when, end)) return;
    // A doubling's second copy is a fraction of a semitone sharp; unpitched voices have no pitch to move.
    const pitch = isUnpitchedSynth(instrument)
      ? midi
      : midi + (options.detuneCents ?? 0) / CENTS_PER_SEMITONE;
    voice.build(
      { ctx, dest, midi: pitch, when, gain: options.gain, hold: options.holdSeconds },
      end,
    );
  }
}

/** Sends `syn_` ids to the synth and everything else to the recordings; a recording not decoded yet is answered by a synth of its own timbre. */
export class CompositePlayer implements InstrumentPlayer {
  /** `ready` says whether a recorded instrument can play now; the default trusts the recordings. */
  constructor(
    private readonly _synth: InstrumentPlayer,
    private readonly _samples: InstrumentPlayer,
    private readonly _ready: (instrument: InstrumentId) => boolean = () => true,
  ) {}

  play(
    ctx: BaseAudioContext,
    dest: AudioNode,
    instrument: InstrumentId,
    midi: number,
    when: number,
    options: InstrumentNote,
  ): void {
    if (isSynthInstrument(instrument) || this._ready(instrument)) {
      const player = isSynthInstrument(instrument) ? this._synth : this._samples;
      player.play(ctx, dest, instrument, midi, when, options);
      return;
    }
    // Not decoded yet: its own synthesised stand-in (or, with none, the bank's plain pluck).
    const stand = fallbackVoice(instrument);
    if (stand) this._synth.play(ctx, dest, stand, midi, when, options);
    else this._samples.play(ctx, dest, instrument, midi, when, options);
  }
}

/** A fresh synth-and-recordings player with its own voice cap (one per offline render, so renders do not count against each other). */
export function createCompositePlayer(): InstrumentPlayer {
  return new CompositePlayer(new SynthPlayer(), sampleBank, (id) => sampleBank.has(id));
}

/** The game's player: synth voices and recordings behind one call. */
export const compositePlayer: InstrumentPlayer = createCompositePlayer();
