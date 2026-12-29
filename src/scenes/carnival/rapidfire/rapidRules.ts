/** Rapid fire's pure rules (unit-tested): the cooldown, the bombs in the air, what a creature takes, the swing. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import {
  RAPID_DEFS,
  RAPID_FIRE,
  RAPID_HIT,
  RAPID_ON,
  RAPID_PARAM,
  RAPID_PARTIAL,
  RAPID_PLACES,
  RAPID_RADIUS,
  RAPID_SWING,
} from './rapidfire.data';

let forced: boolean | null = null;
let here = false;
/** Set by tests. */
export function forceRapid(on: boolean | null): void {
  forced = on;
  here = on ?? false;
}

export function rapidFor(
  place: string | undefined,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  if (forced !== null) return forced;
  if (!RAPID_ON || !place || !RAPID_PLACES.includes(place)) return false;
  return !(links && new URLSearchParams(search).get(RAPID_PARAM) === '0');
}

/** The place being played has changed. */
export function enterRapid(place: string | undefined): void {
  here = rapidFor(place);
}
export const rapidNow = (): boolean => here;

/** `rapid` where rapid fire plays, `was` elsewhere. */
export const rapidOr = <T>(was: T, rapid: T): T => (here ? rapid : was);

/** The least time between two throws, ms. */
export const cooldownMs = (phone: boolean, boss = false): number =>
  boss ? RAPID_FIRE.bossCooldownMs : phone ? RAPID_FIRE.cooldownPhoneMs : RAPID_FIRE.cooldownMs;

/** The bombs allowed in the air at once. */
export const airCap = (phone: boolean, boss = false): number =>
  boss ? RAPID_FIRE.bossAirCap : phone ? RAPID_FIRE.airCapPhone : RAPID_FIRE.airCap;

/** Flights (ms until each lands) that are in the air now: how long until a slot is free for one more (0: one is). */
export function slotWaitMs(landsInMs: readonly number[], cap: number): number {
  if (landsInMs.length < cap) return 0;
  return Math.min(...landsInMs);
}

/** When the pouch is ready after a throw at `now`. */
export const readyAt = (now: number, cooldown: number): number => now + cooldown;

/** The splashes (shield included) a creature takes at most. */
export const hitMax = (was: number): number => (here ? RAPID_HIT.max : was);

/** A quick lob counts a whole splash on a heavy creature. */
export const lobFull = (): boolean => here && RAPID_HIT.lobCountsFull;

/** A creature def with the Garden's hit points and shield (its gold is untouched). */
export function rapidDef<
  D extends { readonly id: string; readonly hp: number; readonly shield: number },
>(def: D): D {
  if (!here) return def;
  const row = RAPID_DEFS[def.id];
  return row ? { ...def, hp: row.hp, shield: row.shield } : def;
}

/** The hit circle's radius `r` for a creature moving as `move` that was last splashed `sinceHitMs` ago (Infinity: never). */
export function radiusFor(move: string, r: number, sinceHitMs: number): number {
  if (!here) return r;
  const own = RAPID_RADIUS[move] ?? 1;
  const grace = sinceHitMs <= RAPID_HIT.graceMs ? RAPID_HIT.graceRadius : 1;
  return r * Math.max(own, grace);
}

/** Gold a creature pays for leaving hurt after `taken` splashes of `total`, from its `gold`. */
export function partialGold(gold: number, taken: number, total: number): number {
  if (taken <= 0 || taken >= total) return 0;
  const share = Math.min(RAPID_PARTIAL.max, RAPID_PARTIAL.perHit * taken);
  return Math.round(gold * share);
}

/** The swing's numbers: the old ones, or rapid fire's. */
export function swingSpec<T extends object>(was: T): T | typeof RAPID_SWING {
  return here ? RAPID_SWING : was;
}

/** The angle of a swing at time `ts` s into its swings (0 at the far end): an even swing, or one that lingers at each end. */
export function swingPhase(ts: number, period: number, dwell: number): number {
  const psi = (Math.PI * 2 * Math.max(0, ts)) / period;
  return psi - (dwell * Math.sin(2 * psi)) / 2;
}

/** How long a swing lasts in all: warning, lowering, the swings, hauling up, s. */
export const swingTotalS = (s: {
  warn: number;
  lower: number;
  period: number;
  swings: number;
  raise: number;
}): number => s.warn + s.lower + s.period * s.swings + s.raise;

/** Whether a swinger at `ageS` that was hurt (`hurt`) and has not yet had its second go gets one now (it is about to be hauled up). */
export function swingAgain(ageS: number, hurt: boolean, used: boolean): boolean {
  if (!here || used || !hurt) return false;
  const s = RAPID_SWING;
  return ageS >= s.warn + s.lower + s.period * s.swings - 0.05;
}

/** The time a swinger keeps the stage in all, ms (the wave waits this long for it), second go included. */
export const swingStayMs = (): number =>
  (swingTotalS(RAPID_SWING) + RAPID_SWING.period * RAPID_SWING.againSwings) * 1000 + 500;
