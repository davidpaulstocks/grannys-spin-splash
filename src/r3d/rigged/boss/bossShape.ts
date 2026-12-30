/** A villain's skeleton file stood still as a plain model, for wherever the stage wants a body with no clips (his turning portrait, and `?rigged=0`): one file, read once. */

import {
  AnimationMixer,
  BufferAttribute,
  BufferGeometry,
  Matrix4,
  Vector3,
  type Object3D,
  type SkinnedMesh,
} from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';

import type { CreatureShape } from '../../creatures/creatureShape';
import type { RigTemplate } from '../loadRig';

/** The first frame of his idle, vertex by vertex; null when the file has no skinned mesh. */
export function restShape(tpl: RigTemplate): CreatureShape | null {
  const root = clone(tpl.scene) as Object3D;
  let found: SkinnedMesh | null = null;
  root.traverse((o) => {
    if ((o as SkinnedMesh).isSkinnedMesh) found ??= o as SkinnedMesh;
  });
  const mesh = found as SkinnedMesh | null;
  const index = mesh?.geometry.getIndex();
  if (!mesh || !index) return null;
  const idle = tpl.clips.get('idle');
  if (idle) {
    const mixer = new AnimationMixer(root);
    mixer.clipAction(idle).play();
    mixer.setTime(0);
  }
  root.updateMatrixWorld(true);
  mesh.skeleton.update();
  const g = mesh.geometry;
  const [pos, nor, joint] = ['position', 'normal', 'skinIndex'].map((n) => g.getAttribute(n));
  const bones = mesh.skeleton.boneMatrices;
  if (!pos || !nor || !joint || !bones) return null;
  const at = new Float32Array(pos.count * 3);
  const up = new Float32Array(pos.count * 3);
  const before = new Matrix4().multiplyMatrices(mesh.matrixWorld, mesh.bindMatrixInverse);
  const each = Array.from({ length: mesh.skeleton.bones.length }, (_, b) =>
    new Matrix4()
      .fromArray(bones, b * 16)
      .premultiply(before)
      .multiply(mesh.bindMatrix),
  );
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    const m = each[joint.getX(i)];
    if (!m) continue;
    v.fromBufferAttribute(pos, i)
      .applyMatrix4(m)
      .toArray(at, i * 3);
    v.fromBufferAttribute(nor, i)
      .transformDirection(m)
      .toArray(up, i * 3);
  }
  const still = new BufferAttribute(new Float32Array(pos.count * 3), 3);
  const make = (count: number): BufferGeometry => {
    const out = new BufferGeometry().setIndex(
      new BufferAttribute(
        Uint16Array.from({ length: count }, (_, i) => index.getX(i)),
        1,
      ),
    );
    return out
      .setAttribute('position', new BufferAttribute(at, 3))
      .setAttribute('normal', new BufferAttribute(up, 3))
      .setAttribute('color', g.getAttribute('color'))
      .setAttribute('aPivot', still)
      .setAttribute('aLimb', still);
  };
  return { body: make(index.count), ink: make(tpl.inkIndices) };
}
