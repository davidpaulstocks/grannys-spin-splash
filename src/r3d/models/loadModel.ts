/**
 * The true 3D launchers, for the integrator. One call: `loadModelFor(id)`.
 *
 * What comes back stands in the same own space as the code-built launcher (pivot at the origin, muzzle
 * at (0, 1, 0), z toward the eye), so `launcherPose` places it with no change. Two draws:
 *   new Mesh(model.body, toonMaterial(u, { flex: model.flexes }))
 *   new Mesh(model.ink, outlineMaterial(u, { flex: model.flexes }))
 * `ties` is where the band is tied (null for a launcher with none: hide the band and seat the shot at
 * the muzzle); `grips` is where the hands hold. Null comes back for a launcher with no model or a file
 * that did not arrive: keep what is showing. The geometries are shared and kept, so never dispose them.
 */

import type { BufferGeometry } from 'three';

import type { P3 } from '../project';
import { LAUNCHER_MODELS, modelPath, type ModelId } from './launcherModels.data';
import type { ModelShape } from './readModel';

export interface LauncherModel {
  readonly id: ModelId;
  readonly body: BufferGeometry;
  readonly ink: BufferGeometry;
  readonly flexes: boolean;
  readonly muzzle: P3;
  readonly grips: { readonly centre: P3; readonly left: P3; readonly right: P3 };
  readonly ties: { readonly left: P3; readonly right: P3 } | null;
}

const NOWHERE: P3 = { x: 0, y: 0, z: 0 };
const kept = new Map<ModelId, Promise<LauncherModel | null>>();

export const hasModel = (id: string): id is ModelId => Object.hasOwn(LAUNCHER_MODELS, id);

/** A read file as the integrator wants it. */
export function asLauncher(id: ModelId, shape: ModelShape): LauncherModel {
  const at = (name: string): P3 => shape.points.get(name) ?? NOWHERE;
  const tied = shape.points.has('tie_l') && shape.points.has('tie_r');
  return {
    id,
    body: shape.body,
    ink: shape.ink,
    flexes: LAUNCHER_MODELS[id].flexes,
    muzzle: at('muzzle'),
    grips: { centre: at('grip'), left: at('grip_l'), right: at('grip_r') },
    ties: tied ? { left: at('tie_l'), right: at('tie_r') } : null,
  };
}

async function fetchModel(id: ModelId): Promise<LauncherModel | null> {
  try {
    const [file, { MeshoptDecoder }, { readModel }] = await Promise.all([
      fetch(modelPath(id)).then((r) =>
        r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText)),
      ),
      import('three/examples/jsm/libs/meshopt_decoder.module.js'),
      import('./readModel'),
    ]);
    await MeshoptDecoder.ready;
    return asLauncher(id, readModel(file, MeshoptDecoder));
  } catch (error) {
    console.warn('[r3d] no model for', id, error);
    // Not kept: the next ask tries again.
    kept.delete(id);
    return null;
  }
}

/** The launcher's 3D model, fetched once (about 15 to 31 KB); null when it has none. */
export function loadModelFor(id: string): Promise<LauncherModel | null> {
  if (!hasModel(id)) return Promise.resolve(null);
  const held = kept.get(id);
  if (held) return held;
  const asked = fetchModel(id);
  kept.set(id, asked);
  return asked;
}
