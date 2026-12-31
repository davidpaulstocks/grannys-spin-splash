/**
 * The skinned and baked bodies of the stage (docs/GARDEN_RIGALL_2026-12-30.md). three.js cannot instance a skinned
 * mesh, so the few biggest bodies on the wall (`RIGGED_CAP`) wear a real skeleton and everyone else of a rig plays
 * the same clips baked into a bone texture, many to one draw (`baked/`). Anyone neither keeps the model or the
 * sticker they had. Each body is posed on top of its clip by `rigPose`: it turns, banks, faces the camera to
 * attack and tumbles when flung.
 */

import type { Scene } from 'three';

import { LOW_POWER } from '../../config';
import { setDebugHook } from '../../utils/debugHook';
import { stateOf } from '../../scenes/carnival/grounded/groundedState';
import type { CreatureKind } from '../creatures/cast.data';
import type { Actor } from '../creatures/castList';
import type { CreatureView } from '../creatures/CreatureBatch';
import type { Life } from '../creatures/creatureLife';
import { unify3dOn } from '../creatures/unify3d';
import { probe, watch } from '../creatures/lifeStage';
import { inkShare, toonUniforms } from '../toon';
import { bossPose, driveOf } from '../bossrig/bossClips';
import { isAiming, setModelled } from './aimSeam';
import { BakedAnim } from './baked/BakedAnim';
import { BossBody } from './boss/BossBody';
import type { BossRig } from './boss/boss3d.data';
import { bossOfRig } from './boss/bossRig';
import { RigAssets, type RigState } from './RigAssets';
import { chooseRigged } from './riggedCap';
import { RiggedSlot } from './RiggedSlot';
import { rigPose, type PoseIn, type PoseOut } from './rigPose';
import { HOPPERS, RIG_KINDS, type RigSpec } from './rigArt.data';
import { isRiggedSurprise, NO_SPECS, specOf, specsByPicture } from './rigSpec';
import { CLIPS, RIGGED_CAP, RIGGED_CAP_LOW, type RigId } from './rigged.data';
import { bakedAsked, rigallAsked } from './riggedFlag';

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

interface Hero {
  readonly rig: RigId;
  readonly slot: RiggedSlot;
}

export class RiggedPool {
  /** How many skinned and how many baked bodies were drawn last frame (the test hook reads them). */
  shown = 0;
  baked = 0;
  private readonly _uni = toonUniforms();
  private readonly _assets: RigAssets;
  private readonly _heroes: Hero[] = [];
  private _cap = LOW_POWER ? RIGGED_CAP_LOW : RIGGED_CAP;
  private readonly _gang = rigallAsked();
  private readonly _bakes = bakedAsked();
  private _chosen = new Set<number>();
  private _held = new Set<number>();
  private readonly _keys = new WeakMap<object, number>();
  private readonly _anims = new WeakMap<object, BakedAnim>();
  private readonly _bosses = new WeakMap<object, BossBody>();
  private readonly _pose: PoseOut = { yaw: 0, pitch: 0, roll: 0, sx: 1, sy: 1, sz: 1 };
  private _next = 0;
  private _dt = 0;
  private _newBody = false;
  /** Test read-out: milliseconds the pool's own work took, and over how many frames. */
  private _spent = { ms: 0, frames: 0 };
  private _playing = '';

  private readonly _pictures: ReadonlyMap<string, RigSpec>;

  constructor(
    private readonly _scene: Scene,
    place: string,
  ) {
    this._pictures = unify3dOn() && this._gang ? specsByPicture(place) : NO_SPECS;
    this._assets = new RigAssets(_scene, this._bakes);
    setDebugHook('__rigged', {
      shown: () => this.shown,
      baked: () => this.baked,
      cap: this._cap,
      /** Test hook: how many skeleton bodies at most (0 draws the whole gang baked). */
      setCap: (n: number) => {
        this._cap = Math.max(0, n);
      },
      built: () => this._heroes.length > 0,
      /** The clip the villain's own body is in. */
      villain: () => this._playing,
      cost: (reset?: boolean) => {
        const out = { ms: this._spent.ms, frames: this._spent.frames };
        if (reset) this._spent = { ms: 0, frames: 0 };
        return out;
      },
    });
  }

