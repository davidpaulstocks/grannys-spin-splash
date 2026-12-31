/**
 * The cage in its corner. When a wave that earns a padlock is cleared, the cage steps forward, rattles and
 * the padlock cracks by itself with a clang a moment later (`CAGE.autoBreakMs`): the corner cage is never
 * shot (the owner, 2026-12-23: "most of the time you can't do it. Sometimes you can"). When the boss is
 * beaten the last lock is the climax (CageFinale), the one time the cage is a target. Everything here is wordless.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../audio/WaterSound';
import { COLOUR } from '../../utils/colour';
import type { ArcStage } from './ArcStage';
import { CageFinale } from './CageFinale';
import { CageFx } from './CageFx';
import { CageHand } from './CageHand';
import { goalbarActive } from './goalbar/goalbarActive';
import { CageBadge } from './hud/CageBadge';
import { CAGE_BADGE } from './hud/cageBadge.data';
import type { CarnivalAudio } from './CarnivalAudio';
import type { CarnivalFx } from './CarnivalFx';
import type { CarnivalState } from './carnivalState';
import { CAGE } from './carnival.data';
import { autoBreakShare, cageHandWanted, cageMoment, hitFill, litLock } from './cageRules';
import type { DramaRig } from './rig/DramaRig';
import { calmNow } from './calm/calmRules';
import { bigStarted, busyNow, freshBudget } from './moments/busyBudget';
import { CALL } from './goal/goal.data';
import type { PadlockBeat } from './goal/padlockRules';
import { padlocksOn } from './reward/rewardSwitch';

export interface CageHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly fx: CarnivalFx;
  readonly audio: CarnivalAudio;
  arc(): ArcStage | null;
  drama(): DramaRig | null;
}

/** A thing bolts can hit and the aim is pulled to. */
export interface CageTarget {
  x: number;
  y: number;
  r: number;
}

const SHAKE_HIT_PX = 7;
const SHAKE_TAP_PX = 12;
const SHAKE_DECAY = 0.82;
const CHIP_TINT = 0x9aa0b4;
const PRESENCE_RATE = 6;

export class CageController {
  private readonly _vis: CageFx;
  private readonly _hand: CageHand;
  private readonly _badge: CageBadge | null;
  private readonly _finale: CageFinale;
  private _lit = -1;
  private _fill = 0;
  private _idleMs = 0;
  /** How long the earned padlock has waited to pop, ms. */
  private _litMs = 0;
  /** How long it has waited for its turn on the stage, ms (the calm Garden). */
  private _waitMs = 0;
  private _shake = 0;
  private _pres = 0;
  private _raised = false;
  /** The singer is calling for help (`goal/CageGoal.ts`): the cage steps forward as when a padlock is lit. */
  pleading = false;

  constructor(private readonly _h: CageHost) {
    freshBudget();
    this._vis = new CageFx(_h.scene);
    this._hand = new CageHand(_h.scene);
    this._badge =
      CAGE_BADGE.on && padlocksOn() && !goalbarActive() ? new CageBadge(_h.scene) : null;
    this._finale = new CageFinale(_h, this._vis, {
      fill: () => this._fill,
      setFill: (v) => (this._fill = v),
      idle: () => this._idleMs,
      showHand: (x, y) => this._hand.show(x, y),
    });
  }

  /** True once the climax has played out (the boss waits for it). */
  get finished(): boolean {
    return this._finale.done;
  }

  /** True while the last lock's burst plays (from the beat it springs open). */
  get bursting(): boolean {
    return this._finale.bursting;
  }

  /** Where the last padlock stands: shut, open for a beat, or burst (`goal/LockFill` draws it). */
  get padlockBeat(): PadlockBeat {
    return this._finale.beat;
  }

  /** True while the final spray is on (nothing else may be shot). */
  get final(): boolean {
    return this._finale.sprayable;
  }

  /** True from the boss's defeat on (no new minions come). */
  get active(): boolean {
    return this._finale.active;
  }

  /** The padlock earned and about to pop by itself (0 or 1), or -1. */
  get lit(): number {
    return this._lit;
  }

  /** What may be sprayed right now: only the whole cage in the final (the corner cage is never a target), else null. */
  target(): CageTarget | null {
    const arc = this._h.arc();
    if (!arc || !this._finale.sprayable) return null;
    const c = arc.cageCentre();
    const lock = arc.lockPoint(2);
    // The whole cage is the target, and always reaches the lit lock it is drawn with.
    const toLock = Math.hypot(lock.x - c.x, lock.y - c.y) + CAGE.lockHitRadius;
    return { x: c.x, y: c.y, r: Math.max(c.r * CAGE.finalHitGrow, toLock) };
  }

  /** The reach of the aim's pull toward the final cage, px from its edge. */
  get assistRadius(): number {
    return CAGE.finalAssistPad;
  }

