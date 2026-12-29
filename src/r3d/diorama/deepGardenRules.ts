/** The flats pushed back for the deep Garden (pure; takes only the type of a place, so the data file can use it). */

import { DEEP } from './deepGarden.data';
import type { Place } from './diorama.data';

/** Places with everything behind the play plane pushed back (its seen size and sideways place are kept), and the foreground tufts added. */
export function deepenPlaces(base: readonly Place[], tall: boolean): Place[] {
  const out = base.map((p) => (p.z < 0 ? { ...p, z: p.z * DEEP.propZ } : p));
  for (const t of DEEP.tufts) {
    out.push({
      part: t.part,
      x: t.x,
      z: t.z,
      h: tall ? t.h.tall : t.h.wide,
      turn: t.turn,
      lit: t.lit,
      extra: true,
    });
  }
  return out;
}
