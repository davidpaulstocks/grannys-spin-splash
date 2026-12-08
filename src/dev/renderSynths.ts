/**
 * Dev-only: renders each synthesised voice once, alone, at gain 1 on an
 * offline context (`window.__renderSynths()`) and reads off how loud it is, so
 * the voices can be levelled against each other and the recordings without
 * ears. It says nothing about whether a voice sounds good.
 */

import type { SynthInstrumentId } from '../audio/orchestra/score.types';
import { SYNTH_INSTRUMENT_IDS, SYNTH_VOICES } from '../audio/orchestra/synth/registry';
import { SynthPlayer } from '../audio/orchestra/synth/SynthPlayer';

/** What one voice measured. */
export interface SynthReading {
  readonly id: SynthInstrumentId;
  /** The loudest sample, 0 to 1. */
  readonly peak: number;
  /** The average level while the voice sounds (root mean square). */
  readonly rms: number;
  /** How long the voice sounds, seconds. */
  readonly seconds: number;
}

export type RenderSynths = () => Promise<SynthReading[]>;

const SAMPLE_RATE = 44100;
/** Silence before the note and after it, seconds. */
const LEAD_SECONDS = 0.05;
const TAIL_SECONDS = 0.1;
/** The pitch each voice is read at: the basses low, the rest in the middle. */
const BASS_MIDI = 40;
const MIDDLE_MIDI = 60;
/** A riser is read at this length, seconds. */
const RISER_HOLD_SECONDS = 1;
const DECIMALS = 1000;

function round(value: number): number {
  return Math.round(value * DECIMALS) / DECIMALS;
}

async function readOne(id: SynthInstrumentId): Promise<SynthReading> {
  const hold = id === 'syn_riser' ? RISER_HOLD_SECONDS : undefined;
  const seconds = SYNTH_VOICES[id].endOf(0, hold);
  const ctx = new OfflineAudioContext(
    1,
    Math.ceil((LEAD_SECONDS + seconds + TAIL_SECONDS) * SAMPLE_RATE),
    SAMPLE_RATE,
  );
  const midi = id.includes('bass') ? BASS_MIDI : MIDDLE_MIDI;
  new SynthPlayer().play(ctx, ctx.destination, id, midi, LEAD_SECONDS, {
    gain: 1,
    ...(hold === undefined ? {} : { holdSeconds: hold }),
  });
  const data = (await ctx.startRendering()).getChannelData(0);
  const from = Math.floor(LEAD_SECONDS * SAMPLE_RATE);
  const to = Math.min(data.length, from + Math.ceil(seconds * SAMPLE_RATE));
  let peak = 0;
  let sum = 0;
  for (let i = from; i < to; i++) {
    const sample = data[i] ?? 0;
    peak = Math.max(peak, Math.abs(sample));
    sum += sample * sample;
  }
  return {
    id,
    peak: round(peak),
    rms: round(Math.sqrt(sum / Math.max(1, to - from))),
    seconds: round(seconds),
  };
}

/** Renders every synthesised voice and reads its level. */
export const renderSynths: RenderSynths = async () => {
  const readings: SynthReading[] = [];
  for (const id of SYNTH_INSTRUMENT_IDS) readings.push(await readOne(id));
  return readings;
};
