/**
 * The spinner orchestra — CLAUDE.md §9, the game's headline feature.
 *
 * Every spinner on the wall is a musician with a written part in the world's
 * score: waking it brings the musician in, squirting plays the instrument on
 * the next step, and the round has a shape (finale, Frenzy, closing chord).
 * A score may also ask for another metre, a harmony held unresolved until the
 * band is full (`setResolved`), a low-pass that opens as it fills
 * (`setFullness`) and effects (`Score.fx`).
 *
 * This class owns only the game-facing API: the clock is `StepClock`'s, the
 * notes the `Conductor`'s, the signal path `OrchestraGraph`'s, the answers to
 * water `SquirtDirector`'s and the instruments the `InstrumentPlayer`'s.
 */

import { audioBus } from './AudioBus';
import { chordPitches } from './asmr/chordTones';
import { Conductor } from './orchestra/Conductor';
import type { InstrumentPlayer } from './orchestra/instrumentPlayer';
import { NoteQueue } from './orchestra/NoteQueue';
import { OrchestraGraph, resolveRoom } from './orchestra/OrchestraGraph';
import {
  seatCharges,
  type OrchestraNote,
  type OrchestraSpinnerSnapshot,
} from './orchestra/orchestraTypes';
import { sampleBank } from './orchestra/SampleBank';
import type { InstrumentId, Score } from './orchestra/score.types';
import { seatBand } from './orchestra/seating';
import {
  playAccent,
  playAnticipation,
  playClosingChord,
  playCountdownTick,
  playFanfare,
  type Accent,
} from './orchestra/setPieces';
import { SquirtDirector } from './orchestra/SquirtDirector';
import { StepClock } from './orchestra/StepClock';
import { compositePlayer } from './orchestra/synth/SynthPlayer';
import { resolveScore } from './scores';

export type { OrchestraNote, OrchestraSpinnerSnapshot };

const SPRAY_MIN_LEAD_SECONDS = 0.012;

/** The final third of the round gets the finale lines. */
const FINALE_FROM_PROGRESS = 2 / 3;

/** The one world whose band needs only the core sprite: the others ask for the band sprites. */
const ORCHESTRA_ONLY_WORLD = 'garden';

interface Live {
  readonly ctx: AudioContext;
  readonly graph: OrchestraGraph;
  readonly conductor: Conductor;
}

export class AudioOrchestra {
  private readonly _player: InstrumentPlayer;
  private readonly _clock = new StepClock();
  private readonly _squirts = new SquirtDirector();
  private readonly _queue = new NoteQueue();
  private _ctx: AudioContext | null = null;
  private _graph: OrchestraGraph | null = null;
  private _conductor: Conductor | null = null;
  /** Set by finish(): the closing chord rings on, so a following stop() must not cut it off. */
  private _finishing = false;
  private _charges: number[] = [];
  /** How many spinners are on the wall — may exceed the score's seats, in which case seats are shared. */
  private _spinnerCount = 0;
  private _progress = 0;
  private _frenzy = false;

  /** `player` is where written notes become sound: the recordings and the synth, by default. */
  constructor(player: InstrumentPlayer = compositePlayer) {
    this._player = player;
  }

  /** Fetches and decodes the instruments, once at boot; never blocks play. */
  preload(): void {
    void sampleBank.load();
  }

