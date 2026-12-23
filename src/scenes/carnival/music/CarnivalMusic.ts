/**
 * The Carnival's music: the band is earned and kept (a musician who joins stays for the world), every splat
 * plays one note on the band's own instruments, and the boss is a drum duet. It owns no sound of its own; it
 * asks the orchestra (through a small port, so tests drive it without audio) for the band's mix, for the
 * entrance calls and for the notes on the grid.
 */

import { familyOf } from '../../../audio/orchestra/families';
import { SPRAY_CONTOUR } from '../../../audio/orchestra/conductorTuning';
import type { InstrumentId } from '../../../audio/orchestra/score.types';
import type { OrchestraPort } from './orchestraPort';
import { playAnticipation, playClosingChord } from '../../../audio/orchestra/setPieces';
import {
  BAND_TRIM,
  BOSS_VOICE,
  JOINED_CHARGE,
  MAX_CALLS_PER_FRAME,
  type VoiceId,
} from './music.data';
import {
  Ratchet,
  SplatGate,
  SplatTones,
  bandTrim,
  playingMask,
  roundProgress,
  seatPlan,
  singersSeats,
  splatTime,
  type MusicMode,
  type SeatPlan,
} from './musicRules';
import type { MusicWatch } from './musicWatch';
import { playBossArrival, playBossHit, playBossRoll, playSendOff, playSplat } from './splatPlay';
import { voiceFor, type SplatSource } from './voiceFor';
import { KEEP_MS, KEPT } from './keptBands';
import type { MusicDebug, NoteRecord } from './musicDebug.types';

const RECENT_NOTES = 24;
/** A tough target's non-final splat is voiced by the hit's own note when one just sounded. */
const BONK_SWALLOW_MS = 80;

export class CarnivalMusic {
  private _plan: SeatPlan = { total: 1, cap: 1 };
  private _ratchet = new Ratchet(this._plan);
  private _world = '';
  private _on = false;
  private readonly _tones = new SplatTones();
  private readonly _gate: SplatGate;
  private _bossGate = new Map<string, number>();
  private _weakHits = 0;
  private _prevPlaying: boolean[] = [];
  private _trim = -1;
  /** Where the band's level goes (the band's bus); unset in tests. */
  onTrim: ((level: number) => void) | null = null;
  private _mode: MusicMode = 'play';
  private _clearedWave = -1;
  private _boss = false;
  private _bossShare = 1;
  private _lastSplatMs = Number.NEGATIVE_INFINITY;
  private _lastRollMs = Number.NEGATIVE_INFINITY;
  private _silenceUntil = 0;
  private _won = false;
  private _final: ReturnType<typeof setTimeout> | null = null;
  private readonly _notes: NoteRecord[] = [];

  constructor(
    private readonly _port: OrchestraPort,
    private readonly _lowPower: boolean,
    private readonly _clock: () => number = () => performance.now(),
  ) {
    this._gate = new SplatGate(_lowPower);
  }

  /** How many musicians the world seats (one pan each), read from its score before the band starts. */
  seats(lineup: number): number {
    return seatPlan(lineup, this._lowPower).total;
  }

  /** A world opens: nothing has joined (a world turned on its side takes over what it had earned). */
  start(worldId: string, lineup: number): void {
    this._plan = seatPlan(lineup, this._lowPower);
    this._ratchet = new Ratchet(this._plan);
    const kept = KEPT.get(worldId);
    if (kept && this._clock() - kept.at < KEEP_MS) this._ratchet.restore(kept.state);
    this._world = worldId;
    this._on = true;
    this._won = false;
    this._mode = 'play';
    this._boss = false;
    this._bossShare = 1;
    this._clearedWave = -1;
    this._weakHits = 0;
    this._prevPlaying = [];
    this._bossGate.clear();
    this._gate.reset();
    this._silenceUntil = 0;
    this._trim = -1;
  }

  /** The world is over (turned off, or won). A won world's band is not kept. */
  stop(): void {
    if (this._final !== null) clearTimeout(this._final);
    this._final = null;
    if (!this._on) return;
    this._on = false;
    if (this._won) KEPT.delete(this._world);
    else KEPT.set(this._world, { state: this._ratchet.save(), at: this._clock() });
  }

