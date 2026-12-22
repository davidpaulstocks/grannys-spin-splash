/** When a heart balloon floats up: the rubber band of docs/CARNIVAL_JEOPARDY_DESIGN.md (none when full, about one in 35 s at two hearts, soon after dropping to one, a guaranteed one as a boss arrives at one heart). Never during a knock-out, a boss intro (but the guaranteed one), the cage or results. */

import { view } from '../../../utils/view';
import { playBottom } from '../playArea';
import type { Floaters } from './Floaters';
import type { GrannyHealth } from './GrannyHealth';
import { HEART_ART } from './heartArt';
import { HEALTH, HEART } from './jeopardy.data';
import type { JeopardyHost } from './jeopardyHost';
import { balloonFor, heartDue } from './jeopardyRules';

/** The heart in the balloon picture is about this wide (the string and margin are extra), px. */
const TEX_PX = 100;
const SIDE_MARGIN_PX = 140;
const SWAY_PX = 40;
const BASE_LIFE_MS = 7000;

export class HeartSpawner {
  private _sinceSpawn = 0;
  private _sinceLow = Infinity;
  private _spawnedSinceLow = false;
  private _jitter = Math.random();

  constructor(
    private readonly _h: JeopardyHost,
    private readonly _floaters: Floaters,
    private readonly _health: GrannyHealth,
  ) {}

  /** A heart was hit: the next interval starts now, with a fresh jitter. */
  noteGot(): void {
    this._sinceSpawn = 0;
    this._jitter = Math.random();
  }

  /** A boss has come in: at one heart the intro brings one balloon at once. */
  bossArrived(_state: string): void {
    if (this._health.hearts === 1) this.spawn();
  }

  /** Puts a balloon up now (false when one is already up or the pool is full). */
  spawn(): boolean {
    if (this._floaters.count('heart') > 0) return false;
    const look = balloonFor(this._health.hearts);
    const left = view.left + SIDE_MARGIN_PX;
    const right = view.right - SIDE_MARGIN_PX;
    const ok = this._floaters.add({
      kind: 'heart',
      texture: HEART_ART.balloon,
      x: left + Math.random() * (right - left),
      y: playBottom() - 10,
      rise: look.speed,
      sway: SWAY_PX,
      sizePx: look.size,
      lifeMs: BASE_LIFE_MS * look.stay,
      value: 1,
      texPx: TEX_PX,
      hitShare: HEART.hitShare,
    });
    if (ok) {
      this._sinceSpawn = 0;
      this._jitter = Math.random();
      if (this._health.hearts === 1) this._spawnedSinceLow = true;
    }
    return ok;
  }

  /** Per frame, real ms of live play. */
  update(dtMs: number, koActive: boolean, results: boolean): void {
    if (this._health.hearts !== 1) {
      this._sinceLow = Infinity;
      this._spawnedSinceLow = false;
    } else if (this._sinceLow === Infinity) this._sinceLow = 0;
    if (koActive || results || this._h.stageHeld()) return;
    this._sinceSpawn += dtMs;
    if (this._sinceLow !== Infinity) this._sinceLow += dtMs;
    const boss = this._h.boss();
    if (boss && boss.state !== 'fight') return;
    if (this._floaters.count('heart') > 0) return;
    const due = heartDue({
      hearts: this._health.hearts,
      max: this._health.max,
      sinceSpawnMs: this._sinceSpawn,
      sinceLowMs: this._sinceLow,
      spawnedSinceLow: this._spawnedSinceLow,
      gentle: this._health.max > HEALTH.hearts,
      jitter: this._jitter,
    });
    if (due) this.spawn();
  }
}
