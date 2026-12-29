/** Who gets one of the few skinned bodies (pure, unit-tested): those that already have one keep it, then the largest on the wall; everyone else stays the instanced model. */

export interface Candidate {
  readonly key: number;
  /** How big it is on the wall: the bigger it is, the more it is worth a skeleton. */
  readonly size: number;
}

/** The keys (at most `cap`) that are drawn skinned this frame. `held` are those that were last frame. */
export function chooseRigged(
  candidates: readonly Candidate[],
  held: ReadonlySet<number>,
  cap: number,
): Set<number> {
  const out = new Set<number>();
  for (const c of candidates) if (held.has(c.key) && out.size < cap) out.add(c.key);
  const rest = candidates.filter((c) => !out.has(c.key)).sort((a, b) => b.size - a.size);
  for (const c of rest) {
    if (out.size >= cap) break;
    out.add(c.key);
  }
  return out;
}
