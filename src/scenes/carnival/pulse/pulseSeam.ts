/**
 * The pulse's one-line seams for the scene's hosts (no Phaser, no imports from the golden creatures, so
 * the golden seams can call it): what the water can reach of the present, where the lock-on aims at it,
 * and a throw made.
 */

import type { Hittable } from '../controls/fire.types';
import type { AssistTarget } from '../powerRules';

/** What the live pulse lends the seams. */
export interface PulseLink {
  hittables(): Hittable[];
  assist(): { id: number; t: AssistTarget } | null;
  thrown(ax: number, ay: number): void;
  isOwn(id: number): boolean;
}

let link: PulseLink | null = null;

export function setPulseLink(l: PulseLink | null): void {
  link = l;
}

export function pulseLink(): PulseLink | null {
  return link;
}

/** The present in flight, for the water. */
export function pulseHittables(): Hittable[] {
  return link?.hittables() ?? [];
}

/** The present, for the lock-on (aimed a little ahead, a prize). */
export function pulseAssist(): { id: number; t: AssistTarget }[] {
  const a = link?.assist();
  return a ? [a] : [];
}

/** A throw (not a charged blast) was made at (ax, ay). */
export function pulseShot(ax: number, ay: number): void {
  link?.thrown(ax, ay);
}

/** `id` is the pulse's own (the present). */
export function isPulseId(id: number): boolean {
  return link?.isOwn(id) ?? false;
}
