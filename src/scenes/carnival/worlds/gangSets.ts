/**
 * The gangs of the places that have one (docs/WORLD_KITCHEN_2026-12-30.md). A set says who the boss's gang are, what loot they leave,
 * which creature each wave theme throws, the first seconds' pool, who may throw, the colours of their marks and who stands in for the
 * first-run lessons. Only the Garden's is here from the start (built from `gang/gang.data.ts`); every other place's is in its pack
 * (`<place>.pack.ts`), fetched when the place is about to be played and added by `worldPacks.ts` (docs/LAZY_WORLDS_2026-12-30.md).
 */

import {
  GANG_COLOURS,
  GANG_SHOOTERS,
  GARDEN_EARLY,
  GARDEN_GANG,
  GARDEN_LOOT,
  GARDEN_THEMES,
  type GangMember,
} from '../gang/gang.data';

export interface GangMarkColours {
  /** The neckerchief's cloth, its patch, the brow (and the neckerchief's edge), and the pale rim behind the brow. */
  readonly cloth: number;
  readonly patch: number;
  readonly brow: number;
  readonly edge: number;
  /** The patch on the point is a hex bolt, not a round button (the Workshop's). */
  readonly hex?: boolean;
  /** The kit worn at the neck: the neckerchief (default) or a bow tie with a star at the knot (the Funfair's, its ringmaster's own). */
  readonly kit?: 'scarf' | 'bowtie';
}

export interface GangSet {
  readonly members: readonly GangMember[];
  readonly loot: readonly string[];
  readonly themes: Readonly<
    Record<string, { icon: string; pool: readonly string[]; lead?: string }>
  >;
  /** The first seconds draw only from these. */
  readonly early: readonly string[];
  readonly shooters: readonly string[];
  readonly colours: GangMarkColours;
  /** What the first-run lessons throw in place of the duck and the gull here. */
  readonly standIn: Readonly<Record<string, string>>;
  /** Cute things that are scenery here and must never be thrown (the global parades read this). */
  readonly retired?: readonly string[];
}

const GARDEN_SET: GangSet = {
  members: GARDEN_GANG,
  loot: GARDEN_LOOT,
  themes: GARDEN_THEMES,
  early: GARDEN_EARLY,
  shooters: GANG_SHOOTERS,
  colours: GANG_COLOURS,
  standIn: { rubber_duck: 'gang_mole', seagull: 'gang_crowling' },
};

/** By place: the Garden, and each place whose pack is in. Added to by `addGang` only. */
export const GANG_SETS: Readonly<Record<string, GangSet>> = { garden: GARDEN_SET };

/** Every member of every gang that is in. */
export const ALL_MEMBERS: readonly GangMember[] = [...GARDEN_SET.members];

/** The loot ids of every gang that is in (no repeats). */
export const ALL_LOOT: readonly string[] = [...GARDEN_SET.loot];

type Heard = (set: GangSet) => void;
const listeners: Heard[] = [];

/** Calls `then` with every gang that is in, and with each that comes later (for tables made from them). */
export function whenGang(then: Heard): void {
  Object.values(GANG_SETS).forEach(then);
  listeners.push(then);
}

/** Adds a place's gang to the tables above (its pack has arrived). A second time is nothing. */
export function addGang(place: string, set: GangSet): void {
  if (Object.hasOwn(GANG_SETS, place)) return;
  (GANG_SETS as Record<string, GangSet>)[place] = set;
  (ALL_MEMBERS as GangMember[]).push(...set.members);
  (ALL_LOOT as string[]).push(...set.loot.filter((id) => !ALL_LOOT.includes(id)));
  for (const then of listeners) then(set);
}

export const setOf = (place: string | undefined): GangSet | undefined =>
  place !== undefined && Object.hasOwn(GANG_SETS, place) ? GANG_SETS[place] : undefined;

export const memberOf = (id: string | undefined): GangMember | undefined =>
  id === undefined ? undefined : ALL_MEMBERS.find((m) => m.id === id);

/** The place whose gang a member id belongs to (the Garden when it is nobody's). */
export const placeOfMember = (id: string): string =>
  Object.entries(GANG_SETS).find(([, s]) => s.members.some((m) => m.id === id))?.[0] ?? 'garden';
