/**
 * The perks made visible: the few rules a perk changes call `perkCue` at the moment it matters (the
 * shield knocked open for longer, the PERFECT's longer slow-mo, a longer chain splash, a heart given back,
 * a coin paid more), and whoever listens (`PerkCues`, while a world plays) shows it. Nothing listens in the
 * tests or the old game, so a call costs nothing there.
 */

import type { PerkFamily } from '../bandpower/bandpower.data';

export type PerkCueFn = (family: PerkFamily, x?: number, y?: number, r?: number) => void;

let listener: PerkCueFn | null = null;

/** The one listener (null to stop listening). */
export function listenPerkCues(fn: PerkCueFn | null): void {
  listener = fn;
}

/** A perk of `family` has just done its work at (x, y) (reach `r` for the drum's splash). */
export function perkCue(family: PerkFamily, x?: number, y?: number, r?: number): void {
  listener?.(family, x, y, r);
}
