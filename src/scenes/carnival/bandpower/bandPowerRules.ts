/**
 * THE BAND FIGHTS WITH YOU as pure rules (unit-tested): who is in the line-up, which family each singer
 * plays, the perks a line-up gives (each family once), and the woodwind's heart coming back.
 */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { BAND_INSTRUMENT } from '../band/band.data';
import { FAMILY_OF, LINEUP_SIZE, PERK, type PerkFamily } from './bandpower.data';

/** What the line-up needs of a save. */
export interface LineupSave {
  readonly carnivalFreed?: Readonly<Record<string, number>>;
  readonly carnivalLineup?: readonly string[];
}

/** The family the singer of place `placeId` plays ('keys' for anything not listed). */
export function familyOf(placeId: string): PerkFamily {
  const icon = BAND_INSTRUMENT[placeId];
  return (icon && FAMILY_OF[icon]) || 'keys';
}

/** The freed singers, in the order they were first freed (the save keeps its keys in that order). */
export function freedInOrder(save: LineupSave): string[] {
  const known = new Set(MAP_PLACES.map((p) => p.id));
  return Object.entries(save.carnivalFreed ?? {})
    .filter(([id, stars]) => stars > 0 && known.has(id))
    .map(([id]) => id);
}

/** The line-up: the one saved (only singers freed, no repeats, at most three), else the three most recently freed. */
export function lineupOf(save: LineupSave): string[] {
  const freed = freedInOrder(save);
  if (save.carnivalLineup) {
    const ok = new Set(freed);
    return [...new Set(save.carnivalLineup)].filter((id) => ok.has(id)).slice(0, LINEUP_SIZE);
  }
  return freed.slice(-LINEUP_SIZE).reverse();
}

/** The line-up after a tap on `id`: out if it was in; else in, pushing out the one in longest when full. */
export function toggleLineup(lineup: readonly string[], id: string): string[] {
  if (lineup.includes(id)) return lineup.filter((x) => x !== id);
  const next = [...lineup, id];
  return next.length > LINEUP_SIZE ? next.slice(next.length - LINEUP_SIZE) : next;
}

/** Who stands on stage at place `placeId`: the line-up but that place's own singer (it is in the cage), at most `max`. */
export function stageOf(lineup: readonly string[], placeId: string, max: number): string[] {
  return lineup.filter((id) => id !== placeId).slice(0, max);
}

/** The perks of a stage, as the multipliers and extras the game reads (none when it is empty). */
export interface Perks {
  readonly families: readonly PerkFamily[];
  readonly reachMul: number;
  readonly shieldOpenMs: number;
  readonly slowMoMul: number;
  /** 0 for no heart coming back. */
  readonly regenMs: number;
  readonly payMul: number;
}

export const NO_PERKS: Perks = {
  families: [],
  reachMul: 1,
  shieldOpenMs: 0,
  slowMoMul: 1,
  regenMs: 0,
  payMul: 1,
};

/** The perks of the singers `ids`: each family counted once, so two drummers give the drum's perk once. */
export function perksFor(ids: readonly string[]): Perks {
  const families = [...new Set(ids.map(familyOf))];
  const has = (f: PerkFamily): boolean => families.includes(f);
  return {
    families,
    reachMul: has('percussion') ? 1 + PERK.chainReach : 1,
    shieldOpenMs: has('brass') ? PERK.shieldOpenMs : 0,
    slowMoMul: has('strings') ? 1 + PERK.slowMo : 1,
    regenMs: has('woodwind') ? PERK.regenMs : 0,
    payMul: has('keys') ? 1 + PERK.pay : 1,
  };
}

/** The woodwind's clock: `ms` since the last heart lost or given back. */
export interface RegenState {
  readonly ms: number;
  readonly hearts: number;
}

/**
 * One step of the woodwind's clock: a heart lost restarts it, a heart that came back another way too; when
 * it reaches `regenMs` with a heart missing, one comes back (`heal`) and it starts again. Never past `max`.
 */
export function regenStep(
  st: RegenState,
  dtMs: number,
  hearts: number,
  max: number,
  regenMs: number,
): { state: RegenState; heal: boolean } {
  if (regenMs <= 0) return { state: { ms: 0, hearts }, heal: false };
  if (hearts !== st.hearts || hearts >= max) return { state: { ms: 0, hearts }, heal: false };
  const ms = st.ms + dtMs;
  if (ms < regenMs) return { state: { ms, hearts }, heal: false };
  return { state: { ms: 0, hearts: Math.min(max, hearts + 1) }, heal: true };
}
