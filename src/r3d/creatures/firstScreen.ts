/**
 * Which creature models a place needs before its first frame (WP4, docs/WP4_LOAD_2026-12-30.md): the
 * first wave's pool, the gang's opening members, the place's own singer and the villain. The rest of
 * the cast is fetched after these and stands up as it arrives (`CreatureStock.step`); until then the
 * pictures of those models stay held back, so the scarecrow rule (no sticker, then a model) holds.
 * Pure over its inputs, unit-tested.
 */

import { EARLY_IDS } from '../../scenes/carnival/targets.data';
import { setOf } from '../../scenes/carnival/worlds/gangSets';
import { isLoot } from './cast.loot.data';
import { featureOn } from '../../systems/featureSwitch';

/** The kill switch: false waits for every model of the place, as before (`?firstscreen=0` where test links work). */
export const FIRST_SCREEN_ON = true;

export const firstScreenOn = (): boolean => featureOn('firstscreen', FIRST_SCREEN_ON);

/** What is known about a place's first seconds, as plain ids. */
export interface FirstScreenInput {
  /** The place's own id, which names its singer (`singer_<place>`). */
  readonly place: string;
  /** The first seconds' pool (`EARLY_IDS`) and the gang's (`set.early`, possibly with a `gang_` prefix). */
  readonly early: readonly string[];
  /** The villain's model, who stands in the cold open. */
  readonly villain: string;
}

/**
 * Splits `wanted` (every model the place may use) into the ones to wait for and the ones to fetch
 * after them. With the switch off, or when none of the first screen's ids is among `wanted`, everything
 * is waited for, so a place nobody has described is loaded exactly as it was.
 */
export function splitModels(
  wanted: readonly string[],
  input: FirstScreenInput,
  on: boolean = firstScreenOn(),
): { readonly first: readonly string[]; readonly rest: readonly string[] } {
  if (!on) return { first: wanted, rest: [] };
  const ids = new Set<string>([
    ...input.early.map((id) => id.replace(/^gang_/, '')),
    `singer_${input.place}`,
    input.villain,
  ]);
  // Loot is a thing the first screen can do without: it is fetched after, like the rest of the cast.
  const early = (id: string): boolean => ids.has(id) && !isLoot(id);
  const first = wanted.filter(early);
  if (first.length === 0) return { first: wanted, rest: [] };
  return { first, rest: wanted.filter((id) => !early(id)) };
}

/** The ids of `place`'s first seconds: the plain pool, and each opening gang member by the picture (and so the model) it wears. */
export function earlyIdsFor(place: string): readonly string[] {
  const set = setOf(place);
  const gang = (set?.early ?? []).map((id) => set?.members.find((m) => m.id === id)?.art.id ?? id);
  return [...EARLY_IDS, ...gang];
}