  get won(): boolean {
    return this._won;
  }

  /** A target was splashed: the band may grow, and the splat sings one note in its own voice. */
  splat(nowMs: number, source: SplatSource): void {
    if (!this._on) return;
    this._ratchet.splat();
    this._lastSplatMs = this._clock();
    this._note(nowMs, voiceFor(source), source.id, source.size, false);
  }

  /** An instrument (a singer, a swooper) was hit: its seat joins for keeps and answers on its own. */
  instrument(seat: number): void {
    if (!this._on) return;
    const s = seat % this._plan.total;
    this._ratchet.splat();
    this._ratchet.instrument(s);
    this._lastSplatMs = this._clock();
    this._port.onSpinnerHit(s);
  }

  /**
   * The tough-target note. A splash that already sounded its own note swallows it; the send-off plays
   * the top of the chord. False when no band is playing (the caller then falls back to its own tone).
   */
  bonk(final: boolean, nowMs: number): boolean {
    if (!this._on) return false;
    if (final)
      return this._port.cue((live, at) =>
        playSendOff(live.conductor, live.ctx, live.graph, at, false),
      );
    if (this._clock() - this._lastSplatMs < BONK_SWALLOW_MS) return true;
    return this._note(nowMs, 'hard', 'bonk', 120, false);
  }

  /** A hit on the boss: his body is the bass drum, his weak point the timpani, a hit while he cannot be hurt a dull knock. */
  bossHit(kind: 'body' | 'weak' | 'muted', healthShare: number): void {
    if (!this._on) return;
    this._port.cue((live, at) => {
      const { conductor, ctx, graph } = live;
      const beat = conductor.metre.stepsPerBeat;
      const index = Math.floor(
        at.step / (kind === 'weak' ? beat : Math.max(1, Math.round(beat / 2))),
      );
      if (this._bossGate.get(kind) === index) return;
      this._bossGate.set(kind, index);
      let crash = false;
      if (kind === 'weak') {
        this._weakHits++;
        const bar = Math.floor(at.step / conductor.metre.stepsPerBar);
        crash =
          this._weakHits % BOSS_VOICE.weak.crashEvery === 0 && this._bossGate.get('crash') !== bar;
        if (crash) this._bossGate.set('crash', bar);
      }
      const tones = BOSS_VOICE.tones;
      const tone =
        tones[Math.min(tones.length - 1, Math.floor((1 - healthShare) * tones.length))] ?? 0;
      playBossHit(conductor, ctx, graph, { step: at.step, time: at.time }, { kind, tone, crash });
      this._record(`boss-${kind}`, tone);
    });
  }

  /** The last blow: the band is cut for a held breath, then the crash, the drums and the home chord. */
  bossFinal(): void {
    if (!this._on || this._won) return;
    this._won = true;
    this._silenceUntil = this._clock() + BOSS_VOICE.breathMs;
    this._final = setTimeout(() => {
      this._final = null;
      this._port.cue((live, at) => {
        playClosingChord(live.conductor, live.ctx, live.graph, at.step, at.time);
        this._record('final', 0);
      });
    }, BOSS_VOICE.breathMs);
  }

  /** Per frame: grows the band, reads the game's beats, mixes the band (and keeps the note queues drained). */
  update(silenced: readonly boolean[], hush: boolean, singing: number, watch: MusicWatch): void {
    if (!this._on) return;
    this._watch(watch, singing);
    const nowMs = this._clock();
    const mask = playingMask(this._mode, this._ratchet.mask(), this._plan, this._bossShare);
    const quiet = hush || nowMs < this._silenceUntil;
    const playing = mask.map((on, i) => on && !quiet && !silenced[i]);
    this._port.updateMix(playing.map((on) => ({ charge: on ? JOINED_CHARGE : 0 })));
    this._call(playing);
    this._level(playing.filter(Boolean).length);
    this._port.setRoundProgress(
      roundProgress(this._mode, playing, this._plan.total, this._bossShare),
    );
    this._port.pollNotes();
    this._port.pollEntrances();
    if (this._boss && this._bossShare <= BOSS_VOICE.roll.belowShare && this._bossShare > 0)
      this._roll(nowMs);
    this._prevPlaying = playing;
  }

