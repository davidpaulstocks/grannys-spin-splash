/**
 * The boss fight (data-driven by boss.data.ts): a dramatic intro, three phases that change how it
 * attacks, a tell before each attack, a weak point that needs a bullseye, missiles the water can
 * shoot down, a spinning defeat with a coin shower and the rescue of a bandleader. Nothing it does
 * ends the run: a landed missile only costs coins or silences a musician for a moment.
 */

import Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { stepMotion, type Bounds } from './behaviours';
import {
  BODY_DAMAGE,
  BOSS_COIN_SHOWER,
  BOSS_GIVE_UP_MS,
  BOSS_INTRO_MS,
  MISSILE_GOLD,
  RESCUE_MS,
} from './boss.data';
import { bossRowFor } from './bosses/placeBossRules';
import { bossHp, launchesFor, onWeakPoint, phaseIndex, pickAttack, weakPoint } from './bossRules';
import { bossMinCentreY } from './bossBarRules';
import { ART } from './carnivalArt';
import type { CarnivalTarget } from './CarnivalTarget';
import { BossMissiles, type Missile } from './BossMissiles';
import { BossDamage } from './BossDamage';
import type { BossHost } from './bossHost.types';
import { BossShow } from './bosses/BossShow';
import { BossDefeat } from './BossDefeat';
import { BossTell } from './BossTell';
import { villainOf } from './bosses/villains.data';

export type { Missile, BossHost };

export type BossState = 'intro' | 'fight' | 'defeat' | 'rescue' | 'done';

