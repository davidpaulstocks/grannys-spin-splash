/**
 * Turns a written score into scheduled notes. The conductor knows nothing
 * about clocks or game objects: hand it a step index, the audio time that
 * step falls on, and how awake each musician is, and it schedules what the
 * orchestra plays at that instant. `AudioOrchestra` drives it in real time;
 * tests and offline renders step it. A step is a sixteenth in the default
 * grid (other metres: `metre.ts`). Notes go through the `InstrumentPlayer`.
 */

import { compileLine, compileSeats, routeFor } from './compiledScore';
import type { CompiledLine, CompiledSeat } from './compiledScore';
import {
  HUMANISE_SECONDS,
  HUMANISE_VELOCITY,
  LIGHT_VELOCITY,
  NOTE_GAIN,
  STINGER_AMP_CHANNEL,
  STINGER_CHANNEL,
  type StingerOptions,
  SUSTAIN_LEGATO,
  TIER_FULL_PART,
  TIER_ORNAMENT,
  lineChannel,
  playDoubled,
  seatChannel,
  sprayChannel,
} from './conductorTuning';
import type { ChannelRoute } from './effects';
import { Harmony } from './Harmony';
import type { InstrumentPlayer } from './instrumentPlayer';
import { metreOf, type Metre } from './metre';
import type { OrchestraGraph } from './OrchestraGraph';
import type { InstrumentId, Score, Tremolo } from './score.types';
import { type Chord, stackedTone, tonicChord } from './theory';
import type { EntranceKind } from './entrance';
import { playFlourish, playSpray, playWakeCall, type SeatSound } from './seatSounds';

export { seatChannel, sprayChannel };

export interface ConductorState {
  /** Charge 0–1 per seat, in seat order. Seats beyond the array are silent. */
  readonly charges: readonly number[];
  readonly frenzy: boolean;
  readonly finale: boolean;
}

/** Called for every note a seated musician plays, so the wall can move with the music. */
export type NoteListener = (seat: number, time: number, velocity: number) => void;

export class Conductor {
  readonly score: Score;
  readonly metre: Metre;
  readonly stepSeconds: number;
  private readonly _bank: InstrumentPlayer;
  private readonly _harmony: Harmony;
  /** The band's volume trim (Score.trim), on every note it plays. */
  private readonly _trim: number;
  private readonly _seats: readonly CompiledSeat[];
  private readonly _bed: readonly CompiledLine[];
  private readonly _finale: readonly CompiledLine[];
  private readonly _frenzy: readonly CompiledLine[];

  /** `band` is how many musicians are on the wall for this gig — the first that many of the score's line-up. */
  constructor(score: Score, bank: InstrumentPlayer, band = score.lineup.length) {
    this.score = score;
    this._bank = bank;
    this.metre = metreOf(score, score.bpm);
    this.stepSeconds = this.metre.stepSeconds;
    this._harmony = new Harmony(score, this.metre);
    this._trim = score.trim ?? 1;
    this._seats = compileSeats(score, band, this.metre);
    this._bed = score.bed.map((line) => compileLine(line, this.metre));
    this._finale = score.finale.map((line) => compileLine(line, this.metre));
    this._frenzy = score.frenzy.map((line) => compileLine(line, this.metre));
  }

  get seatCount(): number {
    return this._seats.length;
  }

  /** Unresolved, a `suspendUntilFull` score sounds every third as a fourth (the closing chord still resolves). */
  setResolved(resolved: boolean): void {
    this._harmony.setResolved(resolved);
  }

  /** How hard a seat is driven through the guitar amp, 0 for clean. */
  seatDrive(seat: number): number {
    return this._seats[seat % this._seats.length]?.part.drive ?? 0;
  }

  seatTremolo(seat: number): Tremolo | undefined {
    return this._seats[seat % this._seats.length]?.part.tremolo;
  }

  seatRoute(seat: number): ChannelRoute {
    return this._seats[seat % this._seats.length]?.route ?? routeFor(this.score, undefined);
  }

  seatName(seat: number): string {
    return this._seats[seat % this._seats.length]?.part.name ?? '';
  }

  /** The instrument seated at a spinner, or null when the band is empty. */
  seatInstrument(seat: number): InstrumentId | null {
    return this._seats[seat % this._seats.length]?.part.instrument ?? null;
  }

  /**
   * Audio-clock time of a step, given when step 0 fell. Off-beat eighths are
   * delayed by the score's swing, on a sixteen-step grid only.
   */
  timeOfStep(step: number, origin: number): number {
    const { stepsPerBeat, stepSeconds, swings } = this.metre;
    const offBeatEighth = swings && step % stepsPerBeat === stepsPerBeat / 2;
    const swing = offBeatEighth ? this.score.swing * stepsPerBeat * stepSeconds : 0;
    return origin + step * stepSeconds + swing;
  }

  /** The chord sounding on `step`. */
  chordAt(step: number): Chord {
    return this._harmony.chordAt(step);
  }

