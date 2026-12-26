/**
 * Which surprises a player met (playtest 26a's read could not tell): `feat/<id>/start`, each once a page
 * session, the first time the player pops a golden creature, a present, a conga line or a rainbow, banks a
 * shot off a wall, or shoots down a shooter's bomb. Six names in the 120-name budget, taken from the
 * retired `lend/...`, `seam/...` and `loop/...` names (never sent).
 */

import * as poki from '../poki';

export const FEAT_IDS = ['golden', 'gift', 'conga', 'rainbow', 'bounce', 'shooter'] as const;
export type FeatId = (typeof FEAT_IDS)[number];

const sent = new Set<FeatId>();

/** The player used `id`: the first time this session, the event goes. */
export function featUsed(id: FeatId): void {
  if (sent.has(id)) return;
  sent.add(id);
  poki.measure('feat', id, 'start');
}

/** Tests: forget what was sent. */
export function resetFeatFunnel(): void {
  sent.clear();
}
