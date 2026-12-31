/** Works out the duel's sounds as samples and layers (pure, unit-tested; `returnAudio.ts` plays them). */

import { renderRecipe } from '../../../audio/hits/hitSynth';
import { BELL_RUN, RETURN_VOICES, type ReturnLayer, type ReturnVoiceId } from './returnVoices.data';

const SEED = 23;
const drawn = new Map<string, Float32Array>();

/** Voice `id` at `sampleRate`, peaking at 1, drawn once. */
export function returnSamples(id: ReturnVoiceId, sampleRate: number): Float32Array {
  const key = `${id}@${sampleRate}`;
  let d = drawn.get(key);
  if (!d) {
    d = renderRecipe(RETURN_VOICES[id], sampleRate, SEED);
    drawn.set(key, d);
  }
  return d;
}

/** With no band playing: a plain major chord. */
const HOME_CHORD: readonly number[] = [72, 76, 79];

/** A rising run of the bell over `chord` (MIDI notes, any octave), from the run's floor up. */
export function bellRun(run: keyof typeof BELL_RUN, chord: readonly number[]): ReturnLayer[] {
  const { notes, gapS, gain, floor, fromS } = BELL_RUN[run];
  const classes = [...new Set((chord.length > 0 ? chord : HOME_CHORD).map((n) => n % 12))];
  const ref = RETURN_VOICES.bell.refMidi ?? 84;
  const out: ReturnLayer[] = [];
  for (let n: number = floor; out.length < notes; n++) {
    if (!classes.includes(n % 12)) continue;
    const delayS = fromS + out.length * gapS;
    out.push({ voice: 'bell', gain, rate: 2 ** ((n - ref) / 12), delayS });
  }
  return out;
}
