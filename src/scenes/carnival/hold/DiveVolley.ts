/**
 * The dives in the air: a creature left unsplashed turns and flies at Granny as itself, with the angry creatures' red ring
 * and badge, through the boss's own missile pool, so it has the bombs' landing ring, arrow, tick and
 * charge. Splashed, it pops for more than it was worth and counts in the chain; landed, the jeopardy's
 * own hit takes the heart. The session's first is a near miss with a tapping hand.
 */

import { infoFor } from '../hitlayer/hitSources';
import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { COLOUR } from '../../../utils/colour';
import { BossMissiles, type Missile } from '../BossMissiles';
import { ammoKey } from '../ammo/ammoArt';
import type { AmmoDef, FlightSpec, Pt } from '../ammo/ammo.types';
import { BOMB_AMMO } from '../ammo/bossAmmo.data';
import { DIVE_S, handsPoint, planFlight, type StageBox } from '../ammo/ammoRules';
import { playRecipe } from '../ammo/ammoSound';
import { POP_SOUND } from '../ammo/ammoSounds.data';
import type { Hittable } from '../controls/fire.types';
import { floatPaid, hitPay } from '../hitpay/hitPayRules';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { playBottom } from '../playArea';
import type { RushScene } from '../rush/rushScene';
import { ShooterMarks, type Mark } from '../shooters/ShooterMarks';
import { ShooterTeach } from '../shooters/ShooterTeach';
import { TEACH } from '../shooters/shooters.data';
import { DIVE_LOOK, DIVE_PAY, HOLD_ID_BASE, HOLD_TEACH } from './hold.data';
import { diveWarning } from './holdRules';

const DIVE_AMMO: AmmoDef = {
  ...BOMB_AMMO,
  id: 'dive',
  name: 'A creature that got away',
  sizePx: 150,
  rock: [0.16, 2.2],
};
const RING_DEPTH = 21;
const BADGE_DEPTH = 45;
/** Marks for more dives than any tier has in the air. */
const MARKS = 4;

/** A creature that got away, as it was when it left. */
export interface Runaway {
  readonly key: string;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly flipX: boolean;
  readonly gold: number;
  /** It turned on the wall and dives from where it is (false: it got away and comes back in). */
  readonly onWall: boolean;
}

interface Dive {
  readonly who: Runaway;
  readonly m: Missile;
  readonly mark: Mark | null;
  readonly sizePx: number;
  /** One over the longest side of its picture. */
  readonly unit: number;
  readonly teach: boolean;
}

