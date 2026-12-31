/**
 * The boss's big attacks in play (rules in `bigAttackRules.ts`, numbers in `bigAttack.data.ts`):
 * - the LUNGE: he lifts and shakes while a ground shadow and a red arrow grow over Granny and a whoosh
 *   rises, then swoops down onto her (a heart, through the usual blink, shield and knock-out rules);
 * - the FAST SHOT: a red lane marker from him to Granny flashes, then a streak flies down it too fast to
 *   dodge; a drawn-back throw that meets the streak in flight knocks it out of the air.
 * A drawn-back throw landing on him while he winds up either one is a COUNTER: he recoils, takes big
 * damage, and his weak point opens. Quick lobs make him flinch, nothing more. Pictures only.
 */

import type Phaser from 'phaser';

import { playCounter, playRisingWhoosh, playShotPing } from '../../../audio/SFX';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { handsPoint } from '../ammo/ammoRules';
import type { BossHost } from '../bossHost.types';
import type { CarnivalTarget } from '../CarnivalTarget';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { playBottom } from '../playArea';
import { currentShot, skillOn } from '../skill/currentShot';
import { BIG_STALE_MS, FAST, LUNGE, type BigKind } from './bigAttack.data';
import { winHeld } from '../reward/winPlay';
import { ARROW_R, BIG_ART, LANE_HALF, bakeBigArt } from './bigAttackArt';
import {
  NO_BIG,
  bigDue,
  bigTierFor,
  counterBonus,
  interrupts,
  windupMs,
  type BigLog,
} from './bigAttackRules';
import { FAST_SHOT_ID, setFastShot } from './bigShots';

type Stage = 'idle' | 'windup' | 'dive' | 'back' | 'flying' | 'recoil';
/** What a frame of the big attack reports to the attack rhythm. */
export type BigEvent = 'landed' | 'countered' | 'blocked' | null;

/** Over the launcher's rig (40), so the warning is never hidden. */
const DEPTH = { shadow: 41, arrow: 61, lane: 10, streak: 61 } as const;

export class BigAttacks {
  private readonly _tier;
  private _log: BigLog = NO_BIG;
  private _stage: Stage = 'idle';
  private _kind: BigKind = 'lunge';
  private _t = 0;
  private _wind = 1;
  private _flinch = 0;
  private _seenAt = 0;
  private readonly _on = skillOn();
  private readonly _shadow: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private readonly _lane: Phaser.GameObjects.Image;
  private readonly _streak: Phaser.GameObjects.Image;
  private _shot = { x: 0, y: 0, vx: 0, vy: 0, left: 0 };
  private _event: BigEvent = null;
  private readonly _tick: () => void;
  private _gone = false;

  constructor(
    private readonly _h: BossHost,
    private readonly _target: CarnivalTarget,
    world: number,
  ) {
    this._tier = bigTierFor(world);
    const s = _h.scene;
    bakeBigArt(s);
    const mk = (key: string, d: number): Phaser.GameObjects.Image =>
      s.add.image(0, 0, key).setDepth(d).setVisible(false);
    this._shadow = mk(BIG_ART.shadow, DEPTH.shadow);
    this._arrow = mk(BIG_ART.arrow, DEPTH.arrow);
    this._lane = mk(BIG_ART.lane, DEPTH.lane);
    this._streak = mk(BIG_ART.streak, DEPTH.streak);
    const prev = _target.onPlace;
    _target.onPlace = (img) => {
      prev?.(img);
      this._dress(img);
    };
    // A boss that stops fighting mid-attack (beaten, gloating, gone) leaves nothing on screen.
    this._tick = () => {
      if (!this._target.isBoss) return this.destroy();
      const stale = winHeld() || s.time.now - this._seenAt > BIG_STALE_MS;
      if (this._stage !== 'idle' && stale) this.cancel();
    };
    s.events.on('update', this._tick);
    s.events.once('shutdown', () => this.destroy());
  }

  /** Whether a big attack is under way (no plain attack starts meanwhile). */
  get busy(): boolean {
    return this._stage !== 'idle';
  }

  /** He is winding one up (his guard is up; a counter can land). */
  get windingUp(): boolean {
    return this._stage === 'windup';
  }

