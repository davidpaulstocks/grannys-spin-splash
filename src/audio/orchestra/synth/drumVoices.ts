/** The synthesised drums: kicks, snare, clap, hats, tom and cowbell. Unpitched except the tom. */

import { CLAP, COWBELL, HAT, HAT_OPEN, KICK_808, KICK_909, SNARE, TOM } from './percussive.data';
import { SILENCE, TAIL_SECONDS } from './synthKit.data';
import {
  filterTo,
  hzOf,
  noiseTo,
  oscillator,
  pulseOscillator,
  type VoiceRequest,
} from './synthKit';
import type { VoiceDef } from './VoiceDef';

/** A gain that starts at `level` at `when` and dies away exponentially over `decay`, connected to `to`. */
export function burst(
  ctx: BaseAudioContext,
  to: AudioNode,
  when: number,
  level: number,
  decay: number,
): GainNode {
  const node = ctx.createGain();
  node.connect(to);
  node.gain.setValueAtTime(Math.max(SILENCE, level), when);
  node.gain.exponentialRampToValueAtTime(SILENCE, when + decay);
  return node;
}

/** A struck voice: it lasts `seconds` and `wire` builds it. */
export function struck(
  seconds: number,
  wire: (request: VoiceRequest, end: number) => void,
): VoiceDef {
  return {
    endOf: (when) => when + seconds + TAIL_SECONDS,
    build: (request, end) => wire(request, end),
  };
}

/** A sine that falls from `startHz` to `endHz` over `dropSeconds` while it dies away. */
function droppingSine(
  r: VoiceRequest,
  end: number,
  level: number,
  startHz: number,
  endHz: number,
  dropSeconds: number,
  decay: number,
): void {
  const out = burst(r.ctx, r.dest, r.when, level * r.gain, decay);
  const osc = oscillator(r.ctx, 'sine', startHz, r.when, end);
  osc.frequency.setValueAtTime(startHz, r.when);
  osc.frequency.exponentialRampToValueAtTime(endHz, r.when + dropSeconds);
  osc.connect(out);
}

export const kick808: VoiceDef = struck(KICK_808.decay, (r, end) =>
  droppingSine(
    r,
    end,
    KICK_808.level,
    KICK_808.startHz,
    KICK_808.endHz,
    KICK_808.dropSeconds,
    KICK_808.decay,
  ),
);

export const kick909: VoiceDef = struck(KICK_909.decay, (r, end) => {
  droppingSine(
    r,
    end,
    KICK_909.level,
    KICK_909.startHz,
    KICK_909.endHz,
    KICK_909.dropSeconds,
    KICK_909.decay,
  );
  const click = burst(r.ctx, r.dest, r.when, KICK_909.clickLevel * r.gain, KICK_909.clickSeconds);
  oscillator(r.ctx, 'triangle', KICK_909.clickHz, r.when, end).connect(click);
});

export const snare: VoiceDef = struck(Math.max(SNARE.toneDecay, SNARE.noiseDecay), (r, end) => {
  const tone = burst(r.ctx, r.dest, r.when, SNARE.toneLevel * r.gain, SNARE.toneDecay);
  const osc = oscillator(r.ctx, 'triangle', SNARE.toneHz, r.when, end);
  osc.frequency.setValueAtTime(SNARE.toneHz, r.when);
  osc.frequency.exponentialRampToValueAtTime(SNARE.toneDropHz, r.when + SNARE.toneDecay);
  osc.connect(tone);
  const noise = burst(r.ctx, r.dest, r.when, SNARE.noiseLevel * r.gain, SNARE.noiseDecay);
  noiseTo(r.ctx, filterTo(r.ctx, noise, 'bandpass', SNARE.noiseHz, SNARE.noiseQ), r.when, end);
});

export const clap: VoiceDef = struck(Math.max(...CLAP.burstOffsets) + CLAP.tailDecay, (r, end) => {
  const band = filterTo(r.ctx, r.dest, 'bandpass', CLAP.hz, CLAP.q);
  const last = CLAP.burstOffsets.length - 1;
  CLAP.burstOffsets.forEach((offset, index) => {
    const decay = index === last ? CLAP.tailDecay : CLAP.burstDecay;
    const at = r.when + offset;
    noiseTo(r.ctx, burst(r.ctx, band, at, CLAP.level * r.gain, decay), at, end);
  });
});

/** Noise through a high-pass, dying away over `decay`. */
function hat(tuning: { level: number; highpassHz: number; decay: number }): VoiceDef {
  return struck(tuning.decay, (r, end) => {
    const out = burst(r.ctx, r.dest, r.when, tuning.level * r.gain, tuning.decay);
    noiseTo(r.ctx, filterTo(r.ctx, out, 'highpass', tuning.highpassHz), r.when, end);
  });
}

export const hatClosed: VoiceDef = hat(HAT);
export const hatOpen: VoiceDef = hat(HAT_OPEN);

export const tom: VoiceDef = struck(TOM.decay, (r, end) => {
  const hz = hzOf(r.midi > 0 ? r.midi : TOM.fallbackMidi);
  droppingSine(r, end, TOM.level, hz * TOM.dropFactor, hz, TOM.dropSeconds, TOM.decay);
  const skin = burst(r.ctx, r.dest, r.when, TOM.noiseLevel * r.gain, TOM.dropSeconds);
  noiseTo(r.ctx, filterTo(r.ctx, skin, 'bandpass', TOM.noiseHz), r.when, end);
});

export const cowbell: VoiceDef = struck(COWBELL.decay, (r, end) => {
  const out = r.ctx.createGain();
  out.connect(r.dest);
  const peak = COWBELL.level * r.gain;
  out.gain.setValueAtTime(peak, r.when);
  out.gain.exponentialRampToValueAtTime(
    Math.max(SILENCE, peak * COWBELL.ringLevel),
    r.when + COWBELL.fastDecay,
  );
  out.gain.exponentialRampToValueAtTime(SILENCE, r.when + COWBELL.decay);
  const band = filterTo(r.ctx, out, 'bandpass', COWBELL.bandHz, COWBELL.bandQ);
  for (const hz of COWBELL.hz) pulseOscillator(r.ctx, 0.5, hz, r.when, end).connect(band);
});
