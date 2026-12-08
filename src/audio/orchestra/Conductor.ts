/**
 * Turns a written score into scheduled notes. The conductor knows nothing
 * about clocks or game objects: hand it a step index, the audio time that
 * step falls on, and how awake each musician is, and it schedules what the
 * orchestra plays at that instant. `AudioOrchestra` drives it in real time;
 * tests and offline renders drive it step by step. A step is a sixteenth in
 * the default grid (other metres: `metre.ts`). Every note goes through the
 * `InstrumentPlayer`: the one place a written note becomes a sound.
 */

import {
  compileLine,
  compileSeats,
  routeFor,
  type CompiledLine,
  type CompiledSeat,
} from './compiledScore';
import {
  HUMANISE_SECONDS,
  HUMANISE_VELOCITY,
  LIGHT_VELOCITY,
  NOTE_GAIN,
  SPRAY_CONTOUR,
  SPRAY_GAIN,
  SPRAY_HOLD_GESTURES,
  STINGER_AMP_CHANNEL,
  STINGER_CHANNEL,
  type StingerOptions,
  SUSTAIN_LEGATO,
  TIER_FULL_PART,
  TIER_ORNAMENT,
  WAKE_CALL_GAIN,
  WAKE_CALL_HELD,
  WAKE_CALL_STRUCK_TONES,
  lineChannel,
  seatChannel,
  sprayChannel,
  voiceFloor,
  voiceOf,
} from './conductorTuning';
import type { ChannelRoute } from './effects';
import { Harmony } from './Harmony';
import type { InstrumentPlayer } from './instrumentPlayer';
import { metreOf, type Metre } from './metre';
import type { OrchestraGraph } from './OrchestraGraph';
import type { InstrumentId, Score } from './score.types';
import { type Chord, stackedTone, tonicChord } from './theory';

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
        this._playLine(ctx, graph, dest, compiled, step, time, 1, route);
      }
    };
    play('bed', this._bed);
    if (state.finale) play('finale', this._finale);
    if (state.frenzy) play('frenzy', this._frenzy);

    this._seats.forEach((seat, index) => {
      const charge = state.frenzy ? 1 : (state.charges[index] ?? 0);
      if (charge <= 0) return;
      const dest = graph.channel(seatChannel(index), 0, 0, 0, seat.route);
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
        onNote ? (when, velocity) => onNote(index, when, velocity) : undefined,
      );
      if (awake) {
        for (const extra of seat.extras) {
          this._playLine(ctx, graph, dest, extra, step, time, 1, seat.route);
        }
      }
      if (seat.ornament && charge >= TIER_ORNAMENT) {
        this._playLine(ctx, graph, dest, seat.ornament, step, time, 1, seat.route);
      }
    });
  }

  /**
   * The answer to a squirt: one note from the seat's instrument, on the
   * given step, walking up and down the chord as `counter` advances.
   */
  spray(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    seat: number,
    step: number,
    time: number,
    counter: number,
    level: number,
  ): void {
    const compiled = this._seats[seat];
    if (!compiled) return;
    const { part } = compiled;
    const contour = SPRAY_CONTOUR[counter % SPRAY_CONTOUR.length] ?? 0;
    const midi = compiled.percussive
      ? 0
      : stackedTone(this.chordAt(step), contour, voiceFloor(part));
    const dest = graph.channel(sprayChannel(seat), 0, 1, 0, compiled.route);
    this._bank.play(ctx, dest, voiceOf(part), midi, time, {
      gain: SPRAY_GAIN * level * part.level * this._trim,
      ...(part.sustain ? { holdSeconds: SPRAY_HOLD_GESTURES * this.metre.gestureSeconds } : {}),
    });
    if (compiled.route.bypassDuck) graph.duck(time);
  }

  /** Plays the seat's wake-up call starting on `step`: see WAKE_CALL_HELD and WAKE_CALL_STRUCK_TONES. */
  wakeCall(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    seat: number,
    step: number,
    time: number,
  ): void {
    const compiled = this._seats[seat];
    if (!compiled) return;
    const { part } = compiled;
    const dest = graph.channel(sprayChannel(seat), 0, 1, 0, compiled.route);
    const harmony = this.chordAt(step);
    const gesture = this.metre.gestureSeconds;
    const gain = WAKE_CALL_GAIN * part.level * this._trim;
    if (part.sustain) {
      for (const note of WAKE_CALL_HELD) {
        const midi = stackedTone(harmony, note.tone, voiceFloor(part));
        this._bank.play(ctx, dest, part.instrument, midi, time + note.atGesture * gesture, {
          gain,
          holdSeconds: note.holdGestures * gesture,
        });
      }
      return;
    }
    WAKE_CALL_STRUCK_TONES.forEach((tone, i) => {
      const midi = compiled.percussive ? 0 : stackedTone(harmony, tone, voiceFloor(part));
      // The last note lands hardest, so the call reads as a little "ta-da".
      const accent = i === WAKE_CALL_STRUCK_TONES.length - 1 ? 1 : 0.8;
      this._bank.play(ctx, dest, voiceOf(part), midi, time + i * gesture, {
        gain: gain * accent,
      });
    });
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
      options.tone === undefined ? 0 : stackedTone(harmony, options.tone, options.floor ?? 60);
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
      this._bank.play(
        ctx,
        dest,
        line.instrument,
        this._harmony.pitchOf(event, line.floor, step),
        when,
        {
          gain: NOTE_GAIN * line.level * velocity * this._trim,
          ...(line.sustain
            ? { holdSeconds: event.lengthSteps * this.stepSeconds * SUSTAIN_LEGATO }
            : {}),
        },
      );
      if (route.bypassDuck) graph.duck(when);
      onNote?.(when, velocity);
    }
  }
}
