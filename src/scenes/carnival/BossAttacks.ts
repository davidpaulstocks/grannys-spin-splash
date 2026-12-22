/** A boss's attack rhythm: the tell, the pattern chosen, the missiles leaving one by one. With jeopardy on, only the planned ones are aimed at Granny. */

import { COLOUR } from '../../utils/colour';
import type { BossAttack, BossPhase } from './boss.data';
import type { BossHost } from './bossHost.types';
import type { BossMissiles } from './BossMissiles';
import { launchesFor, pickAttack, type MissileLaunch } from './bossRules';
import type { CarnivalTarget } from './CarnivalTarget';
import { activeJeopardy } from './jeopardy/jeopardyRuntime';

type Launch = MissileLaunch & { aimed?: boolean };

const FIRST_ATTACK_MS = 1200;

export class BossAttacks {
  /** Ms of tell left (above 0 while it winds up). */
  tell = 0;
  private _attackAt = FIRST_ATTACK_MS;
  private _now: BossAttack | null = null;
  private _pending: Launch[] = [];
  private _clock = 0;
  private _last: BossAttack['id'] | null = null;

  constructor(
    private readonly _h: BossHost,
    private readonly _pool: BossMissiles,
    private readonly _target: CarnivalTarget,
  ) {}

  /** The first attack comes `ms` after the boss's clock `now`; nothing already planned is thrown. */
  reset(at: number): void {
    this._pending = [];
    this.tell = 0;
    this._attackAt = at;
  }

  /** One frame of the fight: `ms` is the fight's clock, `phaseIdx` the boss phase (0 to 2). */
  update(phase: BossPhase, phaseIdx: number, ms: number, dt: number): void {
    const t = this._target;
    if (this.tell > 0) {
      this.tell -= dt * 1000;
      t.tell = Math.floor(ms / 90) % 2 === 0;
      if (this.tell <= 0) {
        t.tell = false;
        if (this._now) this._launch(this._now, phaseIdx);
      }
    } else if (ms >= this._attackAt && this._pending.length === 0) {
      const a = pickAttack(phase, this._last, this._h.rng);
      this._now = a;
      this._last = a.id;
      this.tell = phase.tellMs;
      this._h.fx.ring(t.x, t.y, 2, activeJeopardy() ? COLOUR.heatOrange : COLOUR.danger);
      this._attackAt = ms + phase.gapMs + phase.tellMs;
    }
    this._clock += dt;
    for (let i = this._pending.length - 1; i >= 0; i--) {
      const l = this._pending[i];
      if (l && this._clock >= l.delayS) {
        this._pool.launch(l.x, l.y, l.vx, l.vy, l.aimed ?? true);
        this._pending.splice(i, 1);
      }
    }
  }

  private _launch(a: BossAttack, phaseIdx: number): void {
    const t = this._target;
    const aim = this._h.aimPoint();
    const raw = launchesFor(
      a,
      t.x,
      t.y + t.size * 0.2,
      aim.x,
      aim.y,
      this._h.bounds(),
      this._h.rng,
    );
    this._pending = activeJeopardy()?.plan(raw, phaseIdx, aim.x) ?? raw;
    this._clock = 0;
  }
}
