/**
 * The gold count-up's owner (built with the progress layer, `progress/lateProgress.ts`): it watches how
 * this round goes (pops and bullseyes, the longest chain, the boss fight's length) and, when the hoard
 * asks at the villain's fall, cuts his gold by it (`payoutRules.ts`) and plays the count-up
 * (`CountUp.ts`) beside the spill; each padlock's burst gets a small count of its own (`LockCount.ts`).
 */

import Phaser from 'phaser';

import { setDebugHook } from '../../../utils/debugHook';
import { BOSS_GIVE_UP_MS } from '../boss.data';
import type { ExtrasHost } from '../CarnivalExtras';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { chainOn } from '../verb/verbArms';
import { bigWinLinks } from '../reward/bigwin/bigwinLinks';
import { CountUp } from './CountUp';
import { LockCount } from './LockCount';
import type { PayoutLink, SpillFeed } from './payoutLink';
import { payoutPlan, type PayoutPlan, type PerfStats } from './payoutRules';
import { payoutSeam } from './payoutSeam';

/** Frames longer than this count as this (a tab coming back must not leap the count). */
const MAX_STEP_MS = 50;

export class Payout implements PayoutLink {
  private _round = -1;
  private _kills0 = 0;
  private _perfects0 = 0;
  private _chainBest = 0;
  private _fightMs = 0;
  private _count: CountUp | null = null;
  private readonly _locks: LockCount[] = [];
  private _last: Record<string, unknown> | null = null;
  private readonly _stats = (): PerfStats => this.stats();
  private readonly _tick: (t: number, dt: number) => void;

  constructor(private readonly _h: ExtrasHost) {
    this._tick = (_t, dt) => this._frame(Math.min(dt, MAX_STEP_MS));
    _h.scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
    payoutSeam.chain = (links) => {
      this._chainBest = Math.max(this._chainBest, links);
    };
    payoutSeam.padlock = (gold, at) => {
      if (gold > 0) this._locks.push(new LockCount(_h.scene, gold, at));
    };
    bigWinLinks.stats = this._stats;
    setDebugHook('__payoutDebug', {
      stats: () => this.stats(),
      count: () => this._count?.debug ?? this._last,
      skip: () => this._count?.skip(),
    });
  }

  /** How this round has gone so far. */
  stats(): PerfStats {
    const s = this._h.pieces.state;
    const j = activeJeopardy();
    return {
      heartsLeft: j ? j.health.hearts : null,
      heartsMax: j ? j.health.max : 3,
      pops: Math.max(0, s.kills - this._kills0),
      bullseyes: Math.max(0, s.perfects - this._perfects0),
      chainBest: chainOn() ? this._chainBest : null,
      fightShare: this._fightMs > 0 ? this._fightMs / BOSS_GIVE_UP_MS : null,
    };
  }

  plan(total: number): PayoutPlan {
    return payoutPlan(total, this.stats());
  }

  start(plan: PayoutPlan, spill: SpillFeed): void {
    this._count?.destroy();
    this._count = new CountUp(this._h, plan, spill);
  }

  private _frame(dtMs: number): void {
    const p = this._h.pieces;
    const s = p.state;
    if (s.round !== this._round) {
      this._round = s.round;
      this._kills0 = s.kills;
      this._perfects0 = s.perfects;
      this._chainBest = 0;
      this._fightMs = 0;
    }
    if (p.boss()?.state === 'fight') this._fightMs += dtMs;
    if (this._count?.update(dtMs)) {
      this._last = this._count.debug;
      this._count.destroy();
      this._count = null;
    }
    for (let i = this._locks.length - 1; i >= 0; i--) {
      const l = this._locks[i];
      if (l?.update(dtMs)) {
        l.destroy();
        this._locks.splice(i, 1);
      }
    }
  }

  destroy(): void {
    if (bigWinLinks.stats === this._stats) bigWinLinks.stats = null;
    this._h.scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    if (payoutSeam.chain) payoutSeam.chain = null;
    if (payoutSeam.padlock) payoutSeam.padlock = null;
    this._count?.destroy();
    for (const l of this._locks) l.destroy();
  }
}
