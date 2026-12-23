/**
 * The effects a score may ask for (`Score.fx`), built from plain Web Audio
 * nodes on a `BaseAudioContext` so an offline render hears exactly what a
 * player does. None of them uses a compressor: the pumping of `duck` is
 * gain automation scheduled at each note's own audio time.
 *
 *   stage input → crush → wobble → chorus → fullness low-pass → destination
 *
 * Stages a score does not ask for are not built, so a score with no `fx` has
 * the stage input wired straight to the destination.
 */

import type { ScoreFx } from './score.types';

const CENTS_PER_OCTAVE = 1200;
const MS_PER_SECOND = 1000;
/** Chorus delay sits around this centre, at least as deep as its sweep, so it never goes negative. */
const CHORUS_CENTRE_MS = 14;
const CRUSH_CURVE_SAMPLES = 8192;
const CRUSH_MIN_BITS = 1;
const CRUSH_MAX_BITS = 12;
/** A feedback of 1 never decays: keep every delay below it. */
const MAX_FEEDBACK = 0.95;
const MAX_DELAY_SECONDS = 4;
/** `setTargetAtTime` has settled to about 95% after three time constants. */
const TIME_CONSTANTS_TO_SETTLE = 3;
/** The fullness filter reaches its target in about this long. */
const FULLNESS_SETTLE_SECONDS = 0.15;
const FILTER_Q = Math.SQRT1_2;

/** Where a channel connects: whether it is spared the duck, and whether it feeds the delay. */
export interface ChannelRoute {
  readonly bypassDuck: boolean;
  readonly delaySend: boolean;
  /** Spared the band's duress too (the band under water) and its trim: a cue that must stay clear over a muffled band. */
  readonly clear?: boolean;
}

/** An ordinary channel: ducked with the band, no send of its own. */
export const PLAIN_ROUTE: ChannelRoute = { bypassDuck: false, delaySend: false };

/** One piece of a chain: where to connect into it, where it comes out, and how to take it apart. */
export interface Stage {
  readonly input: AudioNode;
  readonly output: AudioNode;
  readonly dispose: () => void;
}

/** A sine low-frequency oscillator driving an AudioParam by `amount`. */
function sweep(ctx: BaseAudioContext, target: AudioParam, rateHz: number, amount: number): Stage {
  const osc = ctx.createOscillator();
  osc.frequency.value = rateHz;
  const depth = ctx.createGain();
  depth.gain.value = amount;
  osc.connect(depth);
  depth.connect(target);
  osc.start();
  return {
    input: depth,
    output: depth,
    dispose: () => {
      osc.stop();
      osc.disconnect();
      depth.disconnect();
    },
  };
}

/** Staircase curve with 2^bits levels. */
function crushCurve(bits: number): Float32Array<ArrayBuffer> {
  const steps = 2 ** Math.min(CRUSH_MAX_BITS, Math.max(CRUSH_MIN_BITS, bits)) / 2;
  const curve = new Float32Array(CRUSH_CURVE_SAMPLES);
  for (let i = 0; i < CRUSH_CURVE_SAMPLES; i++) {
    const x = (i / (CRUSH_CURVE_SAMPLES - 1)) * 2 - 1;
    curve[i] = Math.round(x * steps) / steps;
  }
  return curve;
}

function crushStage(ctx: BaseAudioContext, bits: number): Stage {
  const shaper = ctx.createWaveShaper();
  shaper.curve = crushCurve(bits);
  return { input: shaper, output: shaper, dispose: () => shaper.disconnect() };
}

/**
 * Slow pitch drift: a delay line whose time is swept by an oscillator. A
 * swept delay shifts pitch by (sweep depth x 2 pi x rate), so the depth is
 * worked back from the cents asked for. It acts on whatever reaches it, so it
 * suits recorded samples and synthesised notes alike, at the cost of one
 * delay node for the whole band (cheaper than detuning every playing source).
 */
function wobbleStage(ctx: BaseAudioContext, cents: number, rateHz: number): Stage {
  const depthSeconds = (2 ** (cents / CENTS_PER_OCTAVE) - 1) / (2 * Math.PI * rateHz);
  const delay = ctx.createDelay(MAX_DELAY_SECONDS);
  delay.delayTime.value = depthSeconds;
  const lfo = sweep(ctx, delay.delayTime, rateHz, depthSeconds);
  return {
    input: delay,
    output: delay,
    dispose: () => {
      lfo.dispose();
      delay.disconnect();
    },
  };
}

