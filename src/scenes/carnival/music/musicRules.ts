/**
 * The Carnival's music rules (pure, unit-tested): how many musicians a world seats, which of them have
 * joined (a musician who joins stays for the world), what the boss fight and the calm arrange, which
 * tone a splat sings, and when it lands.
 */

import {
  BAND_TRIM,
  BOSS_PHASE_SHARES,
  CLEAR_SHARES,
  FULL_BAND_BY_SPLATS,
  LOW_POWER_BAND,
  MIN_OPENING_SEATS,
  OPENING_SPLATS,
  RESERVED_SHARE,
  SINGERS_BAND_SHARE,
  SPLAT,
  STRIPPED_SEATS,
} from './music.data';

/** How many musicians a world seats in all, and how many of them play before the end (the rest are held back for the burst). */
export interface SeatPlan {
  readonly total: number;
  readonly cap: number;
}

/** The plan for a band of `lineup` musicians; a handheld plays at most ten. */
export function seatPlan(lineup: number, lowPower: boolean): SeatPlan {
  const total = Math.max(1, lowPower ? Math.min(lineup, LOW_POWER_BAND) : lineup);
  const reserved = Math.max(1, Math.round(total * RESERVED_SHARE));
  return { total, cap: Math.max(1, total - reserved) };
}

/** The seats (in line-up order) that the splat count `splats` has earned: one at splats 1, 3, 6 and 10, then evenly up to the cap by splat 60. */
export function splatSeats(splats: number, cap: number): number {
  let seats = 0;
  for (const at of OPENING_SPLATS) if (splats >= at) seats++;
  if (seats < OPENING_SPLATS.length || splats <= (OPENING_SPLATS.at(-1) ?? 0))
    return Math.min(seats, cap);
  const first = OPENING_SPLATS.at(-1) ?? 0;
  const extra = Math.floor(((splats - first) / (FULL_BAND_BY_SPLATS - first)) * (cap - seats));
  return Math.min(cap, seats + Math.max(0, extra));
}

/** The seats a cleared wave (1 to 5 of the round) guarantees, so a slow player still hears the band grow. */
export function clearSeats(inRound: number, cap: number): number {
  const share = CLEAR_SHARES[Math.min(CLEAR_SHARES.length, Math.max(1, inRound)) - 1] ?? 1;
  return Math.min(cap, Math.max(MIN_OPENING_SEATS, Math.ceil(cap * share)));
}

/** The seats a boss fight plays by the share of his health left: the bass and the pulse, then half the band, then all of it. */
export function bossSeats(healthShare: number, cap: number): number {
  const [first, second] = BOSS_PHASE_SHARES;
  if (healthShare > first) return Math.min(STRIPPED_SEATS, cap);
  if (healthShare > second) return Math.min(cap, Math.max(MIN_OPENING_SEATS, Math.ceil(cap / 2)));
  return cap;
}

/** Whether the boss fight is in its last phase (all of the band, the finale lines). */
export function bossLastPhase(healthShare: number): boolean {
  return healthShare <= BOSS_PHASE_SHARES[1];
}

/** What three singers at their showpiece guarantee. */
export function singersSeats(cap: number): number {
  return Math.ceil(cap * SINGERS_BAND_SHARE);
}

/** The band earned so far: only ever grows. */
export class Ratchet {
  private _ordered = 0;
  private readonly _extra = new Set<number>();
  /** The seats in the order they joined (the newest last). */
  private readonly _order: number[] = [];
  splats = 0;
  clears = 0;

  constructor(private readonly _plan: SeatPlan) {}

  /** A splat landed: the line-up may grow. Returns whether it did. */
  splat(): boolean {
    this.splats++;
    return this._reach(splatSeats(this.splats, this._plan.cap));
  }

  /** Wave `inRound` of the round was cleared. */
  waveCleared(inRound: number): boolean {
    this.clears++;
    return this._reach(clearSeats(inRound, this._plan.cap));
  }

  /** At least `seats` musicians are in, from now on. */
  atLeast(seats: number): boolean {
    return this._reach(seats);
  }

  /** An instrument that was hit (a singer, a swooper) joins at once, out of order, for keeps. */
  instrument(seat: number): boolean {
    if (seat < this._ordered || seat >= this._plan.total || this._extra.has(seat)) return false;
    this._extra.add(seat);
    this._order.push(seat);
    return true;
  }

  /** The joined seats, the newest last. */
  order(): readonly number[] {
    return this._order;
  }

  /** How many musicians joined in line-up order. */
  get ordered(): number {
    return this._ordered;
  }

  /** Whether seat `seat` has joined. */
  has(seat: number): boolean {
    return seat < this._ordered || this._extra.has(seat);
  }

  /** The joined seats as a mask over the whole band. */
  mask(): boolean[] {
    return Array.from({ length: this._plan.total }, (_, i) => this.has(i));
  }

  /** The state, for a world that restarts (a phone turned) to take over. */
  save(): RatchetState {
    return {
      ordered: this._ordered,
      extra: [...this._extra],
      splats: this.splats,
      clears: this.clears,
    };
  }

  restore(s: RatchetState): void {
    this._ordered = 0;
    this._extra.clear();
    this._order.length = 0;
    for (const e of s.extra) if (e < this._plan.total && e >= s.ordered) this.instrument(e);
    this._reach(s.ordered);
    this.splats = s.splats;
    this.clears = s.clears;
  }

