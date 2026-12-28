/** Everyone of one kind on the wall: two instanced draws, the bodies and their Ink. */

import {
  Euler,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
  type Material,
  type Scene,
} from 'three';

import { inkShare, toonUniforms } from '../toon';
import {
  CREATURE_INK_PX,
  MAX_OF_A_KIND,
  ORDER,
  type CreatureKind,
  type Rgb,
} from './creatures.data';
import { creatureBody, creatureInk } from './creatureMaterial';
import type { CreatureShape } from './creatureShape';

export interface CreatureView {
  /** Its middle and its size each way, in the stage's units. */
  readonly at: { readonly x: number; readonly y: number; readonly z: number };
  readonly wide: number;
  readonly tall: number;
  readonly deep: number;
  readonly yaw: number;
  readonly pitch: number;
  readonly roll: number;
  readonly swing: number;
  readonly splashed: boolean;
  readonly solid: number;
  /** What its colour is multiplied by. */
  readonly tint: Rgb;
}

export class CreatureBatch {
  private readonly _uni = toonUniforms();
  private readonly _body: InstancedMesh;
  private readonly _ink: InstancedMesh;
  private readonly _mood = new InstancedBufferAttribute(new Float32Array(MAX_OF_A_KIND * 3), 3);
  private readonly _wet = new InstancedBufferAttribute(new Float32Array(MAX_OF_A_KIND * 3), 3);
  private readonly _m = new Matrix4();
  private readonly _turn = new Matrix4();
  private readonly _q = new Quaternion();
  private readonly _e = new Euler(0, 0, 0, 'YXZ');
  private readonly _at = new Vector3();
  private readonly _size = new Vector3();
  private readonly _one = new Vector3(1, 1, 1);
  private readonly _zero = new Vector3();
  private _n = 0;

  constructor(
    readonly kind: CreatureKind,
    shape: CreatureShape,
    private readonly _scene: Scene,
    private readonly _sharp: boolean,
  ) {
    for (const g of [shape.body, shape.ink])
      g.setAttribute('aMood', this._mood).setAttribute('aWet', this._wet);
    const make = (g: CreatureShape['body'], m: Material, order: number): InstancedMesh => {
      const mesh = new InstancedMesh(g, m, MAX_OF_A_KIND);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.renderOrder = order;
      _scene.add(mesh);
      return mesh;
    };
    this._body = make(shape.body, creatureBody(this._uni, kind.look, !_sharp), ORDER.body);
    this._ink = make(shape.ink, creatureInk(this._uni, !_sharp), ORDER.ink);
  }

  begin(view: { readonly width: number; readonly height: number }): void {
    inkShare(this._uni, this._sharp ? CREATURE_INK_PX.near : CREATURE_INK_PX.low, view);
    this._n = 0;
  }

  /** Shows one; false when the batch is full. */
  add(v: CreatureView): boolean {
    if (this._n >= MAX_OF_A_KIND) return false;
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
    this._mood.setXYZ(i, v.swing, v.splashed ? 1 : 0, v.solid);
    this._wet.setXYZ(i, ...v.tint);
    return true;
  }

  end(): void {
    for (const m of [this._body, this._ink]) {
      m.count = this._n;
      m.visible = this._n > 0;
      m.instanceMatrix.needsUpdate = true;
    }
    this._mood.needsUpdate = this._wet.needsUpdate = true;
  }

  /** The geometry is shared and kept: the Garden comes round again. */
  destroy(): void {
    for (const m of [this._body, this._ink]) {
      this._scene.remove(m);
      (m.material as Material).dispose();
      m.dispose();
    }
  }
}