  /** Schedules everything that sounds on `step`. */
  scheduleStep(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    step: number,
    time: number,
    state: ConductorState,
    onNote?: NoteListener,
  ): void {
    const play = (base: string, lines: readonly CompiledLine[]): void => {
      for (const compiled of lines) {
        const route = routeFor(this.score, compiled.line.id);
        const dest = lineChannel(graph, base, compiled.line, route);
        this._playLine(ctx, graph, dest, compiled, step, time, 1, route, compiled.line.detuneCents);
      }
    };
    play('bed', this._bed);
    if (state.finale) play('finale', this._finale);
    if (state.frenzy) play('frenzy', this._frenzy);

    this._seats.forEach((seat, index) => {
      const charge = state.frenzy ? 1 : (state.charges[index] ?? 0);
      if (charge <= 0) return;
      const dest = graph.channel(seatChannel(index), 0, 0, 0, seat.route, seat.part.tremolo);
      const awake = charge >= TIER_FULL_PART;
      this._playLine(
        ctx,
        graph,
        dest,
        awake ? seat.full : seat.light,
        step,
        time,
        awake ? 1 : LIGHT_VELOCITY,
        seat.route,
        seat.part.detuneCents,
        onNote ? (when, velocity) => onNote(index, when, velocity) : undefined,
      );
      if (awake) {
        for (const extra of seat.extras) {
          this._playLine(ctx, graph, dest, extra, step, time, 1, seat.route, seat.part.detuneCents);
        }
      }
      if (seat.ornament && charge >= TIER_ORNAMENT) {
        this._playLine(
          ctx,
          graph,
          dest,
          seat.ornament,
          step,
          time,
          1,
          seat.route,
          seat.part.detuneCents,
        );
      }
    });
  }

  /**
   * The answer to a squirt: one note from the seat's instrument, on the
   * given step, walking up and down the chord as `counter` advances. On a
   * busy band (`busy`, 0..1) it sits an octave up where the instrument reaches.
   */
  spray(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    seat: number,
    step: number,
    time: number,
    args: { counter: number; level: number; busy?: number },
  ): void {
    const sound = this._seatSound(ctx, graph, seat, step, time);
    if (!sound) return;
    playSpray(sound, args.counter, args.level, args.busy ?? 0);
    if (sound.seat.route.bypassDuck) graph.duck(time);
  }

  /**
   * A musician's entrance call on `step`: the wake-up call (`'in'`) or the
   * flourish at full speed (`'full'`), `gainMultiple` times its usual gain.
   */
  entranceCall(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    seat: number,
    step: number,
    args: { time: number; kind: EntranceKind; gainMultiple?: number },
  ): void {
    const sound = this._seatSound(ctx, graph, seat, step, args.time);
    if (!sound) return;
    const play = args.kind === 'in' ? playWakeCall : playFlourish;
    play(sound, args.gainMultiple ?? 1);
  }

  private _seatSound(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    seat: number,
    step: number,
    time: number,
  ): SeatSound | null {
    const compiled = this._seats[seat];
    if (!compiled) return null;
    return {
      bank: this._bank,
      ctx,
      seat: compiled,
      dest: graph.channel(sprayChannel(seat), 0, 1, 0, compiled.route, compiled.part.tremolo),
      harmony: this.chordAt(step),
      gesture: this.metre.gestureSeconds,
      stepSeconds: this.stepSeconds,
      trim: this._trim,
      time,
      pitchOf: (event, floor) => this._harmony.pitchOf(event, floor, step),
    };
  }

  /** One-off notes outside the written parts — fanfares, the final chord. `tone` is a stacked chord-tone index. */
  stinger(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    instrument: InstrumentId,
    step: number,
    time: number,
    options: StingerOptions,
  ): void {
    const harmony = options.tonic
      ? tonicChord(this.score.tonic, this.score.mode)
      : this.chordAt(step);
    const midi =
      options.midi ??
      (options.tone === undefined ? 0 : stackedTone(harmony, options.tone, options.floor ?? 60));
    const dest = options.drive
      ? graph.channel(STINGER_AMP_CHANNEL, 0, 1, options.drive)
      : graph.channel(STINGER_CHANNEL, 0, 1);
    this._bank.play(ctx, dest, instrument, midi, time, {
      gain: options.gain,
      ...(options.holdSeconds === undefined ? {} : { holdSeconds: options.holdSeconds }),
    });
  }

  private _playLine(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    dest: AudioNode,
    compiled: CompiledLine,
    step: number,
    time: number,
    velocityScale: number,
    route: ChannelRoute,
    detuneCents: number | undefined,
    onNote?: (when: number, velocity: number) => void,
  ): void {
    const { stepsPerBar } = this.metre;
    const bar = Math.floor(step / stepsPerBar) % compiled.bars.length;
    const events = compiled.bars[bar];
    if (!events) return;
    const stepInBar = step % stepsPerBar;
    const { line } = compiled;

    for (const event of events) {
      if (event.step !== stepInBar) continue;
      const when = time + Math.random() * HUMANISE_SECONDS;
      const velocity =
        event.velocity * velocityScale * (1 + (Math.random() - 0.5) * HUMANISE_VELOCITY);
      const midi = this._harmony.pitchOf(event, line.floor, step);
      const options = {
        gain: NOTE_GAIN * line.level * velocity * this._trim,
        ...(line.sustain
          ? { holdSeconds: event.lengthSteps * this.stepSeconds * SUSTAIN_LEGATO }
          : {}),
      };
      playDoubled(this._bank, ctx, dest, line.instrument, midi, when, options, detuneCents);
      if (route.bypassDuck) graph.duck(when);
      onNote?.(when, velocity);
    }
  }
}