  /** Bakes a rig that has arrived, one a frame; true on the frame something new was made so its shaders can be warmed. */
  step(): boolean {
    const made = this._assets.step() || this._newBody;
    this._newBody = false;
    return made;
  }

  begin(view: { readonly width: number; readonly height: number }, ink: number, dtS: number): void {
    inkShare(this._uni, ink, view);
    for (const s of this._assets.all()) s.batch?.begin(view, ink * s.ink);
    this._dt = dtS;
    this.shown = this.baked = 0;
  }

  /** Decides who wears a skeleton this frame, from those the stage is about to stand. */
  choose(actors: readonly Actor[]): void {
    const cands: { key: number; size: number }[] = [];
    for (const a of actors) {
      const spec = this._specOf(a);
      if (!spec) continue;
      const { tpl } = this._assets.want(spec.rig);
      // A villain is always baked: one draw on every machine, and the seats stay the gang's.
      const villain = bossOfRig(spec.rig) || (a.boss && this._bakes);
      if (tpl && !villain) cands.push({ key: this._key(a), size: a.size * Math.max(a.sx, a.sy) });
    }
    watch(actors, this._dt);
    this._chosen = chooseRigged(cands, this._held, this._cap);
    this._held = new Set<number>();
  }

  /** Asks for every skeleton the place's own cast wears, so nobody is seen in another body first. */
  askAll(): void {
    if (this._gang) for (const spec of this._pictures.values()) this._assets.want(spec.rig);
  }

  /** Every skeleton asked for so far is ready to be worn, or never will be. */
  get settled(): boolean {
    return this._assets.settled;
  }

  /** Whether the picture `key` is a big surprise one of these skeletons is to wear. */
  surprise = (key: string): boolean => isRiggedSurprise(key, this._pictures);

  private _specOf(a: Actor): RigSpec | null {
    return specOf(a, this._gang, a.img.texture.key, this._pictures);
  }

  /** How a rigged creature with no model of its own holds itself (null: it is not rigged). */
  kindOf(a: Actor): CreatureKind | null {
    const spec = this._specOf(a);
    return spec ? RIG_KINDS[spec.rig] : null;
  }

  /** What has arrived of a rig (asked for now when nobody has). */
  assetsOf(rig: RigId): RigState {
    return this._assets.want(rig);
  }

  /** Whether `a` is to wear a skeleton that is still on its way. */
  arriving(a: Actor): boolean {
    const spec = this._specOf(a);
    const st = spec && this._assets.want(spec.rig);
    return !!st && !st.failed && (!st.tpl || (this._bakes && !st.baked));
  }

  private _key(a: Actor): number {
    let k = this._keys.get(a.img);
    if (k === undefined) this._keys.set(a.img, (k = this._next++));
    return k;
  }

  /** Draws `a` skinned (a seat) or baked (the rest of its kind) when it is rigged and its rig has arrived: true, and its model or sticker is not drawn. */
  put(a: Actor, l: Life, v: CreatureView): boolean {
    const t = performance.now();
    const drawn = this._put(a, l, v);
    if (a.target) setModelled(a.target, drawn);
    this._spent.ms += performance.now() - t;
    return drawn;
  }

