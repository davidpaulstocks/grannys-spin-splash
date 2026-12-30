/** Where the feel of a hit is hung: `onImpact` for every bomb that lands on a creature or the boss, `onKill` for each creature finished. Listeners are pure onlookers; each returned function takes its listener off. */

import type { CarnivalTarget } from '../CarnivalTarget';
import type { Quality } from '../reactions.data';

export interface ImpactEvent {
  readonly t: CarnivalTarget;
  /** Where the bomb touched it. */
  readonly x: number;
  readonly y: number;
  /** The way the bomb was going (not always of length 1). */
  readonly dx: number;
  readonly dy: number;
  /** 0.55 to 2.1 (`impactStrength`); 1 for the boss. */
  readonly strength: number;
  readonly chain: number;
  readonly quality: Quality;
  /** It finishes the creature (`onKill` follows). */
  readonly final: boolean;
  /** Which part of the boss it struck; missing for anyone else. */
  readonly boss?: 'muted' | 'weak' | 'body';
}

type Listener = (e: ImpactEvent) => void;

const impacts = new Set<Listener>();
const kills = new Set<Listener>();

const add = (set: Set<Listener>, l: Listener): (() => void) => {
  set.add(l);
  return () => void set.delete(l);
};

/** Hears every hit that lands. */
export const onImpact = (l: Listener): (() => void) => add(impacts, l);

/** Hears every creature finished, once its exit has begun. */
export const onKill = (l: Listener): (() => void) => add(kills, l);

/** The hit path's own call: a hit has landed. */
export function impacted(e: ImpactEvent): void {
  for (const l of impacts) l(e);
}

/** The hit path's own call: a creature has been finished. */
export function killed(e: ImpactEvent): void {
  for (const l of kills) l(e);
}
