/**
 * The wave director (pure, unit-tested): what to throw onto the wall and when. A round is five
 * waves, each its own little challenge (`waves/`: a theme, a count, a pacing shape, an intro, a
 * clear and a breather), then the boss ends the round; the next round (after the results beat) is
 * the same shape and harder. The director only says WHAT to spawn; the scene places it.
 */

import { BOSS_FILLER_GAP_SCALE, INSTRUMENT_RESPAWN_MS, SINGER_FROM_MS } from './carnival.data';
import type { Rng } from './behaviours';
import { groupQuota, groupSize } from './waves/formations';
import { WaveFlow, type FlowEvent } from './waves/WaveFlow';
import { nextThemeFor, themeFor, themedSpeed } from './waves/waveRules';
import { paceQuota, paceSetup } from './waves/paceSetup';
import { lastSlot, nextSlot, waveAt } from './waves/placePace';
import type { WaveTheme } from './waves/waveThemes.data';
import { BarFullGate } from './barfull/BarFullGate';
import { flowBeats } from './verb/simpleRules';
import { simpleOn } from './verb/verbArms';
import { bossFillers, roomNow, singerSlots } from './waves/crowdRules';
import { pickSinger } from './fern/singerIds';
import { gangFiller } from './gang/gangFiller';
import { throwsSingers } from './gang/gangRules';
import { waveSpec, type WaveSpec, type WaveStage } from './waves/waveSpec';
import { drawDef, eligible, familyPool } from './waves/wavePools';
import { FeatureFeed, featuredTheme } from './setpiece/setPieceRules';

export { drawDef, eligible, familyPool, waveSpec };
export type { WaveSpec, WaveStage };

export interface DirectorView {
  /** Live targets (no instruments, boss or projectiles). */
  readonly alive: number;
  readonly instrumentsAlive: number;
  /** Instruments with no blocker on them (blockers need one). */
  readonly instrumentsFree: number;
  readonly bossAlive: boolean;
  readonly gold: number;
}

export interface DirectorOut {
  readonly spawns: readonly string[];
  /** Set on the frame a wave begins. */
  readonly newWave: number | null;
  /** True once, when the boss should come. */
  readonly startBoss: boolean;
  /** The beats that began this step. */
  readonly events?: readonly DirectorEvent[];
  /** How the run ended, with the 'clear' event. */
  readonly clearReason?: 'quota' | 'time';
}

/** `calm` is the beat between the last wave's clear and the boss: nothing is thrown and the wall must empty. */
export type DirectorPhase = 'waves' | 'calm' | 'boss' | 'results';
/** A beat that began: a wave's own, then the calm before the boss and the boss itself. */
export type DirectorEvent = FlowEvent | 'calm' | 'boss';

export class WaveDirector {
  phase: DirectorPhase = 'waves';
  private _wave = 1;
  private _flow: WaveFlow;
  private _instClock = INSTRUMENT_RESPAWN_MS;
  private _runMs = 0;
  private _bossSent = false;
  /** Each wave's feature (a set piece or big moment), dealt once. */
  private readonly _feed = new FeatureFeed();
  private _fillerClock = 0;
  private _calmMs = 0;
  private _emptyMs = 0;
  /** Set by `jumpTo`: the only defs thrown until the wave changes. */
  private _family: readonly string[] | null = null;
  private _jumpBurst = 0;
  /** The tempo lock's pace: spawn gaps are divided by it. */
  private _pace = 1;
  private readonly _gate = new BarFullGate();

  constructor(
    private readonly _rng: Rng,
    private readonly _place = 'garden',
  ) {
    this._flow = this._newFlow();
  }

  /** Sets the pace the spawn gap follows (wave and boss timing stay on the wall clock). */
  setPace(pace: number): void {
    this._pace = pace;
  }

