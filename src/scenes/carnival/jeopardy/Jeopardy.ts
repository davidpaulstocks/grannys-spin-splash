/**
 * The carnival's survival jeopardy, kept to one rule (docs/CARNIVAL_VERB_DESIGN.md 4.3): three hearts,
 * only what the villain throws takes one, a heart balloon gives one back; at none a knock-out with a
 * green retry (by itself after five seconds) and, once a world, a gold rewarded revive. No shield, no
 * coin is ever lost. Attached from the breakthrough hook, driven by UPDATE; absent when the arm is off.
 */

import Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../../../audio/AudioBus';
import { adManager } from '../../../systems/AdManager';
import * as funnel from '../../../systems/funnelJeopardy';
import { view } from '../../../utils/view';
import { startPlay, stopPlay } from '../../show/showState';
import type { MissileLaunch } from '../bossRules';
import { playBottom } from '../playArea';
import { duelHeart, duelSpares } from '../duel/duelHelp';
import { DamageFx } from './DamageFx';
import { Floaters } from './Floaters';
import { GrannyHealth } from './GrannyHealth';
import { HeartHud } from './HeartHud';
import { HeartSpawner } from './HeartSpawner';
import { KnockOut } from './KnockOut';
import { heartSplash } from './FloaterEffects';
import { nearMiss, type HitInfo } from '../hitlayer/jeopHooks';
import { GRANNY_HIT_RADIUS_PX, HEALTH, KNOCK_OUT } from './jeopardy.data';
import type { JeopardyHost } from './jeopardyHost';
import {
  aimedFor,
  arrivalHearts,
  gentleFor,
  hurtsGranny,
  keepsLastHeart,
  isPhew,
  planBombs,
  secondsToLine,
  tierFor,
  worldBucket,
  worldNumber,
  type PlannedLaunch,
} from './jeopardyRules';
import {
  carryFor,
  setActiveJeopardy,
  storeCarry,
  takeCarry,
  type JeopardyCarry,
} from './jeopardyRuntime';
import { adEligible } from './knockoutRules';
import { BossMercy } from './mercy/BossMercy';
import { holdRetry } from '../hold/holdRetry';
import { instantRetry } from './instant/instantRules';
import { waveAgain } from './instant/waveAgain';
import type { Hittable } from '../controls/fire.types';

/** One heart balloon is up at a time; the spare slot covers a hand-over frame. */
const FLOATERS_CAP = 2;
/** The wave dots sit this far under the hearts; they used to sit this far under the top edge. */
const PIP_GAP_PX = 10;
const PIP_TOP_PX = 22;
const RESTART_DELAY_MS = 2500;
const PHEW_WORD = 'Phew!';
const PHEW_COLOUR = '#7FD9A8';
/** Bombs reach the floor this far above the view's bottom edge (the missile pool's landing line). */
const FLOOR_INSET_PX = 50;
const FREEZE_HOLD_MS = 100;

export class Jeopardy {
  readonly health: GrannyHealth;
  readonly floaters: Floaters;
  private readonly _hud: HeartHud;
  private readonly _fx: DamageFx;
  private readonly _ko: KnockOut;
  private readonly _spawner: HeartSpawner;
  /** The once-a-fight mercy when the villain is nearly beaten, and how a knocked-out Granny comes back. */
  readonly mercy: BossMercy;
  private readonly _world: number;
  private _c: JeopardyCarry;
  private _slow = 1;
  private _wasBoss = false;
  private _lowReported = false;
  /** Test override: what the next rewarded video does (null: the real ad path). */
  forceAd: boolean | null = null;