  /** The big attack the slot at fight time `ms` should be, or null. */
  due(ms: number): BigKind | null {
    return this._on ? bigDue(this._tier, this._log, ms) : null;
  }

  /** He begins `kind` at fight time `ms`; returns how long it takes in all, ms. */
  start(kind: BigKind, ms: number): number {
    this._kind = kind;
    this._stage = 'windup';
    this._t = 0;
    this._wind = windupMs(this._tier, kind);
    this._flinch = 0;
    this._seenAt = this._h.scene.time.now;
    const total = this._wind + (kind === 'lunge' ? LUNGE.diveMs + LUNGE.backMs : 300);
    this._log = { count: this._log.count + 1, lastEndMs: ms + total };
    playRisingWhoosh(this._wind / 1000);
    return total;
  }

  /** A hit on him: during a wind-up a drawn-back throw is a counter (its extra damage is returned); a lob makes him flinch. */
  counter(damage: number, px: number, py: number): number {
    if (this._stage !== 'windup') return 0;
    if (!interrupts(currentShot())) {
      this._flinch = 1;
      return 0;
    }
    this._end('recoil', 'countered');
    const fx = this._h.fx;
    fx.ring(px, py, 2.4, COLOUR.sunnyGold);
    fx.ring(px, py, 3.4, COLOUR.cloud);
    fx.splash(px, py, 16, 1.6, COLOUR.sunnyGold);
    fx.kick(true);
    this._h.hud.shout('COUNTER!', '#FFC93C', 900);
    playCounter();
    return counterBonus(damage);
  }

  /** Per fight frame (`dt` seconds). Returns what just happened, if anything. */
  update(dt: number): BigEvent {
    this._seenAt = this._h.scene.time.now;
    this._event = null;
    if (this._stage === 'idle') return null;
    this._t += dt * 1000;
    this._flinch = Math.max(0, this._flinch - dt * 5);
    const g = this._granny();
    if (this._stage === 'windup') this._windup(g);
    else if (this._stage === 'dive' && this._t >= LUNGE.diveMs) {
      this._hitGranny(g.x);
      this._stage = 'back';
      this._t = 0;
      this._event = 'landed';
    } else if (this._stage === 'back' && this._t >= LUNGE.backMs) this._stage = 'idle';
    else if (this._stage === 'recoil' && this._t >= LUNGE.backMs) this._stage = 'idle';
    else if (this._stage === 'flying') this._fly(dt, g);
    return this._event;
  }

  private _granny(): { x: number; y: number } {
    const x = activeJeopardy()?.grannyX() ?? this._h.aimPoint().x;
    return handsPoint(x, view.bottom);
  }

  private _windup(g: { x: number; y: number }): void {
    const k = Math.min(1, this._t / this._wind);
    const pulse = 0.5 + 0.5 * Math.sin(this._t / (k > 0.7 ? 45 : 90));
    if (this._kind === 'lunge') {
      this._shadow
        .setVisible(true)
        .setPosition(g.x, playBottom() + 30)
        .setScale(BAKED_SCALE * (0.5 + 1.2 * k))
        .setAlpha(0.35 + 0.6 * k);
      this._arrow
        .setVisible(true)
        .setPosition(g.x, playBottom() - 60 - 30 * pulse)
        .setScale(BAKED_SCALE * (0.8 + 0.7 * k) * (ARROW_R / 64))
        .setAlpha(0.6 + 0.4 * pulse);
    } else {
      const t = this._target;
      const len = Math.hypot(g.x - t.x, g.y - t.y);
      this._lane
        .setVisible(true)
        .setPosition((g.x + t.x) / 2, (g.y + t.y) / 2)
        .setRotation(Math.atan2(g.y - t.y, g.x - t.x))
        .setScale(
          (BAKED_SCALE * len) / (LANE_HALF.w * 2),
          BAKED_SCALE * (FAST.laneW / (LANE_HALF.h * 2)),
        )
        .setAlpha(0.35 + 0.65 * pulse);
    }
    if (this._t < this._wind) return;
    this._arrow.setVisible(false);
    this._shadow.setVisible(false);
    this._lane.setVisible(false);
    this._t = 0;
    if (this._kind === 'lunge') this._stage = 'dive';
    else this._launchStreak(g);
  }

