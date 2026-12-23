/**
 * The Carnival's music (docs/CARNIVAL_MUSIC_BUILD_2026-12-23.md): the player plays the tune, one splash a note
 * of Granny's theme (`SplatSinger`), and builds the band by playing: every bar with a splash brings a layer in
 * on the next bar line, and when the splashing stops the extra layers leave within two or three bars, while
 * each wave cleared keeps a layer for the world (`LiveBand`). The boss is a drum duet. How the band plays from
 * moment to moment is `Expression`'s, how loud and how far under water `BandMood`'s, the cage, the burst and
 * the roll-call `Climax`'s. It owns no sound of its own; it asks the orchestra (through a small port, so tests
 * drive it without audio).
 */

import { compileSeats } from '../../../audio/orchestra/compiledScore';
import { metreOf } from '../../../audio/orchestra/metre';
import { playAnticipation, playClosingChord } from '../../../audio/orchestra/setPieces';
import { resolveScore } from '../../../audio/scores';
import { BandMood } from './BandMood';
import { BarClock } from './BarClock';
import { BossVoice } from './BossVoice';
import { Climax } from './Climax';
import { Expression } from './Expression';
import { chargeCode } from './expressionRules';
import { KEEP_MS, KEPT } from './keptBands';
import { LiveBand } from './LiveBand';
import { BOSS_VOICE, MAX_CALLS_PER_FRAME, SINGERS_BAND_SHARE } from './music.data';
import type { MusicDebug } from './musicDebug.types';
import { roundProgress, seatPlan, type MusicMode, type SeatPlan } from './musicRules';
import type { MusicWatch } from './musicWatch';
import { NoteLog, bits } from './NoteLog';
import type { OrchestraPort } from './orchestraPort';
import { playBossArrival, playLayerEntrance, playSendOff } from './splatPlay';
import { SplatSinger } from './SplatSinger';
import { leadOf } from './themeRules';
import { voiceFor, type SplatSource } from './voiceFor';

/** A tough target's non-final splat is voiced by the hit's own note when one just sounded. */
const BONK_SWALLOW_MS = 80;

export class CarnivalMusic {
  private _plan: SeatPlan = { total: 1, cap: 1 };
  private _band = new LiveBand(this._plan, -1);
  private _lead = -1;
  private _world = '';
  private _on = false;
  private _prevPlaying: boolean[] = [];
  private _charges: number[] = [];
  private _mode: MusicMode = 'play';
  private _clearedWave = -1;
  private _boss = false;
  private _bossShare = 1;
  private _lastSplatMs = Number.NEGATIVE_INFINITY;
  private _silenceUntil = 0;
  private _won = false;
  private _hearts: number | null = null;
  private _ko = false;
  private _final: ReturnType<typeof setTimeout> | null = null;
  private readonly _bars: BarClock;
  private readonly _log: NoteLog;
  private readonly _expression: Expression;
  private readonly _mood: BandMood;
  private readonly _bossVoice: BossVoice;
  private readonly _singer: SplatSinger;
  readonly climax: Climax;

  constructor(
    private readonly _port: OrchestraPort,
    private readonly _lowPower: boolean,
    private readonly _clock: () => number = () => performance.now(),
  ) {
    this._log = new NoteLog(_clock);
    this._bars = new BarClock(_port);
    this._singer = new SplatSinger(_port, this._log);
    this._expression = new Expression(_lowPower);
    this._mood = new BandMood(_port);
    this._bossVoice = new BossVoice(_port, this._log);
    this.climax = new Climax(_port, this._log);
  }

  /** How many musicians the world seats (one pan each), read from its score before the band starts. */
  seats(lineup: number): number {
    return seatPlan(lineup, this._lowPower).total;
  }

  /** A world opens bare: nothing has joined (a world turned on its side takes over what it had kept). */
  start(worldId: string, lineup: number): void {
    this._plan = seatPlan(lineup, this._lowPower);
    const score = resolveScore(worldId);
    const metre = metreOf(score, score.bpm);
    const lead = leadOf(compileSeats(score, this._plan.total, metre));
    this._lead = lead.index;
    this._band = new LiveBand(this._plan, this._lead);
    const kept = KEPT.get(worldId);
    if (kept && this._clock() - kept.at < KEEP_MS) this._band.restore(kept.state);
    this._singer.reset(score, lead.voice);
    this._bars.start(metre, this._clock());
    this._world = worldId;
    this._on = true;
    this._won = false;
    this._mode = 'play';
    this._boss = false;
    this._bossShare = 1;
    this._clearedWave = -1;
    this._prevPlaying = [];
    this._charges = [];
    this._hearts = null;
    this._ko = false;
    this._silenceUntil = 0;
    this._bossVoice.reset();
    this._mood.reset();
    this._expression.start(worldId, this._plan.total, this._clock());
    this.climax.start(worldId);
  }

  /** The world is over (turned off, or won). A won world's band is not kept. */
  stop(): void {
    if (this._final !== null) clearTimeout(this._final);
    this._final = null;
    if (!this._on) return;
    this._on = false;
    if (this._won) KEPT.delete(this._world);
    else KEPT.set(this._world, { state: this._band.save(), at: this._clock() });
  }

  get won(): boolean {
    return this._won;
  }

  /** How many layers of the band play now (0 while the world is bare). */
  get layersPlaying(): number {
    return this._on ? this._band.live : 0;
  }

