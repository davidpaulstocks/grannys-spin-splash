/** Where a villain's head is on the screen, read from the baked bones his body is drawn with, so the ring of his weak spot sits on it whatever he is doing. */

import { Euler, Matrix4, Vector3, type SkinnedMesh } from 'three';

import type { CreatureView } from '../../creatures/CreatureBatch';
import type { AnimOut } from '../baked/BakedAnim';
import type { BakedRig } from '../baked/bakeRig';
import type { RigTemplate } from '../loadRig';
import { BOSS_CLIPS as B } from './boss3d.data';

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** The number of the bone called `name` in the rig's skeleton, -1 when it has none. */
export function boneCalled(tpl: RigTemplate, name: string): number {
  let at = -1;
  tpl.scene.traverse((o) => {
    if (at < 0 && (o as SkinnedMesh).isSkinnedMesh)
      at = (o as SkinnedMesh).skeleton.bones.findIndex((b) => b.name === name);
  });
  return at;
}

export class HeadTrack {
  private readonly _bone: number;
  private readonly _m = new Matrix4();
  private readonly _turn = new Matrix4();
  private readonly _e = new Euler(0, 0, 0, 'YXZ');
  private readonly _p = new Vector3();
  private readonly _q = new Vector3();
  private _at: { x: number; y: number } | null = null;

  constructor(
    private readonly _rig: BakedRig,
    tpl: RigTemplate,
  ) {
    this._bone = boneCalled(tpl, 'head');
  }

  /** The head's point in the model, `row` of a clip (`AnimOut`) down. */
  private _point(row: AnimOut['a'], out: Vector3): Vector3 {
    const [start, len, frame, loop] = row;
    const f = loop ? Math.floor(frame) % len : Math.min(Math.floor(frame), len - 1);
    const data = this._rig.texture.image.data as Float32Array;
    this._m.fromArray(data, ((start + f) * this._rig.bones * 4 + this._bone * 4) * 4);
    return out.set(B.head.x, B.head.y, B.head.z).applyMatrix4(this._m);
  }

  /** Where the head is from the body's middle, logic px (y down), for a body `size` px large seen as `v`: eased, and never far from where the painting has it. */
  step(anim: AnimOut, v: CreatureView, size: number, dtS: number): { x: number; y: number } {
    const home = { x: B.head.x * size, y: -B.head.y * size };
    if (this._bone < 0) return home;
    const p = this._point(anim.a, this._p);
    if (anim.mix > 0) p.lerp(this._point(anim.b, this._q), anim.mix);
    p.applyMatrix4(this._turn.makeRotationFromEuler(this._e.set(v.pitch, v.yaw, 0, 'YXZ')));
    const [x, y] = [p.x * v.wide, p.y * v.tall];
    const [c, s] = [Math.cos(v.roll), Math.sin(v.roll)];
    const k = size / Math.max(1, v.wide);
    const far = B.head.most * size;
    const want = {
      x: home.x + clamp((x * c - y * s) * k - home.x, -far, far),
      y: home.y + clamp(-(x * s + y * c) * k - home.y, -far, far),
    };
    const ease = this._at ? 1 - Math.exp(-dtS / B.head.easeS) : 1;
    const from = this._at ?? want;
    this._at = { x: from.x + (want.x - from.x) * ease, y: from.y + (want.y - from.y) * ease };
    return this._at;
  }
}
