/**
 * The one gold-rimmed thing he throws (package D1): it leaves his hand big and straight, is over her
 * hands in exactly the time the duel gives it (the duel's clock drives it, nothing else may slow or hurry
 * it), can be hit at any height by any throw, and if nothing hits it lands the usual way. It flies as one
 * of the boss's own missiles, so the floor mark, the loom over the blaster and the slam are the game's own.
 */

import type Phaser from 'phaser';

import type { Pt } from '../ammo/ammo.types';
import type { Missile, MissileDress } from '../ammo/missileSlot';
import type { BossMissiles } from '../BossMissiles';
import { PRIZE_CAPTURE, type AimEntry } from '../controls/aimRules';
import { LOOM } from '../jeopardy/damageFeel.data';
import { loomProgress, loomScale } from '../jeopardy/damageFeelRules';
import { playBottom } from '../playArea';
import { fingerNow } from '../touchfix/touchState';
import { view } from '../../../utils/view';
import type { StageBox } from '../ammo/ammoRules';
import type { DuelFight } from './DuelFight';
import { GOLD } from './return.data';
import { goldThing, setGoldThing, type GoldThing, type SecondsTo } from './goldLive';
import type { GoldRim } from './goldRim';
import type { BackAsk } from './ReturnFlight';
import { goldAfter, goldFlight, meetGold, wholeS } from './returnRules';

/** So that the frame its time is up is the frame it lands. */
const EPS_S = 1e-6;

export class Returnable implements GoldThing, MissileDress {
  readonly sizeScale = GOLD.sizeScale;
  readonly glow = GOLD.tint;
  private _m: Missile | null = null;
  private _warnMs = 1;
  private _hands: () => Pt = () => ({ x: 0, y: 0 });

  constructor(
    private readonly _pool: BossMissiles,
    private readonly _fight: DuelFight,
    private readonly _rim: GoldRim,
  ) {}

  /** Whether it is in the air. */
  get on(): boolean {
    return this._m !== null;
  }

  get id(): number {
    return this._m?.id ?? -1;
  }

  spot(): { x: number; y: number; r: number } {
    const m = this._m;
    return m ? { x: m.x, y: m.y, r: m.hitR * PRIZE_CAPTURE } : { x: 0, y: 0, r: -1 };
  }

  /** Throws it from `hand` at `hands` (where they are, asked each frame), to land in `ms`. Never a second one: false while one is in the air. */
  throwIt(hand: Pt, hands: () => Pt, ms: number, box: StageBox): boolean {
    if (this._m || goldThing()) return false;
    const m = this._pool.launchDressed(goldFlight(hand, hands(), ms, box), this);
    if (!m) return false;
    this._m = m;
    this._warnMs = ms;
    this._hands = hands;
    m.hitR = this._fight.circlePx(fingerNow());
    this._rim.start();
    setGoldThing(this);
    return true;
  }

  /** One frame, before the pool flies it: its clock is set by the duel's own, `leftMs` to the blow. */
  update(dt: number, leftMs: number): void {
    const m = this._m;
    if (!m || !Number.isFinite(leftMs)) return;
    // The launcher slides after a mouse's aim: only the end of the flight goes with it, so it is never dodged by accident.
    m.flight = { ...m.flight, to: this._hands() };
    m.t = wholeS(m.flight) - leftMs / 1000 - dt + EPS_S;
    m.hitR = this._fight.circlePx(fingerNow());
    this._rim.beat(leftMs, this._warnMs, dt);
  }

  /** Where to throw so that the bomb meets it: a prize, so nothing else takes the aim from it. */
  aim(origin: Pt, secondsTo: SecondsTo): AimEntry {
    const m = this._m;
    if (!m) return { id: -1, t: { x: 0, y: 0, r: 0 } };
    const at = meetGold(m.flight, m.t, origin, secondsTo);
    return {
      id: m.id,
      t: { ...at, r: m.hitR, prize: true, body: m.sizePx / 2 },
      seen: { x: m.x, y: m.y },
    };
  }

  /** A bomb met it. */
  hit(): boolean {
    const m = this._m;
    return !!m && this._fight.answer(Math.max(0, wholeS(m.flight) - m.t) * 1000);
  }

  /** Taken out of the air as it is, for the flight back. */
  take(ms: number, perfect: boolean): BackAsk | null {
    const m = this._m;
    if (!m) return null;
    const at = goldAfter(m.flight, m.t, 0);
    const loom = this._loom(at.y);
    const ask = {
      flight: m.flight,
      t: m.t,
      ms,
      perfect,
      sizePx: m.sizePx * loom,
      rot: m.rot,
      flip: m.flip,
    };
    this.drop();
    return ask;
  }

  /** Takes it out of the air with nothing lost. */
  drop(): void {
    if (this._m) this._pool.remove(this._m);
  }

  /** Below the play line the game shows it by a stand-in that swells toward the camera (`MinionSlam`). */
  private _loom(y: number): number {
    return loomScale(loomProgress(y, playBottom(), view.bottom - LOOM.floorInsetPx));
  }

  /** The pool has flown it: the rim goes where its picture is. */
  follow(m: Missile, img: Phaser.GameObjects.Image): void {
    const below = m.y > playBottom();
    this._rim.show({
      x: m.x,
      y: m.y,
      rotation: m.rot,
      flipX: m.flip,
      scale: img.scaleX * (below ? this._loom(m.y) : 1),
      depth: below ? GOLD.loomDepth : img.depth - 0.5,
    });
  }

  /** It is out of the pool, however that came about. */
  gone(): void {
    this._m = null;
    this._rim.hide();
    if (goldThing() === this) setGoldThing(null);
  }

  /** The game has been told of its landing (the heart is the game's to take). */
  landed(): void {
    this._fight.landed();
  }

  destroy(): void {
    this.drop();
    this.gone();
  }
}
