/**
 * Which surprises a player met: the six `feat/<id>/start` names are RETIRED (2026-12-30,
 * docs/WP1_SYSTEMS_2026-12-30.md) to make room for the dealt arms' marks. `featUsed` stays so the six
 * directors that call it compile; it sends nothing.
 */

export const FEAT_IDS = ['golden', 'gift', 'conga', 'rainbow', 'bounce', 'shooter'] as const;
export type FeatId = (typeof FEAT_IDS)[number];

/** The player used `id`; nothing is sent (retired). */
export function featUsed(_id: FeatId): void {
  // Retired: no event name is spent on it.
}

/** Tests: nothing is remembered. */
export function resetFeatFunnel(): void {
  // Nothing to forget.
}
