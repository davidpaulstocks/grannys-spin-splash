/**
 * Which pictures a world change lets go of (pure, unit-tested). Poki's mobile playtest of 24a: a phone
 * that beat the Garden's boss entered the Kitchen at 4 frames a second and lost its drawing context, and
 * two more phones slid from 35-48 to 8-12 frames a second over a run. Every world's pictures were kept
 * on the graphics chip for the whole session (each painted backdrop alone is about 6 MB there), so each
 * world change added to what the phone had to hold.
 *
 * Kept: whatever the world now being played or the next one asks for, every singer's picture (the band
 * shelf and the win card show freed and caged singers from any world), and anything named in `keep`.
 * Let go: what any other world asks for, and the backdrops and journey cards of other worlds.
 */

/** The texture keys to remove: asked for by another world (`others`), not by the world in play or the next (`wanted`), present now. */
export function keysToRelease(
  others: Iterable<string>,
  wanted: ReadonlySet<string>,
  present: (key: string) => boolean,
  keep: (key: string) => boolean = keepAlways,
): string[] {
  const out = new Set<string>();
  for (const k of others) if (!wanted.has(k) && !keep(k) && present(k)) out.add(k);
  return [...out];
}

/** Pictures never let go: the singers (shown on the band shelf from any world) and world thumbnails (tiny). */
export function keepAlways(key: string): boolean {
  return key.startsWith('carn_leader_') || /^world_.*_thumb$/.test(key);
}

/** The places whose pictures are kept: the one in play and the next. */
export function keptPlaces(order: readonly string[], placeId: string): Set<string> {
  const i = order.indexOf(placeId);
  return new Set([placeId, ...(i >= 0 && order[i + 1] ? [order[i + 1] as string] : [])]);
}
