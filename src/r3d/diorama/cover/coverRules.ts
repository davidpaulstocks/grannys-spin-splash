/** How worn a cover is after so many bombs, and what is left of it (pure, unit-tested). */

import type { Cover } from '../occluderRules';
import { COVER_WEAR as W } from './cover.data';

export interface Size {
  readonly w: number;
  readonly h: number;
}
export const WHOLE: Size = { w: 1, h: 1 };

/** The stage after `soaks` bombs: 0 whole, 3 worn down. */
export const stageOf = (soaks: number): number => W.soaks.filter((n) => soaks >= n).length;

/** What is left of cover `id` at `stage` (anything that is not the tree is a bush). */
export function sizeAt(id: string, stage: number): Size {
  const rows = id === 'tree' ? W.tree : W.bush;
  const [w, h] = rows[Math.max(0, Math.min(rows.length - 1, stage))] ?? [1, 1];
  return { w, h };
}

/** Whether a cover at `stage` still hides anyone. */
export const hidesAt = (stage: number): boolean => stage < W.bareAt;

/** `c` with only `k` of it left, standing on the same foot: its leaves are smaller and lower with it. */
export function shrunk(c: Cover, k: Size): Cover {
  if (k.w === 1 && k.h === 1) return c;
  return {
    ...c,
    w: c.w * k.w,
    h: c.h * k.h,
    x: c.footX + (c.x - c.footX) * k.w,
    y: c.footY + (c.y - c.footY) * k.h,
    rx: c.rx * k.w,
    ry: c.ry * k.h,
  };
}