  /**
   * Starts the music. With a `worldId` this is a new round, seated across the
   * wall by `pans` (each spinner's left-right position, -1..1; their number
   * is the band's size), resolved and fully open. Without one it resumes
   * where `stop()` left off. A no-op until `audioBus.init()` has run on a
   * user gesture.
   */
  start(worldId?: string, pans: readonly number[] = []): void {
    const band = pans.length > 0 ? pans.length : undefined;
    if (worldId !== undefined && worldId !== ORCHESTRA_ONLY_WORLD) sampleBank.hurryBands();
    audioBus.resume();
    const ctx = audioBus.context;
    const master = audioBus.master;
    if (!ctx || !master) return;
    if (ctx !== this._ctx) {
      this._ctx = ctx;
      this._graph = new OrchestraGraph(ctx, master);
    }
    const graph = this._graph;
    if (!graph) return;

    if (worldId || !this._conductor) {
      const conductor = new Conductor(resolveScore(worldId ?? ''), this._player, band);
      this._conductor = conductor;
      graph.resetChannels();
      graph.setFx(conductor.score.fx, conductor.stepSeconds);
      // A venue change is a room change: the hall, the club, the bandstand.
      graph.setRoom(resolveRoom(conductor.score));
      seatBand(graph, conductor, pans);
      this._clock.rewind();
      this._charges = [];
      this._progress = 0;
      this._frenzy = false;
      this._squirts.reset();
      graph.setArc(0);
      graph.setFullness(1, true);
    }
    if (this._clock.running || !this._conductor) return;

    this._finishing = false;
    this._queue.clear();
    this._clock.start(ctx, this._conductor.stepSeconds, () => this._tick());
  }

  /** Stops at once and silences every musician (pause, quit); the position is kept for a resume. */
  stop(): void {
    this._clock.halt();
    if (!this._finishing) this._graph?.silence();
  }

  /** Round over: land a closing chord on the next beat and let it ring. */
  finish(): void {
    const live = this._live();
    if (!live) return;
    const { ctx, graph, conductor } = live;
    const grid = conductor.metre.stepsPerBeat;
    const step = this._nextStep(ctx.currentTime + SPRAY_MIN_LEAD_SECONDS, grid);
    playClosingChord(conductor, ctx, graph, step, conductor.timeOfStep(step, this._clock.origin));
    this._finishing = true;
    this._clock.halt();
  }

  /**
   * Whether the harmony is resolved (default true; a new round starts so).
   * Unresolved, a score with `suspendUntilFull` sounds every third as the
   * perfect fourth above the root.
   */
  setResolved(resolved: boolean): void {
    this._conductor?.setResolved(resolved);
  }

  /**
   * How full the band is, 0 to 1, smoothed over about 150 ms (or at once when
   * `snap`). Moves the score's `fx.fullness` low-pass from `closedHz` to
   * `openHz`; ignored by a score without it.
   */
  setFullness(value: number, snap = false): void {
    this._graph?.setFullness(value, snap);
  }

  /**
   * Drives the mix from live spinner state — call once per frame. Each
   * spinner's charge is its musician's fader; which version of the part they
   * play is decided by the conductor from the same number.
   */
  updateMix(spinners: readonly OrchestraSpinnerSnapshot[]): void {
    const live = this._live();
    if (!live) return;
    this._charges = seatCharges(spinners, live.conductor.seatCount);
    this._spinnerCount = spinners.length;
    this._squirts.mix(live.graph, this._charges, live.ctx.currentTime);
  }

  /** How far through the round we are, 0..1, once per frame: opens the mix and cues the finale. */
  setRoundProgress(progress: number): void {
    const clamped = Math.min(1, Math.max(0, progress));
    if (Math.abs(clamped - this._progress) < 0.004) return;
    this._progress = clamped;
    this._graph?.setArc(clamped);
  }

  /** Water has just landed on the spinner at `index`: its instrument answers on the next step. */
  onSpinnerHit(index: number): void {
    const live = this._live();
    if (!live) return;
    const { ctx, graph, conductor } = live;
    const seat = index % conductor.seatCount;
    const step = this._nextStep(ctx.currentTime + SPRAY_MIN_LEAD_SECONDS, 1);
    this._queue.push(
      this._squirts.hit(ctx, graph, conductor, {
        spinner: index,
        seat,
        step,
        origin: this._clock.origin,
        charge: this._charges[seat] ?? 0,
      }),
    );
  }

  /** The wall is nearly full: a timpani roll and a cymbal swell lean into the drop. */
  onFrenzyNear(): void {
    const live = this._live();
    if (!live) return;
    const at = live.ctx.currentTime + SPRAY_MIN_LEAD_SECONDS;
    playAnticipation(live.conductor, live.ctx, live.graph, this._clock.step, at);
  }

