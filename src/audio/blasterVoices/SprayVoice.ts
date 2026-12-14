/**
 * Builds the continuous spray of one blaster voice: a looping noise through a high-pass and a
 * band-pass whose centre drifts, a loudness that pulses where the voice calls for it, and
 * sometimes a quiet hum. Works on any audio context, so the same chain renders offline for
 * levelling. The chain's `output` starts silent; the caller raises it while the water is on.
 */

import { makeStepWave, type NoiseSet } from './noise';
import type { PulseSpec, SpraySpec } from './voices.types';

/** The beat of the band's music, so a `beat` pulse can tick in time. */
export interface BeatClock {
  readonly bpm: number;
  /** The context time of the next beat, seconds. */
  readonly nextBeatAt: number;
}

/** Without a band playing, a `beat` pulse ticks at this tempo. */
const DEFAULT_BPM = 120;
const SECONDS_PER_MINUTE = 60;
/** How far the hiss rises at full pressure, cents (a fifth). */
const TONE_RISE_CENTS = 700;

/** A running spray chain. */
export interface SprayChain {
  /** Its loudness: 0 while the water is off. */
  readonly output: GainNode;
  /** Pitches the hiss up with the jet's pressure: 0 (idle) to 1 (full), up to a fifth higher. */
  setTone(pressure: number): void;
  /** Stops every source; the chain is spent. */
  stop(): void;
}

/** A source node that can be stopped. */
type Source = AudioScheduledSourceNode;

function lfo(
  ctx: BaseAudioContext,
  type: OscillatorType,
  hz: number,
  depth: number,
  into: AudioParam,
  sources: Source[],
  startAt = 0,
): void {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = hz;
  const amount = ctx.createGain();
  amount.gain.value = depth;
  osc.connect(amount);
  amount.connect(into);
  osc.start(startAt);
  sources.push(osc);
}

function pulseInto(
  ctx: BaseAudioContext,
  pulse: PulseSpec,
  amp: GainNode,
  sources: Source[],
  beat: BeatClock | undefined,
): void {
  if (pulse.kind === 'random') {
    amp.gain.value = 1 - pulse.depth;
    const wave = ctx.createBufferSource();
    wave.buffer = makeStepWave(ctx, pulse.hz);
    wave.loop = true;
    const amount = ctx.createGain();
    amount.gain.value = pulse.depth;
    wave.connect(amount);
    amount.connect(amp.gain);
    wave.start();
    sources.push(wave);
    return;
  }
  // A sine or square wave swinging between 1 - depth and 1.
  amp.gain.value = 1 - pulse.depth / 2;
  const shape = pulse.shape ?? 'sine';
  if (pulse.kind === 'steady') {
    lfo(ctx, shape, pulse.hz, pulse.depth / 2, amp.gain, sources);
    return;
  }
  const bpm = beat?.bpm ?? DEFAULT_BPM;
  const hz = (pulse.hz * bpm) / SECONDS_PER_MINUTE;
  lfo(ctx, shape, hz, pulse.depth / 2, amp.gain, sources, beat?.nextBeatAt ?? 0);
}

/** Builds `spec`'s spray into `dest`. `beat` is the band's beat, for a voice that ticks in time. */
export function buildSpray(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noises: NoiseSet,
  spec: SpraySpec,
  beat?: BeatClock,
): SprayChain {
  const sources: Source[] = [];
  const source = ctx.createBufferSource();
  source.buffer = noises[spec.noise];
  source.loop = true;
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = spec.highpassHz;
  const colour = ctx.createBiquadFilter();
  colour.type = 'bandpass';
  colour.frequency.value = spec.centreHz;
  colour.Q.value = spec.q;
  const amp = ctx.createGain();
  const output = ctx.createGain();
  output.gain.value = 0;
  source.connect(highpass);
  highpass.connect(colour);
  colour.connect(amp);
  amp.connect(output);
  output.connect(dest);
  source.start();
  sources.push(source);

  if (spec.wobbleHz > 0 && spec.wobbleDepthHz > 0) {
    lfo(
      ctx,
      spec.wobbleShape ?? 'sine',
      spec.wobbleHz,
      spec.wobbleDepthHz,
      colour.frequency,
      sources,
    );
  }
  if (spec.pulse) pulseInto(ctx, spec.pulse, amp, sources, beat);

  const hum = spec.hum;
  if (hum) {
    const tone = ctx.createOscillator();
    tone.type = hum.type;
    tone.frequency.value = hum.hz;
    const level = ctx.createGain();
    level.gain.value = hum.level;
    tone.connect(level);
    level.connect(output);
    tone.start();
    sources.push(tone);
    lfo(ctx, 'sine', hum.vibratoHz, hum.vibratoDepthHz, tone.frequency, sources);
  }

  return {
    output,
    setTone: (pressure) => {
      const cents = Math.max(0, Math.min(1, pressure)) * TONE_RISE_CENTS;
      colour.detune.setTargetAtTime(cents, ctx.currentTime, 0.05);
      highpass.detune.setTargetAtTime(cents, ctx.currentTime, 0.05);
    },
    stop: () => {
      for (const s of sources) {
        try {
          s.stop();
        } catch {
          // Already stopped.
        }
      }
      output.disconnect();
    },
  };
}