function chorusStage(ctx: BaseAudioContext, spec: NonNullable<ScoreFx['chorus']>): Stage {
  const depth = spec.depthMs / MS_PER_SECOND;
  const centre = Math.max(CHORUS_CENTRE_MS / MS_PER_SECOND, depth);
  const input = ctx.createGain();
  const delay = ctx.createDelay(MAX_DELAY_SECONDS);
  delay.delayTime.value = centre;
  const wet = ctx.createGain();
  wet.gain.value = spec.mix;
  const sum = ctx.createGain();
  const lfo = sweep(ctx, delay.delayTime, spec.rateHz, depth);
  input.connect(sum);
  input.connect(delay);
  delay.connect(wet);
  wet.connect(sum);
  return {
    input,
    output: sum,
    dispose: () => {
      lfo.dispose();
      for (const node of [input, delay, wet, sum]) node.disconnect();
    },
  };
}

/**
 * A feedback delay of `steps` steps. Connect sources to `input`; the echoes
 * come out of `output` at `mix` level.
 */
export function delayUnit(
  ctx: BaseAudioContext,
  spec: NonNullable<ScoreFx['delay']>,
  stepSeconds: number,
): Stage {
  const send = ctx.createGain();
  const delay = ctx.createDelay(MAX_DELAY_SECONDS);
  delay.delayTime.value = Math.min(MAX_DELAY_SECONDS, spec.steps * stepSeconds);
  const feedback = ctx.createGain();
  feedback.gain.value = Math.min(MAX_FEEDBACK, spec.feedback);
  const wet = ctx.createGain();
  wet.gain.value = spec.mix;
  send.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  return {
    input: send,
    output: wet,
    dispose: () => {
      for (const node of [send, delay, feedback, wet]) node.disconnect();
    },
  };
}

/** The effects chain between the band's mix and the limiter. */
export class FxChain {
  private readonly _stages: Stage[] = [];
  private readonly _input: AudioNode;
  private readonly _ctx: BaseAudioContext;
  private _fullness: BiquadFilterNode | null = null;
  private _closedHz = 0;
  private _openHz = 0;

  /** Builds the stages `fx` asks for between `input` and `destination`. */
  constructor(ctx: BaseAudioContext, input: AudioNode, destination: AudioNode, fx?: ScoreFx) {
    this._ctx = ctx;
    this._input = input;
    if (fx?.crush) this._stages.push(crushStage(ctx, fx.crush.bits));
    if (fx?.wobble) this._stages.push(wobbleStage(ctx, fx.wobble.cents, fx.wobble.rateHz));
    if (fx?.chorus) this._stages.push(chorusStage(ctx, fx.chorus));
    if (fx?.fullness) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = FILTER_Q;
      filter.frequency.value = fx.fullness.openHz;
      this._fullness = filter;
      this._closedHz = fx.fullness.closedHz;
      this._openHz = fx.fullness.openHz;
      this._stages.push({ input: filter, output: filter, dispose: () => filter.disconnect() });
    }
    let last: AudioNode = input;
    for (const stage of this._stages) {
      last.connect(stage.input);
      last = stage.output;
    }
    last.connect(destination);
  }

  /**
   * Moves the fullness filter, 0 (closed) to 1 (open), exponentially between
   * the score's two cutoffs and smoothed over about 150 ms; `snap` jumps at
   * once. A no-op for a score with no `fx.fullness`.
   */
  setFullness(value: number, snap = false): void {
    const filter = this._fullness;
    if (!filter) return;
    const v = Math.min(1, Math.max(0, value));
    const hz = this._closedHz * (this._openHz / this._closedHz) ** v;
    const now = this._ctx.currentTime;
    filter.frequency.cancelScheduledValues(now);
    if (snap) filter.frequency.value = hz;
    else {
      filter.frequency.setTargetAtTime(hz, now, FULLNESS_SETTLE_SECONDS / TIME_CONSTANTS_TO_SETTLE);
    }
  }

  /** Takes the chain apart; the input node is left for the next chain. */
  dispose(): void {
    this._input.disconnect();
    for (const stage of this._stages) stage.dispose();
    this._stages.length = 0;
  }
}

/** The pumping of dance music: dips a gain by `depth` at each trigger time. */
export class Ducker {
  private readonly _gain: AudioParam;
  private readonly _floor: number;
  private readonly _attack: number;
  private readonly _release: number;

  constructor(gain: AudioParam, spec: NonNullable<ScoreFx['duck']>) {
    this._gain = gain;
    this._floor = 1 - Math.min(1, Math.max(0, spec.depth));
    this._attack = spec.attackMs / MS_PER_SECOND;
    this._release = spec.releaseMs / MS_PER_SECOND;
  }

  /** Schedules a dip that begins at audio time `time`: down over the attack, back up over the release. */
  trigger(time: number): void {
    this._gain.setTargetAtTime(this._floor, time, this._attack / TIME_CONSTANTS_TO_SETTLE);
    this._gain.setTargetAtTime(1, time + this._attack, this._release / TIME_CONSTANTS_TO_SETTLE);
  }
}
