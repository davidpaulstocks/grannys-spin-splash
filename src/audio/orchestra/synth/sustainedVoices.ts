/** The second set's held voices: harmonica, string machine, synth brass, organ and the glass pad. */

import { BRASS, GLASS, HARMONICA, ORGAN, STRINGS } from './sustained.data';
import { bend, noiseBurst, wander } from './synthTools';
import { filterTo, gainTo, hzOf, oscillator, pulseOscillator } from './synthKit';
import { enveloped, type VoiceDef } from './VoiceDef';

export const harmonica: VoiceDef = enveloped(HARMONICA.shape, HARMONICA.level, (r, out, end) => {
  const filter = filterTo(r.ctx, out, 'bandpass', HARMONICA.bandpassHz, HARMONICA.bandpassQ);
  const hz = hzOf(r.midi);
  for (const cents of [-HARMONICA.detuneCents, HARMONICA.detuneCents]) {
    const reed = pulseOscillator(r.ctx, HARMONICA.duty, hz, r.when, end, cents);
    reed.connect(filter);
    bend(reed, HARMONICA.bendCents + cents, r.when, HARMONICA.bendSeconds, cents);
  }
});

export const strings: VoiceDef = enveloped(STRINGS.shape, STRINGS.level, (r, out, end) => {
  const filter = filterTo(r.ctx, out, 'lowpass', STRINGS.lowpassHz);
  const mix = r.ctx.createGain();
  mix.connect(gainTo(r.ctx, filter, STRINGS.dryLevel));
  for (const voice of STRINGS.chorus) {
    const delay = r.ctx.createDelay(STRINGS.maxDelaySeconds);
    delay.delayTime.value = voice.delaySeconds;
    mix.connect(delay);
    delay.connect(gainTo(r.ctx, filter, STRINGS.wetLevel));
    wander(r.ctx, delay.delayTime, voice.rateHz, voice.depthSeconds, r.when, end);
  }
  const hz = hzOf(r.midi);
  for (const cents of STRINGS.detuneCents) {
    oscillator(r.ctx, 'sawtooth', hz, r.when, end, cents).connect(mix);
  }
});

export const brass: VoiceDef = enveloped(BRASS.shape, BRASS.level, (r, out, end) => {
  const filter = filterTo(r.ctx, out, 'lowpass', BRASS.cutoffStartHz, BRASS.q);
  const open = r.when + BRASS.openSeconds;
  filter.frequency.setValueAtTime(BRASS.cutoffStartHz, r.when);
  filter.frequency.exponentialRampToValueAtTime(BRASS.cutoffPeakHz, open);
  filter.frequency.exponentialRampToValueAtTime(BRASS.cutoffEndHz, open + BRASS.fallSeconds);
  const hz = hzOf(r.midi);
  for (const cents of [-BRASS.detuneCents, BRASS.detuneCents]) {
    oscillator(r.ctx, 'sawtooth', hz, r.when, end, cents).connect(filter);
  }
});

export const organ: VoiceDef = enveloped(ORGAN.shape, ORGAN.level, (r, out, end) => {
  const hz = hzOf(r.midi);
  const total = ORGAN.drawbars.reduce((sum, bar) => sum + bar, 0);
  ORGAN.drawbars.forEach((bar, index) => {
    const lane = gainTo(r.ctx, out, bar / total);
    oscillator(r.ctx, 'sine', hz * (index + 1), r.when, end).connect(lane);
  });
  noiseBurst(
    r.ctx,
    out,
    { type: 'bandpass', hz: ORGAN.clickHz, q: ORGAN.clickQ },
    ORGAN.clickLevel,
    r.when,
    ORGAN.clickSeconds,
    end,
  );
});

export const glass: VoiceDef = enveloped(GLASS.shape, GLASS.level, (r, out, end) => {
  const hz = hzOf(r.midi);
  const total = GLASS.partials.reduce((sum, partial) => sum + partial.level, 0);
  for (const partial of GLASS.partials) {
    const lane = gainTo(r.ctx, out, partial.level / total);
    oscillator(r.ctx, 'sine', hz * partial.ratio, r.when, end).connect(lane);
    if (partial.shimmerHz > 0) {
      // The partial's own level swells and fades about its resting level.
      const swing = (partial.level / total) * partial.shimmerDepth;
      wander(r.ctx, lane.gain, partial.shimmerHz, swing, r.when, end);
    }
  }
});
