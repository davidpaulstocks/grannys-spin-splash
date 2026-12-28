/** Fetches the creatures' models, each once, when the stage first plays (about 10 to 25 KB each). */

import { CREATURES, creaturePath, type CreatureId } from './creatures.data';
import type { CreatureShape } from './creatureShape';

const kept = new Map<CreatureId, Promise<CreatureShape | null>>();

export const hasCreature = (id: string): id is CreatureId => Object.hasOwn(CREATURES, id);

async function fetchCreature(id: CreatureId): Promise<CreatureShape | null> {
  try {
    const [file, { MeshoptDecoder }, { readModel }, { asCreature }] = await Promise.all([
      fetch(creaturePath(id)).then((r) =>
        r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText)),
      ),
      import('three/examples/jsm/libs/meshopt_decoder.module.js'),
      import('../models/readModel'),
      import('./creatureShape'),
    ]);
    await MeshoptDecoder.ready;
    return asCreature(CREATURES[id], readModel(file, MeshoptDecoder));
  } catch (error) {
    console.warn('[creatures3d] no model for', id, error);
    kept.delete(id);
    return null;
  }
}

/** Null when it did not arrive: the sticker stays. */
export function loadCreature(id: CreatureId): Promise<CreatureShape | null> {
  const held = kept.get(id);
  if (held) return held;
  const asked = fetchCreature(id);
  kept.set(id, asked);
  return asked;
}