export class DiveVolley {
  private readonly _pool: BossMissiles;
  private readonly _marks: ShooterMarks;
  private readonly _hand: ShooterTeach;
  private readonly _dives = new Map<Missile, Dive>();
  private readonly _slots: Hittable[];
  private _clockMs = 0;
  private _lastLandMs = -1e9;
  /** Debug counts. */
  thrown = 0;
  shot = 0;
  landed = 0;
  phews = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: RushScene,
    private readonly _world: number,
  ) {
    // The pool wants a picture of its own; each dive wears its creature's instead, so a blank will do.
    const blank = ammoKey(DIVE_AMMO.id);
    if (!_scene.textures.exists(blank)) _scene.textures.createCanvas(blank, 8, 8);
    this._pool = new BossMissiles(_scene, DIVE_AMMO, true, (x) => this._landed(x));
    this._marks = new ShooterMarks(_scene, MARKS, 0, 0);
    this._hand = new ShooterTeach(_scene);
    this._slots = this._pool.list.map((m, i) => ({
      id: HOLD_ID_BASE - i,
      kind: 'prop' as const,
      x: 0,
      y: 0,
      r: DIVE_LOOK.hitPx,
      ref: { hitAt: () => this._shoot(m) },
    }));
  }

  /** The pool's own missiles, for the slam's stand-in. */
  get threats(): readonly Missile[] {
    return this._pool.list;
  }

  get inAir(): number {
    return this._dives.size;
  }

  /** The dives in the air, soonest to land first (the scripted player and the debug read-out). */
  list(): { x: number; y: number; ageS: number; toLineS: number }[] {
    return [...this._dives.values()]
      .map(({ m }) => ({ x: m.x, y: m.y, ageS: m.t, toLineS: m.flight.warnS - m.t }))
      .sort((a, b) => a.toLineS - b.toLineS);
  }

  msSinceLand(): number {
    return this._clockMs - this._lastLandMs;
  }

  /** What the water can reach. */
  hittables(): Hittable[] {
    const out: Hittable[] = [];
    this._pool.list.forEach((m, i) => {
      const h = this._slots[i];
      if (!m.on || !h) return;
      h.x = m.x;
      h.y = m.y;
      h.r = m.hitR;
      out.push(h);
    });
    return out;
  }

  /** Sends `who` back at Granny; `teach` makes it the slow near miss. False when it could not go. */
  send(who: Runaway, flightS: number, pace: number, teach: boolean): boolean {
    const j = activeJeopardy();
    if (!j) return false;
    const frame = this._scene.textures.getFrame(who.key);
    if (!frame) return false;
    const flight = this._flight(who, j.grannyX(), flightS, pace, teach);
    this._pool.launch(flight, true);
    const m = this._pool.list.find((q) => q.on && q.flight === flight);
    if (!m) return false;
    const mark = this._marks.takeMark();
    mark?.ring.setDepth(RING_DEPTH);
    mark?.badge.setDepth(BADGE_DEPTH);
    const sizePx = Math.min(DIVE_LOOK.maxPx, Math.max(DIVE_LOOK.minPx, who.size));
    m.hitR = Math.max(DIVE_LOOK.hitPx, sizePx * DIVE_LOOK.hitShare);
    m.img.setTexture(who.key).setFlipX(who.flipX);
    const unit = 1 / Math.max(1, Math.max(frame.width, frame.height));
    this._dives.set(m, { who, m, mark, sizePx, unit, teach });
    this._dress(this._dives.get(m) as Dive, 0);
    this.thrown++;
    return true;
  }

  private _flight(
    who: Runaway,
    grannyX: number,
    flightS: number,
    pace: number,
    teach: boolean,
  ): FlightSpec {
    const b = this._p.bounds();
    const line = playBottom();
    const box: StageBox = {
      left: b.left,
      right: b.right,
      top: b.top,
      lineY: line,
      bottom: view.bottom,
    };
    const hands = handsPoint(grannyX, view.bottom);
    const side = who.x < hands.x ? -1 : 1;
    const f = planFlight({
      from: { x: who.x, y: who.y },
      to: teach ? { x: hands.x + side * TEACH.nearMissPx, y: hands.y } : hands,
      aimed: true,
      motion: 'straight',
      amp: 0,
      speed: 400,
      tier: { telegraphS: 1, world: this._world },
      box,
      side,
      seed: (this.thrown * 0.41) % 1,
    });
    // One that dropped off the bottom jumps back up from there; any other comes in from its own edge.
    const fell = !who.onWall && who.y > line;
    const from: Pt = fell
      ? { x: who.x, y: line + who.size / 2 }
      : who.onWall
        ? { x: who.x, y: who.y }
        : f.from;
    const via: Pt = {
      x: (from.x + f.entry.x) / 2,
      y: fell
        ? line - 2 * DIVE_LOOK.jumpShare * (line - b.top)
        : (from.y + f.entry.y) / 2 - DIVE_LOOK.liftPx,
    };
    const warnS = teach ? HOLD_TEACH.flightS - DIVE_S : diveWarning(flightS, pace);
    return { ...f, from, via, reachPx: 0, warnS };
  }

  /** One frame of `dt` seconds; `ageS` is a clock in seconds. */
  step(dt: number, ageS: number): void {
    this._clockMs += dt * 1000;
    this._pool.step(dt, ageS);
    let taught: Missile | null = null;
    for (const d of this._dives.values()) {
      this._dress(d, ageS);
      if (d.teach && d.m.t >= TEACH.handAfterS) taught = d.m;
    }
    if (taught) this._hand.point(taught.x, taught.y, ageS);
    else this._hand.hide();
  }

  /** The pool sizes a picture by its own; the creature's is put right, with its ring and badge round it. */
  private _dress(d: Dive, ageS: number): void {
    const grown = d.who.onWall ? Math.min(1, d.m.t / DIVE_LOOK.growS) : 1;
    const own = d.who.size + (d.sizePx - d.who.size) * grown;
    const px = own * (d.m.sizePx / DIVE_AMMO.sizePx);
    d.m.img.setScale(px * d.unit);
    if (d.mark) this._marks.drawMark(d.mark, { x: d.m.x, y: d.m.y, size: px }, ageS, true, 0);
  }

  /** Every dive goes with a small splash and costs nothing. */
  clear(): void {
    this._pool.clear((m) => this._p.fx.splash(m.x, m.y, 5, 1));
    for (const m of [...this._dives.keys()]) this._drop(m);
  }

  private _drop(m: Missile): Dive | null {
    const d = this._dives.get(m) ?? null;
    if (d?.mark) this._marks.dropMark(d.mark);
    this._dives.delete(m);
    if (d?.teach) this._hand.hide();
    return d;
  }

  private _landed(x: number): void {
    this.landed++;
    const m = [...this._dives.keys()].find((q) => !q.on);
    const d = m ? this._drop(m) : null;
    const j = activeJeopardy();
    if (!d?.teach) {
      this._lastLandMs = this._clockMs;
      j?.missileLanded(x, true, infoFor('dive', this._pool.list, x));
      return;
    }
    const y = view.bottom - 60;
    j?.missileLanded(x, false);
    this._p.fx.splash(x, y, 16, 1.6, COLOUR.danger);
    this._p.fx.ring(x, y, 2, COLOUR.danger);
    this._p.fx.kick();
  }

  private _shoot(m: Missile): void {
    const d = m.on ? this._drop(m) : null;
    if (!d) return;
    const p = this._p;
    const { x, y } = m;
    const now = this._scene.time.now;
    const mul = activeJeopardy()?.shotDown(m) ?? 1;
    if (mul > 1) this.phews++;
    p.combo.hit(now);
    p.audio.hit(now, null, x, view.width);
    const bits = this._pool.bits;
    bits.ghost(d.who.key, x, y, d.sizePx, m.rot);
    bits.burst(DIVE_AMMO.burst, x, y, 12, 1.35);
    this._pool.remove(m);
    p.fx.splash(x, y, 12, 1.4, COLOUR.waterBlue);
    p.fx.ring(x, y, 1.6, COLOUR.sunnyGold);
    playRecipe(POP_SOUND.tinkle, 0.9);
    const gold = d.who.gold * DIVE_PAY * mul + hitPay(p.combo.chain);
    floatPaid(p.fx, x, y - 24, p.hits.pay(gold, x, y));
    this.shot++;
  }

  destroy(): void {
    this._hand.hide();
    this._marks.destroy();
    this._pool.destroy();
    this._dives.clear();
  }
}
