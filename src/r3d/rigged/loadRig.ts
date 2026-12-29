/** Fetches a rig once (about 40 KB, meshopt-packed) when the stage first wants it: its skinned mesh, its skeleton and its clips. */

import type { AnimationClip, Object3D } from 'three';

import { RIG_PATH, type RigId } from './rigged.data';

export interface RigTemplate {
  /** The rig as it was made: cloned, one for each body. */
  readonly scene: Object3D;
  readonly clips: ReadonlyMap<string, AnimationClip>;
  /** How many indices of the mesh are the outlined shells (they come first). */
  readonly inkIndices: number;
}

const kept = new Map<RigId, Promise<RigTemplate | null>>();

async function fetchRig(id: RigId): Promise<RigTemplate | null> {
  try {
    const [file, { MeshoptDecoder }, { GLTFLoader }] = await Promise.all([
      fetch(RIG_PATH(id)).then((r) =>
        r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText)),
      ),
      import('three/examples/jsm/libs/meshopt_decoder.module.js'),
      import('three/examples/jsm/loaders/GLTFLoader.js'),
    ]);
    await MeshoptDecoder.ready;
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.parseAsync(file, '');
    let ink = 0;
    gltf.scene.traverse((o) => {
      const u = (o as { geometry?: { userData?: { inkIndices?: number } } }).geometry?.userData;
      if (u?.inkIndices !== undefined) ink = u.inkIndices;
    });
    return {
      scene: gltf.scene,
      clips: new Map(gltf.animations.map((c) => [c.name, c])),
      inkIndices: ink,
    };
  } catch (error) {
    console.warn('[rigged] no rig for', id, error);
    kept.delete(id);
    return null;
  }
}

/** Null when it did not arrive: the instanced model stays. */
export function loadRig(id: RigId): Promise<RigTemplate | null> {
  const held = kept.get(id);
  if (held) return held;
  const asked = fetchRig(id);
  kept.set(id, asked);
  return asked;
}
