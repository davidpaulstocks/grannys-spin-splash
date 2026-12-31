/**
 * The duel's lunge (package D4, docs/BOSS_DUEL_ASSESSMENT_2026-12-31.md): he himself is the gold thing.
 * While he winds up he is lit gold and ringed, and any hit on him is the return (`DuelFight.hit` does
 * that); he reels back at once and every sign goes. Not hit, he dives onto Granny and that is one blow.
 */

import type Phaser from 'phaser';

import { playRisingWhoosh } from '../../../audio/SFX';
import { activeBlow } from '../bosshit/bossHitRuntime';
import { knockShield } from '../charge/shieldKnock';
import type { DuelEvent, DuelHost, DuelPart } from '../duel/duel.types';
import type { DuelFight } from '../duel/DuelFight';
import { setGoldBody } from '../duel/goldLive';
import { winHeld } from '../reward/winPlay';
import { BIG_STALE_MS, LUNGE } from './bigAttack.data';
import { GOLD_LOOK, goldNow, GUARD_DROP_MS, mixHex } from './duelLungeRules';
import { grannyHands } from './grannyHands';
import { LungeSigns } from './LungeSigns';

type Stage = 'idle' | 'gold' | 'dive';

export class DuelLunge implements DuelPart {
  private _stage: Stage = 'idle';
  private _ms = 0;
  private _warnMs = 1;
  private _seenAt = 0;
  private readonly _signs: LungeSigns;
  private readonly _tick: () => void;

  constructor(
    private readonly _d: DuelHost,
    private readonly _fight: DuelFight,
  ) {
    const { scene } = _d.h;
    const { target } = _d.boss;
    this._signs = new LungeSigns(scene);
    const prev = target.onPlace;
    target.onPlace = (img) => {
      prev?.(img);
      this._light(img);
    };
    // The fight may stop being stepped in the middle of a lunge (a Big Win holds the world still): the signs still go.
    this._tick = () => {
      if (this._stage === 'idle') return;
      if (!this._live) this._stop();
      else if (scene.time.now - this._seenAt > BIG_STALE_MS) this._signs.hide();
    };
    scene.events.on('update', this._tick);
  }

  /** What is on (the debug read-out and the tests). */
  get stage(): Stage {
    return this._stage;
  }

  get signs(): number {
    return this._signs.showing;
  }

  private get _live(): boolean {
    return this._d.boss.state === 'fight' && !winHeld();
  }

  on(e: DuelEvent): void {
    if (e.type === 'windup') {
      if (e.q.kind === 'lunge') this._begin(e.ms, this._fight.plan.movesInWindup);
    } else if (e.type === 'flight') {
      if (e.q.kind === 'lunge') this._dive();
    } else if (e.type === 'returned') {
      const mine = this._stage !== 'idle';
      this._stop();
      if (mine) this._d.moves.reel(e.ms, grannyHands(this._d.h).x);
    } else if (e.type === 'landed') {
      if (this._stage !== 'idle') this._stop();
    } else if (e.type === 'open' || e.type === 'cancel' || e.type === 'over') this._stop();
  }

  /** Every frame of the fight, after his body has moved. */
  update(dt: number): void {
    if (this._stage === 'idle') return;
    if (!this._live) return this._stop();
    this._ms += dt * 1000;
    this._seenAt = this._d.h.scene.time.now;
    const { h, boss, moves } = this._d;
    const g = grannyHands(h);
    if (this._stage === 'gold') {
      boss.target.tell = true;
      // He drops his guard to jump, so no shield stands between him and a throw.
      knockShield(GUARD_DROP_MS);
      const { x, y, size } = boss.target;
      this._signs.show(goldNow(this._ms, this._warnMs), { x, y, size }, g.x);
      return;
    }
    if (this._ms < LUNGE.diveMs) return;
    this._stage = 'idle';
    setGoldBody(null);
    h.missileLanded(g.x, true);
    h.fx.kick(true);
    moves.reset();
    this._fight.landed();
  }

  private _begin(ms: number, moves: boolean): void {
    this._stage = 'gold';
    setGoldBody(this._d.boss.target.id);
    this._ms = 0;
    this._warnMs = ms;
    this._seenAt = this._d.h.scene.time.now;
    this._d.moves.charge(ms, moves);
    playRisingWhoosh(ms / 1000);
  }

  private _dive(): void {
    this._stop();
    this._stage = 'dive';
    setGoldBody(this._d.boss.target.id);
    this._ms = 0;
    this._d.moves.dive(grannyHands(this._d.h), LUNGE.diveMs);
  }

  /** Lit gold while he can be hit, over whatever colour he wears. */
  private _light(img: Phaser.GameObjects.Image): void {
    if (this._stage !== 'gold' || img.tintFill) return;
    const { pulse } = goldNow(this._ms, this._warnMs);
    img.setTint(mixHex(GOLD_LOOK.tint[0], GOLD_LOOK.tint[1], pulse));
  }

  /** Every sign goes: nothing of a lunge outlives it, and no warning of a blow that will not come. */
  private _stop(): void {
    if (this._stage === 'gold') this._d.boss.target.tell = false;
    if (this._stage === 'dive') this._d.moves.reset();
    this._stage = 'idle';
    setGoldBody(null);
    this._signs.hide();
    activeBlow()?.cancel();
  }

  destroy(): void {
    this._stage = 'idle';
    setGoldBody(null);
    this._d.h.scene.events.off('update', this._tick);
    this._signs.destroy();
  }
}
