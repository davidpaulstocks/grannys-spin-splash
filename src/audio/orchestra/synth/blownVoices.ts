/** The steam calliope, the accordion, the theremin and the whistle. */

import { ACCORDION, CALLIOPE, THEREMIN, WHISTLE } from './blown.data';
import { filterTo, gainTo, hzOf, noiseTo, oscillator, pulseOscillator, vibrato } from './synthKit';
import { enveloped, type VoiceDef } from './VoiceDef';

export const calliope: VoiceDef = enveloped(CALLIOPE.shape, CALLIOPE.level, (r, out, end) => {
  const filter = filterTo(r.ctx, out, 'lowpass', CALLIOPE.lowpassHz);
  const detune = (Math.random() * 2 - 1) * CALLIOPE.maxDetuneCents;
  pulseOscillator(r.ctx, 0.5, hzOf(r.midi), r.when, end, detune).connect(filter);
  const breath = filterTo(
    r.ctx,
    gainTo(r.ctx, out, CALLIOPE.breathLevel),
    'bandpass',
    CALLIOPE.breathHz,
    CALLIOPE.breathQ,
  );
  noiseTo(r.ctx, breath, r.when, end);
});

export const accordion: VoiceDef = enveloped(ACCORDION.shape, ACCORDION.level, (r, out, end) => {
  // Tremolo: a slow oscillator moving the gain a little around its resting level.
  const tremolo = r.ctx.createGain();
  tremolo.gain.value = 1 - ACCORDION.tremoloDepth / 2;
  tremolo.connect(out);
  const lfo = oscillator(r.ctx, 'sine', ACCORDION.tremoloHz, r.when, end);
  const lfoDepth = r.ctx.createGain();
  lfoDepth.gain.value = ACCORDION.tremoloDepth / 2;
  lfo.connect(lfoDepth);
  lfoDepth.connect(tremolo.gain);
  // The bellows: the filter opens as the note begins.
  const filter = filterTo(r.ctx, tremolo, 'lowpass', ACCORDION.lowpassStartHz);
  filter.frequency.setValueAtTime(ACCORDION.lowpassStartHz, r.when);
  filter.frequency.linearRampToValueAtTime(ACCORDION.lowpassEndHz, r.when + ACCORDION.swellSeconds);
  const hz = hzOf(r.midi);
  for (const cents of [-ACCORDION.detuneCents, ACCORDION.detuneCents]) {
    pulseOscillator(r.ctx, ACCORDION.duty, hz, r.when, end, cents).connect(filter);
  }
});

/** The last pitch each destination's theremin sang, so the next note slides from it. */
const lastPitch = new WeakMap<AudioNode, { readonly hz: number; readonly at: number }>();

export const theremin: VoiceDef = enveloped(THEREMIN.shape, THEREMIN.level, (r, out, end) => {
  const hz = hzOf(r.midi);
  const osc = oscillator(r.ctx, 'sine', hz, r.when, end);
  const previous = lastPitch.get(r.dest);
  if (previous && r.when - previous.at < THEREMIN.glideMemorySeconds && previous.at <= r.when) {
    osc.frequency.setValueAtTime(previous.hz, r.when);
    osc.frequency.exponentialRampToValueAtTime(hz, r.when + THEREMIN.glideSeconds);
  }
  lastPitch.set(r.dest, { hz, at: r.when });
  osc.connect(out);
  vibrato(r.ctx, [osc], THEREMIN.vibratoHz, THEREMIN.vibratoCents, r.when, end);
});

export const whistle: VoiceDef = enveloped(WHISTLE.shape, WHISTLE.level, (r, out, end) => {
  const osc = oscillator(r.ctx, 'sine', hzOf(r.midi), r.when, end);
  osc.connect(out);
  const breath = filterTo(
    r.ctx,
    gainTo(r.ctx, out, WHISTLE.breathLevel),
    'bandpass',
    WHISTLE.breathHz,
    WHISTLE.breathQ,
  );
  noiseTo(r.ctx, breath, r.when, end);
  // Vibrato arrives after a moment: its depth is zero, then rises.
  const depth = vibrato(r.ctx, [osc], WHISTLE.vibratoHz, 0, r.when, end);
  const starts = r.when + WHISTLE.vibratoDelaySeconds;
  depth.gain.setValueAtTime(0, starts);
  depth.gain.linearRampToValueAtTime(WHISTLE.vibratoCents, starts + WHISTLE.vibratoRiseSeconds);
});
