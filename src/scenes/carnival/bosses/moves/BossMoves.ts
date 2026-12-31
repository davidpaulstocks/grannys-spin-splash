/**
 * Drives a boss's body through its roam and its strike (the rules are in bossMoveRules.ts): it
 * sets where the boss is and how big, and dresses its picture with the move's turn and squash.
 * The body's growth is real, not just drawn: the hit circle and the weak point grow with it.
 */

import type Phaser from 'phaser';

import type { Pt, RoamId, StrikeId } from '../../ammo/ammo.types';
import type { CarnivalTarget } from '../../CarnivalTarget';
import {
  STRIKES,
  handOf,
  restTurn,
  strikePose,
  windupPose,
  type BodyPose,
  type BossStage,
} from './bossMoveRules';
import { chargePose, divePose, reelPose } from './lungeRules';
import { roamOn } from '../../hud/leanField';

type Mode = 'roam' | 'windup' | 'strike' | 'recover' | 'charge' | 'dive' | 'reel';

/** The parts of a target this sets that the target itself only reads. */
interface Sizable {
  size: number;
  baseScale: number;
}

const smooth = (k: number): number => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};

export class BossMoves {
  private _mode: Mode = 'roam';
  private _roamT = 0;
  private _ms = 0;
  private _windMs = 1;
  private _from: Pt = { x: 0, y: 0 };
  private _dir = 1;
  private _end: BodyPose | null = null;
  /** The duel's lunge: the pose it left from, where it comes down, and whether he moves as he winds up. */
  private _start: BodyPose;
  private _to: Pt = { x: 0, y: 0 };
  private _sways = false;
  private _pose: BodyPose;
  private _beat = 0;
  private readonly _size0: number;
  private readonly _scale0: number;

  constructor(
    private readonly _t: CarnivalTarget,
    private readonly _roam: RoamId,
    private readonly _strike: StrikeId,
    private readonly _stage: () => BossStage,
    /** The body lands or peaks at (x, y): the scene answers with a ring, a kick and a thump. */
    private readonly _onBeat: (x: number, y: number) => void,
  ) {
    this._size0 = _t.size;
    this._scale0 = _t.baseScale;
    this._pose = this._start = roamOn(_roam, 0, this._stageNow());
  }

  private _stageNow(): BossStage {
    return { ...this._stage(), size: this._size0 };
  }

  /** The tell begins: the body winds up for `ms`, and will strike toward the side it has more room on. */
  windup(ms: number): void {
    const s = this._stageNow();
    this._mode = 'windup';
    this._ms = 0;
    this._windMs = Math.max(1, ms);
    this._from = { x: this._pose.x, y: this._pose.y };
    this._dir = this._pose.x <= s.home.x ? 1 : -1;
    this._beat = 0;
  }

  /** The tell is over: the strike begins. */
  strike(): void {
    this._mode = 'strike';
    this._ms = 0;
    this._beat = 0;
  }

  /** The duel's lunge begins: he rises and swells for `ms` (`sways`: from side to side too). */
  charge(ms: number, sways: boolean): void {
    this._sways = sways;
    this._begin('charge', ms);
  }

  /** He comes down onto `to` in `ms`. */
  dive(to: Pt, ms: number): void {
    this._to = to;
    this._begin('dive', ms);
  }

  /** Hit in time: he reels for `ms`, away from `fromX`, then eases back to his roam. */
  reel(ms: number, fromX: number): void {
    this._dir = this._pose.x < fromX ? -1 : 1;
    this._begin('reel', ms);
  }

  private _begin(mode: Mode, ms: number): void {
    this._mode = mode;
    this._ms = 0;
    this._windMs = Math.max(1, ms);
    this._start = this._pose;
  }

