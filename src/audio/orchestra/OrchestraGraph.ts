/**
 * The orchestra's signal path: one fader-and-pan channel per musician, a
 * shared hall reverb, a tone control that opens across the round, and a
 * limiter guarding the output.
 *
 *   channel fader → pan → duck bus ─┐
 *   (a ducking seat skips the bus) ─┴→ mix → duress ─┬→ post ─┬→ tone ──────┐
 *   (a clear cue skips both) ─────────────────────────┘        └→ reverb → hall ─┤
 *                     stage input ←─────────────────────────────────────────┘
 *   stage input → [score effects, fullness low-pass] → limiter → trim → out
 *
 * The duress (`duress.ts`) is the band under water and the band's own level;
 * a clear channel (the cage's heartbeat, a singer's notes) is spared it.
 * Built against BaseAudioContext so the identical graph can be rendered
 * offline for level checks (tools and tests) as well as played live.
 *
 * Each band plays in its own room (`Room`, set per round with `setRoom`): the
 * hall below is Garden's, and the default.
 */

import { Duress } from './duress';
import { Ducker, FxChain, PLAIN_ROUTE, delayUnit, type ChannelRoute, type Stage } from './effects';
import type { EntrancePlan } from './entrance';
import { buildAmp, buildOutput, buildTremolo, createImpulse } from './graphParts';
import type { Room, Score, ScoreFx, Tremolo } from './score.types';

/** The hall's own tone, before the reverb. */
const REVERB_TONE_HZ = 4200;
const REVERB_SEND_MIN = 0.16;
const REVERB_SEND_MAX = 0.3;

/** Round arc: the top end arrives gradually, so the last ten seconds sound brighter, not just louder. */
const TONE_MIN_HZ = 3600;
const TONE_MAX_HZ = 16000;

/** The concert hall: Garden's room, and every score's default. */
export const HALL_ROOM: Room = {
  reverbSendMin: REVERB_SEND_MIN,
  reverbSendMax: REVERB_SEND_MAX,
  toneMinHz: TONE_MIN_HZ,
};

/** The room a score plays in: its own, or the hall. */
export function resolveRoom(score: Score): Room {
  return score.room ?? HALL_ROOM;
}
const ARC_SMOOTHING_SECONDS = 0.2;
/** `setTargetAtTime` has settled to about 95% after three time constants. */
const TIME_CONSTANTS_TO_SETTLE = 3;

/** Fader moves: quick to arrive so a squirt is answered at once, slow to leave so a decaying spinner fades like a held breath. */
const FADER_RISE_SECONDS = 0.05;
const FADER_FALL_SECONDS = 0.28;
/** A new round fades what still rings of the last one over this long (a cut is a click), then lets it go. */
const CHANNEL_RELEASE_SECONDS = 0.12;
const CHANNEL_DROP_MS = 400;

export class OrchestraGraph {
  private readonly _ctx: BaseAudioContext;
  private readonly _tone: BiquadFilterNode;
  private readonly _reverbSend: GainNode;
  /** Every channel's sound but a clear one's, summed: what the duress takes in. */
  private readonly _mix: GainNode;
  /** The band as the duck sees it: ducking channels skip it, everyone else is dipped by it. */
  private readonly _duckBus: GainNode;
  /** Where the dry band and the reverb return meet before the score's effects. */
  private readonly _stageIn: GainNode;
  /** The band under water, and its own level (see `duress.ts`). */
  readonly duress: Duress;
  /** After the duress: what the tone control, the reverb and the delay hear (a clear channel joins here). */
  private readonly _post: GainNode;
  private readonly _limiter: DynamicsCompressorNode;
  private _chain: FxChain;
  private _delay: Stage | null = null;
  private _delayOnMix = false;
  private _ducker: Ducker | null = null;
  private readonly _faders = new Map<string, GainNode>();
  /** What notes connect to: the fader itself, or the amp in front of it for a driven channel. */
  private readonly _inputs = new Map<string, AudioNode>();
  /** One gain per channel after its pan, which an entrance dips (the band) or lifts (the newcomer). */
  private readonly _dips = new Map<string, GainNode>();
  private readonly _faderTargets = new Map<string, number>();
  /** The oscillators moving tremolo channels' levels, stopped when the channels are dropped. */
  private readonly _wobblers: OscillatorNode[] = [];
  private _room: Room = HALL_ROOM;