  /** A target was splashed: the next note of the tune in its own voice, and the band is told. Returns the pitch played (null when none was). */
  splat(nowMs: number, source: SplatSource): number | null {
    if (!this._on) return null;
    this._band.hit();
    this._lastSplatMs = this._clock();
    this._expression.splat(this._lastSplatMs);
    return this._singer.note(nowMs, voiceFor(source), source.size).midi;
  }

  /** An instrument (a singer, a swooper) was hit: its seat joins for keeps and answers on its own. */
  instrument(seat: number): void {
    if (!this._on) return;
    const s = seat % this._plan.total;
    this._band.hit();
    this._band.instrument(s);
    this._lastSplatMs = this._clock();
    this._expression.splat(this._lastSplatMs);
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
    return this._singer.note(nowMs, 'hard', 120).band;
  }

  /** A hit on the boss: his body is the bass drum, his weak point the timpani, a hit while he cannot be hurt a dull knock. */
  bossHit(kind: 'body' | 'weak' | 'muted', healthShare: number): void {
    if (this._on) this._bossVoice.hit(kind, healthShare);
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
        this._log.record('final', 0);
      });
    }, BOSS_VOICE.breathMs);
  }

  /** The cage bursts: from now on the whole band plays, then the closing chord (`Climax.burst`). */
  burst(cadenceMs: number): boolean {
    if (!this._on) return false;
    this._mode = 'burst';
    return this.climax.burst(cadenceMs);
  }

  /** A heart was lost: the band goes under water, the newest musician steps out for two bars, and an "ouch". */
  hurt(): void {
    if (!this._on) return;
    this._expression.hurt(this._clock(), this._band.joinOrder(), this._prevPlaying);
    this._mood.plunge();
    this.climax.ouch();
  }

  /** Per frame: moves the layers on at each bar line, reads the game's beats, mixes the band (and keeps the note queues drained). */
  update(silenced: readonly boolean[], hush: boolean, singing: number, watch: MusicWatch): void {
    if (!this._on) return;
    this._watch(watch, singing);
    const nowMs = this._clock();
    const { bar, switched } = this._bars.now(nowMs);
    if (switched) this._band.rebase(bar);
    const change = this._band.reach(bar, watch.beat === 'run');
    if (change && change.after > change.before && this._mode === 'play')
      this._port.cue(
        (l, at) => playLayerEntrance(l.conductor, l.ctx, l.graph, at),
        this._bars.stepsPerBar,
      );
    const mask = this._band.mask(this._mode, this._bossShare);
    const quiet = nowMs < this._silenceUntil;
    const playing = mask.map((on, i) => on && !quiet && !silenced[i]);
    const ko = this._ko && this._mode !== 'burst';
    this._charges = this._expression.charges(nowMs, {
      mode: this._mode,
      playing,
      joinOrder: this._band.joinOrder(),
      hushed: hush,
      knockedOut: ko,
    });
    const sounding = this._charges.map((c) => c > 0);
    this._port.updateMix(this._charges.map((charge) => ({ charge })));
    this._call(sounding);
    this._mood.frame({
      playing: sounding.filter(Boolean).length,
      cap: this._plan.cap,
      mode: this._mode,
      hushed: hush,
      knockedOut: ko,
      lowHearts: this._hearts === 1,
    });
    this._port.setRoundProgress(
      roundProgress(this._mode, sounding, this._plan.total, this._bossShare),
    );
    this.climax.frame(hush);
    this._port.pollNotes();
    this._port.pollEntrances();
    if (this._boss && this._bossShare <= BOSS_VOICE.roll.belowShare && this._bossShare > 0)
      this._bossVoice.roll(nowMs);
    this._prevPlaying = sounding;
  }

  /** What the debug read-out shows. */
  debug(): MusicDebug {
    return {
      world: this._world,
      on: this._on,
      total: this._plan.total,
      cap: this._plan.cap,
      ...this._band.readout(),
      playing: bits(this._prevPlaying),
      charges: chargeCode(this._charges),
      away: this._expression.away(),
      hold: this._mood.hold,
      hearts: this._hearts,
      mode: this._mode,
      bossShare: this._boss ? this._bossShare : null,
      lowPower: this._lowPower,
      lead: this._lead,
      tune: this._singer.played,
      notes: this._log.all(),
    };
  }

  /** Reads the waves, the boss and the hearts: a clear keeps a layer, the calm and the boss rearrange, a lost heart hurts. */
  private _watch(w: MusicWatch, singing: number): void {
    if (w.beat === 'clear' && w.phase === 'waves' && this._clearedWave !== w.wave) {
      this._clearedWave = w.wave;
      this._band.cleared();
    }
    if (singing >= 3) this._band.keepShare(SINGERS_BAND_SHARE);
    if (this._hearts !== null && w.hearts !== null && w.hearts < this._hearts && !w.ko) this.hurt();
    if (w.ko && !this._ko) this.climax.knockOut();
    this._hearts = w.hearts;
    this._ko = w.ko;
    if (this._mode === 'burst') return;
    const boss = w.bossShare !== null;
    if (boss && !this._boss)
      this._port.cue((l, at) => playBossArrival(l.conductor, l.ctx, l.graph, at));
    this._boss = boss;
    if (boss) this._bossShare = w.bossShare ?? 1;
    const mode: MusicMode = boss ? 'boss' : w.phase === 'calm' ? 'calm' : 'play';
    if (mode === 'calm' && this._mode !== 'calm')
      this._port.cue((l, at) => playAnticipation(l.conductor, l.ctx, l.graph, at.step, at.time));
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
}