  /** The lunge's three parts: a charge or a dive holds its end until it is told what comes next. */
  private _lunge(s: BossStage): BodyPose {
    const k = this._ms / this._windMs;
    if (this._mode === 'charge') return chargePose(k, this._ms, this._start, this._sways, s);
    if (this._mode === 'dive') return divePose(k, this._start, this._to);
    const pose = reelPose(k, this._start, this._dir, s);
    if (k >= 1) {
      this._end = pose;
      this._mode = 'recover';
      this._ms = 0;
    }
    return pose;
  }

  /** Where the boss's hand will be `delayS` after the strike begins (what a missile leaves from). */
  handAt(delayS: number): Pt {
    const s = this._stageNow();
    const q = Math.min(1, (delayS * 1000) / STRIKES[this._strike].strikeMs);
    return handOf(strikePose(this._strike, q, this._from, this._dir, s), s.size);
  }

  /** Back to roaming at once (a new phase, a retry, the end of the fight). */
  reset(): void {
    if (this._mode === 'roam') return;
    this._end = this._pose;
    this._mode = 'recover';
    this._ms = 0;
  }

  /** The body at rest, its real size back (the fight is over). */
  release(): void {
    const body = this._t as unknown as Sizable;
    body.size = this._size0;
    body.baseScale = this._scale0;
    this._pose = { ...this._pose, scale: 1, rot: 0, squash: 0 };
  }

  /** One frame: `dt` world seconds, `pace` the phase's roam speed. */
  update(dt: number, pace: number): void {
    const s = this._stageNow();
    const t = STRIKES[this._strike];
    this._ms += dt * 1000;
    if (this._mode === 'roam') {
      this._roamT += dt * pace;
      this._pose = roamOn(this._roam, this._roamT, s);
    } else if (this._mode === 'windup') {
      const w = Math.min(1, this._ms / this._windMs);
      this._pose = windupPose(this._strike, w, this._from, this._dir, s);
    } else if (this._mode === 'strike') {
      const q = Math.min(1, this._ms / t.strikeMs);
      this._pose = strikePose(this._strike, q, this._from, this._dir, s);
      while (this._beat < t.beats.length && q >= (t.beats[this._beat] as number)) {
        this._beat++;
        this._onBeat(this._pose.x, this._pose.y + (s.size * this._pose.scale) / 2);
      }
      if (q >= 1) {
        this._end = this._pose;
        this._mode = 'recover';
        this._ms = 0;
      }
    } else if (this._mode !== 'recover') this._pose = this._lunge(s);
    else {
      // The roam carries on underneath, so the body eases back onto a moving path, not a frozen one.
      this._roamT += dt * pace;
      const k = smooth(this._ms / t.recoverMs);
      const a = this._end ?? this._pose;
      const b = roamOn(this._roam, this._roamT, s);
      const rest = restTurn(a.rot);
      this._pose = {
        x: a.x + (b.x - a.x) * k,
        y: a.y + (b.y - a.y) * k,
        scale: a.scale + (b.scale - a.scale) * k,
        rot: a.rot + (rest + b.rot - a.rot) * k - (k >= 1 ? rest : 0),
        squash: a.squash * (1 - k),
      };
      if (k >= 1) this._mode = 'roam';
    }
    const body = this._t as unknown as Sizable;
    body.size = this._size0 * this._pose.scale;
    body.baseScale = this._scale0 * this._pose.scale;
    this._t.m.x = this._pose.x;
    this._t.m.y = this._pose.y;
  }

  /** The move's turn and squash, put on the picture after everything else has placed it. */
  dress(img: Phaser.GameObjects.Image): void {
    const p = this._pose;
    img.rotation += p.rot;
    img.scaleX *= 1 + p.squash;
    img.scaleY *= 1 - p.squash;
    img.y += (p.squash * this._size0 * p.scale) / 2;
  }

  /** What the body is doing (the debug read-out and the tests of the scene). */
  get mode(): Mode {
    return this._mode;
  }

  get strikeId(): StrikeId {
    return this._strike;
  }
}
