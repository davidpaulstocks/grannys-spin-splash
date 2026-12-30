/** Which gang member's marks a def wears: a gang member its own, a set piece wearing a member's picture that member's, anything else none. */

import { GANG_IDS } from '../gang/gangDefs';
import { MARK_ALIAS } from './cast2.data';
import { guardActive } from './castGuard';

export function markIdOf(defId: string): string | null {
  if (GANG_IDS.includes(defId)) return defId;
  return guardActive() ? (MARK_ALIAS[defId] ?? null) : null;
}
