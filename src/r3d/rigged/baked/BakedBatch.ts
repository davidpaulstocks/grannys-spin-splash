/** Everyone of one rig on the wall, two instanced draws (the bodies and their Ink), whatever clips they play: the bones come from the baked texture. */

import {
  Euler,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Material,
  type Scene,
} from 'three';

import { LOW_POWER } from '../../../config';
import type { CreatureView } from '../../creatures/CreatureBatch';
import { ORDER } from '../../creatures/creatures.data';
import { inkShare, toonUniforms } from '../../toon';
import type { AnimOut } from './BakedAnim';
import type { BakedRig } from './bakeRig';
import { BAKE } from './baked.data';
import { bakedBody, bakedInk } from './bakedMaterial';

export class BakedBatch {
  private readonly _uni = toonUniforms();
  private readonly _body: InstancedMesh;
  private readonly _ink: InstancedMesh;
  private readonly _a = new InstancedBufferAttribute(new Float32Array(BAKE.most * 4), 4);
  private readonly _b = new InstancedBufferAttribute(new Float32Array(BAKE.most * 4), 4);
  private readonly _mix = new InstancedBufferAttribute(new Float32Array(BAKE.most * 3), 3);
  private readonly _wet = new InstancedBufferAttribute(new Float32Array(BAKE.most * 3), 3);
  private readonly _m = new Matrix4();
  private readonly _turn = new Matrix4();
  private readonly _q = new Quaternion();
  private readonly _e = new Euler(0, 0, 0, 'YXZ');
  private readonly _at = new Vector3();
  private readonly _size = new Vector3();
  private readonly _one = new Vector3(1, 1, 1);
  private readonly _zero = new Vector3();
  private _n = 0;
  private readonly _most = LOW_POWER ? BAKE.mostLow : BAKE.most;

  constructor(
    rig: BakedRig,
    private readonly _scene: Scene,
  ) {
    for (const a of [this._a, this._b, this._mix, this._wet]) a.setUsage(35048);
    const make = (g: BufferGeometry, m: Material, order: number): InstancedMesh => {
      g.setAttribute('aA', this._a)
        .setAttribute('aB', this._b)
        .setAttribute('aMix', this._mix)
        .setAttribute('aWet', this._wet);
      const mesh = new InstancedMesh(g, m, BAKE.most);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.renderOrder = order;
      _scene.add(mesh);
      return mesh;
    };
    this._body = make(rig.body, bakedBody(this._uni, rig.texture), ORDER.body);
    this._ink = make(rig.ink, bakedInk(this._uni, rig.texture), ORDER.ink);
  }

  /** `ink`: how wide the line is, in the view's own px. */
  begin(view: { readonly width: number; readonly height: number }, ink: number): void {
    inkShare(this._uni, ink, view);
    this._n = 0;
  }

  /** Shows one; false when the batch is full. */
  add(v: CreatureView, anim: AnimOut): boolean {
    if (this._n >= this._most) return false;
    // Turned first, then squashed on the screen's own axes, as its sticker is.
    this._q.setFromEuler(this._e.set(v.pitch, v.yaw, 0, 'YXZ'));
    this._turn.compose(this._zero, this._q, this._one);
    this._q.setFromEuler(this._e.set(0, 0, v.roll, 'YXZ'));
    this._m.compose(
      this._at.set(v.at.x, v.at.y, v.at.z),
      this._q,
      this._size.set(v.wide, v.tall, v.deep),
    );
    this._m.multiply(this._turn);
    const i = this._n++;
    this._body.setMatrixAt(i, this._m);
    this._ink.setMatrixAt(i, this._m);
    this._a.setXYZW(i, ...anim.a);
    this._b.setXYZW(i, ...anim.b);
    this._mix.setXYZ(i, anim.mix, v.solid, 0);
    this._wet.setXYZ(i, ...v.tint);
    return true;
  }

  get count(): number {
    return this._n;
  }

  end(): void {
    for (const m of [this._body, this._ink]) {
      m.count = this._n;
      m.visible = this._n > 0;
      m.instanceMatrix.needsUpdate = true;
    }
    for (const a of [this._a, this._b, this._mix, this._wet]) a.needsUpdate = true;
  }

  destroy(): void {
    for (const m of [this._body, this._ink]) {
      this._scene.remove(m);
      (m.material as Material).dispose();
      m.dispose();
    }
  }
}
