/** What lies on the lawn behind a bush or the tree is seen through its leaves, faintly: the bush stands nearer. */

import { MID } from '../../../r3d/project';
import { coverBoard } from '../../../r3d/diorama/cover/CoverState';
import type { Cover } from '../../../r3d/diorama/occluderRules';
import type { Bolt } from '../controls/fire.types';
import { rowAt } from './oneAir';
import { ONE_LIVE_PX, VEIL } from './onebomb.weight.data';
import { oneBombNow } from './onebombRules';

/** Whether cover `c` stands in front of a spot on the lawn (screen px): its foot is nearer, and it is over the spot. */
export function stoodBefore(
  c: Cover,
  x: number,
  y: number,
  mid: { x: number; y: number },
): boolean {
  const [px, py] = [x - mid.x, y - mid.y];
  if (c.footY <= py) return false;
  return Math.abs(px - c.x) < Math.max(c.rx, 1) && py > c.y - c.ry;
}

/** The leaves a bomb thrown at nothing comes down behind, in the last frame or two of its way (`null`: it is still up, or lands in the open). */
export function leavesOver(b: Pick<Bolt, 'x' | 'y' | 'left' | 'high'>): Cover | null {
  if (!oneBombNow() || !b.high || b.left > ONE_LIVE_PX * 2) return null;
  const row = rowAt(b.y);
  if (!row || row.fence) return null;
  return coverBoard.covers.find((c) => stoodBefore(c, b.x, row.y, MID)) ?? null;
}

/** The share of a thing on the lawn at (x, y) that shows. */
export function veil(x: number, y: number): number {
  if (!oneBombNow()) return 1;
  return coverBoard.covers.some((c) => stoodBefore(c, x, y, MID)) ? VEIL : 1;
}
