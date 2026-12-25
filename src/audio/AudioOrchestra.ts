/**
 * The spinner orchestra (CLAUDE.md section 9): every spinner is a musician with a written part.
 * This class is the game-facing API: the clock is `StepClock`'s, the notes the `Conductor`'s,
 * the signal path `OrchestraGraph`'s, the answers to water `SquirtDirector`'s, the entrances
 * `EntranceDirector`'s.
 */

import { audioBus } from './AudioBus';
import { coinSong } from './orchestra/CoinSong';
import { Conductor } from './orchestra/Conductor';
import type { EntranceEvent } from './orchestra/entrance';
import { EntranceDirector } from './orchestra/EntranceDirector';
import { HumDirector } from './orchestra/HumDirector';
import { scheduleGuestSolo } from './orchestra/guestSoloPlayer';
import type { InstrumentPlayer } from './orchestra/instrumentPlayer';
import type { InstrumentId } from './orchestra/score.types';
import { CUE_MIN_LEAD_SECONDS, OrchestraCore, type Live } from './orchestra/OrchestraCore';
import { NoteQueue } from './orchestra/NoteQueue';
import { OrchestraGraph } from './orchestra/OrchestraGraph';
import {
  seatCharges,
  type OrchestraNote,
  type OrchestraSpinnerSnapshot,
} from './orchestra/orchestraTypes';
import { sampleBank } from './orchestra/SampleBank';
import { seatNewRound } from './orchestra/seating';
import {
  playAccent,
  playAnticipation,
  playClosingChord,
  playCountdownTick,
  playFanfare,
  type Accent,
} from './orchestra/setPieces';
import { SquirtDirector } from './orchestra/SquirtDirector';
import { compositePlayer } from './orchestra/synth/SynthPlayer';
import { resolveScore } from './scores';

export type { OrchestraNote, OrchestraSpinnerSnapshot };
/** The sub-bus the game's one band plays on (the map fades it, leaving the master to the ad fades). */
export const BAND_BUS = 'band';

/** Queued entrances are scheduled this far ahead of the audio clock, as the notes are. */
const ENTRANCE_RELEASE_LOOKAHEAD_SECONDS = 0.12;
/** The final third of the round gets the finale lines. */
const FINALE_FROM_PROGRESS = 2 / 3;
/** The worlds whose band needs only the core sprite (and the synth): the others ask for the band sprites. */
const ORCHESTRA_ONLY_WORLDS: readonly string[] = ['garden', 'travelling'];

export class AudioOrchestra extends OrchestraCore {
  private readonly _player: InstrumentPlayer;
  private readonly _squirts = new SquirtDirector();
  private readonly _queue = new NoteQueue();
  private readonly _entrances = new EntranceDirector();
  /** Set by finish(): the closing chord rings on, so a following stop() must not cut it off. */
  private _finishing = false;
  private _charges: number[] = [];
  /** Spinners on the wall; may exceed the score's seats, which are then shared. */
  private _spinnerCount = 0;
  private _progress = 0;
  private _frenzy = false;
  /** The faint tune a show hums before its band plays: `hum.enabled` is off unless a show turns it on. */
  readonly hum: HumDirector;

  /** `player` makes the sound (recordings and synth); `output` is where the band connects (the master gain, or a bus). */
  constructor(
    player: InstrumentPlayer = compositePlayer,
    private readonly _output: () => AudioNode | null = () => audioBus.bus(BAND_BUS),
  ) {
    super();
    this._player = player;
    this.hum = new HumDirector(player);
  }

  /** Fetches and decodes the instruments, once at boot; never blocks play. */
  preload(): void {
    void sampleBank.load();
  }

  /** Starts a new round seated by `pans` (each spinner's pan, -1..1) when given a `worldId`, else resumes; a no-op until `audioBus.init()` has run. */
  start(worldId?: string, pans: readonly number[] = []): void {
    const band = pans.length > 0 ? pans.length : undefined;
    if (worldId !== undefined && !ORCHESTRA_ONLY_WORLDS.includes(worldId)) sampleBank.hurryBands();
    audioBus.resume();
    const ctx = audioBus.context;
    const master = this._output();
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
      seatNewRound(graph, conductor, pans);
      this.hum.reset(graph, conductor, ctx);
      this._clock.rewind();
      this._charges = [];
      this._progress = 0;
      this._frenzy = false;
      this._squirts.reset();
      this._entrances.reset(0, conductor.metre.beatSeconds);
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
    if (live) this.finishAt(this._at(live, live.conductor.metre.stepsPerBeat).step);
  }

  /** Lands the closing chord on `step` (the band plays on up to it), lets it ring and stops the clock there; once a round. */
  finishAt(step: number): void {
    const live = this._live();
    if (!live || this._clock.ending) return;
    const { ctx, graph, conductor } = live;
    playClosingChord(conductor, ctx, graph, step, conductor.timeOfStep(step, this._clock.origin));
    this._finishing = true;
    this._clock.endAt(step);
  }

