/** How a bunch is eased apart to the eye (pure, unit-tested): nobody's own place, size or hit changes. */

import { CREATURE_INK_PX, CROWD } from './creatures.data';

export interface Standing {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

export interface Eased {
  /** How hidden it is by those before it, 0 to 1. */
  readonly crowd: number;
  /** Moved aside by this, px. */
  readonly dx: number;
  readonly dy: number;
}

const FREE: Eased = { crowd: 0, dx: 0, dy: 0 };

/** `line` is front first: each is eased away from those in front of it only, so the front one never moves. */
export function easeCrowd(line: readonly Standing[]): readonly Eased[] {
  return line.map((a, i) => {
    let crowd = 0;
    let dx = 0;
    let dy = 0;
    for (let j = 0; j < i; j++) {
      const b = line[j];
      if (!b) continue;
      const reach = CROWD.near * Math.min(a.size, b.size);
      const [ox, oy] = [a.x - b.x, a.y - b.y];
      const d = Math.hypot(ox, oy);
      if (d >= reach) continue;
      const k = 1 - d / reach;
      crowd += k;
      // Nothing to go by where they stand on one spot: no push, only the shade.
      const push = (k * a.size * CROWD.aside * 2) / Math.max(d, reach * 0.2);
      dx += ox * push;
      dy += oy * push;
    }
    if (crowd === 0) return FREE;
    const most = a.size * CROWD.aside;
    const cut = Math.min(1, most / Math.max(1e-6, Math.hypot(dx, dy)));
    return { crowd: Math.min(1, crowd), dx: dx * cut, dy: dy * cut };
  });
}

/** The Ink's width with this many bodies up, logical px. */
export function inkFor(bodies: number, sharp: boolean): number {
  if (!sharp) return CREATURE_INK_PX.low;
  const k = (bodies - CROWD.thinFrom) / (CROWD.thinTo - CROWD.thinFrom);
  const { near, crowd } = CREATURE_INK_PX;
  return near + (crowd - near) * Math.min(1, Math.max(0, k));
}

/** The ones of `list` (nearest first) over the first `cap` that `counts`: a middle tier draws no body for them (they are stickers). */
export function beyondCap<T>(list: readonly T[], cap: number, counts: (t: T) => boolean): Set<T> {
  const out = new Set<T>();
  let n = 0;
  for (const t of list) if (counts(t) && ++n > cap) out.add(t);
  return out;
}