const INTRO_DROP_FROM = 1.4;
const SPAN_SHARE = 0.22;
const DIM_ALPHA = 0.4;
const FIRST_ATTACK_MS = 1200;
const DOWN_SHOUT_MS = 1500;
const DEPTH_DIM = 40;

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
  private _attackAt = FIRST_ATTACK_MS;
  private _tell = 0;
  private _pending: ReturnType<typeof launchesFor> = [];
  private _pendingClock = 0;
  private _last: 'volley' | 'fan' | 'rain' | 'ring' | null = null;
  readonly dmg: BossDamage;
  private readonly _dim: Phaser.GameObjects.Image;
  private readonly _tellSign: BossTell;
  private _defeatSeq: BossDefeat | null = null;
  private readonly _placeId: string;
  private readonly _show: BossShow;

  constructor(
    private readonly _h: BossHost,
    round: number,
    placeId = 'garden',
    tries = 0,
  ) {
    this._placeId = placeId;
    this._row = bossRowFor(placeId, round);
    this.name = this._row.name;
    this.maxHp = bossHp(this._row, round, tries);
    this.hp = this.maxHp;
    const b = _h.bounds();
    const spawned = _h.field.spawn(this._row.defId, { speedScale: 1, hpScale: 1, hp: 9999 });
    if (!spawned) throw new Error('No room for the boss');
    this.target = spawned;
    this.target.isBoss = true;
    this.target.m.entered = true;
    this.target.m.x = (b.left + b.right) / 2;
    this.target.m.y = b.top - this.target.size * INTRO_DROP_FROM;
    this.dmg = new BossDamage(_h.scene, _h.fx, this.target);
    this._dim = _h.scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDepth(DEPTH_DIM)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setAlpha(0);
    this._show = new BossShow(_h.scene, placeId, this.target, this.name, (ms) =>
      this.dmg.laugh(ms),
    );
    _h.hud.setClear(true);
    this._tellSign = new BossTell(_h.scene);
    this.pool = new BossMissiles(_h.scene, (x) => _h.missileLanded(x));
    this.missiles = this.pool.list;
    // A painted villain announces itself with its name card instead.
    if (!villainOf(placeId)) _h.hud.shout('BOSS!', '#E5383B', BOSS_INTRO_MS - 300);
    _h.fx.kick(true);
  }

  /** True while the player can hurt it. */
  get beaten(): boolean {
    return this.state === 'defeat' || this.state === 'rescue' || this.state === 'done';
  }

  get vulnerable(): boolean {
    return this.state === 'fight';
  }

  /** Where the weak point is right now. */
  weakNow(): { x: number; y: number; r: number } {
    return weakPoint(this._row, this.target.x, this.target.y, this.target.size);
  }

  /** A bolt hit the body at (px, py): returns whether it was on the weak point. */
  hit(px: number, py: number, damageScale: number): boolean {
    if (!this.vulnerable) return false;
    const weak = onWeakPoint(this.weakNow(), px, py, 1.15);
    this.hp = Math.max(0, this.hp - (weak ? damageScale : BODY_DAMAGE));
    const prev = this._phase;
    this._phase = phaseIndex(this.hp, this.maxHp, this._row.phases);
    if (this._phase > prev) this._phaseUp();
    if (this.hp <= 0) this._defeat();
    return weak;
  }

  /** A missile was shot down. */
  shootDown(m: Missile): void {
    this.pool.remove(m);
    // A harmless pop: water, a gold ring and a few coins.
    this._h.fx.splash(m.x, m.y, 10, 1.2, COLOUR.waterBlue);
    this._h.fx.ring(m.x, m.y, 1.2, COLOUR.sunnyGold);
    this._h.fx.coins(m.x, m.y, 3);
    this._h.fx.float(m.x, m.y - 30, 'Pop!', '#F5F2E8');
    this._h.pay(MISSILE_GOLD, m.x, m.y);
  }

  private _phaseUp(): void {
    this._h.hud.shout(`PHASE ${this._phase + 1}!`, '#FF8A3D');
    this._h.fx.kick(true);
    this._h.fx.ring(this.target.x, this.target.y, 3, COLOUR.danger);
    this._pending = [];
    this._attackAt = this._ms + 900;
  }

  private _defeat(): void {
    this.state = 'defeat';
    this._ms = 0;
    this.dmg.setDefeated();
    this._show.defeat();
    this.pool.clear((m) => this._h.fx.splash(m.x, m.y, 5, 1));
    this.target.tell = false;
    this._defeatSeq = new BossDefeat(this.target, this._h.fx, this._placeId);
    this._h.hud.boss(this.name, 0);
    this._h.hud.shout('BOSS DOWN!', '#7FD9A8', DOWN_SHOUT_MS);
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
      stepMotion('hover', t.m, dt * phase.moveScale, b, 100, t.size);
      t.m.x =
        (b.left + b.right) / 2 +
        Math.sin(this._age * 0.7 * phase.moveScale) * (b.right - b.left) * SPAN_SHARE;
      t.m.y = Math.max(t.m.y, bossMinCentreY(view.top, t.size));
      this._attacks(phase, dt);
      this._h.hud.boss(this.name, this.hp / this.maxHp);
      if (this._ms > BOSS_GIVE_UP_MS) this._giveUp();
    } else if (this.state === 'defeat') this._defeatStep(dt);
    else if (this.state === 'rescue') this._rescue();
    this.dmg.update(dt, this.hp / this.maxHp, this.state === 'fight', this.weakNow());
    this._show.update(dt, this.state === 'fight');
    this._tellSign.follow(this.state === 'fight' && this._tell > 0, t, this._ms);
    this.pool.step(dt, this._age);
  }

  private _intro(b: Bounds, dt: number): void {
    const t = this.target;
    const k = Math.min(1, this._ms / (BOSS_INTRO_MS * 0.55));
    const bounce =
      k < 1
        ? 1 - Math.pow(1 - k, 3)
        : 1 +
          0.05 *
            Math.sin((this._ms - BOSS_INTRO_MS * 0.55) * 0.02) *
            Math.max(0, 1 - this._ms / BOSS_INTRO_MS);
    const restY = Math.max(b.top + (b.bottom - b.top) * 0.36, bossMinCentreY(view.top, t.size));
    const fromY = b.top - t.size * INTRO_DROP_FROM;
    t.m.y = fromY + (restY - fromY) * bounce;
    this._show.intro(this._ms / BOSS_INTRO_MS, dt);
    this._dim.setAlpha(
      DIM_ALPHA * Math.min(1, this._ms / 400) * Math.min(1, (BOSS_INTRO_MS - this._ms) / 400),
    );
    if (this._ms > BOSS_INTRO_MS * 0.55 && this._ms - dt * 1000 <= BOSS_INTRO_MS * 0.55) {
      this._h.fx.kick(true);
      this._h.fx.ring(t.x, t.y, 4, COLOUR.cloud);
    }
    if (this._ms >= BOSS_INTRO_MS) {
      this.state = 'fight';
      this._ms = 0;
      this._attackAt = FIRST_ATTACK_MS;
      this._dim.setAlpha(0);
    }
  }

  private _attacks(phase: (typeof this._row.phases)[number], dt: number): void {
    const t = this.target;
    if (this._tell > 0) {
      this._tell -= dt * 1000;
      t.tell = Math.floor(this._ms / 90) % 2 === 0;
      if (this._tell <= 0) {
        t.tell = false;
        const a = this._attackNow;
        if (a) {
          const aim = this._h.aimPoint();
          this._pending = launchesFor(
            a,
            t.x,
            t.y + t.size * 0.2,
            aim.x,
            aim.y,
            this._h.bounds(),
            this._h.rng,
          );
          this._pendingClock = 0;
        }
      }
    } else if (this._ms >= this._attackAt && this._pending.length === 0) {
      const a = pickAttack(phase, this._last, this._h.rng);
      this._attackNow = a;
      this._last = a.id;
      this._tell = phase.tellMs;
      this._h.fx.ring(t.x, t.y, 2, COLOUR.danger);
      this._attackAt = this._ms + phase.gapMs + phase.tellMs;
    }
    this._pendingClock += dt;
    for (let i = this._pending.length - 1; i >= 0; i--) {
      const l = this._pending[i];
      if (l && this._pendingClock >= l.delayS) {
        this.pool.launch(l.x, l.y, l.vx, l.vy);
        this._pending.splice(i, 1);
      }
    }
  }

  private _attackNow: ReturnType<typeof pickAttack> | null = null;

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

  private _giveUp(): void {
    this.state = 'done';
    this._h.hud.boss('', -1);
    this._h.hud.shout('It got away!', '#F5F2E8');
    this.target.pop('flip', 0, -1);
    this.pool.clear((m) => this._h.fx.splash(m.x, m.y, 5, 1));
    this._h.finished(false);
  }

  destroy(): void {
    this.dmg.destroy();
    this._show.destroy();
    this._dim.destroy();
    this._h.hud.setClear(false);
    this._tellSign.destroy();
    this._defeatSeq?.destroy();
    this.pool.destroy();
    this.target.isBoss = false;
  }
}