  constructor(ctx: BaseAudioContext, destination: AudioNode, room: Room = HALL_ROOM) {
    this._ctx = ctx;
    this._room = room;

    this._limiter = buildOutput(ctx, destination);
    this._stageIn = ctx.createGain();
    this._chain = new FxChain(ctx, this._stageIn, this._limiter);

    this._tone = ctx.createBiquadFilter();
    this._tone.type = 'lowpass';
    this._tone.frequency.value = room.toneMinHz;
    this._tone.Q.value = 0.0001;
    this._tone.connect(this._stageIn);

    this._mix = ctx.createGain();
    this._duckBus = ctx.createGain();
    this._duckBus.connect(this._mix);
    this.duress = new Duress(ctx);
    this._mix.connect(this.duress.input);
    this._post = ctx.createGain();
    this.duress.output.connect(this._post);
    this._post.connect(this._tone);

    const hall = ctx.createConvolver();
    hall.buffer = createImpulse(ctx);
    const damping = ctx.createBiquadFilter();
    damping.type = 'lowpass';
    damping.frequency.value = REVERB_TONE_HZ;
    this._reverbSend = ctx.createGain();
    this._reverbSend.gain.value = room.reverbSendMin;
    this._reverbSend.connect(damping);
    damping.connect(hall);
    hall.connect(this._stageIn);
    this._post.connect(this._reverbSend);
  }

  /**
   * Builds the score's effects for the coming round (call before creating its
   * channels; `AudioOrchestra.start` does). `stepSeconds` times the delay. No
   * `fx` leaves the stage wired straight to the limiter, as before.
   */
  setFx(fx: ScoreFx | undefined, stepSeconds: number): void {
    this._chain.dispose();
    if (this._delay) {
      if (this._delayOnMix) this._post.disconnect(this._delay.input);
      this._delay.dispose();
    }
    this._delay = null;
    this._delayOnMix = false;
    this._ducker = null;
    const now = this._ctx.currentTime;
    this._duckBus.gain.cancelScheduledValues(now);
    this._duckBus.gain.value = 1;
    this._chain = new FxChain(this._ctx, this._stageIn, this._limiter, fx);
    if (fx?.delay) {
      this._delay = delayUnit(this._ctx, fx.delay, stepSeconds);
      this._delay.output.connect(this._stageIn);
      this._delayOnMix = fx.delay.seats === undefined;
      if (this._delayOnMix) this._post.connect(this._delay.input);
    }
    if (fx?.duck) this._ducker = new Ducker(this._duckBus.gain, fx.duck);
  }

  /** The score's fullness filter, 0 closed to 1 open (a no-op without `fx.fullness`); see `FxChain.setFullness`. */
  setFullness(value: number, snap = false): void {
    this._chain.setFullness(value, snap);
  }

  /** A note by a ducking seat sounds at `time`: dips the rest of the band (a no-op without `fx.duck`). */
  duck(time: number): void {
    this._ducker?.trigger(time);
  }

  /**
   * An entrance at audio time `time`: every channel but `exempt` dips to
   * `level` over the attack, holds, and returns over the release; the exempt
   * channels (the newcomer's) are lifted to `lift` and ease back over
   * `liftSeconds`. Separate from the score's duck, so the two do not fight.
   */
  entrance(plan: EntrancePlan): void {
    const { time, level, lift, exempt } = plan;
    const settle = TIME_CONSTANTS_TO_SETTLE;
    for (const [id, dip] of this._dips) {
      const gain = dip.gain;
      if (exempt.includes(id)) {
        gain.cancelScheduledValues(time);
        gain.setValueAtTime(lift, time);
        gain.setTargetAtTime(1, time, plan.liftSeconds / settle);
      } else if (level < 1) {
        gain.cancelScheduledValues(time);
        gain.setTargetAtTime(level, time, plan.attackSeconds / settle);
        const back = time + plan.attackSeconds + plan.holdSeconds;
        gain.setTargetAtTime(1, back, plan.releaseSeconds / settle);
      }
    }
  }

