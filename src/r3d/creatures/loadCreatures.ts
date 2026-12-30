/** Fetches the creatures' models, each once, when the stage first plays (about 10 to 25 KB each). */

import { BOSS_RIGS, type BossRigId } from '../rigged/boss/boss3d.data';
import { isBossRig } from '../rigged/boss/bossRig';
import { loadRig } from '../rigged/loadRig';
import { CREATURES, creaturePath, type CreatureId } from './cast.data';
import type { CreatureShape } from './creatureShape';

const kept = new Map<CreatureId, Promise<CreatureShape | null>>();

/** A villain with a skeleton stands still in the first frame of his idle: the one file is read for both. */
async function fetchBoss(id: BossRigId): Promise<CreatureShape | null> {
  const [tpl, { restShape }] = await Promise.all([
    loadRig(BOSS_RIGS[id].rig),
    import('../rigged/boss/bossShape'),
  ]);
  if (!tpl) kept.delete(id);
  return tpl && restShape(tpl);
}

async function fetchCreature(id: CreatureId): Promise<CreatureShape | null> {
  if (isBossRig(id)) return fetchBoss(id);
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
