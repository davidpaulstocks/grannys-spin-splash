/**
 * The boss fight (data-driven by boss.data.ts): a dramatic intro, three phases that change how it
 * attacks, a tell before each attack, a weak point that needs a bullseye, missiles the water can
 * shoot down, a spinning defeat with a coin shower and the rescue of a bandleader. Nothing it does
 * ends the run: a landed missile only costs coins or silences a musician for a moment.
 */

import { COLOUR } from '../../utils/colour';
import { ammoFor } from './ammo/bossAmmo.data';
import type { Bounds } from './behaviours';
import {
  BODY_DAMAGE as BODY,
  BOSS_COIN_SHOWER,
  BOSS_INTRO_MS,
  BOSS_TIMES,
  MISSILE_GOLD,
  RESCUE_MS,
} from './boss.data';
import { bossRowFor } from './bosses/placeBossRules';
import { patienceMs } from './bosses/rubberBand';
import { bossHp, introDrop, phaseIndex } from './bossRules';
import { bossArrives, liveHittable } from './bossentry/bossArrival';
import { BossMoves } from './bosses/moves/BossMoves';
import { bodyBeat, bossStage, restY } from './bosses/moves/bossStage';
import type { CarnivalTarget } from './CarnivalTarget';
import { BossMissiles, type Missile } from './BossMissiles';
import { BossDamage } from './BossDamage';
import type { BossHost } from './bossHost.types';
import { BossShow } from './bosses/BossShow';
import { BossDefeat } from './BossDefeat';
import { BossAttacks } from './BossAttacks';
import { BossTell } from './BossTell';
import { villainOf } from './bosses/villains.data';
import { worldNumber } from './jeopardy/jeopardyRules';
import { activeJeopardy } from './jeopardy/jeopardyRuntime';
import { gloatTakes } from './win/loss/gloatHook';
import { bossHit, skillHp } from './skill/bossSkill';
import { startDuel, type BossDuel } from './duel/duelBoss';

export type { Missile, BossHost };

/** `leave`: his patience has run out and he goes off by himself, the cage still locked. */
export type BossState = 'intro' | 'fight' | 'leave' | 'defeat' | 'rescue' | 'done';

const INTRO_DROP_FROM = 1.4;
/** The stage heats up as the boss comes down (it is never dimmed). */
const INTRO_HEAT = { peak: 0.8, riseMs: 500, holdMs: 900, fallMs: 700 } as const;

export class CarnivalBoss {
  state: BossState = 'intro';
  readonly target: CarnivalTarget;
  hp: number;
  readonly maxHp: number;
  private readonly pool: BossMissiles;
  readonly missiles: Missile[];
  readonly name: string;
  private readonly _row;
  private _phase = 0;
  private _ms = 0;
  private _age = 0;
  readonly atk: BossAttacks;
  readonly dmg: BossDamage;
  private readonly _moves: BossMoves;
  private readonly _tellSign: BossTell;
  private _defeatSeq: BossDefeat | null = null;
  private readonly _placeId: string;
  private readonly _show: BossShow;
  private readonly _duel: BossDuel | null;

  constructor(
    private readonly _h: BossHost,
    round: number,
    placeId = 'garden',
    tries = 0,
  ) {
    this._placeId = placeId;
    this._row = bossRowFor(placeId, round);
    this.name = this._row.name;
    this.maxHp = skillHp(bossHp(this._row, round, tries), worldNumber(placeId) - 1);
    this.hp = this.maxHp;
    const b = _h.bounds();
    const spawned = _h.field.spawn(this._row.defId, { speedScale: 1, hpScale: 1, hp: 9999 });
    if (!spawned) throw new Error('No room for the boss');
    this.target = spawned;
    this.target.isBoss = true;
    this.target.m.entered = true;
    this.target.m.x = (b.left + b.right) / 2;
    this.target.m.y = b.top - this.target.size * INTRO_DROP_FROM;
    this.dmg = new BossDamage(_h.scene, _h.fx, this.target, () => this.atk.open, placeId);
    const ammo = ammoFor(placeId);
    this._moves = new BossMoves(
      this.target,
      ammo.roam,
      ammo.strike,
      () => bossStage(_h.bounds(), this.target.size),
      (x, y) => bodyBeat(_h.fx, ammo.glow, x, y),
    );
    // The move's turn and squash go on after the damage looks have placed the picture.
    const look = this.target.onPlace;
    this.target.onPlace = (img) => {
      look?.(img);
      this._moves.dress(img);
    };
    bossArrives(_h, INTRO_HEAT, this);
    this._show = new BossShow(
      _h.scene,
      placeId,
      this.target,
      this.name,
      (ms) => this.dmg.laugh(ms),
      (ms) => this.dmg.menace(ms),
    );
    _h.hud.setClear(true);
    this._tellSign = new BossTell(_h.scene);
    this.pool = new BossMissiles(_h.scene, ammo, activeJeopardy() !== null, (x, aimed) =>
      _h.missileLanded(x, aimed),
    );
    this.missiles = this.pool.list;
    this.atk = new BossAttacks(_h, this.pool, this.target, this._moves, worldNumber(placeId));
    const { pool, _moves: moves } = this;
    this._duel = startDuel({ h: _h, boss: this, pool, moves, placeId }, (hp) => this._fallTo(hp));
    // A painted villain announces itself with its name card instead.
    if (!villainOf(placeId)) _h.hud.shout('BOSS!', '#E5383B', BOSS_INTRO_MS - 300);
    _h.fx.kick(true);
  }

