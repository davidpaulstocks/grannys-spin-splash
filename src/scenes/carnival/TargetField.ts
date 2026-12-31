/** Every live target on the wall: spawning, stepping, blockers on instruments, flung bodies knocking others. */

import { spectacleNow, streakSpeed } from './spectacle/spectacleRules';
import type Phaser from 'phaser';

import type { Bounds, Rng } from './behaviours';
import { isGone } from './behaviours';
import { TARGET_CAP } from './carnival.data';
import { pileSlot, stepToward } from './idle/attractRules';
import { ATTRACT_MAX_PX_S } from './idle/idle.data';
import { CarnivalTarget } from './CarnivalTarget';
import { KNOCK_DAMAGE } from './reactions.data';
import { TargetMark } from './TargetMark';
import { targetDef, type TargetDef } from './targets.data';
import { guardId } from './cast2/castGuard';
import { outstayed } from './hitcap/hitCapRules';
import { lingering } from './earned/lingerState';
import { rapidDef } from './rapidfire/rapidRules';
import { lanesOf, noteRoom, topFade } from './waves/crowdRules';
import { enlarge, friendlyFor } from './firstmin/friendly';
import { view } from '../../utils/view';
import { roomForSmall } from './readable/bossCap';

export interface SpawnOptions {
  readonly speedScale: number;
  readonly hpScale: number;
  /** Place it already on the field (the opening burst, so the first frame has action). */
  readonly inside?: boolean;
  readonly hp?: number;
  /** Put it exactly here, moving slowly. */
  readonly at?: { readonly x: number; readonly y: number };
}

/** What happened to the wall this frame that the scene must act on. */
export interface FieldEvents {
  readonly escaped: CarnivalTarget[];
  readonly knocks: { readonly by: CarnivalTarget; readonly victim: CarnivalTarget }[];
}

const INSIDE_X = [0.12, 0.88] as const;
const INSIDE_Y = [0.2, 0.7] as const;
const GIFT_SPEED_SCALE = 0.35;
const BLOCKER_OFFSET_Y = -6;

/** A pull on some targets for one frame: toward (x, y), `strength` 0 (stand still) to 1 (full speed). */
export interface Attraction {
  readonly x: number;
  readonly y: number;
  readonly strength: number;
  /** Which targets (by id) and the slot of the pile each takes, 0 being the point itself. */
  readonly slots: ReadonlyMap<number, number>;
  readonly spacing: number;
}

