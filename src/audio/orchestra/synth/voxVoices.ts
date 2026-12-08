/** Voices by formant filtering: ooh, aah, the robot and the two crew shouts. */

import { SILENCE } from './synthKit.data';
import {
  filterTo,
  gainTo,
  hzOf,
  noiseTo,
  oscillator,
  pulseOscillator,
  vibrato,
  type VoiceRequest,
} from './synthKit';
import {
  FORMANT_MAKEUP,
  ROBOT,
  SHOUT,
  VOWEL_AAH,
  VOWEL_EE,
  VOWEL_EH,
  VOWEL_OH,
  VOWEL_OOH,
  VOX,
  type Vowel,
} from './vox.data';
import { enveloped, type VoiceDef } from './VoiceDef';

/**
 * Runs `source` through three band-pass filters at `from`'s formants, sliding
 * to `to`'s over `seconds` when `to` is given, and into `out`.
 */
function formants(
  request: VoiceRequest,
  source: AudioNode,
  out: AudioNode,
  from: Vowel,
  to: Vowel | null,
  seconds: number,
): void {
  const { ctx, when } = request;
  from.forEach((formant, index) => {
    const lane = gainTo(ctx, out, formant.gain * FORMANT_MAKEUP);
    const filter = filterTo(ctx, lane, 'bandpass', formant.hz, formant.q);
    const target = to?.[index];
    if (target) {
      filter.frequency.setValueAtTime(formant.hz, when);
      filter.frequency.linearRampToValueAtTime(target.hz, when + seconds);
    }
    source.connect(filter);
  });
}

/** A sung vowel: a saw with a light vibrato through the vowel's formants. */
function sungVowel(vowel: Vowel): VoiceDef {
  return enveloped(VOX.shape, VOX.level, (r, out, end) => {
    const osc = oscillator(r.ctx, 'sawtooth', hzOf(r.midi), r.when, end);
    vibrato(r.ctx, [osc], VOX.vibratoHz, VOX.vibratoCents, r.when, end);
    formants(r, osc, out, vowel, null, 0);
  });
}

export const voxOoh: VoiceDef = sungVowel(VOWEL_OOH);
export const voxAah: VoiceDef = sungVowel(VOWEL_AAH);

export const robot: VoiceDef = enveloped(ROBOT.shape, ROBOT.level, (r, out, end) => {
  const mix = r.ctx.createGain();
  mix.connect(out);
  // Ring modulation: a gain held at zero whose gain is moved by a fast oscillator.
  const ring = r.ctx.createGain();
  ring.gain.value = 0;
  oscillator(r.ctx, 'sine', ROBOT.ringHz, r.when, end).connect(ring.gain);
  const ringSend = gainTo(r.ctx, ring, ROBOT.ringMix);
  ring.connect(out);
  mix.connect(ringSend);
  mix.gain.value = 1 - ROBOT.ringMix;
  const source = pulseOscillator(r.ctx, ROBOT.duty, hzOf(r.midi), r.when, end);
  formants(r, source, mix, VOWEL_OOH, VOWEL_AAH, ROBOT.sweepSeconds);
});

/** An unpitched crew shout: three detuned formant voices with a fast pitch fall and a breath of noise. */
function shout(from: Vowel, to: Vowel | null): VoiceDef {
  return enveloped(SHOUT.shape, SHOUT.level, (r, out, end) => {
    for (const spread of SHOUT.detune) {
      const hz = SHOUT.baseHz * spread;
      const osc = oscillator(r.ctx, 'sawtooth', hz * SHOUT.pitchRise, r.when, end);
      osc.frequency.setValueAtTime(hz * SHOUT.pitchRise, r.when);
      osc.frequency.exponentialRampToValueAtTime(hz * SHOUT.pitchFall, r.when + SHOUT.fallSeconds);
      formants(r, osc, gainTo(r.ctx, out, 1 / SHOUT.detune.length), from, to, SHOUT.sweepSeconds);
    }
    const breath = gainTo(r.ctx, out, SHOUT.breathLevel);
    breath.gain.setValueAtTime(SHOUT.breathLevel, r.when);
    breath.gain.exponentialRampToValueAtTime(SILENCE, r.when + SHOUT.breathSeconds);
    noiseTo(r.ctx, filterTo(r.ctx, breath, 'bandpass', SHOUT.breathHz, SHOUT.breathQ), r.when, end);
  });
}

export const shoutHey: VoiceDef = shout(VOWEL_EH, VOWEL_EE);
export const shoutHo: VoiceDef = shout(VOWEL_OH, null);
