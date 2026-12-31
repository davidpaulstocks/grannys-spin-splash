/** The one gold thing in the air (package D1): who it is and how it is hit. Kept free of the game's parts so the aim and the bolts may ask. */

import type { AimEntry } from '../controls/aimRules';

/** Tells how long a throw takes to a spot `dist` px from the muzzle, s. */
export type SecondsTo = (dist: number) => number;

export interface GoldThing {
  readonly id: number;
  /** Where it is seen now, and how close a press must be to mean it. */
  spot(): { readonly x: number; readonly y: number; readonly r: number };
  /** Where to throw from `origin` so the bomb meets it. */
  aim(origin: { readonly x: number; readonly y: number }, secondsTo: SecondsTo): AimEntry;
  /** A bomb met it. False: it was too late to count. */
  hit(): boolean;
}

let live: GoldThing | null = null;
let body: number | null = null;

export const goldThing = (): GoldThing | null => live;
export function setGoldThing(g: GoldThing | null): void {
  live = g;
}

/** The villain himself is gold (his lunge): his id while any hit on him is the return, else null. */
export function setGoldBody(id: number | null): void {
  body = id;
}
export const isGoldBody = (id: number): boolean => body === id;

/** Whether `id` is the gold thing, or he himself in a lunge: no throw flies over it, at any depth or height, whatever it was aimed at. */
export const isGoldThing = (id: number | undefined): boolean =>
  id !== undefined && (live?.id === id || body === id);

/** Whether a press at `p` is on the gold thing: it is thrown at, even where a press would take hold of the launcher. */
export function onGoldThing(p: { readonly x: number; readonly y: number }): boolean {
  if (!live) return false;
  const s = live.spot();
  return Math.hypot(p.x - s.x, p.y - s.y) <= s.r;
}

/** A bomb met missile `id`: true when it was the gold thing and has been dealt with. */
export function hitGold(id: number): boolean {
  if (!live || live.id !== id) return false;
  live.hit();
  return true;
}