  /** Whether the harmony is resolved (a new round starts so); unresolved, a `suspendUntilFull` score sounds every third as a fourth. */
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
    this.hum.mix(live.graph, this._charges, live.ctx.currentTime);
    this._enterFull(live);
  }

  /** Entrances as they are scheduled (seat, audio time, `'in'` or `'full'`) once their sound begins; call once per frame, like `pollNotes`, to time a picture to the sound. */
  pollEntrances(): readonly EntranceEvent[] {
    return this._ctx ? this._entrances.poll(this._ctx.currentTime) : [];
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
    const { step } = this._at(live);
    this._queue.push(
      this._squirts.hit(ctx, graph, conductor, {
        spinner: index,
        seat,
        step,
        origin: this._clock.origin,
        charge: this._charges[seat] ?? 0,
        entrances: this._entrances,
      }),
    );
  }

  /** The wall is nearly full: a timpani roll and a cymbal swell lean into the drop. */
  onFrenzyNear(): void {
    const live = this._live();
    if (!live) return;
    const at = live.ctx.currentTime + CUE_MIN_LEAD_SECONDS;
    playAnticipation(live.conductor, live.ctx, live.graph, this._clock.step, at);
  }

  /** SPLASH FRENZY: crash, timpani and a rising trumpet fanfare, then the frenzy lines for the whole window. */
  onFrenzyStart(): void {
    const live = this._live();
    if (!live) return;
    this._frenzy = true;
    this._entrances.cancelQueued();
    const { ctx, graph, conductor } = live;
    const { step, time } = this._at(live);
    playFanfare(conductor, ctx, graph, step, time);
  }

  onFrenzyEnd(): void {
    this._frenzy = false;
  }

  /** A short musical answer to something the player did, on the next step; `level` is the combo level for `'combo'`. */
  accent(accent: Accent, level = 1): void {
    const live = this._live();
    if (!live) return;
    const { ctx, graph, conductor } = live;
    const { step, time } = this._at(live);
    playAccent(conductor, ctx, graph, accent, step, time, level);
  }

  /** A guest star's solo (Granny's theme in the band's key) for `lengthSteps` steps, starting `delayMs` from now. */
  guestSolo(guestId: string, lengthSteps: number, delayMs = 0): void {
    const live = this._live();
    if (!live) return;
    const step = this._nextStep(live.ctx.currentTime + delayMs / 1000, 4);
    scheduleGuestSolo(live, step, this._clock.origin, guestId, lengthSteps);
  }

  /** A coin landed at `nowMs`: sings the next note up the band's scale. */
  coinLanded(nowMs: number): void {
    const live = this._live();
    if (live) coinSong.land(live, nowMs, this._at(live));
  }

  /** The final-countdown tick. Unquantised: it has to agree with the clock on screen, not the bar line. */
  tick(final: boolean): void {
    const live = this._live();
    if (!live) return;
    const at = live.ctx.currentTime + CUE_MIN_LEAD_SECONDS;
    playCountdownTick(live.conductor, live.ctx, live.graph, this._clock.step, at, final);
  }

  /** One note of a guest instrument on the next step (a chord tone from `floor`, or unpitched with `tone` null). */
  guestNote(instrument: InstrumentId, tone: number | null, gain: number, floor = 67): void {
    const live = this._live();
    if (!live) return;
    const { step, time } = this._at(live);
    const o = tone === null ? { gain } : { tone, floor, gain };
    live.conductor.stinger(live.ctx, live.graph, instrument, step, time, o);
  }

  /** Notes that have sounded since the last call, for the wall to react to; call once per frame. */
  pollNotes(): readonly OrchestraNote[] {
    return this._ctx ? this._queue.poll(this._ctx.currentTime) : [];
  }

  /** Musicians that have just reached full speed get their flourish (not during a Splash Frenzy, when everyone does). */
  private _enterFull(live: Live): void {
    const { ctx, graph, conductor } = live;
    for (const seat of this._squirts.takeNewlyFull()) {
      if (this._frenzy) continue;
      const { step, time } = this._at(live);
      const busy = this._squirts.busy;
      this._entrances.arrive(ctx, graph, conductor, { seat, kind: 'full', step, time, busy });
    }
  }

  private _tick(): void {
    const live = this._live();
    if (!live) return;
    const { ctx, graph, conductor } = live;
    const now = ctx.currentTime;
    this._entrances.setGrid(this._clock.origin, conductor.metre.beatSeconds);
    this._entrances.release(ctx, graph, conductor, now + ENTRANCE_RELEASE_LOOKAHEAD_SECONDS);
    const state = {
      charges: this._squirts.playingCharges(this._charges, now),
      frenzy: this._frenzy,
      finale: this._progress >= FINALE_FROM_PROGRESS,
    };
    this._clock.advance(
      now,
      (step, origin) => conductor.timeOfStep(step, origin),
      (step, time) => {
        conductor.scheduleStep(ctx, graph, step, time, state, (seat, when, velocity) =>
          this._queue.fanOut(seat, when, velocity, conductor.seatCount, this._spinnerCount),
        );
        this.hum.schedule(ctx, conductor, step, time);
      },
    );
  }
}

/** Shared instance — one orchestra for the whole game, like the audio bus it plays through. */
export const audioOrchestra = new AudioOrchestra();
