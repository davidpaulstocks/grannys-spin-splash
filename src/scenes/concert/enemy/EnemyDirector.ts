/**
 * Sends the Concert's menaces: the dirt splat (the main problem, every other one), granny's
 * bloomers and the place's own thief and blocker (the variety between). It asks the pure schedule
 * each frame, never while anything else owns the stage, and builds the splat or bloomers over a
 * few instruments chosen by identity. Thieves and blockers go through the existing visitors.
 * Each arrival and each clearing is reported as `enemy/<kind>/start|complete`.
 */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { enemyEvent } from '../../../systems/funnel';
import type { ConcertKit } from '../concertKit.types';
import { SPLAT_COLOURS, SPLAT_VARIANTS, type EnemyKind } from './enemy.data';
import { coverCount, pickCovered } from './enemyRules';
import { openingEnemies, stepEnemies, type EnemyEvent, type EnemyState } from './enemySchedule';
import { BloomersLook } from './BloomersLook';
import type { EnemyLook } from './EnemyLook';
import { SplatLook } from './SplatLook';
import { WallEnemy } from './WallEnemy';

/** Fewest musicians on stage before anything covers them. */
const MIN_SEATED = 3;

/** What the director reports to the dev tools. */
export interface EnemyReport {
  readonly kind: EnemyKind;
  readonly progress: number;
  readonly covered: number;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

export class EnemyDirector {
  private _state: EnemyState;
  private _timeMs = 0;
  private _enemy: WallEnemy | null = null;
  private readonly _placeIndex: number;
  /** What has come, in order, for the dev tools and the tests. */
  readonly log: EnemyEvent[] = [];

  constructor(
    private readonly _kit: ConcertKit,
    placeId: string,
    /** Something else owns the stage: a weather front, a guest, an offer. */
    private readonly _stageTaken: () => boolean,
  ) {
    this._placeIndex = Math.max(
      0,
      MAP_PLACES.findIndex((p) => p.id === placeId),
    );
    this._state = openingEnemies(this._placeIndex);
    _kit.enemies.onWater = (ms) => this._enemy?.addWater(ms);
    _kit.scene.events.once('shutdown', () => {
      this._enemy?.destroy();
      this._enemy = null;
      _kit.enemies.target = null;
    });
  }

  /** True while a splat, bloomers, thief or blocker is on the wall. */
  get out(): boolean {
    const v = this._kit.visitors;
    return this._enemy !== null || v.hasLive('sitter') || v.hasLive('blocker');
  }

  /** The drawn enemy now on the wall, for the dev tools. */
  get report(): EnemyReport | null {
    const e = this._enemy;
    return e ? { kind: e.kind, progress: e.progress, covered: e.coveredCount, ...e.target } : null;
  }

  /** One frame. `live` is true while the player is playing. */
  update(delta: number, live: boolean): void {
    this._enemy?.update(delta);
    if (this._enemy) this._kit.enemies.target = this._enemy.target;
    if (!live) return;
    this._timeMs += delta;
    const kit = this._kit;
    const { kind, state } = stepEnemies(this._state, {
      placeIndex: this._placeIndex,
      seated: kit.wall.spinners.length,
      timeMs: this._timeMs,
      out: this.out,
      blocked: kit.wall.spinners.length < MIN_SEATED || kit.frenzy.active || this._stageTaken(),
    });
    this._state = state;
    if (kind && this._send(kind)) this.log.push(kind);
  }

  /** Dev tools: sends `kind` now (if nothing is out); true when it arrived. */
  force(kind: EnemyEvent): boolean {
    if (this.out) return false;
    return this._send(kind);
  }

  private _send(kind: EnemyEvent): boolean {
    const v = this._kit.visitors;
    const arrived =
      kind === 'thief'
        ? v.summonKind('sitter')
        : kind === 'blocker'
          ? v.summonKind('blocker')
          : this._land(kind);
    if (arrived) enemyEvent(kind, 'start');
    return arrived;
  }

  /** Lands a splat or bloomers over instruments chosen now. */
  private _land(kind: EnemyKind): boolean {
    const kit = this._kit;
    const spinners = kit.wall.spinners;
    if (spinners.length < MIN_SEATED || this._enemy) return false;
    const nth = this.log.filter((k) => k === kind).length;
    const count = coverCount(kind, this._placeIndex, spinners.length, nth);
    const centre = Math.floor(Math.random() * spinners.length);
    const picked = pickCovered(spinners, centre, count).flatMap((i) => spinners[i] ?? []);
    if (picked.length === 0) return false;
    const look: EnemyLook =
      kind === 'splat'
        ? new SplatLook(
            kit.scene,
            Math.floor(Math.random() * SPLAT_VARIANTS),
            SPLAT_COLOURS[nth % SPLAT_COLOURS.length] ?? 'mud',
          )
        : new BloomersLook(kit.scene);
    this._enemy = new WallEnemy(kind, picked, look, kit.pay, {
      cleared: () => enemyEvent(kind, 'complete'),
      gone: () => {
        this._enemy = null;
        kit.enemies.target = null;
      },
    });
    kit.enemies.target = this._enemy.target;
    return true;
  }
}