export class TargetField {
  readonly list: CarnivalTarget[] = [];
  private _attract: Attraction | null = null;
  private readonly _marks = new Map<CarnivalTarget, TargetMark>();

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _rng: Rng,
    public bounds: Bounds,
  ) {}

  /** Where creatures move: the stage under the HUD (a boss has the whole of it). */
  get lanes(): Bounds {
    return lanesOf(this.bounds, view.portrait);
  }

  private _thrown = 0;

  /** Now and then a fresh arrival is a streaker (the lively Garden). */
  private _streak(def: TargetDef): number {
    if (!spectacleNow() || def.boss || def.kind === 'singer' || def.behaviour === 'anchor')
      return 1;
    return streakSpeed(this._thrown++, this._rng());
  }

  /** Throws a `defId` target onto the wall; null when the wall is full or a blocker has nothing to sit on. */
  spawn(defId: string, asked: SpawnOptions): CarnivalTarget | null {
    if (this.list.length >= TARGET_CAP) return null;
    const def = rapidDef(targetDef(guardId(defId)));
    if (!roomForSmall(this.list, def)) return null;
    const easy = friendlyFor(def, this.lanes, asked, this._rng());
    const opt = easy ? easy.opt : asked;
    let host: CarnivalTarget | null = null;
    if (def.kind === 'blocker') {
      host = this.freeInstruments()[0] ?? null;
      if (!host) return null;
    }
    const t = new CarnivalTarget(
      this._scene,
      def,
      def.boss ? this.bounds : this.lanes,
      this._rng,
      opt.speedScale * (opt.at ? GIFT_SPEED_SCALE : 1) * this._streak(def),
      opt.hpScale,
      opt.hp,
    );
    if (easy) enlarge(t, easy.sizeMul);
    const w = this.bounds.right - this.bounds.left;
    const h = this.bounds.bottom - this.bounds.top;
    const lanes = this.lanes;
    if (opt.at) {
      // Nothing is put nearer than the near floor, wherever the caller meant it.
      const y = def.boss ? opt.at.y : Math.min(opt.at.y, lanes.bottom - t.size / 2);
      t.m.x = opt.at.x;
      t.m.y = y;
      t.m.cx = opt.at.x;
      t.m.cy = y;
      t.m.entered = true;
    } else if (opt.inside) {
      const r = this._rng;
      t.m.x = this.bounds.left + w * (INSIDE_X[0] + (INSIDE_X[1] - INSIDE_X[0]) * r());
      const lh = lanes.bottom - lanes.top;
      t.m.y = def.boss
        ? this.bounds.top + h * (INSIDE_Y[0] + (INSIDE_Y[1] - INSIDE_Y[0]) * r())
        : lanes.top + lh * (INSIDE_Y[0] + (INSIDE_Y[1] - INSIDE_Y[0]) * r());
      t.m.cx = t.m.x;
      t.m.cy = t.m.y;
      t.m.entered = true;
      t.m.age = 0.5;
      if (def.behaviour === 'arc') t.m.vy = -120;
    }
    if (host) {
      t.host = host;
      host.blockedBy = t;
      t.m.x = host.x;
      t.m.y = host.y;
      t.m.entered = true;
    }
    this.list.push(t);
    const mark = TargetMark.make(this._scene, t);
    if (mark) this._marks.set(t, mark);
    return t;
  }

  /** Instruments with no blocker on them. */
  freeInstruments(): CarnivalTarget[] {
    return this.list.filter((t) => t.def.kind === 'singer' && t.state === 'live' && !t.blockedBy);
  }

  count(filter: (t: CarnivalTarget) => boolean): number {
    let n = 0;
    for (const t of this.list) if (t.alive && filter(t)) n++;
    return n;
  }

  /** Steps everything by `dt` seconds of world time. */
  update(dt: number): FieldEvents {
    const escaped: CarnivalTarget[] = [];
    const knocks: { by: CarnivalTarget; victim: CarnivalTarget }[] = [];
    const pull = this._attract;
    const lanes = this.lanes;
    this._attract = null;
    for (const t of this.list) {
      if (!t.alive) continue;
      if (t.state === 'live' && !t.m.leaving && outstayed(t.m.age, t.isBoss) && !lingering())
        this._timeOut(t);
      if (t.host && t.state === 'live') this._sit(t);
      const px = t.m.x;
      const py = t.m.y;
      if (t.update(dt, t.isBoss ? this.bounds : lanes)) {
        t.alive = false;
        continue;
      }
      if (
        t.state === 'live' &&
        !t.isBoss &&
        // An anchor never wanders off, but once it is leaving (its instrument gone, or timed out) it must go.
        (t.def.behaviour !== 'anchor' || t.m.leaving) &&
        isGone(t.m, t.size, lanes)
      ) {
        t.alive = false;
        escaped.push(t);
      }
      if (t.state === 'flung' && !t.held && !t.flightVelocity?.spent) this._knock(t, knocks);
      if (pull && t.state === 'live' && !t.held) this._pull(t, pull, px, py, dt);
      if (t.state === 'live' && !t.isBoss && t.y < lanes.top)
        t.image.setAlpha(t.image.alpha * topFade(t.y, t.size, lanes.top));
      this._marks.get(t)?.update(t, dt);
    }
    for (let i = this.list.length - 1; i >= 0; i--) {
      const t = this.list[i];
      if (t && !t.alive) {
        this._release(t);
        this._marks.get(t)?.destroy();
        this._marks.delete(t);
        t.destroy();
        this.list.splice(i, 1);
      }
    }
    noteRoom(
      this.list.filter((t) => !t.isBoss && !t.host && t.state === 'live').map((t) => t.size),
      lanes,
    );
    return { escaped, knocks };
  }

  /** Pulls targets toward a point for this frame (call every frame the pull should last). */
  attractTo(
    x: number,
    y: number,
    strength: number,
    slots: ReadonlyMap<number, number>,
    spacing: number,
  ): void {
    this._attract = { x, y, strength, slots, spacing };
  }

  /** Targets a pull may take: live things that roam (not the boss, instruments or the blockers on them). */
  lurable(): CarnivalTarget[] {
    return this.list.filter(
      (t) =>
        t.alive &&
        t.state === 'live' &&
        !t.isBoss &&
        !t.host &&
        // The set pieces keep to their own choreography: nothing lures them.
        t.m.show === undefined &&
        t.def.kind !== 'singer' &&
        t.def.kind !== 'blocker' &&
        t.def.behaviour !== 'anchor',
    );
  }

  private _pull(t: CarnivalTarget, a: Attraction, px: number, py: number, dt: number): void {
    const slot = a.slots.get(t.id);
    if (slot === undefined || outstayed(t.m.age, t.isBoss)) return;
    const off = pileSlot(slot, a.spacing);
    const to = stepToward(px, py, a.x + off.x, a.y + off.y, ATTRACT_MAX_PX_S * a.strength, dt);
    t.m.x = to.x;
    t.m.y = to.y;
    t.m.entered = true;
    t.m.leaving = false;
    t.m.life = Infinity;
    t.m.vx = 0;
    t.place();
  }

  /**
   * `t` has outstayed the stage (`HIT_CAP.stageTimeoutS`): it lets go of any instrument and runs off by
   * itself next step, unpaid and counted as gone, never as splashed, so no wave can wait on it for ever.
   */
  private _timeOut(t: CarnivalTarget): void {
    this._release(t);
    t.host = null;
    t.m.life = Math.min(t.m.life, t.m.age);
  }

  /** A blocker rides its host; a host that is gone frees it to float off. */
  private _sit(t: CarnivalTarget): void {
    const host = t.host;
    if (!host || !host.alive || host.state !== 'live') {
      t.host = null;
      t.m.leaving = true;
      t.m.vx = (t.m.x > (this.bounds.left + this.bounds.right) / 2 ? 1 : -1) * 500;
      t.m.vy = 0;
      return;
    }
    t.m.x = host.x;
    t.m.y = host.y + BLOCKER_OFFSET_Y;
    host.silenceMs = Math.max(host.silenceMs, 120);
  }

  private _release(t: CarnivalTarget): void {
    if (t.host && t.host.blockedBy === t) t.host.blockedBy = null;
    if (t.blockedBy && t.blockedBy.host === t) t.blockedBy.host = null;
  }

  private _knock(
    flyer: CarnivalTarget,
    out: { by: CarnivalTarget; victim: CarnivalTarget }[],
  ): void {
    for (const o of this.list) {
      if (o === flyer || !o.alive || o.state !== 'live' || o.isBoss || flyer.knocked.has(o))
        continue;
      if (Math.hypot(o.x - flyer.x, o.y - flyer.y) < o.hitRadius + flyer.hitRadius * 0.7) {
        flyer.knocked.add(o);
        out.push({ by: flyer, victim: o });
      }
    }
  }

  /** The damage a knock does. */
  static readonly KNOCK_DAMAGE = KNOCK_DAMAGE;

  /** Clears everything off the wall (end of the run). */
  clear(): void {
    // Each target's mark (aura, steam, threat bubble) goes with it: they were left standing after a round.
    for (const m of this._marks.values()) m.destroy();
    this._marks.clear();
    for (const t of this.list) t.destroy();
    this.list.length = 0;
  }
}
