/** Every pool of aimed missiles that is not the boss's or the dives': shooters and the rush register theirs, so each one looms at Granny and is warned of (pure registry, no Phaser). */

import type { ThreatLike } from '../jeopardy/MinionSlam';

type Source = () => readonly ThreatLike[];

const sources = new Map<string, Source>();
const out: ThreatLike[] = [];

/** `name`'s pool, until `unregisterThreats(name)`. */
export function registerThreats(
  name: string,
  fn: Source,
  scene?: { events: { once(e: string, f: () => void): unknown } },
): void {
  sources.set(name, fn);
  scene?.events.once('shutdown', () => unregisterThreats(name));
}

export function unregisterThreats(name: string): void {
  sources.delete(name);
}

/** `base` and every registered pool, in one list (reused: do not keep it). */
export function allThreats(base: readonly ThreatLike[]): readonly ThreatLike[] {
  if (sources.size === 0) return base;
  out.length = 0;
  for (const m of base) out.push(m);
  for (const fn of sources.values()) for (const m of fn()) out.push(m);
  return out;
}
