/** Pure rules for musician variants: the chances, the best-variant rule, pay, and saving. */

import type { SaveData } from '../../../types/save';
import { OPENING_SEATS } from '../concert.data';
import {
  SHINY_CHANCE,
  SHINY_GUARANTEE_PURCHASE,
  VARIANT_KINDS,
  VARIANT_MULTIPLIER,
  WET_CHANCE,
  type VariantKind,
} from './variant.data';

/** Random source returning [0, 1). */
export type Rng = () => number;

/** A place's variants by seat index (0 is the first musician). */
export type SeatVariants = Readonly<Record<number, VariantKind>>;

/** True when `value` names a variant. */
export function isVariantKind(value: unknown): value is VariantKind {
  return typeof value === 'string' && (VARIANT_KINDS as readonly string[]).includes(value);
}

/** What a musician with `kind` pays as a multiple of an ordinary one (1 when none). */
export function multiplierOf(kind: VariantKind | undefined): number {
  return kind ? VARIANT_MULTIPLIER[kind] : 1;
}

/** The better of two variants by what they pay; on a tie the one already held stays. */
export function bestVariant(held: VariantKind | undefined, offered: VariantKind): VariantKind {
  if (!held) return offered;
  return multiplierOf(offered) > multiplierOf(held) ? offered : held;
}

/** The mean pay of `seats` musicians given their variants (1 with no variants). */
export function averageMultiplier(variants: SeatVariants, seats: number): number {
  if (seats <= 0) return 1;
  let sum = 0;
  for (let seat = 0; seat < seats; seat++) sum += multiplierOf(variants[seat]);
  return sum / seats;
}

/** Seats bought so far across the tour, from the save (each place's seats past its opening ones). */
export function seatPurchases(save: SaveData): number {
  return Object.values(save.concert ?? {}).reduce(
    (sum, p) => sum + Math.max(0, p.seats - OPENING_SEATS),
    0,
  );
}

/** True when any musician in the save is already shiny. */
export function hasShiny(save: SaveData): boolean {
  return Object.values(save.concert ?? {}).some((p) =>
    Object.values(p.variants ?? {}).includes('shiny'),
  );
}

/** Whether the seat just bought (the `nth` purchase ever, 1 the first) arrives shiny: one in twelve, and sure by the sixth if none yet. */
export function rollShiny(nth: number, alreadyShiny: boolean, rng: Rng): boolean {
  if (!alreadyShiny && nth >= SHINY_GUARANTEE_PURCHASE) return true;
  return rng() < SHINY_CHANCE;
}

/** Whether a musician that has just reached full speed in rain turns Wet. */
export function rollWet(rng: Rng): boolean {
  return rng() < WET_CHANCE;
}

/** One seat of `count` chosen for a golden hour (0 when there are none to choose). */
export function pickGoldSeat(count: number, rng: Rng): number {
  return count <= 0 ? 0 : Math.min(count - 1, Math.floor(rng() * count));
}

/** A place's saved variants, keeping only good seats and kinds. */
export function variantsOf(save: SaveData, placeId: string): SeatVariants {
  const raw: Record<string, unknown> = save.concert?.[placeId]?.variants ?? {};
  const out: Record<number, VariantKind> = {};
  for (const [key, value] of Object.entries(raw)) {
    const seat = Number(key);
    if (Number.isInteger(seat) && seat >= 0 && isVariantKind(value)) out[seat] = value;
  }
  return out;
}

/** The save with `kind` given to `seat` of `placeId` (only if it beats what it holds). */
export function withVariant(
  save: SaveData,
  placeId: string,
  seat: number,
  kind: VariantKind,
): SaveData {
  const place = save.concert?.[placeId] ?? { seats: OPENING_SEATS, padlocks: 0 };
  const held = variantsOf(save, placeId);
  const best = bestVariant(held[seat], kind);
  if (held[seat] === best) return save;
  const variants = { ...held, [seat]: best };
  return { ...save, concert: { ...(save.concert ?? {}), [placeId]: { ...place, variants } } };
}
