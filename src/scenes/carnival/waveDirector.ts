/**
 * The wave director (pure, unit-tested): what to throw onto the wall and when. Five waves of 14 s
 * rise in pace, count and variety, then the boss ends the round; the next round (after the results
 * beat) is the same shape and harder. The director only says WHAT to spawn; the scene places it.
 */

import {
  BOSS_FILLER_GAP_SCALE,
  BOSS_FILLER_MAX,
  INSTRUMENT_RESPAWN_MS,
  INSTRUMENT_SLOTS,
  LOOP_HARDER,
  MAX_ALIVE_FIRST,
  MAX_ALIVE_LAST,
  OPENING_BURST,
  SINGER_FROM_MS,
  SUB_BOSS_AT_MS,
  SUB_BOSS_ID,
  SUB_BOSS_WAVE,
  SPAWN_GAP_FIRST_MS,
  SPAWN_GAP_LAST_MS,
  WAVE_BURST_BASE,
  WAVE_MS,
  WAVES_PER_ROUND,
} from './carnival.data';
import type { Rng } from './behaviours';
import { EARLY_IDS, SINGER_DEF_IDS, TARGET_DEFS, type TargetDef } from './targets.data';

export interface WaveSpec {
  /** 1-based, counted across rounds. */
  readonly wave: number;
  readonly round: number;
  /** 1 to WAVES_PER_ROUND. */
  readonly inRound: number;
  /** Multiplies target speed. */
  readonly speedScale: number;
  /** Multiplies hit points (rounded up). */
  readonly hpScale: number;
  readonly spawnGapMs: number;
  readonly maxAlive: number;
  /** Targets thrown in at the wave's first instant. */
  readonly burst: number;
}

/** The spec of global wave `wave` (1-based). */
export function waveSpec(wave: number): WaveSpec {
  const round = Math.floor((wave - 1) / WAVES_PER_ROUND);
  const inRound = ((wave - 1) % WAVES_PER_ROUND) + 1;
  const t = (inRound - 1) / (WAVES_PER_ROUND - 1);
  const harder = 1 + LOOP_HARDER * round;
  const lerp = (a: number, b: number): number => a + (b - a) * t;
  return {
    wave,
    round,
    inRound,
    speedScale: (1 + 0.12 * (inRound - 1)) * (1 + 0.15 * round),
    hpScale: harder,
    spawnGapMs: lerp(SPAWN_GAP_FIRST_MS, SPAWN_GAP_LAST_MS) / harder,
    maxAlive: Math.round(lerp(MAX_ALIVE_FIRST, MAX_ALIVE_LAST) * Math.min(1.25, harder)),
    burst: WAVE_BURST_BASE + inRound + round,
  };
}

/** What the scene tells the director each frame. */
export interface DirectorView {
  /** Live non-instrument, non-boss, non-projectile targets. */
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
  /** True once, when the waves are over and the boss should come. */
  readonly startBoss: boolean;
}

export type DirectorPhase = 'waves' | 'boss' | 'results';

/** Defs that may be drawn at `inRound` given what is on the wall. */
export function eligible(
  inRound: number,
  view: Pick<DirectorView, 'instrumentsFree' | 'gold'>,
  early = false,
): TargetDef[] {
  return TARGET_DEFS.filter(
    (d) =>
      d.weight > 0 &&
      (early ? EARLY_IDS.includes(d.id) : d.minWave <= inRound) &&
      !(d.kind === 'blocker' && view.instrumentsFree === 0) &&
      !(d.kind === 'thief' && view.gold < 40),
  );
}

/** The defs of a jumped-to family that may be thrown now (a blocker needs a free instrument, a thief gold). */
export function familyPool(
  ids: readonly string[],
  view: Pick<DirectorView, 'instrumentsFree' | 'gold'>,
): TargetDef[] {
  const defs = TARGET_DEFS.filter((d) => ids.includes(d.id) && !d.boss);
  const ok = defs.filter(
    (d) =>
      !(d.kind === 'blocker' && view.instrumentsFree === 0) &&
      !(d.kind === 'thief' && view.gold < 40),
  );
  return (ok.length > 0 ? ok : defs).map((d) => ({ ...d, weight: Math.max(1, d.weight) }));
}

/** A weighted draw from `defs`. */
export function drawDef(defs: readonly TargetDef[], rng: Rng): TargetDef | null {
  const total = defs.reduce((s, d) => s + d.weight, 0);
  if (total <= 0) return null;
  let r = rng() * total;
  for (const d of defs) {
    r -= d.weight;
    if (r <= 0) return d;
  }
  return defs[defs.length - 1] ?? null;
}

