/**
 * The few skinned bodies of the stage (the prototype gate of docs/STRATEGY_VILLAINS_2026-12-29.md). three.js
 * cannot instance a skinned mesh, so a rig is a fixed handful of bodies, each with its own skeleton; whoever is
 * in the best seats this frame (`chooseRigged`) wears one, and everyone else stays the instanced model.
 */

import type { Scene } from 'three';

import { LOW_POWER } from '../../config';
import { setDebugHook } from '../../utils/debugHook';
import { stateOf } from '../../scenes/carnival/grounded/groundedState';
import type { Actor } from '../creatures/castList';
import type { CreatureView } from '../creatures/CreatureBatch';
import type { Life } from '../creatures/creatureLife';
import { inkShare, toonUniforms } from '../toon';
import { chooseRigged } from './riggedCap';
import { loadRig, type RigTemplate } from './loadRig';
import { RiggedSlot } from './RiggedSlot';
import { CLIPS, RIGGED_CAP, RIGGED_CAP_LOW, RIGGED_KINDS, type RigId } from './rigged.data';
import { riggedGone } from './riggedFlag';

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

export class RiggedPool {
  /** How many skinned bodies were drawn last frame (the test hook reads it). */
  shown = 0;
  private readonly _uni = toonUniforms();
  private readonly _slots: RiggedSlot[] = [];
  private readonly _cap = LOW_POWER ? RIGGED_CAP_LOW : RIGGED_CAP;
  private _tpl: RigTemplate | null = null;
  private _built = false;
  private _chosen = new Set<number>();
  private _held = new Set<number>();
  private readonly _keys = new WeakMap<object, number>();
  private _next = 0;
  private _dt = 0;
  private _over = false;
  /** Test read-out: milliseconds the pool's own work took, and over how many frames. */
  private _spent = { ms: 0, frames: 0 };

  constructor(
    private readonly _scene: Scene,
    rig: RigId = 'crowling',
  ) {
    setDebugHook('__rigged', {
      shown: () => this.shown,
      cap: this._cap,
      built: () => this._built,
      cost: (reset?: boolean) => {
        const out = { ms: this._spent.ms, frames: this._spent.frames };
        if (reset) this._spent = { ms: 0, frames: 0 };
        return out;
      },
    });
    void loadRig(rig).then((t) => {
      if (this._over) return;
      if (t) this._tpl = t;
      else riggedGone('no rig');
    });
  }

  /** Stands the bodies up once the rig has arrived, all at once; true on the frame it does so its shaders can be made. */
  step(): boolean {
    if (this._built || !this._tpl) return false;
    this._built = true;
    for (let i = 0; i < this._cap; i++)
      this._slots.push(new RiggedSlot(this._tpl, this._scene, this._uni));
    return true;
  }

  begin(view: { readonly width: number; readonly height: number }, ink: number, dtS: number): void {
    inkShare(this._uni, ink, view);
    this._dt = dtS;
    this.shown = 0;
  }

  /** Decides who wears a body this frame, from those the stage is about to stand. */
  choose(actors: readonly Actor[]): void {
    if (!this._built) return;
    const cands: { key: number; size: number }[] = [];
    for (const a of actors) {
      if (!a.body || !RIGGED_KINDS[a.body.id]) continue;
      cands.push({ key: this._key(a), size: a.size * Math.max(a.sx, a.sy) });
    }
    this._chosen = chooseRigged(cands, this._held, this._cap);
    this._held = new Set<number>();
  }

  private _key(a: Actor): number {
    let k = this._keys.get(a.img);
    if (k === undefined) this._keys.set(a.img, (k = this._next++));
    return k;
  }

  /** Draws `a` skinned when it has a seat and the model is its kind: true, and its instanced model is not drawn. */
  put(a: Actor, l: Life, v: CreatureView): boolean {
    const t = performance.now();
    const drawn = this._put(a, l, v);
    this._spent.ms += performance.now() - t;
    return drawn;
  }

  private _put(a: Actor, l: Life, v: CreatureView): boolean {
    const kind = a.body && RIGGED_KINDS[a.body.id];
    if (!kind || !this._built) return false;
    const key = this._key(a);
    if (!this._chosen.has(key)) return false;
    let slot = this._slots.find((s) => s.owner === a.img);
    if (!slot) {
      slot = this._slots.find((s) => s.owner === null);
      if (!slot) return false;
      slot.owner = a.img;
    }
    slot.used = true;
    this._held.add(key);
    const cls = a.target && stateOf(a.target)?.cls;
    slot.place(v, clamp(v.yaw * CLIPS.turnBoost, -CLIPS.maxYaw, CLIPS.maxYaw));
    slot.drive(
      {
        flung: a.flung,
        squash: a.squash,
        speed: Math.hypot(l.vx, l.vy),
        motion: cls ? (cls === 'fly' ? 'fly' : 'ground') : kind.motion,
        attacking: a.body?.face === 'wind',
      },
      this._dt,
      l.phase,
    );
    this.shown++;
    return true;
  }

  /** Those nobody wore this frame go back to rest, ready for the next. */
  end(): void {
    this._spent.frames++;
    for (const s of this._slots) {
      if (s.used) s.used = false;
      else if (s.owner !== null) s.free();
    }
  }

  destroy(): void {
    this._over = true;
    for (const s of this._slots) s.destroy();
    this._slots.length = 0;
  }
}
