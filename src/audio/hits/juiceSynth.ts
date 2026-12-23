/** The juice voices (`juiceVoices.data.ts`) drawn into samples once a sample rate, by the hits' own arithmetic (pure; the player and the level tests share them). */

import { renderRecipe } from './hitSynth';
import { JUICE_RECIPES, type JuiceVoiceId } from './juiceVoices.data';

const drawn = new Map<string, Float32Array>();

/** Voice `id` drawn at `sampleRate` (peaking at 1), once. */
export function juiceSamples(id: JuiceVoiceId, sampleRate: number): Float32Array {
  const key = `${id}@${sampleRate}`;
  let d = drawn.get(key);
  if (!d) {
    d = renderRecipe(JUICE_RECIPES[id], sampleRate, 41);
    drawn.set(key, d);
  }
  return d;
}

/** One layer of a juice sound: its voice, playback rate (2 is an octave up), gain and delay. */
export interface JuiceLayer {
  readonly voice: JuiceVoiceId;
  readonly rate: number;
  readonly gain: number;
  readonly delayS: number;
}

/** How long a juice sound's layers sound, seconds. */
export function juiceLength(layers: readonly JuiceLayer[]): number {
  let end = 0;
  for (const l of layers)
    end = Math.max(end, JUICE_RECIPES[l.voice].lengthS / Math.max(0.05, l.rate) + l.delayS);
  return end;
}
