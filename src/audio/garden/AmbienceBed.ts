/**
 * The garden's air under the music: soft wind, a few distant birds, a bee now and then, and crickets that
 * come in as the player splashes more. Every sound is synthesised; the whole bed is very quiet
 * (`AMBIENCE.masterGain`) and ducks under the big moments. Built on any `BaseAudioContext`, so the same
 * code renders offline for the level check.
 */

import { AMBIENCE } from './garden.data';
import { gapBetween } from './gardenRules';

type Rand = () => number;

export class AmbienceBed {
  /** Everything of the bed passes this fader (duck and fade-in). */
  readonly out: GainNode;
  /** The band's share of the room: the bed thins as the band fills (after fade-in and duck). */
  private readonly _band: GainNode;
  private readonly _crickets: GainNode;
  private _cursor = 0;
  private _stopped = false;
  private readonly _nodes: AudioScheduledSourceNode[] = [];

  constructor(
    private readonly _ctx: BaseAudioContext,
    dest: AudioNode,
    private readonly _rand: Rand = Math.random,
  ) {
    this.out = _ctx.createGain();
    this.out.gain.value = 0;
    this._band = _ctx.createGain();
    this.out.connect(this._band).connect(dest);
    this._buildWind();
    this._crickets = this._buildCrickets();
  }

  /** Fades the bed in from the first press. */
  fadeIn(at: number): void {
    this.out.gain.cancelScheduledValues(at);
    this.out.gain.setValueAtTime(0, at);
    this.out.gain.linearRampToValueAtTime(AMBIENCE.masterGain, at + AMBIENCE.fadeInS);
  }

  /** A big moment: the bed dips and comes back. */
  duck(at: number, holdS: number): void {
    const g = this.out.gain;
    const full = AMBIENCE.masterGain;
    g.cancelScheduledValues(at);
    g.setTargetAtTime(full * AMBIENCE.duckTo, at, AMBIENCE.duckAttackS);
    g.setTargetAtTime(full, at + holdS, AMBIENCE.duckReleaseS / 3);
  }

  /** The band's fader: 1 with no band, lower as it fills (slow, so the air breathes rather than pumps). */
  setBand(gain: number, at: number): void {
    this._band.gain.setTargetAtTime(gain, at, 1.2);
  }

  /** The crickets' level, 0 to 1. */
  setCrickets(share: number, at: number): void {
    this._crickets.gain.setTargetAtTime(AMBIENCE.crickets * share, at, 1.5);
  }

  /** Schedules the birds and bees that fall between audio time `from` and `to` (call again as time runs on). */
  scheduleUntil(to: number): void {
    if (this._stopped) return;
    const { birdGapS, beeGapS } = AMBIENCE;
    let t = Math.max(this._cursor, this._ctx.currentTime);
    let nextBee = this._nextBee ?? t + gapBetween(beeGapS, this._rand());
    while (t < to) {
      t += gapBetween(birdGapS, this._rand());
      if (t >= to) break;
      this._bird(t);
      if (t >= nextBee) {
        this._bee(t + 1.3);
        nextBee = t + gapBetween(beeGapS, this._rand());
      }
    }
    this._nextBee = nextBee;
    this._cursor = t;
  }
  private _nextBee: number | null = null;