  /** SPLASH FRENZY: crash, timpani and a rising trumpet fanfare, then the frenzy lines for the whole window. */
  onFrenzyStart(): void {
    const live = this._live();
    if (!live) return;
    this._frenzy = true;
    const { ctx, graph, conductor } = live;
    const step = this._nextStep(ctx.currentTime + SPRAY_MIN_LEAD_SECONDS, 1);
    playFanfare(conductor, ctx, graph, step, conductor.timeOfStep(step, this._clock.origin));
  }

  onFrenzyEnd(): void {
    this._frenzy = false;
  }

  /** A short musical answer to something the player did, on the next step; `level` is the combo level for `'combo'`. */
  accent(accent: Accent, level = 1): void {
    const live = this._live();
    if (!live) return;
    const { ctx, graph, conductor } = live;
    const step = this._nextStep(ctx.currentTime + SPRAY_MIN_LEAD_SECONDS, 1);
    const at = conductor.timeOfStep(step, this._clock.origin);
    playAccent(conductor, ctx, graph, accent, step, at, level);
  }

  /** The final-countdown tick. Unquantised: it has to agree with the clock on screen, not the bar line. */
  tick(final: boolean): void {
    const live = this._live();
    if (!live) return;
    const at = live.ctx.currentTime + SPRAY_MIN_LEAD_SECONDS;
    playCountdownTick(live.conductor, live.ctx, live.graph, this._clock.step, at, final);
  }

  /** Notes that have sounded since the last call, for the wall to react to; call once per frame. */
  pollNotes(): readonly OrchestraNote[] {
    return this._ctx ? this._queue.poll(this._ctx.currentTime) : [];
  }

  /** Position within the current beat, 0..1 (a beat is `stepsPerBeat` steps in any metre). */
  beatPhase(): number {
    const live = this._live();
    if (!live) return 0;
    const beats = (live.ctx.currentTime - this._clock.origin) / live.conductor.metre.beatSeconds;
    return beats - Math.floor(beats);
  }

  /** The score most recently seated (Garden's before any round has started). */
  activeScore(): Score {
    return this._conductor?.score ?? resolveScore('');
  }

  /** The musician seated at a spinner: "Flute", "Harp". */
  seatName(index: number): string {
    return this._conductor?.seatName(index) ?? '';
  }

  /** The instrument seated at a spinner, for the sound water makes on it; null before a round is seated. */
  seatInstrument(index: number): InstrumentId | null {
    return this._conductor?.seatInstrument(index) ?? null;
  }

  /**
   * Every MIDI pitch of the chord sounding now (its tones across the
   * keyboard, low to high), so a splash can be tuned to it. Empty when no
   * round is seated.
   */
  currentChordPitches(): number[] {
    return this._conductor ? chordPitches(this._conductor.chordAt(this._clock.step)) : [];
  }

  /** The running round's parts, or null when nothing is playing. */
  private _live(): Live | null {
    const { _ctx: ctx, _graph: graph, _conductor: conductor } = this;
    return this._clock.running && ctx && graph && conductor ? { ctx, graph, conductor } : null;
  }

  /** The first step at or after `time` that falls on a multiple of `grid` steps. */
  private _nextStep(time: number, grid: number): number {
    const conductor = this._conductor;
    return conductor ? this._clock.nextStep(time, grid, conductor.stepSeconds) : 0;
  }

  private _tick(): void {
    const live = this._live();
    if (!live) return;
    const { ctx, graph, conductor } = live;
    const now = ctx.currentTime;
    const state = {
      charges: this._squirts.playingCharges(this._charges, now),
      frenzy: this._frenzy,
      finale: this._progress >= FINALE_FROM_PROGRESS,
    };
    this._clock.advance(
      now,
      (step, origin) => conductor.timeOfStep(step, origin),
      (step, time) =>
        conductor.scheduleStep(ctx, graph, step, time, state, (seat, when, velocity) =>
          this._queue.fanOut(seat, when, velocity, conductor.seatCount, this._spinnerCount),
        ),
    );
  }
}

/** Shared instance — one orchestra for the whole game, like the audio bus it plays through. */
export const audioOrchestra = new AudioOrchestra();