  constructor(private readonly _h: JeopardyHost) {
    this._world = worldNumber(_h.placeId);
    const old = takeCarry();
    this._c = carryFor(old, _h.placeId);
    this.health = new GrannyHealth(this._c.hearts, this._c.max);
    if (old && old.placeId !== _h.placeId)
      this.health.arrive(arrivalHearts(this.health.hearts, this.health.max));
    this._hud = new HeartHud(_h.scene, this.health.hearts, this.health.max);
    this._hud.set(this.health.hearts, this.health.max);
    _h.hud.dropPips(this._hud.bottom + PIP_GAP_PX - (view.top + PIP_TOP_PX));
    this._fx = new DamageFx(_h);
    this.mercy = new BossMercy(_h, this._hud, this._fx);
    this.floaters = new Floaters(_h.scene, FLOATERS_CAP);
    this.floaters.onHit = (hit) => {
      heartSplash(_h, hit.x, hit.y);
      this._heartHit(hit.x, hit.y);
    };
    this._spawner = new HeartSpawner(_h, this.floaters, this.health);
    this._ko = new KnockOut(_h.scene, {
      onRetry: () => this._retry(),
      onRevive: () => this._revive(),
      askAd: () => this._askAd(),
      instant: () => instantRetry(this._c.koInWorld),
      adOffered: () => adEligible(this._c.liveMs, this._c.adUsed),
    });
    setActiveJeopardy(this);
    _h.scene.events.on(Phaser.Scenes.Events.UPDATE, this._update, this);
    _h.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    this._lowReported = this.health.hearts <= 1;
  }

  /** Puts a heart balloon up now (debug). */
  spawnHeart = (): boolean => this._spawner.spawn();

  get ko(): KnockOut {
    return this._ko;
  }

  /** Bombs are re-planned: only the tier's number (at most `maxAimed`) aim at Granny, the rest land wide (aimed or not is marked). */
  plan(raw: MissileLaunch[], phase: number, grannyX: number, maxAimed?: number): PlannedLaunch[] {
    return planBombs(raw, {
      tier: tierFor(this._world, this._c.gentle, this._slow),
      phase,
      grannyX,
      landY: view.bottom - FLOOR_INSET_PX,
      lineY: playBottom(),
      rng: Math.random,
      maxAimed,
    });
  }

  /** How many bombs an attack in boss phase `phase` aims at Granny now. */
  aimedIn(phase: number): number {
    return aimedFor(tierFor(this._world, this._c.gentle, this._slow), phase);
  }

  /** The heart balloon, for the blaster to hit and the aim to pull onto. */
  hittables(): Hittable[] {
    return this.floaters.hittables();
  }

  /** Granny's floor point (where bombs aim). */
  grannyX(): number {
    return this._h.rig()?.floor().x ?? view.centreX;
  }

  /** A bomb reached the floor. */
  missileLanded(x: number, aimed: boolean, info?: HitInfo): void {
    const y = view.bottom - FLOOR_INSET_PX;
    if (!hurtsGranny(aimed, x, this.grannyX(), GRANNY_HIT_RADIUS_PX)) {
      nearMiss(this._h.fx, x, y);
      return;
    }
    this._fx.feel.slam(x, y, this.health.invincible, () => this.hurt(), info);
  }

  /** A shot-down bomb pays coins; an aimed one saved at the last moment pays double with a "Phew!". */
  shotDown(m: { y: number; vy: number; aimed?: boolean }): number {
    const aimed = m.aimed !== false;
    if (!isPhew(aimed, secondsToLine(m.y, m.vy, playBottom()))) return 1;
    this._h.fx.float(this.grannyX(), playBottom() - 70, PHEW_WORD, PHEW_COLOUR, true);
    this._h.state.slowMs = Math.max(this._h.state.slowMs, 150);
    return 2;
  }

  /** One heart lost (nothing during mercy). */
  hurt(): void {
    if (this.mercy.saves(this.health) || this._spared()) return;
    const r = this.health.hit();
    if (r === 'mercy') return;
    const at = this._fx.grannyAt();
    this._fx.splat(r === 'ko' ? 3 : 1.5);
    this._fx.hurt(r === 'ko');
    this._c.hitTimes.push(this._c.liveMs);
    funnel.heartLost(this._h.boss() !== null);
    this._hud.lose(this.health.hearts, at.x, at.y);
    this._checkGentle();
    if (r === 'ko') this._knockOut();
    else if (this.health.hearts === 1 && !this._lowReported) {
      this._lowReported = true;
      funnel.heartsLow();
    }
  }