  /** The wave's numbers: the plain ladder's, with the theme's own speed and toughness on top. */
  get spec(): WaveSpec {
    const base = waveSpec(this._wave);
    if (this.phase !== 'waves') return base;
    const theme = this._theme();
    return {
      ...base,
      speedScale: base.speedScale * themedSpeed(base.inRound, base.round, theme),
      hpScale: base.hpScale * theme.hpScale,
    };
  }

  /** The boss is on its way or out (last wave clearing, the bar full, the calm, or here): the extras, rails and gong hold off. */
  get approaching(): boolean {
    if (this.phase === 'calm' || this.phase === 'boss' || this._gate.draining) return true;
    return (
      this.phase === 'waves' &&
      this._flow.setup.lastWave &&
      (this._flow.phase === 'clear' || this._flow.phase === 'breather' || this._flow.lastOnes)
    );
  }

  get wave(): number {
    return this._wave;
  }

  /** Where the wave stands (its beat, theme, count), for the show that draws it. */
  get stage(): WaveStage {
    const spec = waveSpec(this._wave);
    return {
      wave: this._wave,
      round: spec.round,
      inRound: spec.inRound,
      phase: this._flow.phase,
      phaseMs: this._flow.phaseMs,
      phaseLen: this._flow.phaseLen,
      theme: this._theme(),
      next: nextThemeFor(this._place, spec.inRound, spec.round),
      quota: this._flow.quota,
      thrown: this._flow.thrown,
    };
  }

  /** Advances by `dtMs`. */
  update(dtMs: number, view: DirectorView): DirectorOut {
    this._runMs += dtMs;
    const spawns: string[] = [];
    let newWave: number | null = null;
    let startBoss = false;
    let events: readonly DirectorEvent[] = [];
    let clearReason: DirectorOut['clearReason'];
    if (this.phase === 'results') return { spawns, newWave, startBoss };

    if (this.phase === 'waves') {
      const g = this._gate.step(dtMs, view.alive);
      if (g === 'drain') return { spawns, newWave, startBoss };
      if (g === 'calm') {
        this.phase = 'calm';
        this._calmMs = this._emptyMs = 0;
        return { spawns, newWave, startBoss, events: ['calm'] };
      }
      const spec = this.spec;
      const cap = Math.min(spec.maxAlive, this._feed.cap(this._flow.runMs));
      const room = Math.min(cap - view.alive, roomNow());
      const step = this._flow.step(dtMs, view.alive, room, this._pace);
      events = step.events;
      clearReason = step.reason;
      if (events.includes('intro')) newWave = this._wave;
      const first = this._flow.thrown - step.due;
      for (let i = 0; i < step.due; i++) this._pushThemed(spawns, view, first + i);
      if (this._jumpBurst > 0 && this._flow.phase === 'run') {
        for (let i = 0; i < this._jumpBurst; i++) this._pushThemed(spawns, view, -1);
        this._jumpBurst = 0;
      }
      spawns.push(...this._feed.due(this._place, this._wave, spec.inRound, spec.round, this._flow));
      if (step.done) {
        const next = nextSlot(this._place, spec.inRound);
        if (next === null) {
          this.phase = 'calm';
          this._calmMs = 0;
          this._emptyMs = 0;
          events = [...events, 'calm'];
        } else {
          this._wave = waveAt(spec.round, next);
          this._family = null;
          this._flow = this._newFlow();
        }
      }
    } else if (this.phase === 'calm') {
      this._calmMs += dtMs;
      this._emptyMs = view.alive === 0 ? this._emptyMs + dtMs : 0;
      if (this._gate.bossDue(this._calmMs, this._emptyMs)) {
        this.phase = 'boss';
        startBoss = !this._bossSent;
        this._bossSent = true;
        events = ['boss'];
      }
      return { spawns, newWave, startBoss, events };
    } else {
      this._fillerClock += dtMs;
      const gap = (waveSpec(this._wave).spawnGapMs * BOSS_FILLER_GAP_SCALE) / this._pace;
      while (this._fillerClock >= gap) {
        this._fillerClock -= gap;
        if (view.alive + spawns.length < bossFillers()) this._pushFiller(spawns, view);
      }
    }
    this._instruments(dtMs, view, spawns);
    return { spawns, newWave, startBoss, events, ...(clearReason ? { clearReason } : {}) };
  }