  private _put(a: Actor, l: Life, v: CreatureView): boolean {
    const spec = this._specOf(a);
    if (!spec) return false;
    const st = this._assets.want(spec.rig);
    if (!st.tpl || st.failed) return false;
    const row = bossOfRig(spec.rig);
    if (row) return this._boss(row, st, a, l, v);
    const cls = a.target && stateOf(a.target)?.cls;
    const drive = {
      flung: a.flung,
      squash: a.squash,
      speed: Math.hypot(l.vx, l.vy),
      motion: cls ? (cls === 'fly' ? ('fly' as const) : ('ground' as const)) : spec.motion,
      attacking: a.body?.face === 'wind' || isAiming(a.target),
      wounded: !!a.target && a.target.hits > 0 && a.target.hp < a.target.maxHp && a.target.maxHp > 1,
      boss: a.boss ? driveOf(a.boss.face, a.target) : null,
    };
    const key = this._key(a);
    const hero = this._chosen.has(key) ? this._heroFor(a, spec.rig) : null;
    if (hero) {
      this._held.add(key);
      hero.slot.used = true;
      const speed = hero.slot.drive(drive, this._dt, l.phase);
      hero.slot.place(this._posed(v, l, a, spec.rig, speed));
      this.shown++;
      return true;
    }
    if (!st.batch || !st.baked) return false;
    let anim = this._anims.get(a.img);
    if (!anim) this._anims.set(a.img, (anim = new BakedAnim(st.baked)));
    const out = anim.step(drive, this._dt, l.phase);
    if (!st.batch.add(this._posed(v, l, a, spec.rig, out), out)) return false;
    this.baked++;
    return true;
  }

  /** A villain: always his skeleton baked, by his own rules. */
  private _boss(row: BossRig, st: RigState, a: Actor, l: Life, v: CreatureView): boolean {
    if (!st.batch || !st.baked || !st.tpl) return false;
    let b = this._bosses.get(a.img);
    if (!b) this._bosses.set(a.img, (b = new BossBody(st.baked, st.tpl, row)));
    const out = b.step(a, l, this._dt);
    this._playing = b.clip;
    if (!st.batch.add(b.view(v, a, l, this._dt), out)) return false;
    this.baked++;
    return true;
  }

  /** The body's view with the drama of `rigPose` laid over what the stage worked out. */
  private _posed(
    v: CreatureView,
    l: Life,
    a: Actor,
    rig: RigId,
    play: { clip: PoseIn['clip']; clipS: number; phase: number },
  ): CreatureView {
    probe.clip(l.id, play.clip);
    const p = (a.boss ? bossPose : rigPose)(
      {
        yaw: clamp(v.yaw * CLIPS.turnBoost, -CLIPS.maxYaw, CLIPS.maxYaw),
        turning: l.turn,
        pitch: v.pitch,
        roll: v.roll,
        clip: play.clip,
        clipS: play.clipS,
        ageS: l.ageS,
        flungS: l.flungS,
        squash: a.squash,
        dir: l.vx < 0 ? -1 : 1,
        hops: HOPPERS.includes(rig),
        phase: play.phase,
        wind: play.clip === 'attack' ? clamp(play.clipS / CLIPS.attackS, 0, 1) : 0,
      },
      this._pose,
    );
    return {
      ...v,
      wide: v.wide * p.sx,
      tall: v.tall * p.sy,
      deep: v.deep * p.sz,
      yaw: p.yaw,
      pitch: p.pitch,
      roll: p.roll,
    };
  }

  /** The seat `a` already has, or a free one of its rig (made when none is: one skeleton clone, and its shaders warmed). */
  private _heroFor(a: Actor, rig: RigId): Hero | null {
    const mine = this._heroes.find((h) => h.slot.owner === a.img);
    if (mine) return mine;
    let h = this._heroes.find((x) => x.rig === rig && x.slot.owner === null);
    if (!h) {
      const idle = this._heroes.findIndex((x) => x.slot.owner === null && x.rig !== rig);
      if (this._heroes.length >= this._cap) {
        if (idle < 0) return null;
        this._heroes[idle]?.slot.destroy();
        this._heroes.splice(idle, 1);
      }
      const tpl = this._assets.want(rig).tpl;
      if (!tpl) return null;
      h = { rig, slot: new RiggedSlot(tpl, this._scene, this._uni) };
      this._heroes.push(h);
      this._newBody = true;
    }
    h.slot.owner = a.img;
    return h;
  }

  /** Those nobody wore this frame go back to rest, ready for the next. */
  end(): void {
    this._spent.frames++;
    for (const { slot } of this._heroes) {
      if (slot.used) slot.used = false;
      else if (slot.owner !== null) slot.free();
    }
    for (const s of this._assets.all()) s.batch?.end();
  }

  destroy(): void {
    for (const h of this._heroes) h.slot.destroy();
    this._heroes.length = 0;
    this._assets.destroy();
  }
}
