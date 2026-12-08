/** Basses, leads, the pluck, the pad and the FM keys, bells and music box. */

import {
  BASS_SAW,
  BASS_SUB,
  BELL_FM,
  KEYS_FM,
  LEAD_SAW,
  LEAD_SQUARE,
  MUSICBOX,
  PAD,
  PLUCK,
} from './pitched.data';
import { SILENCE } from './synthKit.data';
import {
  filterTo,
  gainTo,
  hzOf,
  oscillator,
  pulseOscillator,
  vibrato,
  type EnvelopeShape,
} from './synthKit';
import { enveloped, type VoiceDef } from './VoiceDef';

/** A filter sweeping from `from` to `to` hertz over `seconds`, starting at `when`. */
function sweep(filter: BiquadFilterNode, from: number, to: number, when: number, seconds: number) {
  filter.frequency.setValueAtTime(from, when);
  filter.frequency.exponentialRampToValueAtTime(to, when + seconds);
}

export const bassSaw: VoiceDef = enveloped(BASS_SAW.shape, BASS_SAW.level, (r, out, end) => {
  const filter = filterTo(r.ctx, out, 'lowpass', BASS_SAW.cutoffStartHz, BASS_SAW.q);
  sweep(filter, BASS_SAW.cutoffStartHz, BASS_SAW.cutoffEndHz, r.when, BASS_SAW.cutoffSeconds);
  oscillator(r.ctx, 'sawtooth', hzOf(r.midi), r.when, end).connect(filter);
});

export const bassSub: VoiceDef = enveloped(BASS_SUB.shape, BASS_SUB.level, (r, out, end) => {
  const hz = hzOf(r.midi);
  oscillator(r.ctx, 'sine', hz, r.when, end).connect(out);
  // The click: a short high triangle on the front of the note.
  const click = gainTo(r.ctx, out, 0);
  click.gain.setValueAtTime(BASS_SUB.clickLevel, r.when);
  click.gain.exponentialRampToValueAtTime(SILENCE, r.when + BASS_SUB.clickSeconds);
  oscillator(r.ctx, 'triangle', hz * BASS_SUB.clickHzFactor, r.when, end).connect(click);
});

export const leadSquare: VoiceDef = enveloped(
  LEAD_SQUARE.shape,
  LEAD_SQUARE.level,
  (r, out, end) => {
    const filter = filterTo(r.ctx, out, 'lowpass', LEAD_SQUARE.lowpassHz);
    const osc = pulseOscillator(r.ctx, LEAD_SQUARE.duty, hzOf(r.midi), r.when, end);
    osc.connect(filter);
    vibrato(r.ctx, [osc], LEAD_SQUARE.vibratoHz, LEAD_SQUARE.vibratoCents, r.when, end);
  },
);

export const leadSaw: VoiceDef = enveloped(LEAD_SAW.shape, LEAD_SAW.level, (r, out, end) => {
  const filter = filterTo(r.ctx, out, 'lowpass', LEAD_SAW.cutoffStartHz, LEAD_SAW.q);
  sweep(filter, LEAD_SAW.cutoffStartHz, LEAD_SAW.cutoffEndHz, r.when, LEAD_SAW.cutoffSeconds);
  const hz = hzOf(r.midi);
  for (const cents of [-LEAD_SAW.detuneCents, LEAD_SAW.detuneCents]) {
    oscillator(r.ctx, 'sawtooth', hz, r.when, end, cents).connect(filter);
  }
});

export const pluck: VoiceDef = enveloped(PLUCK.shape, PLUCK.level, (r, out, end) => {
  const filter = filterTo(r.ctx, out, 'lowpass', PLUCK.cutoffStartHz, PLUCK.q);
  sweep(filter, PLUCK.cutoffStartHz, PLUCK.cutoffEndHz, r.when, PLUCK.cutoffSeconds);
  oscillator(r.ctx, 'sawtooth', hzOf(r.midi), r.when, end).connect(filter);
});

export const pad: VoiceDef = enveloped(PAD.shape, PAD.level, (r, out, end) => {
  const filter = filterTo(r.ctx, out, 'lowpass', PAD.lowpassHz);
  const hz = hzOf(r.midi);
  for (const cents of PAD.detuneCents) {
    oscillator(r.ctx, 'sawtooth', hz, r.when, end, cents).connect(filter);
  }
});

/** Two-operator FM: a sine modulator, falling in strength, bends a sine carrier. */
function fmVoice(tuning: {
  readonly level: number;
  readonly shape: EnvelopeShape;
  readonly ratio: number;
  readonly indexStart: number;
  readonly indexEnd: number;
  readonly indexSeconds: number;
}): VoiceDef {
  return enveloped(tuning.shape, tuning.level, (r, out, end) => {
    const hz = hzOf(r.midi);
    const modulatorHz = hz * tuning.ratio;
    const carrier = oscillator(r.ctx, 'sine', hz, r.when, end);
    carrier.connect(out);
    const depth = r.ctx.createGain();
    depth.gain.setValueAtTime(tuning.indexStart * modulatorHz, r.when);
    depth.gain.exponentialRampToValueAtTime(
      tuning.indexEnd * modulatorHz,
      r.when + tuning.indexSeconds,
    );
    oscillator(r.ctx, 'sine', modulatorHz, r.when, end).connect(depth);
    depth.connect(carrier.frequency);
  });
}

export const keysFm: VoiceDef = fmVoice(KEYS_FM);
export const bellFm: VoiceDef = fmVoice(BELL_FM);
export const musicbox: VoiceDef = fmVoice(MUSICBOX);
