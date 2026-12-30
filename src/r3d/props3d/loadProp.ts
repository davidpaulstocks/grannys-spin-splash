/** Fetches a prop's model, once, when a stage first plays (about 15 to 35 KB each). */

import type { ModelPiece } from '../models/readModel';
import { asCreature, type CreatureShape } from '../creatures/creatureShape';
import { PROP_KINDS, propPath, type PropId } from './props.data';

/** A prop's body and Ink, and which of its points belong to which part. */
export interface PropShape extends CreatureShape {
  readonly pieces: readonly ModelPiece[];
}

const kept = new Map<PropId, Promise<PropShape | null>>();

async function fetchProp(id: PropId): Promise<PropShape | null> {
  try {
    const [file, { MeshoptDecoder }, { readModel }] = await Promise.all([
      fetch(propPath(id)).then((r) =>
        r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText)),
      ),
      import('three/examples/jsm/libs/meshopt_decoder.module.js'),
      import('../models/readModel'),
    ]);
    await MeshoptDecoder.ready;
    const model = readModel(file, MeshoptDecoder);
    return { ...asCreature(PROP_KINDS[id], model), pieces: model.pieces };
  } catch (error) {
    console.warn('[props3d] no model for', id, error);
    kept.delete(id);
    return null;
  }
}

/** Null when it did not arrive: the painting stays. */
export function loadProp(id: PropId): Promise<PropShape | null> {
  const held = kept.get(id);
  if (held) return held;
  const asked = fetchProp(id);
  kept.set(id, asked);
  return asked;
}
