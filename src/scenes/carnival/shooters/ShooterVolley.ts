/**
 * The angry creatures' bombs in the air: the baked angry bomb (spinning, an orange danger halo, a
 * lit fuse) thrown from a creature at Granny's hands through the boss's own missile pool, so it
 * gets the same landing ring, arrow, tick and thud. Shot down, it splatters and pays; landed, the
 * jeopardy's own hit decides what it costs (the heart, the slam, the blink). The session's first
 * one is taught: a hand taps at it and it comes down beside Granny, a near miss that costs nothing.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { COLOUR } from '../../../utils/colour';
import { BossMissiles, type Missile } from '../BossMissiles';
import { MISSILE_GOLD } from '../boss.data';
import { BOMB_AMMO } from '../ammo/bossAmmo.data';
import { DIVE_S, handsPoint, planFlight, type StageBox } from '../ammo/ammoRules';
import { playRecipe } from '../ammo/ammoSound';
import { POP_SOUND } from '../ammo/ammoSounds.data';
import type { AmmoDef } from '../ammo/ammo.types';
import { floatPaid, hitPay } from '../hitpay/hitPayRules';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { playBottom } from '../playArea';
import type { Hittable } from '../controls/fire.types';
import type { RushScene } from '../rush/rushScene';
import { markShooterTaught } from './shooterCalm';
import { ShooterTeach } from './ShooterTeach';
import { CANCEL_GOLDS, SHOOTER_ID_BASE, SHOT_DOWN_GOLDS, TEACH } from './shooters.data';
import type { Body } from './ShooterMarks';
import { featUsed } from '../../../systems/funnelFeat';
import { infoFor } from '../hitlayer/hitSources';
import { throwTell } from '../hitlayer/throwTell';
import { registerThreats } from '../hitlayer/threatRegistry';

/** The angry bomb, spinning as it floats so it reads as thrown, not dropped. */
const SHOOTER_AMMO: AmmoDef = { ...BOMB_AMMO, name: 'Angry bomb (thrown)', spin: 3.2, sizePx: 150 };
const SHOT_R_PX = 52;
const LOB_LIFT_PX = 70;

