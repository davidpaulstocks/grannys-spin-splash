/** The first bosses' pace (`bossPace.data.ts`) as pure rules: the hit-point share, the weak point and the hit window. */

import { BOSS_PACE, BOSS_PACE_ON } from './bossPace.data';

type Pace = typeof BOSS_PACE;

/** The share of his hit points a boss of world `world` (1-based) fights with (1: unchanged). */
export function paceHpScale(world: number, on = BOSS_PACE_ON, p: Pace = BOSS_PACE): number {
  return on ? (p.hpScale[world - 1] ?? 1) : 1;
}

/** How much bigger his weak point is in world `world` (1: unchanged). */
export function paceWeakScale(world: number, on = BOSS_PACE_ON, p: Pace = BOSS_PACE): number {
  return on ? (p.weakScale[world - 1] ?? 1) : 1;
}

/** Whether world `world` has the hit window. */
export function hasWindow(world: number, on = BOSS_PACE_ON, p: Pace = BOSS_PACE): boolean {
  return on && world <= p.hpScale.length;
}

/** The hit window's clock: told each landed hit and asked each frame whether a window is open. */
export class HitWindow {
  private readonly _hits: number[] = [];
  private _openedAt = -Infinity;

  constructor(
    private readonly _on: boolean,
    private readonly _w: Pace['window'] = BOSS_PACE.window,
  ) {}

  /** A hit landed `ms` into the fight. */
  hit(ms: number): void {
    this._hits.push(ms);
    while (this._hits.length > 0 && (this._hits[0] ?? 0) < ms - this._w.lookbackMs)
      this._hits.shift();
  }

  /** Steps to `ms` into the fight (`fighting` false holds it shut); true on the frame a window opens. */
  step(ms: number, fighting: boolean): boolean {
    if (!this._on || !fighting || this.isOpen(ms)) return false;
    if (ms < this._w.firstAtMs || ms - this._openedAt < this._w.everyMs) return false;
    const recent = this._hits.filter((h) => h >= ms - this._w.lookbackMs).length;
    if (recent >= this._w.fewHits) return false;
    this._openedAt = ms;
    return true;
  }

  isOpen(ms: number): boolean {
    return ms >= this._openedAt && ms < this._openedAt + this._w.openMs;
  }

  moveScale(ms: number): number {
    return this.isOpen(ms) ? this._w.moveScale : 1;
  }

  weakMul(ms: number): number {
    return this.isOpen(ms) ? this._w.weakMul : 1;
  }

  damageMul(ms: number): number {
    return this.isOpen(ms) ? this._w.damageMul : 1;
  }
}
