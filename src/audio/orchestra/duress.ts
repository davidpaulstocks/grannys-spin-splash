/**
 * The band under water (docs/CARNIVAL_ORCHESTRA_STRATEGY.md 5.6): one low-pass and two gains between the
 * band's mix and its room. A hurt plunges the band for a moment (`plunge`); the cage's hush, a knock-out
 * and one heart left hold it down until it is let go (`hold`); and the band's own level, which follows
 * how many play, rides on a gain of its own (`trim`) so the two never fight. Every move is scheduled at
 * an audio time, so an offline render hears exactly what a player does. Wide open it changes nothing.
 */

/** A depth under water: the low-pass's cutoff and the level. */
export interface DuressDepth {
  readonly hz: number;
  readonly level: number;
}

/** Wide open: no filtering anyone can hear, and full level. */
export const OPEN: DuressDepth = { hz: 20000, level: 1 };

/** A plunge: down to `depth` over `attackS`, held `holdS`, then back to the held depth over `releaseS`. */
export interface Plunge {
  readonly depth: DuressDepth;
  readonly attackS: number;
  readonly holdS: number;
  readonly releaseS: number;
}

const FILTER_Q = Math.SQRT1_2;
/** `setTargetAtTime` has settled to about 95% after three time constants. */
const SETTLE = 3;

/** The cutoff an open filter really uses: never above the context's Nyquist frequency. */
export function openHz(sampleRate: number): number {
  return Math.min(OPEN.hz, sampleRate / 2);
}

/** Moves `param` to `value` from audio time `at`, at once or over about `seconds`. */
function glide(param: AudioParam, value: number, seconds: number, at: number): void {
  param.cancelScheduledValues(at);
  if (seconds <= 0) param.setValueAtTime(value, at);
  else param.setTargetAtTime(value, at, seconds / SETTLE);
}

export class Duress {
  /** Where the band's mix connects. */
  readonly input: BiquadFilterNode;
  /** What feeds the room and the tone control. */
  readonly output: GainNode;
  private readonly _dip: GainNode;
  private _held: DuressDepth = OPEN;
  /** When the latest plunge starts to come back up (a hold meanwhile waits for it). */
  private _returnAt = Number.NEGATIVE_INFINITY;

  constructor(private readonly _ctx: BaseAudioContext) {
    const filter = _ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = FILTER_Q;
    filter.frequency.value = openHz(_ctx.sampleRate);
    this._dip = _ctx.createGain();
    this.output = _ctx.createGain();
    filter.connect(this._dip);
    this._dip.connect(this.output);
    this.input = filter;
  }

  /** The depth it rests at between plunges. */
  get held(): DuressDepth {
    return this._held;
  }

  /** Holds the band at `depth` until told otherwise, getting there over about `seconds`. */
  hold(depth: DuressDepth, seconds: number, at = this._ctx.currentTime): void {
    this._held = depth;
    this._move(depth, seconds, Math.max(at, this._returnAt));
  }

  /** A short plunge from audio time `at`, coming back to whatever depth is held. */
  plunge(p: Plunge, at = this._ctx.currentTime): void {
    this._move(p.depth, p.attackS, at);
    this._returnAt = at + p.attackS + p.holdS;
    this._move(this._held, p.releaseS, this._returnAt);
  }

  /** The band's own level (quieter while it is small), over about `seconds`. */
  trim(level: number, seconds: number, at = this._ctx.currentTime): void {
    glide(this.output.gain, level, seconds, at);
  }

  /** Wide open and at full level at once (a new band is seated). */
  reset(): void {
    const now = this._ctx.currentTime;
    this._held = OPEN;
    this._returnAt = Number.NEGATIVE_INFINITY;
    this._move(OPEN, 0, now);
    this.trim(1, 0, now);
  }

  private _move(depth: DuressDepth, seconds: number, at: number): void {
    glide(this.input.frequency, Math.min(depth.hz, openHz(this._ctx.sampleRate)), seconds, at);
    glide(this._dip.gain, depth.level, seconds, at);
  }
}
