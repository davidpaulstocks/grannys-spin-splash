/** Every place's gang, one row each (a world adds its own row here and its data file beside it). */

import {
  GANG_COLOURS,
  GANG_SHOOTERS,
  GARDEN_EARLY,
  GARDEN_GANG,
  GARDEN_LOOT,
  GARDEN_THEMES,
  RETIRED_FROM_GARDEN,
  type GangMember,
} from '../gang/gang.data';
import {
  TOY_COLOURS,
  TOY_EARLY,
  TOY_GANG,
  TOY_LOOT,
  TOY_RETIRED,
  TOY_SHOOTERS,
  TOY_THEMES,
} from './toyshop/gang.toy.data';

export interface GangSet {
  readonly members: readonly GangMember[];
  readonly loot: readonly string[];
  readonly themes: Readonly<Record<string, { icon: string; pool: readonly string[]; lead?: string }>>;
  readonly early: readonly string[];
  readonly retired: readonly string[];
  readonly shooters: readonly string[];
  readonly colours: { readonly cloth: number; readonly patch: number; readonly brow: number; readonly edge: number };
}

export const GANG_SETS: Readonly<Record<string, GangSet>> = {
  garden: {
    members: GARDEN_GANG,
    loot: GARDEN_LOOT,
    themes: GARDEN_THEMES,
    early: GARDEN_EARLY,
    retired: RETIRED_FROM_GARDEN,
    shooters: GANG_SHOOTERS,
    colours: GANG_COLOURS,
  },
  toyshop: {
    members: TOY_GANG,
    loot: TOY_LOOT,
    themes: TOY_THEMES,
    early: TOY_EARLY,
    retired: TOY_RETIRED,
    shooters: TOY_SHOOTERS,
    colours: TOY_COLOURS,
  },
};

/** The gang set of `placeId` (undefined: no gang there). */
export const gangSetOf = (placeId: string): GangSet | undefined =>
  Object.hasOwn(GANG_SETS, placeId) ? GANG_SETS[placeId] : undefined;

/** Every member of every place's gang. */
export const ALL_MEMBERS: readonly GangMember[] = Object.values(GANG_SETS).flatMap((s) => s.members);

/** The scarf's picture key for a place (the Garden's keeps its old key). */
export const scarfKeyOf = (placeId: string): string => (placeId === 'garden' ? 'gang_scarf' : `gang_scarf_${placeId}`);
/** The place of a member id (the Garden when not found). */
const MEMBER_PLACE = new Map<string, string>(
  Object.entries(GANG_SETS).flatMap(([place, s]) => s.members.map((m): [string, string] => [m.id, place])),
);
export const placeOfMember = (id: string): string => MEMBER_PLACE.get(id) ?? 'garden';
