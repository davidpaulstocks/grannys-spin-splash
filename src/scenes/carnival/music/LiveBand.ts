/**
 * The band the player is building (the rules are `layerRules.ts`): it counts the splashes in each bar, moves
 * the layers on at each bar line, keeps a layer for every wave cleared, and remembers the instruments that
 * joined by being hit. Which seats play in each mode is asked of it every frame.
 */

import { LAYERS } from './build.data';
import { bits } from './NoteLog';
import {
  LIVE_START,
  accompaniment,
  baseLayers,
  barLine,
  keepAtLeast,
  layerEnds,
  layerMask,
  layersFor,
  type LiveState,
} from './layerRules';
import type { MusicMode, SeatPlan } from './musicRules';

/** What a band that restarts (a phone turned) takes over: the kept layers, the instruments hit, the counts. */
export interface BandState {
  readonly floor: number;
  readonly extras: readonly number[];
  readonly splats: number;
  readonly clears: number;
}

/** The layer counts either side of a bar line. */
export interface BarChange {
  readonly before: number;
  readonly after: number;
}

export class LiveBand {
  private _state: LiveState = LIVE_START;
  private readonly _order: number[];
  private readonly _ends: number[];
  private readonly _extras = new Set<number>();
  private _hits = 0;
  private _bar: number | null = null;
  private readonly _base: number;
  private _baseNow: number;
  splats = 0;
  clears = 0;

  constructor(
    private readonly _plan: SeatPlan,
    lead: number,
    baseShare = 0,
  ) {
    this._order = accompaniment(_plan.cap, lead);
    this._ends = layerEnds(this._order.length);
    this._base = baseLayers(this._ends.length, baseShare);
    this._baseNow = Math.min(1, this._base);
  }

  /** The baseline layers playing now (it comes in a layer a bar up to its target). */
  get base(): number {
    return this._baseNow;
  }

  /** How many layers the band has. */
  get layers(): number {
    return this._ends.length;
  }

  get live(): number {
    return this._state.live;
  }

  get floor(): number {
    return this._state.floor;
  }

  /** A splash this bar. */
  hit(): void {
    this._hits++;
    this.splats++;
  }

  /** A wave was cleared: one more layer kept for the world. */
  cleared(): void {
    this.clears++;
    this._state = keepAtLeast(this._state, this._state.floor + 1, this.layers);
  }

  /** At least this share of the layers kept from now on (three singers at their showpiece). */
  keepShare(share: number): void {
    this._state = keepAtLeast(this._state, Math.ceil(this.layers * share), this.layers);
  }

  /** An instrument that was hit (a singer, a swooper) joins for keeps, whatever the layers. */
  instrument(seat: number): boolean {
    if (seat < 0 || seat >= this._plan.total || this._extras.has(seat)) return false;
    this._extras.add(seat);
    return true;
  }

  /**
   * The bar `bar` has been reached (counted from any start; a jump counts the bars skipped as quiet). A quiet
   * bar thins the band only when there was something to splash (`canIdle`): between waves it holds.
   */
  reach(bar: number, canIdle = true): BarChange | null {
    if (this._bar === null) this._bar = bar;
    if (bar <= this._bar) return null;
    const before = Math.max(this._state.live, this._baseNow);
    this._baseNow = Math.min(this._base, this._baseNow + (bar - this._bar));
    const bars = Math.min(LAYERS.keep.length + 1, bar - this._bar);
    for (let i = 0; i < bars; i++) {
      const hits = i === 0 ? this._hits : 0;
      if (hits > 0)
        this._state = { ...this._state, live: Math.max(this._state.live, this._baseNow) };
      if (hits > 0 || canIdle) this._state = barLine(this._state, hits, this.layers);
    }
    this._hits = 0;
    this._bar = bar;
    return { before, after: Math.max(this._state.live, this._baseNow) };
  }

  /** The bar clock changed hands (the band started, or stopped): count bars from `bar` on, without moving the layers. */
  rebase(bar: number): void {
    this._bar = bar;
  }

  /** Which seats play in `mode`. */
  mask(mode: MusicMode, bossShare: number): boolean[] {
    const n = layersFor(mode, this._state, this.layers, bossShare, this._baseNow);
    return layerMask(this._plan.total, this._order, this._ends, n, this._extras, mode === 'burst');
  }

  /** The seats in the order they join (the layers in order, then the instruments hit), for the read-out and a hurt. */
  joinOrder(): number[] {
    return [...this._order, ...[...this._extras].filter((s) => !this._order.includes(s))];
  }

  /** What the debug read-out shows of the band: who plays in the waves now, the layers, the counts. */
  readout(): {
    joined: string;
    layers: number;
    live: number;
    floor: number;
    splats: number;
    clears: number;
  } {
    const { layers, live, floor, splats, clears } = this;
    return { joined: bits(this.mask('play', 1)), layers, live, floor, splats, clears };
  }

  save(): BandState {
    return {
      floor: this._state.floor,
      extras: [...this._extras],
      splats: this.splats,
      clears: this.clears,
    };
  }

  restore(s: BandState): void {
    this._state = keepAtLeast(LIVE_START, s.floor, this.layers);
    this._baseNow = this._base;
    for (const e of s.extras) this.instrument(e);
    this.splats = s.splats;
    this.clears = s.clears;
  }
}
