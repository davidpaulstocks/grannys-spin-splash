/** The second set's struck and plucked voices: steel pan, kalimba, banjo, FM bass. */

import { BANJO, BASS_FM, KALIMBA, STEELPAN } from './plucked.data';
import { SILENCE } from './synthKit.data';
import { bend, fmTone, noiseBurst } from './synthTools';
import { filterTo, gainTo, hzOf, oscillator, pulseOscillator } from './synthKit';
import { enveloped, type VoiceDef } from './VoiceDef';

export const steelpan: VoiceDef = enveloped(STEELPAN.shape, STEELPAN.level, (r, out, end) => {
  const hz = hzOf(r.midi);
  const tones = [
    fmTone(r.ctx, out, hz, STEELPAN.fmRatio, STEELPAN.fmIndex, r.when, end),
    oscillator(r.ctx, 'sine', hz * STEELPAN.octaveRatio, r.when, end),
    oscillator(r.ctx, 'sine', hz * STEELPAN.twelfthRatio, r.when, end),
  ];
  tones[1]?.connect(gainTo(r.ctx, out, STEELPAN.octaveLevel));
  tones[2]?.connect(gainTo(r.ctx, out, STEELPAN.twelfthLevel));
  for (const tone of tones) bend(tone, STEELPAN.bloomCents, r.when, STEELPAN.bloomSeconds);
});

export const kalimba: VoiceDef = enveloped(KALIMBA.shape, KALIMBA.level, (r, out, end) => {
  const hz = hzOf(r.midi);
  fmTone(r.ctx, out, hz, KALIMBA.clickRatio, KALIMBA.clickIndex, r.when, end);
  const overtone = gainTo(r.ctx, out, KALIMBA.overtoneLevel);
  overtone.gain.setValueAtTime(KALIMBA.overtoneLevel, r.when);
  overtone.gain.exponentialRampToValueAtTime(SILENCE, r.when + KALIMBA.overtoneSeconds);
  oscillator(r.ctx, 'sine', hz * KALIMBA.overtoneRatio, r.when, end).connect(overtone);
});

export const banjo: VoiceDef = enveloped(BANJO.shape, BANJO.level, (r, out, end) => {
  const hz = hzOf(r.midi);
  const bright = filterTo(r.ctx, out, 'bandpass', BANJO.bandpassHz, BANJO.bandpassQ);
  pulseOscillator(r.ctx, BANJO.duty, hz, r.when, end).connect(bright);
  const body = filterTo(r.ctx, gainTo(r.ctx, out, BANJO.bodyLevel), 'lowpass', BANJO.bodyLowpassHz);
  pulseOscillator(r.ctx, BANJO.duty, hz, r.when, end).connect(body);
  noiseBurst(
    r.ctx,
    out,
    { type: 'highpass', hz: BANJO.pickHz, q: BANJO.pickQ },
    BANJO.pickLevel,
    r.when,
    BANJO.pickSeconds,
    end,
  );
});

export const bassFm: VoiceDef = enveloped(BASS_FM.shape, BASS_FM.level, (r, out, end) => {
  const hz = hzOf(r.midi);
  fmTone(r.ctx, out, hz, BASS_FM.fmRatio, BASS_FM.fmIndex, r.when, end);
  const slap = gainTo(r.ctx, out, BASS_FM.slapLevel);
  slap.gain.setValueAtTime(BASS_FM.slapLevel, r.when);
  slap.gain.exponentialRampToValueAtTime(SILENCE, r.when + BASS_FM.slapSeconds);
  oscillator(r.ctx, 'triangle', hz * BASS_FM.slapHzFactor, r.when, end).connect(slap);
});