  /** True while the player can hurt it. */
  get beaten(): boolean {
    return this.state === 'defeat' || this.state === 'rescue' || this.state === 'done';
  }

  get vulnerable(): boolean {
    return this.state === 'fight' || liveHittable(this.state, this._ms);
  }

  /** Where the weak point is right now. */
  weakNow(): { x: number; y: number; r: number } {
    return this.dmg.weakOf(this._row, this.target);
  }

  /** A bolt hit the body at (px, py): returns whether it was on the weak point. */
  hit(px: number, py: number, damageScale: number, chunk?: number): boolean {
    if (!this.vulnerable) return false;
    const r = bossHit(this.weakNow(), px, py, damageScale, BODY, this.atk);
    if (this._duel) this._duel.hit(r.weak, chunk);
    else {
      const d = chunk ?? this.dmg.banded(r, this._ms, this.maxHp);
      this._fallTo(this.dmg.pace.fall(this.hp, d, this.maxHp));
    }
    return r.weak;
  }

  /** His health is now `hp`: a phase may end, or he does. */
  private _fallTo(hp: number): void {
    this.hp = hp;
    const prev = this._phase;
    this._phase = phaseIndex(this.hp, this.maxHp, this._row.phases);
    if (this._phase > prev) this._phaseUp();
    if (this.hp <= 0) this._defeat();
  }

  /** A missile was shot down. */
  shootDown(m: Missile): void {
    const { x, y } = m;
    this.pool.pop(m);
    // A harmless pop: water, a ring in the missile's own colour and a few coins.
    this._h.fx.splash(x, y, 6, 1.1, COLOUR.waterBlue);
    this._h.fx.ring(x, y, 1.2, this.pool.def.glow);
    this._h.fx.coins(m.x, m.y, 3);
    this._h.fx.float(m.x, m.y - 30, 'Pop!', '#F5F2E8');
    this._h.pay(MISSILE_GOLD * (this._h.shotDown?.(m) ?? 1), m.x, m.y);
  }

  /** A knocked-out Granny tries this phase again: the boss is back to where the phase began, the air is clear and the next attack is `delayMs` away. */
  restartPhase(delayMs: number, keepHp = false): void {
    if (this.state !== 'fight') return;
    const from = this._row.phases[this._phase]?.fromShare ?? 1;
    if (!keepHp) this.hp = Math.max(this.hp, Math.min(this.maxHp, Math.floor(this.maxHp * from)));
    this._ms = Math.min(this._ms, patienceMs(this._placeId) - BOSS_TIMES.retryPatienceMs);
    this.pool.clear((m) => this._h.fx.splash(m.x, m.y, 5, 1));
    this.atk.reset(this._ms + delayMs);
    this._duel?.fight.cancel(delayMs);
    this._h.hud.boss(this.name, this.hp / this.maxHp);
  }

  private _phaseUp(): void {
    this._h.hud.shout(`PHASE ${this._phase + 1}!`, '#FF8A3D');
    this._h.fx.kick(true);
    this._h.fx.ring(this.target.x, this.target.y, 3, COLOUR.danger);
    if (!this._duel) this.atk.reset(this._ms + 900, true);
  }