  /** The band bus follows the size of the band (a small band is not as loud as the tutti). */
  private _level(playing: number): void {
    const trim = bandTrim(playing, this._plan.cap, this._mode === 'burst');
    if (Math.abs(trim - this._trim) < BAND_TRIM.step) return;
    this._trim = trim;
    this.onTrim?.(trim);
  }

  /** What the debug read-out shows. */
  debug(): MusicDebug {
    return {
      world: this._world,
      on: this._on,
      total: this._plan.total,
      cap: this._plan.cap,
      joined: this._ratchet
        .mask()
        .map((x) => (x ? 1 : 0))
        .join(''),
      playing: this._prevPlaying.map((x) => (x ? 1 : 0)).join(''),
      splats: this._ratchet.splats,
      clears: this._ratchet.clears,
      mode: this._mode,
      bossShare: this._boss ? this._bossShare : null,
      lowPower: this._lowPower,
      notes: [...this._notes],
    };
  }

  /** One splat note, on the next step (the half step before it in a slow world). */
  private _note(nowMs: number, voice: VoiceId, key: string, size: number, top: boolean): boolean {
    return this._port.cue((live, at) => {
      const { conductor, ctx, graph } = live;
      const m = conductor.metre;
      if (!this._gate.allow(key, at.step, m.stepsPerBeat, m.stepsPerBar)) return;
      const t = this._tones.next(nowMs, SPRAY_CONTOUR);
      const time = splatTime(at.earliest, at.prevTime, at.time, conductor.stepSeconds);
      playSplat(conductor, ctx, graph, {
        voice,
        tone: t.tone,
        top: top || t.top,
        step: at.step,
        time,
        size,
        wind: this._woodwind(),
      });
      this._record(voice, t.tone);
    });
  }

  /** The band's first joined woodwind, when it has one (the air voice plays on it). */
  private _woodwind(): InstrumentId | null {
    const mask = this._ratchet.mask();
    for (let i = 0; i < mask.length; i++) {
      if (!mask[i]) continue;
      const id = this._port.seatInstrument(i);
      if (id && familyOf(id) === 'woodwind') return id;
    }
    return null;
  }

  /** Reads the waves and the boss: wave clears guarantee seats, the calm and the boss rearrange. */
  private _watch(w: MusicWatch, singing: number): void {
    if (w.beat === 'clear' && w.phase === 'waves' && this._clearedWave !== w.wave) {
      this._clearedWave = w.wave;
      this._ratchet.waveCleared(w.inRound);
    }
    if (singing >= 3) this._ratchet.atLeast(singersSeats(this._plan.cap));
    const boss = w.bossShare !== null;
    if (boss && !this._boss)
      this._port.cue((l, at) => playBossArrival(l.conductor, l.ctx, l.graph, at));
    this._boss = boss;
    if (boss) this._bossShare = w.bossShare ?? 1;
    const mode: MusicMode = boss ? 'boss' : w.phase === 'calm' ? 'calm' : 'play';
    if (mode === 'calm' && this._mode !== 'calm') {
      this._ratchet.waveCleared(5);
      this._port.cue((l, at) => playAnticipation(l.conductor, l.ctx, l.graph, at.step, at.time));
    }
    this._mode = mode;
  }

  /** Entrance calls for musicians that just came in (a few at a time: more would be a wall of calls). */
  private _call(playing: readonly boolean[]): void {
    let calls = 0;
    for (let i = 0; i < playing.length && calls < MAX_CALLS_PER_FRAME; i++) {
      if (!playing[i] || this._prevPlaying[i] !== false) continue;
      this._port.onSpinnerHit(i);
      calls++;
    }
  }

  /** A roll under the last tenth of his health, once a bar. */
  private _roll(nowMs: number): void {
    this._port.cue((live, at) => {
      const bar = live.conductor.metre.stepsPerBar * live.conductor.stepSeconds * 1000;
      if (nowMs - this._lastRollMs < bar) return;
      this._lastRollMs = nowMs;
      playBossRoll(live.conductor, live.ctx, live.graph, at);
      this._record('roll', 0);
    });
  }

  private _record(what: string, tone: number): void {
    this._notes.push({ what, tone, atMs: Math.round(this._clock()) });
    if (this._notes.length > RECENT_NOTES) this._notes.shift();
  }
}