export class ShooterVolley {
  private readonly _pool: BossMissiles;
  private readonly _slots: Hittable[];
  private readonly _hand: ShooterTeach;
  /** The taught bomb while it is in the air, else null. */
  private _teach: Missile | null = null;
  private _thrown = 0;
  /** Ms on the volley's clock when one last landed. */
  private _lastLandMs = -1e9;
  private _clockMs = 0;
  /** Shot down this world (debug read-out). */
  shot = 0;
  /** Landed this world (debug read-out). */
  landed = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: RushScene,
    private readonly _world: number,
  ) {
    this._pool = new BossMissiles(_scene, SHOOTER_AMMO, true, (x) => this._landed(x));
    this._slots = this._pool.list.map((m, i) => ({
      id: SHOOTER_ID_BASE - i,
      kind: 'prop' as const,
      x: 0,
      y: 0,
      r: SHOT_R_PX,
      ref: { hitAt: () => this._shoot(m) },
    }));
    this._hand = new ShooterTeach(_scene);
    registerThreats('shooter', () => this._pool.list, _scene);
  }

  /** Bombs in the air now. */
  get inAir(): number {
    let n = 0;
    for (const m of this._pool.list) if (m.on) n++;
    return n;
  }

  /** Ms since one of these bombs last landed. */
  msSinceLand(): number {
    return this._clockMs - this._lastLandMs;
  }

  /** What the water can reach: the bombs in the air. */
  hittables(): Hittable[] {
    const out: Hittable[] = [];
    this._pool.list.forEach((m, i) => {
      const h = this._slots[i];
      if (!m.on || !h) return;
      h.x = m.x;
      h.y = m.y;
      h.r = Math.max(SHOT_R_PX, m.hitR);
      out.push(h);
    });
    return out;
  }

  /** Throws one at Granny from creature `b`, taking `flightS` to arrive; `teach` makes it the near miss. */
  throwFrom(b: Body, flightS: number, teach: boolean): boolean {
    const j = activeJeopardy();
    if (!j) return false;
    const bounds = this._p.bounds();
    const box: StageBox = {
      left: bounds.left,
      right: bounds.right,
      top: bounds.top,
      lineY: playBottom(),
      bottom: view.bottom,
    };
    const hands = handsPoint(j.grannyX(), view.bottom);
    const side = b.x < hands.x ? -1 : 1;
    const to = teach ? { x: hands.x + side * TEACH.nearMissPx, y: hands.y } : hands;
    const f = planFlight({
      from: { x: b.x, y: b.y + b.size * 0.15 },
      to,
      aimed: true,
      motion: SHOOTER_AMMO.motion,
      amp: SHOOTER_AMMO.amp,
      speed: 400,
      tier: { telegraphS: 1, world: this._world },
      box,
      side: b.x < hands.x ? -1 : 1,
      seed: (this._thrown * 0.41) % 1,
    });
    // A plain lob that reads at a glance: from the creature, a gentle arc, in from its own side.
    const via = { x: (f.from.x + f.entry.x) / 2, y: (f.from.y + f.entry.y) / 2 - LOB_LIFT_PX };
    const flight = { ...f, via, reachPx: 0, warnS: Math.max(0.8, flightS - DIVE_S) };
    const before = this.inAir;
    this._pool.launch(flight, true);
    if (this.inAir === before) return false;
    this._thrown++;
    throwTell(this._p.fx, b.x, b.y);
    if (teach) {
      this._teach = this._pool.list.find((m) => m.on && m.flight === flight) ?? null;
      markShooterTaught();
    }
    return true;
  }

  /** One frame of `dt` seconds; `ageS` is a clock in seconds. */
  step(dt: number, ageS: number): void {
    this._clockMs += dt * 1000;
    this._pool.step(dt, ageS);
    const m = this._teach;
    if (m && m.on && m.t >= TEACH.handAfterS) this._hand.point(m.x, m.y, ageS);
    else if (!m || !m.on) this._dropTeach();
  }

  /** Every bomb in the air pops harmlessly (a wash, the boss, the stage). */
  clear(): void {
    this._pool.clear((m) => this._p.fx.splash(m.x, m.y, 5, 1));
    this._dropTeach();
  }

  private _dropTeach(): void {
    this._teach = null;
    this._hand.hide();
  }

  /** One reached the floor: the taught one is a near miss, the rest go through the jeopardy's hit. */
  private _landed(x: number): void {
    const j = activeJeopardy();
    this._lastLandMs = this._clockMs;
    this.landed++;
    if (this._teach && !this._teach.on) {
      this._dropTeach();
      const y = view.bottom - 60;
      j?.missileLanded(x, false);
      this._p.fx.splash(x, y, 16, 1.6, COLOUR.danger);
      this._p.fx.ring(x, y, 2, COLOUR.danger);
      this._p.fx.ring(x, y - 20, 1.2, COLOUR.cloud);
      this._p.fx.kick();
      return;
    }
    j?.missileLanded(x, true, infoFor('shooter', this._pool.list, x));
  }

  /** Water knocked one down: a big splatter, a bright tick, coins and a link in the chain. */
  private _shoot(m: Missile): void {
    if (!m.on) return;
    const p = this._p;
    const { x, y } = m;
    const now = this._scene.time.now;
    if (m === this._teach) this._dropTeach();
    featUsed('shooter');
    p.combo.hit(now);
    p.audio.hit(now, null, x, view.width);
    this._pool.pop(m);
    p.fx.splash(x, y, 10, 1.35, COLOUR.waterBlue);
    p.fx.splash(x, y, 5, 0.9, COLOUR.danger);
    p.fx.ring(x, y, 1.4, COLOUR.sunnyGold);
    playRecipe(POP_SOUND.tinkle, 0.9);
    const mul = activeJeopardy()?.shotDown(m) ?? 1;
    const gold = MISSILE_GOLD * SHOT_DOWN_GOLDS * mul + hitPay(p.combo.chain);
    floatPaid(p.fx, x, y - 24, p.hits.pay(gold, x, y));
    this.shot++;
  }

  /** The player popped a creature while it aimed: the throw is off, a bright "phew" pop and a bonus. */
  cancelPop(x: number, y: number): void {
    const p = this._p;
    p.fx.ring(x, y, 1.6, COLOUR.sunnyGold);
    p.fx.splash(x, y, 8, 1.2, COLOUR.sunnyGold);
    playRecipe(POP_SOUND.boing, 0.9);
    const gold = MISSILE_GOLD * CANCEL_GOLDS + hitPay(p.combo.chain);
    floatPaid(p.fx, x, y - 40, p.hits.pay(gold, x, y));
  }

  destroy(): void {
    this._hand.hide();
    this._pool.destroy();
  }
}