  /** The boss has gone down: the last lock becomes the climax. */
  beginFinal(): void {
    this._hand.hide();
    this._finale.begin();
  }

  /** A bolt landed on the final cage at (x, y); `tap` if it left on a fresh press. */
  hit(tap: boolean, x: number, y: number): void {
    if (!this._finale.sprayable) return;
    this._hand.hide();
    this._h.state.cageTaught = true;
    this._fill = Math.min(1, this._fill + hitFill(tap));
    this._idleMs = 0;
    this._shake = tap ? SHAKE_TAP_PX : SHAKE_HIT_PX;
    this._h.arc()?.flash();
    this._h.fx.splash(x, y, tap ? 8 : 5, 0.8, CHIP_TINT);
    this._h.fx.splash(x, y, 4, 0.7, COLOUR.waterBlue);
    // Sparks (never another ring): the lock is being damaged.
    this._h.fx.splash(x, y, tap ? 6 : 3, 0.9, COLOUR.sunnyGold);
  }

  /** One frame (real seconds). `progress` is the story's lock progress (a negative one lights nothing: the villain is making his entrance). */
  update(dtS: number, progress: number, round: number): void {
    busyNow().step(dtS * 1000);
    const arc = this._h.arc();
    if (!arc) return;
    this._idleMs += dtS * 1000;
    this._badge?.update(dtS, arc, !this._finale.active);
    this._shake *= SHAKE_DECAY;
    const finale = this._finale.active;
    const goal = finale || (padlocksOn() && (this._lit >= 0 || this.pleading)) ? 1 : 0;
    this._pres += (goal - this._pres) * Math.min(1, dtS * PRESENCE_RATE);
    arc.setPresence(this._pres);
    this._spotlight(arc, finale);
    const moment = cageMoment(this._lit, finale, this._finale.sprayable);
    if (!cageHandWanted(moment, this._h.state.cageTaught)) this._hand.hide();
    if (this._finale.update(dtS, arc)) {
      arc.setShake(this._shake + this._finale.shakePx);
      return;
    }
    // One goal in the fight: no padlock lights or pops, and the cage stands still until the killing blow.
    if (!padlocksOn()) return arc.setShake(0);
    const want = litLock(progress, round, arc.broken);
    // An earned padlock always finishes popping (the villain's entrance does not take it back).
    if (want >= 0 && this._lit < 0 && !this._finale.active) this._light(want);
    let rattle = this.pleading ? CALL.rattlePx : 0;
    if (this._lit >= 0) {
      // The earned padlock pops by itself: the cage rattles harder until it cracks.
      this._waitMs += dtS * 1000;
      if (!calmNow() || this._litMs > 0 || busyNow().lockTurn(this._waitMs))
        this._litMs += dtS * 1000;
      else busyNow().lockSoon = true;
      const k = autoBreakShare(this._litMs);
      rattle = Math.max(rattle, CAGE.autoRattlePx * k);
      if (k >= 1) this._crack(arc);
    }
    arc.setShake(this._shake + rattle);
  }

  /** A sprayable cage is lifted above the creatures while it is forward, back down when it has settled. The world keeps its light: a dimmed world read as "stop playing". */
  private _spotlight(arc: ArcStage, finale: boolean): void {
    if (finale) return;
    if (this._pres > 0.02 && !this._raised) {
      this._raised = true;
      arc.raise(CAGE.spotDepth);
      this._vis.raise();
    } else if (this._pres <= 0.02 && this._raised) {
      this._raised = false;
      arc.lower();
      this._vis.lower();
    }
  }

  /** A wave's clear has earned padlock `want`: no glow, no ring, no hand; it pops by itself. */
  private _light(want: number): void {
    this._lit = want;
    this._litMs = this._waitMs = 0;
    this._h.audio.accent('powerup', 1);
  }

  private _crack(arc: ArcStage): void {
    const idx = this._lit;
    const { fx, state, audio } = this._h;
    bigStarted('lock');
    state.freezeMs = Math.max(state.freezeMs, CAGE.crackStopMs);
    arc.setBroken(idx + 1, (x, y) => {
      fx.confetti(x, y, 30);
      fx.ring(x, y, 1.8, COLOUR.sunnyGold);
      fx.ring(x, y, 3, COLOUR.cloud);
      fx.splash(x, y, 14, 1.4);
    });
    if (!calmNow()) fx.kick(true);
    audio.accent('combo', 3 + idx);
    waterSound.impact('metal', 0, 1);
    this._lit = -1;
    this._litMs = 0;
  }

  /** Back to a fresh cage for the next round. */
  reset(): void {
    this._lit = -1;
    this._litMs = 0;
    this._fill = 0;
    this._shake = 0;
    this._hand.hide();
    this._vis.reset();
    this._finale.reset();
  }

  destroy(): void {
    this._hand.hide();
    this._finale.reset();
    this._vis.destroy();
    this._badge?.destroy();
  }
}
