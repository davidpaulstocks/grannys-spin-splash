/**
 * Bakes a skinned rig into a bone texture: every clip is sampled at `BAKE.fps` and each frame's bone matrices
 * (mesh space, ready to apply to a vertex) are written to one row of a float texture, four texels a bone. A
 * body then plays any clip by naming a row, so any number of bodies share one instanced draw (three.js cannot
 * instance a skinned mesh). Every vertex follows one bone (rigid skin), so the shader reads one matrix a vertex.
 */

import {
  AnimationMixer,
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  FloatType,
  Matrix4,
  NearestFilter,
  RGBAFormat,
  type Object3D,
  type SkinnedMesh,
} from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';

import type { RigTemplate } from '../loadRig';
import { ONCE, type ClipName } from '../rigged.data';
import { BAKE } from './baked.data';

export interface BakedClip {
  /** First row, rows in the clip, and seconds. */
  readonly start: number;
  readonly len: number;
  readonly duration: number;
  readonly loop: boolean;
}

export interface BakedRig {
  readonly texture: DataTexture;
  readonly clips: ReadonlyMap<ClipName, BakedClip>;
  /** The model's own points (one bone number a vertex), for the bodies and for the Ink's swollen shells. */
  readonly body: BufferGeometry;
  readonly ink: BufferGeometry;
  readonly rows: number;
  readonly bones: number;
}

/** The rows a clip needs: a loop leaves out the repeat of its first row, a one-shot keeps its last. */
export function rowsFor(duration: number, loop: boolean, fps: number = BAKE.fps): number {
  return Math.max(2, loop ? Math.round(duration * fps) : Math.ceil(duration * fps) + 1);
}

/** Every row of the texture for `tpl`'s clips; `null` when it has no skinned mesh. */
export function bakeRig(tpl: RigTemplate): BakedRig | null {
  const root = clone(tpl.scene) as Object3D;
  let mesh: SkinnedMesh | null = null;
  root.traverse((o) => {
    if (!mesh && (o as SkinnedMesh).isSkinnedMesh) mesh = o as SkinnedMesh;
  });
  const skinned = mesh as SkinnedMesh | null;
  if (!skinned) return null;
  const bones = skinned.skeleton.bones.length;
  const skel = skinned.skeleton.boneMatrices;
  if (!skel) return null;
  const names = [...tpl.clips.keys()] as ClipName[];
  const plan = names.map((n) => {
    const clip = tpl.clips.get(n);
    const loop = !ONCE.includes(n);
    return { n, clip, loop, rows: clip ? rowsFor(clip.duration, loop) : 0 };
  });
  const rows = plan.reduce((s, p) => s + p.rows, 0);
  const width = bones * 4;
  const data = new Float32Array(width * rows * 4);
  const mixer = new AnimationMixer(root);
  const m = new Matrix4();
  const bone = new Matrix4();
  const clips = new Map<ClipName, BakedClip>();
  let row = 0;
  root.updateMatrixWorld(true);
  for (const p of plan) {
    if (!p.clip) continue;
    mixer.stopAllAction();
    const action = mixer.clipAction(p.clip).play();
    for (let f = 0; f < p.rows; f++) {
      mixer.setTime(Math.min(p.clip.duration, f / BAKE.fps));
      root.updateMatrixWorld(true);
      skinned.skeleton.update();
      for (let b = 0; b < bones; b++) {
        bone.fromArray(skel, b * 16);
        m.copy(skinned.matrixWorld)
          .multiply(skinned.bindMatrixInverse)
          .multiply(bone)
          .multiply(skinned.bindMatrix);
        data.set(m.elements, ((row + f) * width + b * 4) * 4);
      }
    }
    action.stop();
    clips.set(p.n, { start: row, len: p.rows, duration: p.clip.duration, loop: p.loop });
    row += p.rows;
  }
  const texture = new DataTexture(data, width, rows, RGBAFormat, FloatType);
  texture.minFilter = texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  const g = skinned.geometry;
  const index = g.getIndex();
  const joint = g.getAttribute('skinIndex');
  const count = g.getAttribute('position').count;
  const own = new Float32Array(count);
  for (let i = 0; i < count; i++) own[i] = joint.getX(i);
  const share = (): BufferGeometry => {
    const out = new BufferGeometry().setIndex(index);
    for (const [name, a] of Object.entries(g.attributes))
      if (name !== 'skinIndex' && name !== 'skinWeight') out.setAttribute(name, a);
    out.setAttribute('aBone', new BufferAttribute(own, 1));
    return out;
  };
  const body = share();
  const ink = share();
  ink.setDrawRange(0, tpl.inkIndices);
  return { texture, clips, body, ink, rows, bones };
}