  /**
   * Returns the input node for a named channel, creating it on first use.
   * `pan` is −1 (left) to 1 (right) and only applies at creation — a
   * musician's seat doesn't move mid-round. `route` says whether the channel
   * is spared the score's duck and whether it feeds its per-seat delay.
   * `tremolo` puts an amplitude wobble on this channel alone (after the amp, before the fader).
   */
  channel(
    id: string,
    pan = 0,
    initialGain = 0,
    drive = 0,
    route: ChannelRoute = PLAIN_ROUTE,
    tremolo?: Tremolo,
  ): AudioNode {
    const existing = this._inputs.get(id);
    if (existing) return existing;

    const fader = this._ctx.createGain();
    fader.gain.value = initialGain;
    this._faderTargets.set(id, initialGain);
    const panner = this._ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    fader.connect(panner);
    const dip = this._ctx.createGain();
    this._dips.set(id, dip);
    panner.connect(dip);
    dip.connect(route.clear ? this._post : route.bypassDuck ? this._mix : this._duckBus);
    if (route.delaySend && this._delay) panner.connect(this._delay.input);
    this._faders.set(id, fader);
    let head: AudioNode = fader;
    if (tremolo) {
      const stage = buildTremolo(this._ctx, tremolo, fader);
      this._wobblers.push(stage.lfo);
      head = stage.input;
    }
    const input = drive > 0 ? buildAmp(this._ctx, drive, head) : head;
    this._inputs.set(id, input);
    return input;
  }

  /** Moves a channel's fader. No-op if the level hasn't meaningfully changed, so it is safe to call every frame. */
  setLevel(id: string, level: number): void {
    const fader = this._faders.get(id);
    if (!fader) return;
    const previous = this._faderTargets.get(id) ?? 0;
    if (Math.abs(level - previous) < 0.005) return;
    this._faderTargets.set(id, level);
    const seconds = level > previous ? FADER_RISE_SECONDS : FADER_FALL_SECONDS;
    fader.gain.setTargetAtTime(level, this._ctx.currentTime, seconds / 3);
  }

  /**
   * Moves the band into a new room — call at the start of a round, when the
   * venue may have changed. The tone and reverb snap to the room's opening
   * values; `setArc` then opens them across the round as before.
   */
  setRoom(room: Room): void {
    this._room = room;
    const now = this._ctx.currentTime;
    this._tone.frequency.cancelScheduledValues(now);
    this._tone.frequency.value = room.toneMinHz;
    this._reverbSend.gain.cancelScheduledValues(now);
    this._reverbSend.gain.value = room.reverbSendMin;
  }

  /** `progress` 0–1 through the round: opens the tone control and deepens the hall (from audio time `now`). */
  setArc(progress: number, now = this._ctx.currentTime): void {
    const eased = progress * progress;
    this._tone.frequency.setTargetAtTime(
      this._room.toneMinHz + (TONE_MAX_HZ - this._room.toneMinHz) * eased,
      now,
      ARC_SMOOTHING_SECONDS,
    );
    this._reverbSend.gain.setTargetAtTime(
      this._room.reverbSendMin + (this._room.reverbSendMax - this._room.reverbSendMin) * eased,
      now,
      ARC_SMOOTHING_SECONDS,
    );
  }

  /** Silences every channel at once — pause, quit, scene shutdown. */
  silence(): void {
    for (const [id, fader] of this._faders) {
      fader.gain.cancelScheduledValues(this._ctx.currentTime);
      fader.gain.value = 0;
      this._faderTargets.set(id, 0);
    }
  }

  /** Drops every channel so the next round seats its musicians afresh (a new world has a different wall); what still rings fades out, it is not cut. */
  resetChannels(): void {
    const now = this._ctx.currentTime;
    const old = [...this._dips.values()];
    for (const fader of this._faders.values()) {
      fader.gain.cancelScheduledValues(now);
      fader.gain.setTargetAtTime(0, now, CHANNEL_RELEASE_SECONDS / TIME_CONSTANTS_TO_SETTLE);
    }
    setTimeout(() => old.forEach((dip) => dip.disconnect()), CHANNEL_DROP_MS);
    for (const wobbler of this._wobblers.splice(0)) wobbler.stop();
    this._faders.clear();
    this._inputs.clear();
    this._dips.clear();
    this._faderTargets.clear();
  }
}
