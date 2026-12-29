/** Where the covers stand on the screen now, for whoever wants to put something behind one (empty while no cover is up). */

import { MID } from '../project';
import type { Cover } from './occluderRules';

let covers: readonly Cover[] = [];

/** Told by the covers' pictures every frame they stand; an empty list as they go. */
export function noteCovers(list: readonly Cover[]): void {
  covers = list;
}

/** The round of leaves of cover `id`, screen px, or null. */
export function coverSpot(id: string): { x: number; y: number; rx: number; ry: number } | null {
  const c = covers.find((o) => o.id === id);
  return c ? { x: MID.x + c.x, y: MID.y + c.y, rx: c.rx, ry: c.ry } : null;
}
