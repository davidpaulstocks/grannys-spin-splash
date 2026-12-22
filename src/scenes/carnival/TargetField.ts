/** Every live target on the wall: spawning, stepping, blockers on instruments, flung bodies knocking others. */

import type Phaser from 'phaser';

import type { Bounds, Rng } from './behaviours';
import { isGone } from './behaviours';
import { TARGET_CAP } from './carnival.data';
import { CarnivalTarget } from './CarnivalTarget';
import { KNOCK_DAMAGE } from './reactions.data';
import { targetDef } from './targets.data';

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

export class TargetField {
  readonly list: CarnivalTarget[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _rng: Rng,
    public bounds: Bounds,
  ) {}

  /** Throws a `defId` target onto the wall; null when the wall is full or a blocker has nothing to sit on. */
  spawn(defId: string, opt: SpawnOptions): CarnivalTarget | null {
    if (this.list.length >= TARGET_CAP) return null;
    const def = targetDef(defId);
    let host: CarnivalTarget | null = null;
    if (def.kind === 'blocker') {
      host = this.freeInstruments()[0] ?? null;
      if (!host) return null;
    }
    const t = new CarnivalTarget(
      this._scene,
      def,
      this.bounds,
      this._rng,
      opt.speedScale * (opt.at ? GIFT_SPEED_SCALE : 1),
      opt.hpScale,
      opt.hp,
    );
    const w = this.bounds.right - this.bounds.left;
    const h = this.bounds.bottom - this.bounds.top;
    if (opt.at) {
      t.m.x = opt.at.x;
      t.m.y = opt.at.y;
      t.m.cx = opt.at.x;
      t.m.cy = opt.at.y;
      t.m.entered = true;
    } else if (opt.inside) {
      const r = this._rng;
      t.m.x = this.bounds.left + w * (INSIDE_X[0] + (INSIDE_X[1] - INSIDE_X[0]) * r());
      t.m.y = this.bounds.top + h * (INSIDE_Y[0] + (INSIDE_Y[1] - INSIDE_Y[0]) * r());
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
    for (const t of this.list) {
      if (!t.alive) continue;
      if (t.host && t.state === 'live') this._sit(t);
      if (t.update(dt, this.bounds)) {
        t.alive = false;
        continue;
      }
      if (
        t.state === 'live' &&
        !t.isBoss &&
        t.def.behaviour !== 'anchor' &&
        isGone(t.m, t.size, this.bounds)
      ) {
        t.alive = false;
        escaped.push(t);
      }
      if (t.state === 'flung') this._knock(t, knocks);
    }
    for (let i = this.list.length - 1; i >= 0; i--) {
      const t = this.list[i];
      if (t && !t.alive) {
        this._release(t);
        t.destroy();
        this.list.splice(i, 1);
      }
    }
    return { escaped, knocks };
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
    for (const t of this.list) t.destroy();
    this.list.length = 0;
  }
}
