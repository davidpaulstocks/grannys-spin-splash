/**
 * The villain from second 0, on the scene (`opening.data.ts`): the gag at frame 0 (he hovers at the top
 * laughing, swings the cage into its corner, the padlocks clank on, he waves his minions in and flaps
 * away) and, when `First10` says wave 1 is over, the payoff (he swoops back shaken and cross, bangs on the
 * cage, FREE THE BAND! with the hand on the cage, he flaps off, wave 2 comes). It never pauses play: no
 * hit-stop, no held wave in the gag, and he is drawn under the creatures. It runs on its own update so the
 * corner cage's clock (`openingClock.ts`) carries on after the first ten seconds end.
 */

import Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ARC } from '../arc.data';
import { levelBadgeUp } from '../level/levelBadgeGate';
import { CageHand } from '../CageHand';
import { cornerCageSpot } from '../coldopen/coldOpenHome';
import { pipSize, pipSpot } from '../purpose/pipLayout';
import { holdCage } from '../purpose/signals';
import { padlocksOn, rewardOn } from '../reward/rewardSwitch';
import type { ScenePieces } from '../sceneHosts';
import { winSound } from '../win/winSound';
import { ACTOR, PAYOFF } from './opening.data';
import { setOpeningClock } from './openingClock';
import { cornerClock, gagAt, landSquash, payoffAt, payoffStarts, smooth } from './openingRules';
import { OpeningActor } from './OpeningActor';
import { bangCage, freeTheBand, payoffPose } from './payoffBeats';

/** What the payoff needs of the cold open (`ColdOpen`, still put off). */
export interface WaveHold {
  holdWaves(on: boolean): void;
}

const MAX_STEP_MS = 100;
const LOCK_FALL_PX = 46;

export class OpeningStory {
  private readonly _a: OpeningActor;
  private readonly _hand: CageHand;
  private readonly _home: { x: number; y: number; h: number };
  private _t = 0;
  private _clanked = 0;
  private _landedFx = false;
  private _payT = -1;
  private _waitMs = 0;
  private _lockAt: number | null = null;
  /** Story time of his first bang on the cage: the place drains from then (null before). */
  private _drainAt: number | null = null;
  private _hold: WaveHold | null = null;
  private _taps = 0;
  private _bannered = false;
  private _released = false;
  private _gagOver = false;
  private _payOver = false;
  private readonly _onUpdate: (time: number, delta: number) => void;