  private _reach(seats: number): boolean {
    const target = Math.min(seats, this._plan.total);
    if (target <= this._ordered) return false;
    for (let i = this._ordered; i < target; i++) if (!this._extra.has(i)) this._order.push(i);
    this._ordered = target;
    return true;
  }
}

export interface RatchetState {
  readonly ordered: number;
  readonly extra: readonly number[];
  readonly splats: number;
  readonly clears: number;
}

/** What the music is doing at the moment (read from the waves and the boss). */
export type MusicMode = 'play' | 'calm' | 'boss' | 'burst';

/**
 * Which seats play: the band earned in play; only the bass and the pulse in the calm before the boss
 * (an arrangement, not a loss: the band comes back); the boss's phases; all of the band at the burst.
 */
export function playingMask(
  mode: MusicMode,
  joined: readonly boolean[],
  plan: SeatPlan,
  bossShare: number,
): boolean[] {
  const first = (n: number): boolean[] => joined.map((_, i) => i < n);
  switch (mode) {
    case 'calm':
      return first(STRIPPED_SEATS);
    case 'boss':
      return first(bossSeats(bossShare, plan.cap));
    case 'burst':
      return joined.map(() => true);
    default:
      return [...joined];
  }
}

/** The band's level for `playing` of `cap` seats: quieter while the band is small, a step down under the boss's drums, full at the burst. */
export function bandTrim(playing: number, cap: number, mode: MusicMode): number {
  if (mode === 'burst') return 1;
  const level = BAND_TRIM.floor + BAND_TRIM.span * Math.min(1, playing / Math.max(1, cap));
  return mode === 'boss' ? level * BAND_TRIM.boss : level;
}

/** How far through the world the band's tone has opened, 0 to 1 (the mix brightens as the band grows; the boss's last phase is the finale). */
export function roundProgress(
  mode: MusicMode,
  mask: readonly boolean[],
  total: number,
  bossShare: number,
): number {
  if (mode === 'burst') return 1;
  if (mode === 'boss' && bossLastPhase(bossShare)) return 0.75;
  const playing = mask.filter(Boolean).length;
  return Math.min(0.6, (playing / Math.max(1, total)) * 0.75);
}

/** The tone a splat sings: the chord's next tone when it is alone, a step up the ladder inside a streak. */
export class SplatTones {
  private _last = Number.NEGATIVE_INFINITY;
  private _streak = 0;
  private _counter = 0;

  /** The tone (an index into the chord's stacked tones) for a splat at `nowMs`, and whether it tops the ladder. */
  next(nowMs: number, contour: readonly number[]): { tone: number; top: boolean; streak: number } {
    this._streak = nowMs - this._last < SPLAT.streakGapMs ? this._streak + 1 : 0;
    this._last = nowMs;
    if (this._streak === 0) {
      const tone = contour[this._counter++ % contour.length] ?? 0;
      return { tone, top: false, streak: 0 };
    }
    const rung = Math.min(this._streak, SPLAT.ladder.length - 1);
    return {
      tone: SPLAT.ladder[rung] ?? 0,
      top: rung === SPLAT.ladder.length - 1,
      streak: this._streak,
    };
  }
}

/** The limits on pitched splat notes: one a target an eighth, three a step (two on a handheld), eight a bar. */
export class SplatGate {
  private readonly _eighth = new Map<string, number>();
  private _step = -1;
  private _onStep = 0;
  private _bar = -1;
  private _inBar = 0;

  constructor(private readonly _lowPower: boolean) {}

  reset(): void {
    this._eighth.clear();
    this._step = -1;
    this._onStep = 0;
    this._bar = -1;
    this._inBar = 0;
  }

  /** Whether the splat of `key` on `step` may sound; counts it when it may. */
  allow(key: string, step: number, stepsPerBeat: number, stepsPerBar: number): boolean {
    const eighth = Math.floor(step / Math.max(1, Math.round(stepsPerBeat / 2)));
    if (this._eighth.get(key) === eighth) return false;
    if (this._step !== step) {
      this._step = step;
      this._onStep = 0;
    }
    if (this._onStep >= (this._lowPower ? SPLAT.perStepLowPower : SPLAT.perStep)) return false;
    const bar = Math.floor(step / Math.max(1, stepsPerBar));
    if (this._bar !== bar) {
      this._bar = bar;
      this._inBar = 0;
    }
    if (this._inBar >= SPLAT.perBar) return false;
    this._eighth.set(key, eighth);
    this._onStep++;
    this._inBar++;
    return true;
  }
}

/** When a splat's note falls: the next step, or, in a slow world, the half step before it when that is still ahead. */
export function splatTime(
  earliest: number,
  prevStepTime: number,
  nextStepTime: number,
  stepSeconds: number,
): number {
  if (stepSeconds < SPLAT.slowStepSeconds) return nextStepTime;
  const half = (prevStepTime + nextStepTime) / 2;
  return half >= earliest ? half : nextStepTime;
}

/** How far a thing's size moves its register, in semitones: big things sound lower. */
export function sizeShift(size: number): number {
  if (size >= SPLAT.bigPx) return SPLAT.bigShift;
  if (size <= SPLAT.smallPx) return SPLAT.smallShift;
  return 0;
}