  private _launchStreak(g: { x: number; y: number }): void {
    const t = this._target;
    const len = Math.hypot(g.x - t.x, g.y - t.y) || 1;
    this._shot = {
      x: t.x,
      y: t.y,
      vx: ((g.x - t.x) / len) * FAST.speedPx,
      vy: ((g.y - t.y) / len) * FAST.speedPx,
      left: len,
    };
    this._stage = 'flying';
    this._streak.setVisible(true).setRotation(Math.atan2(g.y - t.y, g.x - t.x));
    this._publish();
  }

  private _fly(dt: number, g: { x: number; y: number }): void {
    const s = this._shot;
    const step = FAST.speedPx * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.left -= step;
    this._streak.setPosition(s.x, s.y).setScale(BAKED_SCALE);
    this._publish();
    if (s.left > 0) return;
    this._hitGranny(g.x);
    this._end('idle', 'landed');
  }

  /** The streak, where it is now, as something a bomb can hit. */
  private _publish(): void {
    const { x, y } = this._shot;
    const ref = { hitAt: (hx: number, hy: number) => this._streakHit(hx, hy) };
    setFastShot({ x, y, r: FAST.hitR, id: FAST_SHOT_ID, kind: 'prop', ref });
  }

  /** A bomb met the streak in flight: a drawn-back throw knocks it out of the air; a lob only sparks. */
  private _streakHit(x: number, y: number): void {
    const fx = this._h.fx;
    if (!interrupts(currentShot())) {
      fx.ring(x, y, 0.5, COLOUR.cloud);
      return;
    }
    fx.ring(x, y, 2, COLOUR.sunnyGold);
    fx.splash(x, y, 12, 1.3, COLOUR.sunnyGold);
    playShotPing(1);
    this._h.pay(FAST.blockGold, x, y);
    this._h.hud.shout('BLOCKED!', '#FFC93C', 800);
    this._end('idle', 'blocked');
  }

  private _hitGranny(x: number): void {
    this._h.missileLanded(x, true);
    this._h.fx.kick(true);
  }

  private _end(stage: Stage, ev: BigEvent): void {
    this._stage = stage;
    this._t = 0;
    this._event = ev;
    for (const o of [this._shadow, this._arrow, this._lane, this._streak]) o.setVisible(false);
    setFastShot(null);
  }

  /** The boss's picture during a big attack (after his own placing): lifted and shaking, diving, or knocked back. */
  private _dress(img: Phaser.GameObjects.Image): void {
    img.rotation += Math.sin(this._t / 30) * 0.08 * this._flinch;
    if (this._stage === 'windup') {
      const k = Math.min(1, this._t / this._wind);
      if (this._kind === 'lunge') img.y -= LUNGE.liftPx * k;
      img.rotation += Math.sin(this._t / 35) * LUNGE.shake * k;
    } else if (this._stage === 'dive' || this._stage === 'back') {
      const g = this._granny();
      const u = Math.min(1, this._t / (this._stage === 'dive' ? LUNGE.diveMs : LUNGE.backMs));
      const k = this._stage === 'dive' ? u * u : (1 - u) * (1 - u);
      img.x += (g.x - img.x) * k * 0.9;
      img.y += (g.y - 80 - img.y) * k;
      img.setScale(img.scaleX * (1 + 0.3 * k), img.scaleY * (1 + 0.3 * k));
    } else if (this._stage === 'recoil') {
      const k = 1 - Math.min(1, this._t / LUNGE.backMs);
      img.y -= 90 * k;
      img.rotation += 0.6 * k * Math.sin(this._t / 40);
    }
  }

  /** Everything stops (a retried phase, a gloat, the end of the fight). */
  cancel(): void {
    this._end('idle', null);
  }

  destroy(): void {
    if (this._gone) return;
    this._gone = true;
    this._h.scene.events.off('update', this._tick);
    setFastShot(null);
    for (const o of [this._shadow, this._arrow, this._lane, this._streak]) o.destroy();
  }
}
