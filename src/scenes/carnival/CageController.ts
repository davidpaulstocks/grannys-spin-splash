/**
 * The cage as something you spray. At each milestone the matching padlock lights up and pulses; water on
 * it fills a ring, the bars shake and chip, and a full ring cracks the lock with a clang. When the boss is
 * beaten the last lock is the climax (CageFinale). Everything here is wordless.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../audio/WaterSound';
import { COLOUR } from '../../utils/colour';
import type { ArcStage } from './ArcStage';
import { CageFinale } from './CageFinale';
import { CageFx } from './CageFx';
import { CageHand } from './CageHand';
import type { CarnivalAudio } from './CarnivalAudio';
import type { CarnivalFx } from './CarnivalFx';
import type { CarnivalState } from './carnivalState';
import { CAGE } from './carnival.data';
import {
  cageHandWanted,
  cageMoment,
  decayFill,
  hitFill,
  litLock,
  type CageKind,
} from './cageRules';
import type { DramaRig } from './rig/DramaRig';
import { CALL } from './goal/goal.data';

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
const DRIP_EVERY_S = 0.16;
const CHIP_TINT = 0x9aa0b4;
const PRESENCE_RATE = 6;

export class CageController {
  private readonly _vis: CageFx;
  private readonly _hand: CageHand;
  private readonly _finale: CageFinale;
  private _lit = -1;
  private _fill = 0;
  private _idleMs = 0;
  private _age = 0;
  private _drip = 0;
  private _shake = 0;
  private _pres = 0;
  private _raised = false;
  /** The singer is calling for help (`goal/CageGoal.ts`): the cage steps forward as when a padlock is lit. */
  pleading = false;

  constructor(private readonly _h: CageHost) {
    this._vis = new CageFx(_h.scene);
    this._hand = new CageHand(_h.scene);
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

  /** True while the last lock's burst plays. */
  get bursting(): boolean {
    return this._finale.bursting;
  }

  /** True while the final spray is on (nothing else may be shot). */
  get final(): boolean {
    return this._finale.sprayable;
  }

  /** True from the boss's defeat on (no new minions come). */
  get active(): boolean {
    return this._finale.active;
  }

  /** The padlock lit to be splashed (0 or 1), or -1. */
  get lit(): number {
    return this._lit;
  }

  /** What may be sprayed right now (a lit lock, or the whole cage in the final), else null. */
  target(): CageTarget | null {
    const arc = this._h.arc();
    if (!arc) return null;
    if (this._finale.sprayable) {
      const c = arc.cageCentre();
      const lock = arc.lockPoint(2);
      // The whole cage is the target, and always reaches the lit lock it is drawn with.
      const toLock = Math.hypot(lock.x - c.x, lock.y - c.y) + CAGE.lockHitRadius;
      return { x: c.x, y: c.y, r: Math.max(c.r * CAGE.finalHitGrow, toLock) };
    }
    if (this._lit < 0 || this._finale.active) return null;
    const p = arc.lockPoint(this._lit);
    return {
      x: p.x,
      y: p.y,
      r: Math.max(CAGE.lockHitRadius, arc.cageCentre().r * CAGE.cageHitShare),
    };
  }

  /** The reach of the aim's pull toward the target, px from its edge. */
  get assistRadius(): number {
    return this._finale.sprayable ? CAGE.finalAssistPad : CAGE.lockAssistRadius;
  }

  /** The boss has gone down: the last lock becomes the climax. */
  beginFinal(): void {
    this._hand.hide();
    this._finale.begin();
  }

  /** A bolt landed on the cage at (x, y); `tap` if it left on a fresh press. */
  hit(tap: boolean, x: number, y: number): void {
    const kind: CageKind = this._finale.sprayable ? 'final' : 'lock';
    if (kind === 'lock' && this._lit < 0) return;
    this._hand.hide();
    this._h.state.cageTaught = true;
    this._fill = Math.min(1, this._fill + hitFill(kind, tap));
    this._idleMs = 0;
    this._shake = tap ? SHAKE_TAP_PX : SHAKE_HIT_PX;
    this._h.arc()?.flash();
    this._h.fx.splash(x, y, tap ? 8 : 5, 0.8, CHIP_TINT);
    this._h.fx.splash(x, y, 4, 0.7, COLOUR.waterBlue);
    // Sparks (never another ring): the lock is being damaged.
    this._h.fx.splash(x, y, tap ? 6 : 3, 0.9, COLOUR.sunnyGold);
    if (kind === 'lock') waterSound.impact('metal', 0, 0.35 + this._fill * 0.5);
  }

  /** One frame (real seconds). `progress` is the story's lock progress (a negative one lights nothing: the villain is making his entrance). */
  update(dtS: number, progress: number, round: number): void {
    const arc = this._h.arc();
    if (!arc) return;
    this._age += dtS;
    this._idleMs += dtS * 1000;
    this._shake *= SHAKE_DECAY;
    const finale = this._finale.active;
    const goal = this._lit >= 0 || finale || this.pleading ? 1 : 0;
    this._pres += (goal - this._pres) * Math.min(1, dtS * PRESENCE_RATE);
    arc.setPresence(this._pres);
    this._spotlight(arc, finale);
    const moment = cageMoment(this._lit, finale, this._finale.sprayable);
    if (!cageHandWanted(moment, this._h.state.cageTaught)) this._hand.hide();
    if (this._finale.update(dtS, arc)) {
      arc.setShake(this._shake + this._finale.shakePx);
      return;
    }
    const want = litLock(progress, round, arc.broken);
    if (want !== this._lit && !this._finale.active) this._light(arc, want);
    this._fill = decayFill(this._fill, 'lock', this._idleMs, dtS);
    if (this._lit >= 0) {
      const p = arc.lockPoint(this._lit);
      this._vis.show(p.x, p.y, arc.cageCentre().r * CAGE.ringShare, 1 - this._fill, this._age);
      this._drips(dtS, arc, p.x);
      if (this._fill >= 1) this._crack(arc);
    }
    arc.setShake(this._shake + (this.pleading ? CALL.rattlePx : 0));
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

  private _light(arc: ArcStage, want: number): void {
    this._lit = want;
    this._fill = 0;
    arc.setLit(want);
    if (want < 0) {
      this._vis.hide();
      this._hand.hide();
      return;
    }
    const p = arc.lockPoint(want);
    this._h.audio.accent('powerup', 1);
    if (!this._h.state.cageTaught) this._hand.show(p.x, p.y);
  }

  private _drips(dtS: number, arc: ArcStage, x: number): void {
    if (this._fill <= 0.05) return;
    this._drip -= dtS;
    if (this._drip > 0) return;
    this._drip = DRIP_EVERY_S;
    const c = arc.cageCentre();
    this._h.fx.splash(x + (Math.random() - 0.5) * c.r * 0.9, c.y - c.r * 0.2, 1, 0.3);
  }

  private _crack(arc: ArcStage): void {
    const idx = this._lit;
    const { fx, state, audio } = this._h;
    state.freezeMs = Math.max(state.freezeMs, CAGE.crackStopMs);
    arc.setBroken(idx + 1, (x, y) => {
      fx.confetti(x, y, 30);
      fx.ring(x, y, 1.8, COLOUR.sunnyGold);
      fx.ring(x, y, 3, COLOUR.cloud);
      fx.splash(x, y, 14, 1.4);
    });
    fx.kick(true);
    audio.accent('combo', 3 + idx);
    waterSound.impact('metal', 0, 1);
    this._lit = -1;
    this._fill = 0;
    arc.setLit(-1);
    this._vis.hide();
    this._hand.hide();
  }

  /** Back to a fresh cage for the next round. */
  reset(): void {
    this._lit = -1;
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
  }
}
