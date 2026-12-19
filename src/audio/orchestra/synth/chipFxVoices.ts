/** The 8-bit voices (square, triangle, stepped noise) and the two effects (zap, riser). */

import { CHIP_NOISE, CHIP_SQUARE, CHIP_TRI, RISER, ZAP } from './percussive.data';
import { burst } from './drumVoices';
import { SEMITONES_PER_OCTAVE, SILENCE, TAIL_SECONDS } from './synthKit.data';
import { filterTo, hzOf, noiseTo, oscillator, pulseOscillator } from './synthKit';
import { enveloped, type VoiceDef } from './VoiceDef';
import { finiteTime, stopSafely } from '../../safeTime';

export const chipSquare: VoiceDef = enveloped(
  CHIP_SQUARE.shape,
  CHIP_SQUARE.level,
  (r, out, end) => {
    pulseOscillator(r.ctx, CHIP_SQUARE.duty, hzOf(r.midi), r.when, end).connect(out);
  },
);

export const chipTri: VoiceDef = enveloped(CHIP_TRI.shape, CHIP_TRI.level, (r, out, end) => {
  oscillator(r.ctx, 'triangle', hzOf(r.midi), r.when, end).connect(out);
});

const steppedNoise = new WeakMap<BaseAudioContext, AudioBuffer>();

/** A buffer of random values each held for several samples: a noise channel at a low clock. */
function steppedNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const cached = steppedNoise.get(ctx);
  if (cached) return cached;
  const length = Math.floor(ctx.sampleRate * CHIP_NOISE.bufferSeconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const held = Math.max(1, Math.round(ctx.sampleRate / CHIP_NOISE.clockHz));
  let value = 0;
  for (let i = 0; i < length; i++) {
    if (i % held === 0) value = Math.random() < 0.5 ? -1 : 1;
    data[i] = value;
  }
  steppedNoise.set(ctx, buffer);
  return buffer;
}

export const chipNoise: VoiceDef = enveloped(CHIP_NOISE.shape, CHIP_NOISE.level, (r, out, end) => {
  const source = r.ctx.createBufferSource();
  source.buffer = steppedNoiseBuffer(r.ctx);
  source.loop = true;
  if (r.midi > 0) {
    source.playbackRate.value = Math.pow(
      2,
      (r.midi - CHIP_NOISE.referenceMidi) / SEMITONES_PER_OCTAVE,
    );
  }
  source.connect(out);
  source.start(finiteTime(r.when));
  stopSafely(source, r.when, end);
});

export const zap: VoiceDef = {
  endOf: (when) => when + ZAP.decay + TAIL_SECONDS,
  build: (r, end) => {
    const out = burst(r.ctx, r.dest, r.when, ZAP.level * r.gain, ZAP.decay);
    const osc = oscillator(r.ctx, 'square', ZAP.startHz, r.when, end);
    osc.frequency.setValueAtTime(ZAP.startHz, r.when);
    osc.frequency.exponentialRampToValueAtTime(ZAP.endHz, r.when + ZAP.sweepSeconds);
    osc.connect(out);
  },
};

/** The riser's length: the note's hold, or a default. */
function riserSeconds(hold: number | undefined): number {
  return hold ?? RISER.defaultSeconds;
}

export const riser: VoiceDef = {
  endOf: (when, hold) => when + riserSeconds(hold) + RISER.releaseSeconds + TAIL_SECONDS,
  build: (r, end) => {
    const seconds = riserSeconds(r.hold);
    const peak = RISER.level * r.gain;
    const out = r.ctx.createGain();
    out.connect(r.dest);
    out.gain.setValueAtTime(SILENCE, r.when);
    out.gain.exponentialRampToValueAtTime(Math.max(SILENCE, peak), r.when + seconds);
    out.gain.exponentialRampToValueAtTime(SILENCE, r.when + seconds + RISER.releaseSeconds);
    const band = filterTo(r.ctx, out, 'bandpass', RISER.startHz, RISER.q);
    band.frequency.setValueAtTime(RISER.startHz, r.when);
    band.frequency.exponentialRampToValueAtTime(RISER.endHz, r.when + seconds);
    noiseTo(r.ctx, band, r.when, end);
  },
};