export class WaveDirector {
  phase: DirectorPhase = 'waves';
  private _wave = 1;
  private _waveMs = 0;
  private _spawnClock = 0;
  private _instClock = INSTRUMENT_RESPAWN_MS;
  private _opening = true;
  private _runMs = 0;
  private _announced = false;
  private _bossSent = false;
  private _subSent = false;
  /** Set by `jumpTo`: the only defs thrown until the wave changes. */
  private _family: readonly string[] | null = null;
  private _jumpBurst = 0;
  /** The tempo lock's pace: spawn gaps are divided by it (1 leaves them as authored). */
  private _pace = 1;

  constructor(private readonly _rng: Rng) {}

  /** Sets the pace the spawn gap follows (wave and boss timing stay on the wall clock). */
  setPace(pace: number): void {
    this._pace = pace;
  }

  get spec(): WaveSpec {
    return waveSpec(this._wave);
  }

  get wave(): number {
    return this._wave;
  }

  /** Advances by `dtMs`. */
  update(dtMs: number, view: DirectorView): DirectorOut {
    this._runMs += dtMs;
    const spawns: string[] = [];
    let newWave: number | null = null;
    let startBoss = false;
    if (this.phase === 'results') return { spawns, newWave, startBoss };

    if (this.phase === 'waves') {
      if (!this._announced) {
        this._announced = true;
        newWave = this._wave;
        const burst = this._opening ? OPENING_BURST : this.spec.burst;
        for (let i = 0; i < burst; i++) this._pushFiller(spawns, view);
        this._spawnClock = 0;
      }
      if (this._jumpBurst > 0) {
        for (let i = 0; i < this._jumpBurst; i++) this._pushFiller(spawns, view);
        this._jumpBurst = 0;
      }
      this._waveMs += dtMs;
      if (!this._subSent && this.spec.inRound === SUB_BOSS_WAVE && this._waveMs >= SUB_BOSS_AT_MS) {
        this._subSent = true;
        spawns.push(SUB_BOSS_ID);
      }
      if (this._waveMs >= WAVE_MS) {
        if (this.spec.inRound >= WAVES_PER_ROUND) {
          this.phase = 'boss';
          startBoss = !this._bossSent;
          this._bossSent = true;
        } else {
          this._wave++;
          this._waveMs = 0;
          this._announced = false;
          this._family = null;
        }
      }
    }

    const bossOn = this.phase === 'boss';
    const gap = (this.spec.spawnGapMs * (bossOn ? BOSS_FILLER_GAP_SCALE : 1)) / this._pace;
    const cap = bossOn ? BOSS_FILLER_MAX : this.spec.maxAlive;
    this._spawnClock += dtMs;
    while (this._spawnClock >= gap) {
      this._spawnClock -= gap;
      if (view.alive + spawns.length < cap) this._pushFiller(spawns, view);
    }
    this._instruments(dtMs, view, spawns);
    this._opening = false;
    return { spawns, newWave, startBoss };
  }

  /** The boss is beaten (or gone): the results beat takes over. */
  bossDone(): void {
    this.phase = 'results';
  }

  /** The results are over: the next round, harder, begins at once. */
  nextRound(): void {
    this._wave++;
    this._waveMs = 0;
    this._announced = false;
    this._bossSent = false;
    this._subSent = false;
    this._family = null;
    this.phase = 'waves';
  }

  /** A lost boss: the round's last wave again (the boss follows it), at the same strength. */
  retryRound(): void {
    this.nextRound();
    this._wave = (Math.floor((this._wave - 2) / WAVES_PER_ROUND) + 1) * WAVES_PER_ROUND;
  }

  /** The family the wave is switched to, or null. */
  get family(): readonly string[] | null {
    return this._family;
  }

  /**
   * Drops the pending launches and throws only `defIds` (with a small burst, the first launch on the
   * next update) until the wave changes. False, and nothing changes, outside the waves.
   */
  jumpTo(defIds: readonly string[], burst = 0): boolean {
    if (this.phase !== 'waves' || defIds.length === 0) return false;
    this._family = defIds;
    this._jumpBurst = burst;
    this._spawnClock = Math.max(this._spawnClock, this.spec.spawnGapMs);
    return true;
  }

  private _pushFiller(out: string[], view: DirectorView): void {
    const pool = this._family
      ? familyPool(this._family, view)
      : eligible(this.spec.inRound, view, this._runMs < SINGER_FROM_MS);
    const def = drawDef(pool, this._rng);
    if (def) out.push(def.id);
  }

  private _instruments(dtMs: number, view: DirectorView, out: string[]): void {
    if (this._runMs < SINGER_FROM_MS) return;
    const missing = INSTRUMENT_SLOTS - view.instrumentsAlive;
    if (missing <= 0) {
      this._instClock = INSTRUMENT_RESPAWN_MS;
      return;
    }
    this._instClock += dtMs;
    if (this._instClock >= INSTRUMENT_RESPAWN_MS) {
      this._instClock = 0;
      const next = SINGER_DEF_IDS[Math.floor(this._rng() * SINGER_DEF_IDS.length)];
      if (next) out.push(next);
    }
  }
}
