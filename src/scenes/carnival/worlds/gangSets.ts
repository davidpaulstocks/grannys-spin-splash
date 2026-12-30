/**
 * The gangs of the places that have one: ONE ROW A WORLD (docs/WORLD_KITCHEN_2026-12-30.md). A row says who the boss's gang are, what
 * loot they leave, which creature each wave theme throws, the first seconds' pool, who may throw, the colours of their marks and who
 * stands in for the first-run lessons. The Garden's row is built from `gang/gang.data.ts`; a new world adds a file like
 * `kitchenGang.data.ts` and one line below.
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
import { KITCHEN_SET } from './kitchenGang.data';
import { DISCO_SET } from './disco/gang.disco.data';
import { TOY_SET } from './toyshop/gang.toy.data';
import { BOWLING_SET } from './bowling.gang';
import { FUNFAIR_GANG } from './funfair.gang';
import { OFFICE_SET } from './office.gang';
import { STADIUM_GANG } from './stadium.gang';
import { WORKSHOP_SET } from './workshop.gang';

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

/** One row a world. */
export const GANG_SETS: Readonly<Record<string, GangSet>> = {
  garden: GARDEN_SET,
  kitchen: KITCHEN_SET,
  toyshop: TOY_SET,
  workshop: WORKSHOP_SET,
  funfair: FUNFAIR_GANG,
  office: OFFICE_SET,
  bowling: BOWLING_SET,
  disco: DISCO_SET,
  stadium: STADIUM_GANG,
};

export const GANG_PLACE_IDS: readonly string[] = Object.keys(GANG_SETS);

export const setOf = (place: string | undefined): GangSet | undefined =>
  place !== undefined && Object.hasOwn(GANG_SETS, place) ? GANG_SETS[place] : undefined;

/** Every member of every gang. */
export const ALL_MEMBERS: readonly GangMember[] = Object.values(GANG_SETS).flatMap(
  (s) => s.members,
);

export const memberOf = (id: string | undefined): GangMember | undefined =>
  id === undefined ? undefined : ALL_MEMBERS.find((m) => m.id === id);

/** The loot ids of every gang (no repeats). */
export const ALL_LOOT: readonly string[] = [
  ...new Set(Object.values(GANG_SETS).flatMap((s) => s.loot)),
];

/** The place whose gang a member id belongs to (the Garden when it is nobody's). */
export const placeOfMember = (id: string): string =>
  Object.entries(GANG_SETS).find(([, s]) => s.members.some((m) => m.id === id))?.[0] ?? 'garden';