  private _defeat(): void {
    this.state = 'defeat';
    this._ms = 0;
    this.dmg.setDefeated();
    this._show.defeat();
    this.pool.clear((m) => this._h.fx.splash(m.x, m.y, 5, 1));
    this.target.tell = false;
    this._moves.release();
    this._defeatSeq = new BossDefeat(this.target, this._h.fx, this._placeId);
    this._h.hud.boss(this.name, 0);
    this._h.hud.shout('BOSS DOWN!', '#7FD9A8', BOSS_TIMES.downShoutMs);
    this._h.fx.kick(true);
    this._h.fx.coinRain(BOSS_COIN_SHOWER);
    this._h.defeatImpact();
    this._h.pay(0, this.target.x, this.target.y);
  }

  /** One frame. `dt` world seconds. */
  update(dt: number): void {
    this._ms += dt * 1000;
    this._age += dt;
    const b = this._h.bounds();
    const t = this.target;
    const phase = this._row.phases[this._phase] ?? this._row.phases[0];
    if (!phase) return;
    if (this.state === 'intro') this._intro(b, dt);
    else if (this.state === 'fight') {
      this._moves.update(dt, phase.moveScale * this.dmg.moveScale);
      if (!this.dmg.pace.express) this.atk.update(phase, this._phase, this._ms, dt);
      this._h.hud.boss(this.name, this.hp / this.maxHp);
      if (this._ms > patienceMs(this._placeId)) this._giveUp();
    } else if (this.state === 'leave') this._leave(dt);
    else if (this.state === 'defeat') this._defeatStep(dt);
    else if (this.state === 'rescue') this._rescue();
    this._duel?.update(dt);
    this.dmg.update(dt, this.hp / this.maxHp, this.state === 'fight', this.weakNow());
    this._show.update(dt, this.state === 'fight');
    const telling = this.state === 'fight' && this.atk.tell > 0;
    this._tellSign.follow(telling, t, this._ms);
    this.pool.tell(telling, 1 - this.atk.tell / this.atk.tellMs, t, this._ms, this.atk.tell);
    this.pool.step(dt, this._age);
  }

  private _intro(b: Bounds, dt: number): void {
    const t = this.target;
    const fromY = b.top - t.size * INTRO_DROP_FROM;
    t.m.y = fromY + (restY(b, t.size) - fromY) * introDrop(this._ms);
    this._show.intro(this._ms / BOSS_INTRO_MS);
    if (this._ms > BOSS_INTRO_MS * 0.55 && this._ms - dt * 1000 <= BOSS_INTRO_MS * 0.55) {
      this._h.fx.kick(true);
      this._h.fx.ring(t.x, t.y, 4, COLOUR.cloud);
    }
    if (this._ms >= BOSS_INTRO_MS) {
      this.state = 'fight';
      this._ms = 0;
      this.atk.reset(BOSS_TIMES.firstAttackMs);
    }
  }

  private _defeatStep(dt: number): void {
    if (this._defeatSeq?.update(dt * 1000)) {
      this._h.hud.boss('', -1);
      this.state = 'rescue';
      this._ms = 0;
      // The villain is gone: only now does the cage take the stage.
      this._h.cheer();
    }
  }

  private _rescue(): void {
    if (this._ms >= RESCUE_MS && this._h.climaxDone()) {
      this.state = 'done';
      this._h.finished(true);
    }
  }

  /** His patience has run out: he threatens once more and goes by himself (he is not beaten, and it must not look as if he were). */
  private _giveUp(): void {
    if (gloatTakes(this)) return; // he gloats and the fight goes on (factor `win`)
    this.state = 'leave';
    this._ms = 0;
    this._h.hud.boss('', -1);
    this.target.tell = false;
    this.dmg.menace(BOSS_TIMES.leaveMs);
    this.pool.clear((m) => this._h.fx.splash(m.x, m.y, 5, 1));
  }

  /** He rises away, upright and threatening; when he has gone the round ends with the cage as it stands. */
  private _leave(dt: number): void {
    this.target.m.y -= BOSS_TIMES.leavePxS * dt * Math.min(1, this._ms / 300);
    if (this._ms < BOSS_TIMES.leaveMs) return;
    this.state = 'done';
    this.target.alive = false;
    this._h.finished(false);
  }

  destroy(): void {
    this._duel?.destroy();
    this.dmg.destroy();
    this._show.destroy();
    this._moves.release();
    this._h.hud.setClear(false);
    this._tellSign.destroy();
    this._defeatSeq?.destroy();
    this.pool.destroy();
    this.target.isBoss = false;
  }
}
