/**
 * Which creature on the field a surprise copies: a plain live one with a face (no boss, singer, treat or
 * balloon; none, and the surprise waits, if there is no such one). The conga takes the commonest picture (a line of one kind);
 * each rainbow giant takes one at random (a rain of different friends).
 */

import type { CarnivalTarget } from '../CarnivalTarget';
import type { GiantSource } from './RainbowRain';

const keyOf = (t: CarnivalTarget): string => t.image.texture.key;

/** The creatures a surprise may copy, the ones with faces first. */
function candidates(list: readonly CarnivalTarget[]): CarnivalTarget[] {
  const live = list.filter(
    (t) => t.state === 'live' && !t.isBoss && t.def.kind !== 'singer' && t.image.visible,
  );
  const faces = live.filter((t) => t.def.kind !== 'treat' && !/balloon/i.test(keyOf(t)));
  return faces;
}

/** A copy of `t`. */
const sourceOf = (t: CarnivalTarget): GiantSource => ({
  key: keyOf(t),
  frame: t.image.frame.name,
  heightPx: t.image.displayHeight,
  gold: Math.max(1, t.def.gold),
});

/** The creature to copy from `list`: the commonest picture, or (with `rnd`) one at random. */
export function pickSource(
  list: readonly CarnivalTarget[],
  rnd?: () => number,
): GiantSource | null {
  const c = candidates(list);
  if (c.length === 0) return null;
  if (rnd) {
    const t = c[Math.floor(rnd() * c.length) % c.length];
    return t ? sourceOf(t) : null;
  }
  const counts = new Map<string, number>();
  for (const t of c) counts.set(keyOf(t), (counts.get(keyOf(t)) ?? 0) + 1);
  const best = c.reduce((a, b) =>
    (counts.get(keyOf(b)) ?? 0) > (counts.get(keyOf(a)) ?? 0) ? b : a,
  );
  return sourceOf(best);
}