  constructor(private readonly _p: ScenePieces) {
    const scene = _p.scene;
    const b = _p.bounds();
    this._home = cornerCageSpot(b);
    const k = view.portrait ? 'portrait' : 'landscape';
    const h = Math.min(ACTOR.maxPx[k], view.height * ACTOR.heightShare[k]);
    this._a = new OpeningActor(scene, _p.placeId, _p.state.round, h, this._home.h, pipSize());
    this._hand = new CageHand(scene);
    holdCage(scene, true);
    const round = _p.state.round;
    setOpeningClock(_p.state, () =>
      _p.state.round === round
        ? cornerClock(this._t, ARC.dropAtMs + ARC.dropMs, this._drainAt)
        : undefined,
    );
    this._onUpdate = (_time, delta) => this.update(Math.min(delta, MAX_STEP_MS));
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._onUpdate);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
    this._paintGag();
  }

  /** His picture was found (otherwise nothing of this plays). */
  get ready(): boolean {
    return this._a.ready;
  }

  /** The payoff is asked for (it may still be waiting for the first padlock to pop). */
  get begun(): boolean {
    return this._hold !== null;
  }

  /** Wave 2 may come (the payoff has let the waves go). */
  get released(): boolean {
    return this._released;
  }

  /**
   * Wave 1 is over: the waves are held from now, and the payoff starts once the first padlock has popped
   * (so he comes back shaken because of it), or after `PAYOFF.waitLockMaxMs` whatever happens.
   */
  payoff(hold: WaveHold): void {
    if (this._hold) return;
    this._hold = hold;
    if (rewardOn()) {
      // No swoop back, no bangs and no banner in the fight: the place still drains, and play goes on.
      this._released = this._payOver = true;
      this._payT = 0;
      this._drainAt = this._t;
      hold.holdWaves(false);
      return;
    }
    hold.holdWaves(true);
  }

  update(dtMs: number): void {
    this._t += dtMs;
    if (!this._gagOver) this._paintGag();
    if (this._hold && this._payT < 0) this._wait(dtMs);
    if (this._payT >= 0 && !this._payOver) {
      this._payT += dtMs;
      this._paintPayoff();
    }
  }

  /** Waiting for the first padlock to pop before he swoops back. */
  private _wait(dtMs: number): void {
    this._waitMs += dtMs;
    if (this._lockAt === null && (this._p.arc()?.broken ?? 0) >= 1) this._lockAt = this._waitMs;
    if (payoffStarts(this._waitMs, this._lockAt, levelBadgeUp())) {
      this._payT = 0;
      winSound.whoosh(PAYOFF.swoopMs);
    }
  }

  /** Where he hovers at frame 0. */
  private _hover(): { x: number; y: number } {
    const k = view.portrait ? 'portrait' : 'landscape';
    return {
      x: view.left + view.width * ACTOR.hoverX,
      y: view.top + view.height * ACTOR.hoverY[k],
    };
  }

  private _paintGag(): void {
    const g = gagAt(this._t);
    const a = this._a;
    const h = a.height;
    const hov = this._hover();
    const t = this._t / 1000;
    // He: laughing bob, the wave (lean and rock), then the flap up and out of the top.
    if (g.villain) {
      const e = smooth(g.exitK);
      const x = hov.x + (view.left + view.width * ACTOR.exitX - hov.x) * e;
      const y = hov.y + (view.top - h * ACTOR.exitUp - hov.y) * e * e;
      const bob = Math.sin(t * ACTOR.bobPerS * Math.PI * 2) * ACTOR.bobPx * (1 - e);
      let rot = 0.06 * Math.sin(t * ACTOR.bobPerS * Math.PI * 2);
      if (g.waveK >= 0)
        rot =
          ACTOR.waveLean * Math.sin(g.waveK * Math.PI) +
          ACTOR.waveRock * Math.sin(g.waveK * Math.PI * 4);
      const flap =
        g.exitK > 0 ? 1 - ACTOR.flapDepth * Math.abs(Math.sin(t * ACTOR.flapPerS * Math.PI)) : 1;
      const look = g.waveK >= 0 ? 'cross' : 'laugh';
      a.place(
        x,
        y + bob,
        rot,
        1 + (ACTOR.exitScale - 1) * e,
        flap,
        look,
        1 - Math.max(0, e - 0.6) / 0.4,
      );
      this._lines(g.waveK, x, y + bob);
    } else a.hide();
    // The cage: under his arm, then on its arc to the corner, landing with a squash.
    if (g.cage) {
      const from = { x: hov.x + ACTOR.carryDx * h, y: hov.y + ACTOR.carryDy * h };
      const home = this._home;
      const e = smooth(g.cageK);
      const x = from.x + (home.x - from.x) * e;
      const y = from.y + (home.y - from.y) * e - Math.sin(Math.PI * e) * ACTOR.arcLiftPx;
      const size = ACTOR.carryScale + (1 - ACTOR.carryScale) * e;
      const rot = Math.sin(Math.PI * e) * -0.5 + (g.cageK <= 0 ? 0.05 * Math.sin(t * 9) : 0);
      const tremble = g.cageK <= 0 ? Math.sin(t * 90) * 2 : 0;
      a.cage(x, y, size, landSquash(g.settleK, ACTOR.landSquash), rot, tremble);
    } else a.hideCage();
    if (g.landed && !this._landedFx) this._land();
    if (padlocksOn()) this._paintLocks(g.drops, g.lockAlpha);
    for (; padlocksOn() && this._clanked < g.clanked; this._clanked++) this._clank(this._clanked);
    if (g.pipsOwn) holdCage(this._p.scene, false);
    if (g.over) {
      this._gagOver = true;
      for (const l of a.locks) l.setVisible(false);
    }
  }

  /** His wave's speed lines: from his hand, fanned toward the field, out and fading. */
  private _lines(waveK: number, x: number, y: number): void {
    const lines = this._a.lines;
    const show = waveK >= 0 && waveK < 0.9;
    if (waveK >= 0.15 && waveK < 0.2 && !this._waved) {
      this._waved = true;
      winSound.whoosh(300);
    }
    lines.forEach((l, i) => {
      if (!show) return void l.setVisible(false);
      const ang = Math.PI * 0.78 + (i - 1) * ACTOR.lineFan * 0.5;
      const reach = this._a.height * (0.45 + waveK * 0.9);
      l.setVisible(true)
        .setPosition(x + Math.cos(ang) * reach, y + Math.sin(ang) * reach)
        .setRotation(ang)
        .setAlpha(Math.sin(Math.min(1, waveK / 0.9) * Math.PI));
    });
  }
  private _waved = false;

  /** My padlocks drop onto the corner's pip places. */
  private _paintLocks(drops: readonly number[], alpha: number): void {
    const home = this._home;
    this._a.locks.forEach((l, i) => {
      const d = drops[i] ?? 0;
      if (d <= 0 || alpha <= 0) return void l.setVisible(false);
      const p = pipSpot(home.x, home.y, home.h, i);
      l.setVisible(true)
        .setPosition(p.x, p.y - (1 - d * d) * LOCK_FALL_PX)
        .setAlpha(Math.min(1, d * 2) * alpha);
    });
  }

  /** The cage lands in its corner: a clank and a glint (no hit-stop: play never waits). */
  private _land(): void {
    this._landedFx = true;
    const home = this._home;
    const fx = this._p.fx();
    fx.ring(home.x, home.y, 1.6, COLOUR.cloud);
    waterSound.impact('metal', 0, 0.9);
    this._p.drama()?.play([{ t: 0, action: 'glint' }]);
  }

  private _clank(i: number): void {
    const home = this._home;
    const p = pipSpot(home.x, home.y, home.h, i);
    this._p.fx().ring(p.x, p.y, 0.8 + i * 0.2, COLOUR.sunnyGold);
    waterSound.impact('metal', 0, 0.6 + i * 0.15);
  }

  private _paintPayoff(): void {
    const p = payoffAt(this._payT);
    const a = this._a;
    const pose = payoffPose(p, this._payT, a.height, this._home);
    a.place(pose.x, pose.y, pose.rot, pose.scale, pose.flap, pose.look, pose.alpha);
    for (; this._taps < p.taps; this._taps++) {
      bangCage(this._p, this._home, this._taps);
      if (this._taps === 0) this._drainAt = this._t;
    }
    const late = this._payT >= PAYOFF.bannerAtMs + PAYOFF.bannerWaitMs;
    if (p.banner && !this._bannered && (!levelBadgeUp() || late)) {
      this._bannered = true;
      freeTheBand(this._p.scene, this._hand, this._home, this._p.placeId);
    }
    if (p.released && !this._released) {
      this._released = true;
      this._hold?.holdWaves(false);
    }
    if (p.done) {
      this._payOver = true;
      a.hide();
    }
  }

  private _dead = false;

  destroy(): void {
    if (this._dead) return;
    this._dead = true;
    const scene = this._p.scene;
    scene.events.off(Phaser.Scenes.Events.UPDATE, this._onUpdate);
    holdCage(scene, false);
    this._hand.hide();
    this._a.destroy();
  }
}
