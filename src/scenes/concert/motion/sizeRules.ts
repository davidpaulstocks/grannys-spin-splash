/**
 * Big and small instruments (pure, unit-tested): which seats are bigger or smaller than the
 * standard, so a wall has the mix of sizes a Fruit Ninja field has. A big instrument is only as
 * large as the room round it allows (its nearest neighbours are made small to make that room, and
 * the ghost seat, which stays standard, is kept clear), so nothing ever overlaps.
 */

import {
  BIG_SIZE_MAX,
  BIG_SIZE_MIN,
  GARDEN_SIZE_MIN_SEATED,
  SIZE_MARGIN_PX,
  SIZE_MIN_SEATED,
  SIZE_PLAN,
  SMALL_SIZE,
} from './kinds.data';
import type { Body, PlanInput } from './motion.types';
import { seatHash } from './motionPlan';

const NEIGHBOURS_MADE_SMALL = 2;
const SIZE_SALT = 31;

/** How many bigs and extra smalls a place at `placeIndex` has. */
export function sizeCountsFor(placeIndex: number): { bigs: number; smalls: number } {
  let row = SIZE_PLAN[0] ?? { fromPlace: 0, bigs: 0, smalls: 0 };
  for (const r of SIZE_PLAN) if (placeIndex >= r.fromPlace) row = r;
  return { bigs: row.bigs, smalls: row.smalls };
}

/** The most `self` (at standard radius `self.r`) may be scaled up to, given the sized neighbours, the fixed bodies and the area's edges. */
export function bigFactor(self: Body, others: readonly Body[], area: PlanInput['bounds']): number {
  let most = BIG_SIZE_MAX;
  for (const o of others) {
    const gap = Math.hypot(o.x - self.x, o.y - self.y) - o.r - SIZE_MARGIN_PX;
    most = Math.min(most, gap / self.r);
  }
  const edge = Math.min(
    self.x - area.x,
    area.x + area.width - self.x,
    self.y - area.y,
    area.y + area.height - self.y,
  );
  return Math.min(most, edge / self.r);
}

/** One size for every seat (1 is standard): who is big, who is small. `homes` are at standard size. */
export function chooseSizes(
  placeIndex: number,
  homes: readonly Body[],
  area: PlanInput['bounds'],
  obstacles: readonly Body[],
): number[] {
  const n = homes.length;
  const sizes = homes.map(() => 1);
  const minSeated = placeIndex === 0 ? GARDEN_SIZE_MIN_SEATED : SIZE_MIN_SEATED;
  if (n < minSeated) return sizes;
  const counts = sizeCountsFor(placeIndex);
  const bigs = Math.min(counts.bigs, Math.floor(n / minSeated));
  // Never the newest seat: a musician arriving looks as every other arrival does.
  const order = homes
    .map((_, i) => i)
    .filter((i) => i < n - 1)
    .sort((a, b) => seatHash(a, placeIndex + SIZE_SALT) - seatHash(b, placeIndex + SIZE_SALT));
  const free = (): number | undefined => order.find((i) => sizes[i] === 1);
  const sized = (i: number): Body => {
    const h = homes[i] as Body;
    return { x: h.x, y: h.y, r: h.r * (sizes[i] ?? 1) };
  };
  for (let b = 0; b < bigs; b++) {
    const seat = free();
    const home = seat === undefined ? undefined : homes[seat];
    if (seat === undefined || !home) break;
    const near = order
      .filter((i) => i !== seat && sizes[i] === 1)
      .sort(
        (a, c) =>
          Math.hypot((homes[a]?.x ?? 0) - home.x, (homes[a]?.y ?? 0) - home.y) -
          Math.hypot((homes[c]?.x ?? 0) - home.x, (homes[c]?.y ?? 0) - home.y),
      )
      .slice(0, NEIGHBOURS_MADE_SMALL);
    for (const i of near) sizes[i] = SMALL_SIZE;
    const others = [
      ...homes
        .map((_, i) => i)
        .filter((i) => i !== seat)
        .map(sized),
      ...obstacles,
    ];
    const f = bigFactor(home, others, area);
    if (f >= BIG_SIZE_MIN) sizes[seat] = Math.min(f, BIG_SIZE_MAX);
  }
  for (let s = 0; s < counts.smalls; s++) {
    const seat = free();
    if (seat === undefined) break;
    sizes[seat] = SMALL_SIZE;
  }
  return sizes;
}
