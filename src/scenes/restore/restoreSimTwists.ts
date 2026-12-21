/**
 * The twists a model player has to deal with (pure; lane 14): a small Dry-ling that opens each place
 * from `DRY_FROM_PLACE` and returns in verses two and three, and Sir Blowdry at the open cage from
 * `BOSS_FROM_PLACE`. Each is a pile of water the player must put on it before going on. Their
 * draining of a musician's soak is not modelled (it only makes the real thing slower).
 */

import {
  BOSS_FROM_PLACE,
  BOSS_SOAK_CAP,
  BOSS_SOAK_S,
  BOSS_SOAK_STEP,
  DRY_AFTER_BACK_MS,
  DRY_FROM_PLACE,
  DRY_QUIET_START_MS,
  DRY_SHOO_S,
  DRY_VISITS_BY_STAGE,
} from './restore.data';
import { SIM_DRY_OPEN_MS } from './restoreSim.data';

/** Water, in seconds of soak, that sends Sir Blowdry off at the place at `placeIndex` (0 before he comes). */
export function bossSoakFor(placeIndex: number): number {
  if (placeIndex < BOSS_FROM_PLACE) return 0;
  return Math.min(BOSS_SOAK_CAP, BOSS_SOAK_S + BOSS_SOAK_STEP * (placeIndex - BOSS_FROM_PLACE));
}

export class SimTwists {
  private _arrivals: number[] = [];
  private _scheduledStage = new Set<number>();
  private _out = false;
  private _arrivedAt = 0;
  private _need = 0;
  private _boss = 0;

  constructor(private readonly _placeIndex: number) {
    if (_placeIndex >= DRY_FROM_PLACE) this._arrivals.push(SIM_DRY_OPEN_MS);
    this._boss = bossSoakFor(_placeIndex);
  }

  /** A musician came back while `stage` verses were finished: the verse's return visit is booked. */
  onBack(nowMs: number, stage: number): void {
    if (this._placeIndex < DRY_FROM_PLACE || this._scheduledStage.has(stage)) return;
    this._scheduledStage.add(stage);
    const visits = DRY_VISITS_BY_STAGE[stage] ?? 0;
    for (let i = 0; i < visits; i++)
      this._arrivals.push(Math.max(nowMs + DRY_AFTER_BACK_MS, DRY_QUIET_START_MS));
  }

  /** The Dry-ling out now, or null: when it arrived (ms). Brings the next booked one on when its time comes. */
  dryArrivedAt(nowMs: number): number | null {
    if (!this._out) {
      const i = this._arrivals.findIndex((t) => t <= nowMs);
      if (i < 0) return null;
      this._arrivedAt = this._arrivals.splice(i, 1)[0] ?? nowMs;
      this._out = true;
      this._need = DRY_SHOO_S;
    }
    return this._arrivedAt;
  }

  /** Puts `seconds` of soak on the Dry-ling; true when it is sent off. */
  soakDry(seconds: number): boolean {
    this._need -= seconds;
    if (this._need > 0) return false;
    this._out = false;
    return true;
  }

  /** True while Sir Blowdry guards the open cage. */
  get bossOut(): boolean {
    return this._boss > 0;
  }

  /** Puts `seconds` of soak on Sir Blowdry; true when he is sent off. */
  soakBoss(seconds: number): boolean {
    this._boss -= seconds;
    return this._boss <= 0;
  }
}
