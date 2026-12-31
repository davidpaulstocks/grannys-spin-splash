/** The first bosses' stands as pure rules (unit-tested): when one begins, how many throws it takes and when it is over. */

import { STAND, STAND_ON } from './bossStand.data';

/** How many henchmen close in on a player who reaches a gate `earlyMs` before its par time (0: no stand); `share` (0 to 1) shrinks the par times and the henchmen alike. */
export function standHits(earlyMs: number, share = 1): number {
  const early = earlyMs / share;
  if (early < STAND.graceMs) return 0;
  const n = Math.max(STAND.minHits, Math.min(STAND.maxHits, Math.ceil(early / STAND.msPerHit)));
  return Math.max(1, Math.round(n * share));
}

/** What a hit did to a stand: nothing to it, knocked one henchman off, or ended it. */
export type StandHit = 'none' | 'held' | 'off' | 'broken';

export class StandClock {
  /** Henchmen still up, and when their par time lets him go. */
  left = 0;
  private _untilMs = 0;
  private _next = 0;
  private _lastHit = -Infinity;

  constructor(
    private readonly _on: boolean,
    private readonly _share = 1,
  ) {}

  /** The clock for the boss of world `world` (1-based). */
  static forWorld(world: number, on = STAND_ON, share = 1): StandClock {
    return new StandClock(on && world <= STAND.upToWorld, share);
  }

  get up(): boolean {
    return this.left > 0;
  }

  /** `damage` at `ms` into the fight against `hp` of `maxHp`: his health after it, and what it did to a stand. */
  take(hp: number, damage: number, ms: number, maxHp: number): { hp: number; hit: StandHit } {
    if (!this._on) return { hp: Math.max(0, hp - damage), hit: 'none' };
    if (this.up) {
      if (damage <= 0 || ms - this._lastHit < STAND.hitGapMs) return { hp, hit: 'held' };
      this._lastHit = ms;
      this.left--;
      return { hp, hit: this.up ? 'off' : 'broken' };
    }
    const after = Math.max(0, hp - damage);
    const gate = STAND.gates[this._next];
    if (!gate || after > maxHp * gate.share) return { hp: after, hit: 'none' };
    this._next++;
    const par = gate.parMs * this._share;
    const hits = standHits(par - ms, this._share);
    if (hits === 0) return this.take(hp, damage, ms, maxHp);
    this.left = hits;
    this._untilMs = par;
    this._lastHit = ms;
    return { hp: maxHp * gate.share, hit: 'none' };
  }

  /** Steps to `ms` into the fight; true on the frame a stand's par time ends it. */
  step(ms: number): boolean {
    if (!this.up || ms < this._untilMs) return false;
    this.left = 0;
    return true;
  }
}