  /** The boss is beaten (or gone): the results beat takes over. */
  bossDone(): void {
    this.phase = 'results';
  }

  /** The results are over: the next round, harder, begins at once. */
  nextRound(): void {
    const { round, inRound } = waveSpec(this._wave);
    const n = nextSlot(this._place, inRound);
    this._wave = n === null ? waveAt(round + 1, 1) : waveAt(round, n);
    this._restart();
  }

  /** A lost boss: the round's last wave again (the boss follows it), at the same strength. */
  retryRound(): void {
    this._wave = waveAt(waveSpec(this._wave).round, lastSlot(this._place));
    this._restart();
  }

  get family(): readonly string[] | null {
    return this._family;
  }

  /**
   * Drops the pending launches and throws only `defIds` (with a small burst, the first launch on the
   * next update) until the wave changes. False, and nothing changes, outside a wave's run.
   */
  jumpTo(defIds: readonly string[], burst = 0): boolean {
    if (this.phase !== 'waves' || this._flow.phase !== 'run' || defIds.length === 0) return false;
    this._family = defIds;
    this._jumpBurst = burst;
    return true;
  }

  private _theme(): WaveTheme {
    const s = waveSpec(this._wave);
    return featuredTheme(
      themeFor(this._place, s.inRound, s.round),
      this._place,
      s.inRound,
      s.round,
    );
  }

  private _newFlow(): WaveFlow {
    const spec = waveSpec(this._wave);
    const theme = themeFor(this._place, spec.inRound, spec.round);
    const beats = flowBeats(simpleOn());
    return new WaveFlow({
      quota: groupQuota(paceQuota(this._place, spec.inRound, spec.round, theme)),
      gapMs: spec.spawnGapMs,
      shape: theme.shape,
      introHoldMs: spec.inRound === 1 ? 0 : beats.introHoldMs,
      beats,
      group: groupSize(),
      lastWave: spec.inRound >= lastSlot(this._place),
      ...paceSetup(this._place, spec.inRound, spec.round),
    });
  }

  private _restart(): void {
    this._bossSent = false;
    this._feed.reset();
    this._family = null;
    this._jumpBurst = this._fillerClock = 0;
    this.phase = 'waves';
    this._gate.reset();
    this._flow = this._newFlow();
  }

  /** The wave's n-th thing: the lead first, then its kinds; a switched family overrides (n < 0: a burst). */
  private _pushThemed(out: string[], view: DirectorView, n: number): void {
    const theme = this._theme();
    if (!this._family && n === 0 && theme.lead) {
      out.push(theme.lead);
      return;
    }
    const pool = familyPool(this._family ?? theme.pool, view);
    const def = drawDef(pool, this._rng);
    if (def) out.push(def.id);
  }

  private _pushFiller(out: string[], view: DirectorView): void {
    const round = waveSpec(this._wave).inRound;
    const early = this._runMs < SINGER_FROM_MS;
    const def = drawDef(
      gangFiller(this._place, round, view, early) ?? eligible(round, view, early),
      this._rng,
    );
    if (def) out.push(def.id);
  }

  private _instruments(dtMs: number, view: DirectorView, out: string[]): void {
    if (this._runMs < SINGER_FROM_MS || !throwsSingers(this._place)) return;
    const missing = singerSlots() - view.instrumentsAlive;
    if (missing <= 0) {
      this._instClock = INSTRUMENT_RESPAWN_MS;
      return;
    }
    this._instClock += dtMs;
    if (this._instClock >= INSTRUMENT_RESPAWN_MS) {
      this._instClock = 0;
      const next = pickSinger(this._place, this._rng());
      if (next) out.push(next);
    }
  }
}
