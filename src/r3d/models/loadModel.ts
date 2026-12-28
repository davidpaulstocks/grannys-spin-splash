/**
 * The true 3D launchers, for the integrator. One call: `loadModelFor(id)`.
 *
 * What comes back stands in the same own space as the code-built launcher (pivot at the origin, muzzle
 * at (0, 1, 0), z toward the eye), so `launcherPose` places it with no change. Two draws:
 *   new Mesh(model.body, toonMaterial(u, { flex: true, moves: true }))
 *   new Mesh(model.ink, outlineMaterial(u, { flex: true, moves: true }))
 * `ties` is where the band is tied (null for a launcher with none: hide the band and seat the shot at
 * the muzzle); `hold` is how the hands hold it, `parts` what works on it, `ammo` its own shot. Null comes back for a launcher with no model or a file
 * that did not arrive: keep what is showing. The geometries are shared and kept, so never dispose them.
 */

import type { BufferGeometry } from 'three';

import type { Hold } from '../launcher/handGeo';
import { HOLDS, type HoldStyle } from '../launcher/hand.data';
import type { MovingPart } from '../launcher/moves';
import type { P3 } from '../project';
import type { ShotShape } from '../projectiles/ProjectileBatch';
import { MODEL_IDS, modelPath, type ModelId } from './launcherModels.data';
import type { ModelShape } from './readModel';

export interface LauncherModel {
  readonly id: ModelId;
  readonly body: BufferGeometry;
  readonly ink: BufferGeometry;
  readonly muzzle: P3;
  /** Where the shot waits on a launcher with no band. */
  readonly seat: P3;
  readonly hold: Hold;
  readonly parts: readonly MovingPart[];
  readonly ammo: ShotShape | null;
  readonly ties: { readonly left: P3; readonly right: P3 } | null;
}

const NOWHERE: P3 = { x: 0, y: 0, z: 0 };
const kept = new Map<ModelId, Promise<LauncherModel | null>>();

const listed: ReadonlySet<string> = new Set(MODEL_IDS);

export const hasModel = (id: string): id is ModelId => listed.has(id);

/** The hold a file names: a point `hold_<way>` as far out as the thing held is thick, and the two grips. */
export function holdOf(points: ReadonlyMap<string, P3>): Hold {
  const styles = Object.keys(HOLDS) as HoldStyle[];
  const style = styles.find((w) => points.has(`hold_${w}`)) ?? 'stack';
  return {
    style,
    left: points.get('grip_l') ?? NOWHERE,
    right: points.get('grip_r') ?? NOWHERE,
    girth: Math.abs(points.get(`hold_${style}`)?.x ?? 0.07),
  };
}

/** A read file as the integrator wants it. */
export function asLauncher(id: ModelId, shape: ModelShape): LauncherModel {
  const at = (name: string): P3 => shape.points.get(name) ?? NOWHERE;
  const tied = shape.points.has('tie_l') && shape.points.has('tie_r');
  return {
    id,
    body: shape.body,
    ink: shape.ink,
    muzzle: at('muzzle'),
    seat: shape.points.get('seat') ?? at('muzzle'),
    hold: holdOf(shape.points),
    parts: shape.parts,
    ammo: shape.ammo,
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

/** The launcher's 3D model, fetched once (about 20 to 45 KB); null when it has none. */
export function loadModelFor(id: string): Promise<LauncherModel | null> {
  if (!hasModel(id)) return Promise.resolve(null);
  const held = kept.get(id);
  if (held) return held;
  const asked = fetchModel(id);
  kept.set(id, asked);
  return asked;
}