  stop(): void {
    this._stopped = true;
    const t = this._ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0, t, 0.2);
    for (const n of this._nodes) {
      try {
        n.stop(t + 1);
      } catch {
        // Already stopped.
      }
    }
  }

  private _noise(seconds: number): AudioBufferSourceNode {
    const ctx = this._ctx;
    const n = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) {
      last = last * 0.96 + (this._rand() * 2 - 1) * 0.2;
      d[i] = last;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    return src;
  }

  private _buildWind(): void {
    const ctx = this._ctx;
    const src = this._noise(4);
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 420;
    band.Q.value = 0.6;
    const sweep = ctx.createOscillator();
    sweep.frequency.value = 0.07;
    const sweepDepth = ctx.createGain();
    sweepDepth.gain.value = 160;
    sweep.connect(sweepDepth).connect(band.frequency);
    const swell = ctx.createOscillator();
    swell.frequency.value = 0.11;
    const swellDepth = ctx.createGain();
    swellDepth.gain.value = AMBIENCE.wind * 0.35;
    const level = ctx.createGain();
    level.gain.value = AMBIENCE.wind * 0.65;
    swell.connect(swellDepth).connect(level.gain);
    src.connect(band).connect(level).connect(this.out);
    for (const n of [src, sweep, swell]) {
      n.start();
      this._nodes.push(n);
    }
  }

  private _buildCrickets(): GainNode {
    const ctx = this._ctx;
    const carrier = ctx.createOscillator();
    carrier.frequency.value = 4300;
    const chirp = ctx.createGain();
    chirp.gain.value = 0;
    const pulse = ctx.createOscillator();
    pulse.type = 'square';
    pulse.frequency.value = 17;
    const pulseShape = ctx.createGain();
    pulseShape.gain.value = 0.5;
    const pulseBias = ctx.createConstantSource();
    pulseBias.offset.value = 0.5;
    const burst = ctx.createOscillator();
    burst.type = 'square';
    burst.frequency.value = 2.3;
    const burstShape = ctx.createGain();
    burstShape.gain.value = 0.5;
    const burstBias = ctx.createConstantSource();
    burstBias.offset.value = 0.5;
    const burstGate = ctx.createGain();
    burstGate.gain.value = 0;
    pulse.connect(pulseShape).connect(chirp.gain);
    pulseBias.connect(chirp.gain);
    burst.connect(burstShape).connect(burstGate.gain);
    burstBias.connect(burstGate.gain);
    const level = ctx.createGain();
    level.gain.value = 0;
    carrier.connect(chirp).connect(burstGate).connect(level).connect(this.out);
    for (const n of [carrier, pulse, pulseBias, burst, burstBias]) {
      n.start();
      this._nodes.push(n);
    }
    return level;
  }

  private _bird(t: number): void {
    const ctx = this._ctx;
    const pan = ctx.createStereoPanner();
    pan.pan.value = this._rand() * 1.6 - 0.8;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 5200;
    const g = ctx.createGain();
    g.gain.value = AMBIENCE.birds;
    g.connect(lp).connect(pan).connect(this.out);
    const base = 2300 + this._rand() * 1500;
    const notes = 2 + Math.floor(this._rand() * 3);
    for (let i = 0; i < notes; i++) {
      const at = t + i * 0.11;
      const o = ctx.createOscillator();
      const e = ctx.createGain();
      o.frequency.setValueAtTime(base * (1 + 0.12 * i), at);
      o.frequency.exponentialRampToValueAtTime(base * (1.35 + 0.1 * i), at + 0.07);
      e.gain.setValueAtTime(0, at);
      e.gain.linearRampToValueAtTime(1, at + 0.012);
      e.gain.exponentialRampToValueAtTime(0.001, at + 0.09);
      o.connect(e).connect(g);
      o.start(at);
      o.stop(at + 0.12);
    }
  }

  private _bee(t: number): void {
    const ctx = this._ctx;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 205;
    const vib = ctx.createOscillator();
    vib.frequency.value = 31;
    const vibDepth = ctx.createGain();
    vibDepth.gain.value = 14;
    vib.connect(vibDepth).connect(o.frequency);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700;
    const e = ctx.createGain();
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(AMBIENCE.bee, t + 1.4);
    e.gain.linearRampToValueAtTime(0, t + 3.2);
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(-0.8, t);
    pan.pan.linearRampToValueAtTime(0.8, t + 3.2);
    o.connect(lp).connect(e).connect(pan).connect(this.out);
    o.start(t);
    vib.start(t);
    o.stop(t + 3.3);
    vib.stop(t + 3.3);
  }
}