  /** The taster world never takes the last heart: the hit still lands (custard, a thump, a blink), no heart goes. */
  private _spared(): boolean {
    const { hearts, invincible } = this.health;
    if (invincible || !(keepsLastHeart(this._world, hearts) || duelSpares(hearts))) return false;
    this.health.mercyMs = HEALTH.mercyMs;
    this._fx.splat(1.5);
    this._fx.hurt(false);
    return true;
  }

  private _checkGentle(): void {
    const { gentle, koInWorld, hitTimes, liveMs } = this._c;
    const h = { world: this._world, koInWorld, hitTimes };
    if (gentle || !(duelHeart(koInWorld) || gentleFor(h, liveMs))) return;
    this._c.gentle = true;
    this.health.growSlot();
    this._hud.set(this.health.hearts, this.health.max);
    if (!this._c.gentleReported) {
      this._c.gentleReported = true;
      funnel.gentleStarted();
    }
  }

  private _knockOut(): void {
    const s = this._h.state;
    this._c.koInWorld++;
    funnel.knockedOut(worldBucket(this._world));
    s.slowMs = KNOCK_OUT.splatMs;
    stopPlay(s);
    this._ko.start();
    this._checkGentle();
  }

  private async _askAd(): Promise<boolean> {
    if (this.forceAd !== null) return this.forceAd;
    return adManager.playRewarded(AD_MUTE_HOOKS);
  }

  /** Play goes on with full hearts; the villain keeps what she took off him (the rewarded revive takes a head start more off). */
  private _back(keepBoss: boolean): void {
    this.health.refill();
    this._h.state.freezeMs = 0;
    startPlay(this._h.state);
    this.mercy.comeBack(keepBoss ? 'revive' : 'retry');
    this._h.boss()?.restartPhase(RESTART_DELAY_MS, true);
    this._hud.set(this.health.hearts, this.health.max);
  }

  /** The free retry: full hearts, the villain as he stood, his bombs a little slower. Nothing else is lost. */
  private _retry(): void {
    funnel.reviveFree();
    this._slow = KNOCK_OUT.retrySlow;
    this._back(false);
    if (!waveAgain(this._h, this._c.koInWorld)) holdRetry(this._h);
  }

  /** The rewarded revive: full hearts and the villain as he stood, less a head start. */
  private _revive(): void {
    funnel.reviveByAd();
    this._c.adUsed = true;
    this._back(true);
  }

  /** A heart balloon was hit: a heart back (nothing when she is whole). */
  private _heartHit(x: number, y: number): void {
    funnel.heartGot();
    if (this.health.heal() === 'heart') this._hud.gain(this.health.hearts, x, y);
    this._spawner.noteGot();
  }

  private _update(_time: number, delta: number): void {
    const s = this._h.state;
    const frozen = this._ko.cardUp;
    if (frozen) s.freezeMs = Math.max(s.freezeMs, FREEZE_HOLD_MS);
    this._ko.update(delta);
    if (!frozen && this._ko.phase !== 'splat') {
      this.health.update(delta);
      if (s.live) this._c.liveMs += delta;
    }
    const boss = this._h.boss();
    const hasBoss = boss !== null;
    if (hasBoss && !this._wasBoss) this._spawner.bossArrived(boss.state);
    if (!hasBoss) this._slow = 1;
    this._wasBoss = hasBoss;
    this._spawner.update(delta, this._ko.active, this._h.state.mode === 'results');
    this.floaters.update(delta, view.top);
    this._hud.update(delta / 1000);
    this._fx.update(delta / 1000, this.health.mercyMs);
    this._fx.feel.update(delta, this.health.hearts, this._ko.active);
    if (this.health.hearts > 1) this._lowReported = false;
  }

  get carry(): Readonly<JeopardyCarry> {
    return this._c;
  }

  get world(): number {
    return this._world;
  }

  destroy(): void {
    this._h.scene.events.off(Phaser.Scenes.Events.UPDATE, this._update, this);
    storeCarry({ ...this._c, hearts: this.health.hearts, max: this.health.max });
    setActiveJeopardy(null);
    this._ko.destroy();
    this._hud.destroy();
    this._fx.destroy();
    this.floaters.destroy();
  }
}
